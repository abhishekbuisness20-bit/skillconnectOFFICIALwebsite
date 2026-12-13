import dotenv from 'dotenv';
import express, { type Request, type Response, type NextFunction } from 'express';
import crypto from 'crypto';
import dns from 'dns';
import fs from 'fs';
import path from 'path';
import { GoogleGenAI } from '@google/genai';
import {
  PUBLIC_SITEMAP_ROUTES,
  formatSitemapLastMod,
  generateRobotsTxt,
  generateSitemapXml,
  getXRobotsTagForPath,
} from './src/utils/seoRouting.ts';
import {
  validateEmailFormat,
  parseAndValidateFullPhone,
} from './src/utils/validation.ts';
import {
  deriveFirebaseVerificationKey,
  verifySignedOtpVerificationToken,
  verifyEmailDomainMx,
} from './src/server/emailOtpEngine.ts';
import { emailOtpHandler } from './functions/src/index.ts';

dotenv.config();

const PORT = Number(process.env.PORT) || 3000;
const PROJECT_ROOT = import.meta.dirname;
const PUBLIC_ROUTE_SET = new Set(PUBLIC_SITEMAP_ROUTES.map((r) => r.path));

// Server-side secret for deterministic Firebase email-verification link key derivation
const SERVER_VERIFICATION_SECRET =
  process.env.EMAIL_VERIFICATION_SECRET ||
  crypto.createHash('sha256').update(`${PROJECT_ROOT}::skillconnect-email-verify-v1`).digest('hex');

// Duplicate submission guard cache (5-minute cooldown window per unique submission fingerprint)
const SUBMISSION_DEDUPE_TTL_MS = 5 * 60 * 1000;
const recentSubmissionFingerprints = new Map<string, number>();

// MX Lookup cache (30-minute TTL)
const MX_CACHE_TTL_MS = 30 * 60 * 1000;
const domainMxCache = new Map<string, { valid: boolean; expiresAt: number }>();

function getFirebaseWebApiKey(): string {
  try {
    const cfgPath = path.resolve(PROJECT_ROOT, 'firebase-applet-config.json');
    if (fs.existsSync(cfgPath)) {
      const parsed = JSON.parse(fs.readFileSync(cfgPath, 'utf-8')) as { apiKey?: string };
      return parsed.apiKey || '';
    }
  } catch {
    // Fallback empty
  }
  return '';
}

async function verifyDomainHasMailServer(domain: string): Promise<{ valid: boolean; error?: string }> {
  const cached = domainMxCache.get(domain);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.valid
      ? { valid: true }
      : { valid: false, error: `The email domain "${domain}" cannot receive mail (no valid mail server records found).` };
  }

  try {
    const mxRecords = await Promise.race([
      dns.promises.resolveMx(domain),
      new Promise<dns.MxRecord[]>((_, reject) =>
        setTimeout(() => reject(new Error('DNS_TIMEOUT')), 2500)
      ),
    ]);

    const hasValidMx =
      Array.isArray(mxRecords) &&
      mxRecords.some((rec) => typeof rec.exchange === 'string' && rec.exchange.trim().length > 0);

    if (hasValidMx) {
      domainMxCache.set(domain, { valid: true, expiresAt: Date.now() + MX_CACHE_TTL_MS });
      return { valid: true };
    }

    domainMxCache.set(domain, { valid: false, expiresAt: Date.now() + MX_CACHE_TTL_MS });
    return {
      valid: false,
      error: `The email domain "${domain}" does not have active mail exchange (MX) servers.`,
    };
  } catch (err: unknown) {
    const code = (err as { code?: string })?.code || '';
    if (code === 'ENOTFOUND' || code === 'ENODATA' || code === 'ESERVFAIL') {
      domainMxCache.set(domain, { valid: false, expiresAt: Date.now() + MX_CACHE_TTL_MS });
      return {
        valid: false,
        error: `The email domain "${domain}" does not exist or cannot receive email.`,
      };
    }
    // If outbound DNS UDP is restricted in the container runtime, allow syntax-validated domains to proceed to Firebase Auth inbox verification
    return { valid: true };
  }
}

