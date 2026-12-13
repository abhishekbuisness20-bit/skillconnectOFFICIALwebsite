import type { Request, Response } from 'express';
import {
  handleUnifiedEmailOtpRequest,
  type EmailOtpAction,
  type EmailOtpRequestPayload,
} from '../../src/server/emailOtpEngine.ts';

/**
 * Unified Firebase Cloud Function (`emailOtpHandler`) for sending and verifying
 * 6-digit Email OTP codes across all SkillConnect Official forms.
 *
 * Supports both:
 * 1. Firebase Callable Function protocol (`{ data: { action: 'sendOtp' | 'verifyOtp', ... } }`)
 * 2. Direct HTTP POST JSON requests (`{ action: 'sendOtp' | 'verifyOtp', email, otp, challengeId, formType }`)
 */
export async function emailOtpHandler(req: Request, res: Response): Promise<void> {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    res.status(204).send('');
    return;
  }

  if (req.method !== 'POST') {
    res.status(405).json({
      success: false,
      error: 'Method Not Allowed. Use POST with action "sendOtp" or "verifyOtp".',
    });
    return;
  }

  // Unwrap Firebase httpsCallable envelope (`req.body.data`) if invoked via Firebase Functions SDK
  const isCallableEnvelope =
    req.body &&
    typeof req.body === 'object' &&
    'data' in req.body &&
    req.body.data &&
    typeof req.body.data === 'object';

  const rawBody = isCallableEnvelope
    ? (req.body.data as Record<string, unknown>)
    : ((req.body || {}) as Record<string, unknown>);

  const payload: EmailOtpRequestPayload = {
    action: (rawBody.action as EmailOtpAction) || 'sendOtp',
    email: typeof rawBody.email === 'string' ? rawBody.email : '',
    formType: typeof rawBody.formType === 'string' ? rawBody.formType : 'general_form',
    otp: typeof rawBody.otp === 'string' ? rawBody.otp : undefined,
    challengeId: typeof rawBody.challengeId === 'string' ? rawBody.challengeId : undefined,
    clientIp: req.ip || undefined,
  };

  const result = await handleUnifiedEmailOtpRequest(payload);

  if (isCallableEnvelope) {
    // Firebase httpsCallable expects `{ result: ... }` on 200 or `{ error: { status, message } }`
    if (result.status >= 200 && result.status < 300) {
      res.status(200).json({ result: result.body });
    } else {
      res.status(result.status).json({
        error: {
          status: result.status === 429 ? 'RESOURCE_EXHAUSTED' : 'INVALID_ARGUMENT',
          message: result.body.error || 'OTP verification failed.',
          details: result.body,
        },
      });
    }
    return;
  }

  res.status(result.status).json(result.body);
}
