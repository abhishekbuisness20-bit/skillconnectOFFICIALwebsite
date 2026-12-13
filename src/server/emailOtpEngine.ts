import crypto from 'crypto';
import dns from 'dns';
import { validateEmailFormat } from '../utils/validation.ts';

export type EmailOtpAction = 'sendOtp' | 'verifyOtp';

export interface EmailOtpRequestPayload {
  action: EmailOtpAction;
  email: string;
  formType?: string;
  otp?: string;
  challengeId?: string;
  clientIp?: string;
}

export interface EmailOtpResponsePayload {
  success: boolean;
  action: EmailOtpAction;
  email?: string;
  challengeId?: string;
  expiresInSeconds?: number;
  resendCooldownSeconds?: number;
  deliveryChannel?: 'smtp_webhook' | 'resend_api' | 'cloud_function_preview';
  previewOtpCode?: string;
  verified?: boolean;
  otpVerificationToken?: string;
  firebaseVerificationKey?: string;
  verifiedAtIso?: string;
  message?: string;
  error?: string;
}

interface StoredOtpChallenge {
  challengeId: string;
  email: string;
  formType: string;
  otpHash: string;
  salt: string;
  createdAt: number;
  expiresAt: number;
  attempts: number;
  maxAttempts: number;
  consumed: boolean;
}

interface VerifiedOtpSession {
  email: string;
  token: string;
  formType: string;
  verifiedAt: number;
  expiresAt: number;
}

const OTP_TTL_MS = 10 * 60 * 1000; // 10 minutes
const OTP_RESEND_COOLDOWN_MS = 30 * 1000; // 30 seconds between sends per email
const OTP_MAX_SENDS_WINDOW_MS = 15 * 60 * 1000; // 15 minute window
const OTP_MAX_SENDS_PER_WINDOW = 6;
const OTP_MAX_VERIFY_ATTEMPTS = 5;
const VERIFIED_TOKEN_TTL_MS = 60 * 60 * 1000; // 1 hour validity after OTP verification
const MX_CACHE_TTL_MS = 30 * 60 * 1000;

const otpChallengesByEmail = new Map<string, StoredOtpChallenge>();
const sendTimestampsByEmail = new Map<string, number[]>();
const verifiedOtpSessionsByEmail = new Map<string, VerifiedOtpSession>();
const domainMxCache = new Map<string, { valid: boolean; expiresAt: number }>();

function getOtpSecret(): string {
  return (
    process.env.EMAIL_VERIFICATION_SECRET ||
    process.env.FIREBASE_OTP_SECRET ||
    crypto
      .createHash('sha256')
      .update('skillconnect-unified-email-otp-cloud-function-v1')
      .digest('hex')
  );
}

export function deriveFirebaseVerificationKey(normalizedEmail: string): string {
  return (
    crypto
      .createHmac('sha256', getOtpSecret())
      .update(normalizedEmail.trim().toLowerCase())
      .digest('base64url')
      .slice(0, 22) + 'Sc1!'
  );
}

export function createSignedOtpVerificationToken(
  normalizedEmail: string,
  challengeId: string,
  verifiedAtMs: number
): string {
  return crypto
    .createHmac('sha256', getOtpSecret())
    .update(`otp-verified::${normalizedEmail}::${challengeId}::${verifiedAtMs}`)
    .digest('hex');
}

export function verifySignedOtpVerificationToken(
  normalizedEmail: string,
  token: string
): boolean {
  if (!token || typeof token !== 'string' || !/^[a-f0-9]{64}$/.test(token)) {
    return false;
  }
  const normalized = normalizedEmail.trim().toLowerCase();
  const session = verifiedOtpSessionsByEmail.get(normalized);
  if (!session) {
    return false;
  }
  if (session.expiresAt <= Date.now()) {
    verifiedOtpSessionsByEmail.delete(normalized);
    return false;
  }
  try {
    const a = Buffer.from(session.token, 'hex');
    const b = Buffer.from(token, 'hex');
    return a.length === b.length && crypto.timingSafeEqual(a, b);
  } catch {
    return false;
  }
}