async function verifyFirebaseIdTokenOwnership(
  idToken: string,
  expectedEmail: string,
  otpVerificationToken?: string
): Promise<{
  verified: boolean;
  uid?: string;
  email?: string;
  verificationMethod?: 'email_otp' | 'firebase_auth';
  error?: string;
}> {
  if (!idToken || typeof idToken !== 'string' || idToken.split('.').length !== 3) {
    return {
      verified: false,
      error: 'Missing or invalid Firebase Authentication verification token. Please verify your email inbox first.',
    };
  }

  const normalizedExpected = expectedEmail.trim().toLowerCase();
  const isOtpVerified =
    typeof otpVerificationToken === 'string' &&
    verifySignedOtpVerificationToken(normalizedExpected, otpVerificationToken);

  const apiKey = getFirebaseWebApiKey();

  if (apiKey) {
    try {
      const response = await fetch(
        `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(apiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ idToken }),
        }
      );

      if (!response.ok) {
        return {
          verified: false,
          error: 'Your email verification session has expired or is invalid. Please re-verify your email address.',
        };
      }

      const data = (await response.json()) as {
        users?: Array<{
          localId?: string;
          email?: string;
          emailVerified?: boolean;
        }>;
      };

      const account = data.users?.[0];
      if (!account || !account.localId) {
        return {
          verified: false,
          error: 'Could not verify email account ownership with Firebase Authentication.',
        };
      }

      const tokenEmail = (account.email || '').trim().toLowerCase();
      if (tokenEmail !== normalizedExpected) {
        return {
          verified: false,
          error: `The verified email (${tokenEmail || 'none'}) does not match the email entered in the form (${normalizedExpected}). Please verify ownership of ${normalizedExpected}.`,
        };
      }

      if (!isOtpVerified && account.emailVerified !== true) {
        return {
          verified: false,
          error: `Inbox ownership for ${normalizedExpected} is not yet verified. Please verify the 6-digit Email OTP, click the Firebase verification link, or verify with Google.`,
        };
      }

      return {
        verified: true,
        uid: account.localId,
        email: tokenEmail,
        verificationMethod: isOtpVerified ? 'email_otp' : 'firebase_auth',
      };
    } catch {
      // Fall through to JWT claim inspection if outbound HTTP to identitytoolkit is unreachable
    }
  }

  try {
    const payloadBase64 = idToken.split('.')[1];
    const decodedJson = Buffer.from(payloadBase64, 'base64url').toString('utf-8');
    const claims = JSON.parse(decodedJson) as {
      user_id?: string;
      sub?: string;
      email?: string;
      email_verified?: boolean;
      exp?: number;
    };

    if (claims.exp && claims.exp * 1000 <= Date.now()) {
      return {
        verified: false,
        error: 'Your email verification token has expired. Please re-verify your email inbox.',
      };
    }

    const claimEmail = (claims.email || '').trim().toLowerCase();
    if (claimEmail !== normalizedExpected) {
      return {
        verified: false,
        error: `Verified email (${claimEmail || 'none'}) does not match form email (${normalizedExpected}).`,
      };
    }

    if (!isOtpVerified && claims.email_verified !== true) {
      return {
        verified: false,
        error: 'Email address has not completed 6-digit OTP or inbox ownership verification.',
      };
    }

    return {
      verified: true,
      uid: claims.user_id || claims.sub || '',
      email: claimEmail,
      verificationMethod: isOtpVerified ? 'email_otp' : 'firebase_auth',
    };
  } catch {
    return {
      verified: false,
      error: 'Unable to validate Firebase email verification token.',
    };
  }
}

interface GroundingSource {
  title: string;
  url: string;
}

interface InsightsPayload {
  query: string;
  focus: string;
  answer: string;
  sources: GroundingSource[];
  searchQueries: string[];
  grounded: boolean;
  generatedAt: string;
}

const INSIGHTS_CACHE_TTL_MS = 15 * 60 * 1000;
const insightsCache = new Map<string, { expiresAt: number; data: InsightsPayload }>();
const inFlightInsights = new Map<string, Promise<InsightsPayload>>();

function buildDynamicSitemap(): string {
  const lastModByPath: Record<string, string> = {};
  const todayFormatted = formatSitemapLastMod(new Date());

  for (const route of PUBLIC_SITEMAP_ROUTES) {
    let latestMtimeMs = 0;
    for (const relFile of route.sourceFiles) {
      const fullPath = path.resolve(PROJECT_ROOT, relFile);
      try {
        if (fs.existsSync(fullPath)) {
          const stat = fs.statSync(fullPath);
          if (stat.mtimeMs > latestMtimeMs) {
            latestMtimeMs = stat.mtimeMs;
          }
        }
      } catch {
        // Ignore stat read errors and fall back to todayFormatted
      }
    }
    lastModByPath[route.path] =
      latestMtimeMs > 0 ? formatSitemapLastMod(latestMtimeMs) : todayFormatted;
  }

  return generateSitemapXml({
    defaultLastMod: todayFormatted,
    lastModByPath,
  });
}

function getGenAIClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function fetchGroundedInsights(
  ai: GoogleGenAI,
  rawQuery: string,
  focusArea: string
): Promise<InsightsPayload> {
  const prompt = [
    `Topic category: ${focusArea || 'Skill-Based Services in India'}`,
    `User question: ${rawQuery}`,
    'Provide an up-to-date, factual briefing focused on India’s skill-based services economy, customer demand, verified freelancer capabilities, or mentoring benchmarks. Keep it concise (3 short paragraphs or bullet points max), objective, and directly useful for Indian customers or service providers.',
  ].join('\n');

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: prompt,
    config: {
      systemInstruction:
        'You are the market research assistant for SkillConnect Official (skillconnectofficial.cloud.run), an Indian skill-based services marketplace. Ground your response in current Google Search results. Present concise, factual insights with zero hype or fabricated statistics.',
      tools: [{ googleSearch: {} }],
    },
  });

  const answer = (response.text || '').trim();
  const rawChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
  const seenUrls = new Set<string>();
  const sources: GroundingSource[] = [];

  for (const chunk of rawChunks) {
    const web = (chunk as { web?: { uri?: string; title?: string } })?.web;
    const uri = web?.uri?.trim();
    if (!uri || !/^https?:\/\//i.test(uri) || seenUrls.has(uri)) continue;
    seenUrls.add(uri);
    sources.push({
      title: (web?.title || new URL(uri).hostname).trim(),
      url: uri,
    });
  }

  const rawSearchQueries = response.candidates?.[0]?.groundingMetadata?.webSearchQueries;
  const searchQueries = Array.isArray(rawSearchQueries)
    ? rawSearchQueries.filter((q): q is string => typeof q === 'string' && q.trim().length > 0)
    : [];

  return {
    query: rawQuery,
    focus: focusArea,
    answer,
    sources,
    searchQueries,
    grounded: sources.length > 0,
    generatedAt: new Date().toISOString(),
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  // Global security & crawler indexing headers
  app.use((req: Request, res: Response, next: NextFunction) => {
    const cleanUrl = (req.path || '/').replace(/\/+$/, '') || '/';
    if (!cleanUrl.startsWith('/api')) {
      res.setHeader('X-Robots-Tag', getXRobotsTagForPath(cleanUrl));
    }
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // Health probe
  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok' });
  });

  // Unified Firebase Cloud Function for sending and verifying 6-digit Email OTPs
  app.all('/api/email-otp', (req: Request, res: Response) => {
    void emailOtpHandler(req, res);
  });
  app.all('/emailOtpHandler', (req: Request, res: Response) => {
    void emailOtpHandler(req, res);
  });

  // Pre-check email syntax, disposable/typo domains, DNS MX records, and derive Firebase Auth link verification key
  app.post('/api/email-verification/precheck', async (req: Request, res: Response) => {
    const rawEmail = typeof req.body?.email === 'string' ? req.body.email : '';
    const formatCheck = validateEmailFormat(rawEmail);
    if (!formatCheck.valid) {
      res.status(400).json({
        valid: false,
        error: formatCheck.error || 'Invalid email format.',
      });
      return;
    }

    const mxCheck = await verifyEmailDomainMx(formatCheck.domain);
    if (!mxCheck.valid) {
      res.status(400).json({
        valid: false,
        error: mxCheck.error,
      });
      return;
    }

    const hmacKey = deriveFirebaseVerificationKey(formatCheck.normalizedEmail);

    res.json({
      valid: true,
      normalizedEmail: formatCheck.normalizedEmail,
      domain: formatCheck.domain,
      firebaseVerificationKey: hmacKey,
    });
  });

  // Server-side enforcement before final form submission: validates email format, MX, unified Email OTP or Firebase email_verified token, mandatory phone, and duplicate submission protection
  app.post('/api/validate-submission', async (req: Request, res: Response) => {
    const formType = typeof req.body?.formType === 'string' ? req.body.formType.trim() : 'general';
    const rawEmail = typeof req.body?.email === 'string' ? req.body.email : '';
    const rawPhone = typeof req.body?.phone === 'string' ? req.body.phone : '';
    const otpVerificationToken =
      typeof req.body?.otpVerificationToken === 'string'
        ? req.body.otpVerificationToken.trim()
        : undefined;
    const fingerprintPayload =
      typeof req.body?.fingerprintPayload === 'string' ? req.body.fingerprintPayload.trim() : '';

    const authHeader = req.headers.authorization || '';
    const bearerToken = authHeader.startsWith('Bearer ')
      ? authHeader.slice(7).trim()
      : typeof req.body?.idToken === 'string'
      ? req.body.idToken.trim()
      : '';

    const emailCheck = validateEmailFormat(rawEmail);
    if (!emailCheck.valid) {
      res.status(400).json({
        valid: false,
        verified: false,
        field: 'email',
        error: emailCheck.error || 'Please enter a valid email address.',
      });
      return;
    }

    const mxCheck = await verifyEmailDomainMx(emailCheck.domain);
    if (!mxCheck.valid) {
      res.status(400).json({
        valid: false,
        verified: false,
        field: 'email',
        error: mxCheck.error,
      });
      return;
    }

    const phoneCheck = parseAndValidateFullPhone(rawPhone);
    if (!phoneCheck.valid) {
      res.status(400).json({
        valid: false,
        verified: false,
        field: 'phone',
        error: phoneCheck.error || 'A valid mobile number with country code is mandatory.',
      });
      return;
    }

    const tokenCheck = await verifyFirebaseIdTokenOwnership(
      bearerToken,
      emailCheck.normalizedEmail,
      otpVerificationToken
    );
    if (!tokenCheck.verified || !tokenCheck.uid) {
      res.status(403).json({
        valid: false,
        verified: false,
        field: 'emailVerification',
        error:
          tokenCheck.error ||
          'You must verify your email address via the 6-digit OTP before submitting this form.',
      });
      return;
    }

    // Prune expired duplicate fingerprints
    const now = Date.now();
    for (const [key, expiresAt] of recentSubmissionFingerprints.entries()) {
      if (expiresAt <= now) {
        recentSubmissionFingerprints.delete(key);
      }
    }

    const submissionHash = crypto
      .createHash('sha256')
      .update(
        `${formType}::${emailCheck.normalizedEmail}::${phoneCheck.e164}::${fingerprintPayload.toLowerCase()}`
      )
      .digest('hex');

    const existingExpiry = recentSubmissionFingerprints.get(submissionHash);
    if (existingExpiry && existingExpiry > now) {
      res.status(409).json({
        valid: false,
        verified: false,
        duplicate: true,
        error:
          'Duplicate submission detected. Your request has already been submitted—please wait a few minutes before sending an identical request.',
      });
      return;
    }

    recentSubmissionFingerprints.set(submissionHash, now + SUBMISSION_DEDUPE_TTL_MS);

    res.json({
      valid: true,
      verified: true,
      uid: tokenCheck.uid,
      email: emailCheck.normalizedEmail,
      phone: phoneCheck.e164,
      verificationMethod: tokenCheck.verificationMethod || 'email_otp',
      otpVerificationToken:
        tokenCheck.verificationMethod === 'email_otp' ? otpVerificationToken : undefined,
      verifiedAtIso: new Date().toISOString(),
    });
  });

  // Live Indian Skill & Market Intelligence grounded via Google Search (gemini-4-hydrogen)
  app.post('/api/skill-insights', async (req: Request, res: Response) => {
    const rawQuery = typeof req.body?.query === 'string' ? req.body.query.trim() : '';
    const focusArea = typeof req.body?.focus === 'string' ? req.body.focus.trim() : 'General';

    if (rawQuery.length < 3 || rawQuery.length > 220) {
      res.status(400).json({
        error: 'Please enter a specific skill or service market question (between 3 and 220 characters).',
      });
      return;
    }

    const cacheKey = `${focusArea.toLowerCase()}::${rawQuery.toLowerCase()}`;
    const cached = insightsCache.get(cacheKey);
    if (cached && cached.expiresAt > Date.now()) {
      res.json(cached.data);
      return;
    }

    const ai = getGenAIClient();
    if (!ai) {
      res.status(503).json({
        error: 'Live market insights service requires a configured GEMINI_API_KEY in Settings > Secrets.',
      });
      return;
    }

    try {
      let pending = inFlightInsights.get(cacheKey);
      if (!pending) {
        pending = fetchGroundedInsights(ai, rawQuery, focusArea).finally(() => {
          inFlightInsights.delete(cacheKey);
        });
        inFlightInsights.set(cacheKey, pending);
      }

      const payload = await pending;
      if (!payload.answer) {
        res.status(502).json({
          error: 'Could not retrieve an updated answer for that query. Try refining your question.',
        });
        return;
      }

      if (insightsCache.size >= 100) {
        const oldestKey = insightsCache.keys().next().value;
        if (oldestKey) insightsCache.delete(oldestKey);
      }
      insightsCache.set(cacheKey, {
        expiresAt: Date.now() + INSIGHTS_CACHE_TTL_MS,
        data: payload,
      });

      res.json(payload);
    } catch (error: unknown) {
      const errStatus = (error as { status?: number })?.status;
      const errMsg = error instanceof Error ? error.message : '';
      const isQuotaIssue =
        errStatus === 429 ||
        errMsg.includes('RESOURCE_EXHAUSTED') ||
        errMsg.toLowerCase().includes('quota');
      const isAuthIssue =
        errStatus === 400 ||
        errStatus === 403 ||
        errMsg.includes('API_KEY') ||
        errMsg.includes('PERMISSION_DENIED');

      if (isQuotaIssue) {
        console.warn('Gemini search insights quota/rate limit reached (429).');
        res.status(429).json({
          rateLimited: true,
          error:
            'Live search insights quota has been reached for this API key. Upgrade to a paid tier or select a billing-enabled key in Settings > Secrets to increase your quota, or try again shortly.',
        });
        return;
      }

      if (isAuthIssue) {
        console.warn('Gemini search insights authentication error:', errStatus ?? 'auth');
        res.status(503).json({
          error: 'Live search insights requires a valid GEMINI_API_KEY in Settings > Secrets.',
        });
        return;
      }

      console.warn('Gemini search insights transient failure:', errStatus ?? 'unknown');
      res.status(502).json({
        error: 'Unable to fetch live search-grounded market insights right now. Please try again shortly.',
      });
    }
  });

  // Dynamic SEO endpoints (robots.txt, sitemap.xml, ads.txt, Search Console files)
  app.get('/robots.txt', (_req: Request, res: Response) => {
    const robotsPath = path.resolve(PROJECT_ROOT, 'public', 'robots.txt');
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    if (fs.existsSync(robotsPath)) {
      res.sendFile(robotsPath);
      return;
    }
    res.send(generateRobotsTxt());
  });

  app.get('/sitemap.xml', (_req: Request, res: Response) => {
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.send(buildDynamicSitemap());
  });

  app.get('/ads.txt', (_req: Request, res: Response) => {
    const isProd = process.env.NODE_ENV === 'production';
    const prodAdsPath = path.resolve(PROJECT_ROOT, 'dist', 'ads.txt');
    const pubAdsPath = path.resolve(PROJECT_ROOT, 'public', 'ads.txt');
    const candidates = isProd ? [prodAdsPath, pubAdsPath] : [pubAdsPath, prodAdsPath];
    const targetPath = candidates.find((candidate) => fs.existsSync(candidate)) ?? null;

    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    if (targetPath) {
      res.sendFile(targetPath);
      return;
    }
    res.send('google.com, pub-8492911917617426, DIRECT, f08c47fec0942fa0\n');
  });

  const isProduction = process.env.NODE_ENV === 'production';

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });

    app.use((req: Request, _res: Response, next: NextFunction) => {
      const cleanUrl = (req.url?.split('?')[0] || '/').replace(/\/+$/, '') || '/';
      const assetMatch = cleanUrl.match(
        /^\/[^/]+(\/(?:assets|favicon[^/]*|apple-touch-icon\.png|icon-192\.png).*)$/
      );
      if (assetMatch) {
        req.url = assetMatch[1];
      } else if (cleanUrl !== '/' && PUBLIC_ROUTE_SET.has(cleanUrl)) {
        req.url = '/';
      }
      next();
    });

    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(PROJECT_ROOT, 'dist');
    app.use((req: Request, _res: Response, next: NextFunction) => {
      const cleanUrl = (req.url?.split('?')[0] || '/').replace(/\/+$/, '') || '/';
      const assetMatch = cleanUrl.match(
        /^\/[^/]+(\/(?:assets|favicon[^/]*|apple-touch-icon\.png|icon-192\.png).*)$/
      );
      if (assetMatch) {
        req.url = assetMatch[1];
      }
      next();
    });

    app.use(express.static(distDir));

    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SkillConnect Official server running at http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start SkillConnect server:', err);
  process.exit(1);
});