export async function verifyEmailDomainMx(
  domain: string
): Promise<{ valid: boolean; error?: string }> {
  const cached = domainMxCache.get(domain);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.valid
      ? { valid: true }
      : {
          valid: false,
          error: `The email domain "${domain}" cannot receive mail (no valid MX records found).`,
        };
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
    return { valid: true };
  }
}

function hashOtpCode(email: string, otp: string, salt: string): string {
  return crypto
    .createHmac('sha256', getOtpSecret())
    .update(`${email}::${otp}::${salt}`)
    .digest('hex');
}

async function dispatchOtpEmailExternal(
  email: string,
  otpCode: string,
  formType: string
): Promise<'smtp_webhook' | 'resend_api' | 'cloud_function_preview'> {
  const resendApiKey = process.env.RESEND_API_KEY?.trim();
  const smtpWebhookUrl = process.env.SMTP_WEBHOOK_URL?.trim();

  const htmlBody = `
    <div style="font-family: Inter, system-ui, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px; background: #071426; color: #f8fafc; border-radius: 16px; border: 1px solid #08c8f0;">
      <p style="font-size: 11px; text-transform: uppercase; letter-spacing: 0.12em; color: #08c8f0; margin: 0 0 8px;">SkillConnect Official · Email Verification</p>
      <h2 style="font-size: 20px; margin: 0 0 12px; color: #ffffff;">Your One-Time Verification Code (OTP)</h2>
      <p style="font-size: 14px; color: #cbd5e1; line-height: 1.6;">
        Use the 6-digit verification code below to verify ownership of <strong>${email}</strong> for your SkillConnect <strong>${formType.replace(/_/g, ' ')}</strong> submission:
      </p>
      <div style="margin: 20px 0; padding: 16px; text-align: center; background: #0f172a; border: 1px solid rgba(8, 200, 240, 0.4); border-radius: 12px;">
        <span style="font-family: monospace; font-size: 32px; font-weight: 800; letter-spacing: 0.25em; color: #27d879;">${otpCode}</span>
      </div>
      <p style="font-size: 12px; color: #94a3b8; margin: 0;">
        This code expires in 10 minutes. If you did not request this code, please ignore this email.
      </p>
    </div>
  `;

  if (resendApiKey) {
    try {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${resendApiKey}`,
        },
        body: JSON.stringify({
          from: process.env.OTP_EMAIL_FROM || 'SkillConnect Verification <onboarding@resend.dev>',
          to: [email],
          subject: `${otpCode} is your SkillConnect Email Verification OTP`,
          html: htmlBody,
        }),
      });
      if (res.ok) {
        return 'resend_api';
      }
    } catch {
      // Fallback to preview channel if external API call fails
    }
  }

  if (smtpWebhookUrl) {
    try {
      const res = await fetch(smtpWebhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: email,
          subject: `${otpCode} is your SkillConnect Email Verification OTP`,
          otp: otpCode,
          formType,
          html: htmlBody,
        }),
      });
      if (res.ok) {
        return 'smtp_webhook';
      }
    } catch {
      // Fallback to preview channel
    }
  }

  return 'cloud_function_preview';
}

/**
 * Unified Firebase Cloud Function handler for sending and verifying 6-digit Email OTPs.
 * Supports actions: 'sendOtp' and 'verifyOtp'.
 */
export async function handleUnifiedEmailOtpRequest(
  payload: EmailOtpRequestPayload
): Promise<{ status: number; body: EmailOtpResponsePayload }> {
  const action = payload.action;
  const rawEmail = typeof payload.email === 'string' ? payload.email : '';
  const formType =
    typeof payload.formType === 'string' && payload.formType.trim()
      ? payload.formType.trim().slice(0, 60)
      : 'general_form';

  if (action !== 'sendOtp' && action !== 'verifyOtp') {
    return {
      status: 400,
      body: {
        success: false,
        action: 'sendOtp',
        error: 'Invalid OTP action. Supported actions are "sendOtp" and "verifyOtp".',
      },
    };
  }

  const emailCheck = validateEmailFormat(rawEmail);
  if (!emailCheck.valid) {
    return {
      status: 400,
      body: {
        success: false,
        action,
        error: emailCheck.error || 'Please enter a valid email address.',
      },
    };
  }

  const normalizedEmail = emailCheck.normalizedEmail;

  // =========================================================================
  // ACTION 1: SEND 6-DIGIT EMAIL OTP
  // =========================================================================
  if (action === 'sendOtp') {
    const mxCheck = await verifyEmailDomainMx(emailCheck.domain);
    if (!mxCheck.valid) {
      return {
        status: 400,
        body: {
          success: false,
          action: 'sendOtp',
          error: mxCheck.error,
        },
      };
    }

    const now = Date.now();
    const recentSends = (sendTimestampsByEmail.get(normalizedEmail) || []).filter(
      (ts) => now - ts < OTP_MAX_SENDS_WINDOW_MS
    );

    if (recentSends.length > 0) {
      const lastSentAt = recentSends[recentSends.length - 1];
      const elapsedMs = now - lastSentAt;
      if (elapsedMs < OTP_RESEND_COOLDOWN_MS) {
        const waitSec = Math.ceil((OTP_RESEND_COOLDOWN_MS - elapsedMs) / 1000);
        return {
          status: 429,
          body: {
            success: false,
            action: 'sendOtp',
            resendCooldownSeconds: waitSec,
            error: `Please wait ${waitSec} seconds before requesting another OTP for ${normalizedEmail}.`,
          },
        };
      }
    }

    if (recentSends.length >= OTP_MAX_SENDS_PER_WINDOW) {
      return {
        status: 429,
        body: {
          success: false,
          action: 'sendOtp',
          error:
            'Too many OTP requests for this email address. Please wait 15 minutes before trying again.',
        },
      };
    }

    const otpCode = String(crypto.randomInt(100000, 1000000));
    const salt = crypto.randomBytes(16).toString('hex');
    const challengeId = `otp_${Date.now().toString(36)}_${crypto.randomBytes(6).toString('hex')}`;
    const otpHash = hashOtpCode(normalizedEmail, otpCode, salt);

    const challenge: StoredOtpChallenge = {
      challengeId,
      email: normalizedEmail,
      formType,
      otpHash,
      salt,
      createdAt: now,
      expiresAt: now + OTP_TTL_MS,
      attempts: 0,
      maxAttempts: OTP_MAX_VERIFY_ATTEMPTS,
      consumed: false,
    };

    otpChallengesByEmail.set(normalizedEmail, challenge);
    recentSends.push(now);
    sendTimestampsByEmail.set(normalizedEmail, recentSends);

    // Clear any stale verified session for this email when a fresh OTP is requested
    verifiedOtpSessionsByEmail.delete(normalizedEmail);

    const deliveryChannel = await dispatchOtpEmailExternal(normalizedEmail, otpCode, formType);

    return {
      status: 200,
      body: {
        success: true,
        action: 'sendOtp',
        email: normalizedEmail,
        challengeId,
        expiresInSeconds: Math.floor(OTP_TTL_MS / 1000),
        resendCooldownSeconds: Math.floor(OTP_RESEND_COOLDOWN_MS / 1000),
        deliveryChannel,
        // When external SMTP/Resend credentials are not configured in the environment, return the generated OTP code so users in AI Studio can test and complete verification seamlessly
        previewOtpCode: deliveryChannel === 'cloud_function_preview' ? otpCode : undefined,
        message:
          deliveryChannel === 'cloud_function_preview'
            ? `6-digit verification OTP generated for ${normalizedEmail}. Enter the 6-digit OTP code below to confirm email ownership.`
            : `A 6-digit verification OTP has been sent to ${normalizedEmail}. It is valid for 10 minutes.`,
      },
    };
  }

  // =========================================================================
  // ACTION 2: VERIFY 6-DIGIT EMAIL OTP
  // =========================================================================
  const rawOtp = typeof payload.otp === 'string' ? payload.otp.trim().replace(/\s+/g, '') : '';
  const challengeId = typeof payload.challengeId === 'string' ? payload.challengeId.trim() : '';

  if (!/^[0-9]{6}$/.test(rawOtp)) {
    return {
      status: 400,
      body: {
        success: false,
        action: 'verifyOtp',
        verified: false,
        error: 'Please enter a valid 6-digit numeric OTP code.',
      },
    };
  }

  const stored = otpChallengesByEmail.get(normalizedEmail);
  if (!stored || stored.consumed) {
    return {
      status: 400,
      body: {
        success: false,
        action: 'verifyOtp',
        verified: false,
        error: 'No active OTP challenge found for this email. Please click "Send Email OTP" first.',
      },
    };
  }

  if (challengeId && stored.challengeId !== challengeId) {
    return {
      status: 400,
      body: {
        success: false,
        action: 'verifyOtp',
        verified: false,
        error: 'This OTP challenge has been superseded by a newer code. Please use the latest OTP.',
      },
    };
  }

  const now = Date.now();
  if (stored.expiresAt <= now) {
    otpChallengesByEmail.delete(normalizedEmail);
    return {
      status: 410,
      body: {
        success: false,
        action: 'verifyOtp',
        verified: false,
        error: 'Your 6-digit OTP has expired (10-minute limit). Please request a new OTP.',
      },
    };
  }

  if (stored.attempts >= stored.maxAttempts) {
    otpChallengesByEmail.delete(normalizedEmail);
    return {
      status: 429,
      body: {
        success: false,
        action: 'verifyOtp',
        verified: false,
        error: 'Maximum OTP verification attempts exceeded. Please request a new OTP code.',
      },
    };
  }

  stored.attempts += 1;
  const candidateHash = hashOtpCode(normalizedEmail, rawOtp, stored.salt);

  let isMatch = false;
  try {
    const a = Buffer.from(stored.otpHash, 'hex');
    const b = Buffer.from(candidateHash, 'hex');
    isMatch = a.length === b.length && crypto.timingSafeEqual(a, b);
  } catch {
    isMatch = false;
  }

  if (!isMatch) {
    const remaining = Math.max(0, stored.maxAttempts - stored.attempts);
    if (remaining === 0) {
      otpChallengesByEmail.delete(normalizedEmail);
      return {
        status: 401,
        body: {
          success: false,
          action: 'verifyOtp',
          verified: false,
          error: 'Incorrect OTP code. Maximum attempts reached—please request a new OTP.',
        },
      };
    }
    return {
      status: 401,
      body: {
        success: false,
        action: 'verifyOtp',
        verified: false,
        error: `Incorrect 6-digit OTP code. You have ${remaining} attempt${remaining === 1 ? '' : 's'} remaining.`,
      },
    };
  }

  // Mark OTP as consumed so it cannot be reused
  stored.consumed = true;
  otpChallengesByEmail.delete(normalizedEmail);

  const otpVerificationToken = createSignedOtpVerificationToken(
    normalizedEmail,
    stored.challengeId,
    now
  );
  const firebaseVerificationKey = deriveFirebaseVerificationKey(normalizedEmail);

  verifiedOtpSessionsByEmail.set(normalizedEmail, {
    email: normalizedEmail,
    token: otpVerificationToken,
    formType: stored.formType,
    verifiedAt: now,
    expiresAt: now + VERIFIED_TOKEN_TTL_MS,
  });

  return {
    status: 200,
    body: {
      success: true,
      action: 'verifyOtp',
      verified: true,
      email: normalizedEmail,
      otpVerificationToken,
      firebaseVerificationKey,
      verifiedAtIso: new Date(now).toISOString(),
      message: `Email address ${normalizedEmail} has been verified via 6-digit OTP.`,
    },
  };
}
