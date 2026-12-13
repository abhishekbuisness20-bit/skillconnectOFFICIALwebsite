import {
  auth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
} from '../lib/firebase';
import { validateEmailFormat } from '../utils/validation';

export type EmailOtpAction = 'sendOtp' | 'verifyOtp';

export interface UnifiedEmailOtpResponse {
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

export interface VerifiedEmailOtpSession {
  email: string;
  uid: string;
  otpVerificationToken: string;
  verifiedAtIso: string;
  verificationMethod: 'email_otp' | 'firebase_link' | 'google_oauth';
}

// In-memory store of verified email OTP tokens keyed by normalized email address
const verifiedOtpSessions = new Map<string, VerifiedEmailOtpSession>();

export function getVerifiedEmailOtpSession(rawEmail: string): VerifiedEmailOtpSession | null {
  const check = validateEmailFormat(rawEmail);
  if (!check.valid) return null;
  return verifiedOtpSessions.get(check.normalizedEmail) || null;
}

export function setVerifiedEmailOtpSession(session: VerifiedEmailOtpSession): void {
  verifiedOtpSessions.set(session.email.trim().toLowerCase(), session);
}

export function clearVerifiedEmailOtpSession(rawEmail?: string): void {
  if (!rawEmail) {
    verifiedOtpSessions.clear();
    return;
  }
  const normalized = rawEmail.trim().toLowerCase();
  verifiedOtpSessions.delete(normalized);
}

/**
 * Invokes the unified Firebase Cloud Function (`emailOtpHandler` / `/api/email-otp`)
 * for sending or verifying 6-digit Email OTP codes.
 */
export async function invokeUnifiedEmailOtpFunction(payload: {
  action: EmailOtpAction;
  email: string;
  formType?: string;
  otp?: string;
  challengeId?: string;
}): Promise<UnifiedEmailOtpResponse> {
  const response = await fetch('/api/email-otp', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  const data = (await response.json().catch(() => ({}))) as UnifiedEmailOtpResponse;
  if (!response.ok || !data.success) {
    throw new Error(data.error || 'Email OTP operation failed. Please try again.');
  }
  return data;
}

/**
 * Step 1: Request a 6-digit Email OTP from the unified Firebase Cloud Function
 */
export async function sendEmailOtpCode(params: {
  email: string;
  formType?: string;
}): Promise<UnifiedEmailOtpResponse> {
  const format = validateEmailFormat(params.email);
  if (!format.valid) {
    throw new Error(format.error || 'Please enter a valid email address.');
  }

  return invokeUnifiedEmailOtpFunction({
    action: 'sendOtp',
    email: format.normalizedEmail,
    formType: params.formType || 'general_form',
  });
}

/**
 * Step 2: Verify the 6-digit Email OTP via the unified Firebase Cloud Function
 * and synchronize the authenticated Firebase session for Firestore security rules.
 */
export async function verifyEmailOtpCode(params: {
  email: string;
  otp: string;
  challengeId?: string;
  formType?: string;
}): Promise<VerifiedEmailOtpSession> {
  const format = validateEmailFormat(params.email);
  if (!format.valid) {
    throw new Error(format.error || 'Please enter a valid email address.');
  }

  const normalizedEmail = format.normalizedEmail;
  const cleanOtp = params.otp.trim().replace(/\s+/g, '');

  const result = await invokeUnifiedEmailOtpFunction({
    action: 'verifyOtp',
    email: normalizedEmail,
    otp: cleanOtp,
    challengeId: params.challengeId,
    formType: params.formType || 'general_form',
  });

  if (!result.verified || !result.otpVerificationToken) {
    throw new Error(result.error || 'OTP verification failed. Please check the 6-digit code.');
  }

  // Ensure the client has an authenticated Firebase Auth user matching `normalizedEmail`
  // so Firestore security rules (`isSignedIn()` and `request.auth.token.email == emailValue`) succeed.
  let activeUser = auth.currentUser;
  if (
    (!activeUser || activeUser.email?.trim().toLowerCase() !== normalizedEmail) &&
    result.firebaseVerificationKey
  ) {
    try {
      const cred = await createUserWithEmailAndPassword(
        auth,
        normalizedEmail,
        result.firebaseVerificationKey
      );
      activeUser = cred.user;
    } catch (authErr: any) {
      const code = String(authErr?.code || '');
      if (code === 'auth/email-already-in-use') {
        const signInCred = await signInWithEmailAndPassword(
          auth,
          normalizedEmail,
          result.firebaseVerificationKey
        );
        activeUser = signInCred.user;
      } else {
        throw new Error(
          authErr?.message ||
            'OTP was verified, but Firebase Authentication session setup could not complete.'
        );
      }
    }
  }

  if (!activeUser) {
    throw new Error('Could not establish authenticated Firebase session for verified OTP.');
  }

  await activeUser.getIdToken(true);

  const session: VerifiedEmailOtpSession = {
    email: normalizedEmail,
    uid: activeUser.uid,
    otpVerificationToken: result.otpVerificationToken,
    verifiedAtIso: result.verifiedAtIso || new Date().toISOString(),
    verificationMethod: 'email_otp',
  };

  setVerifiedEmailOtpSession(session);
  return session;
}
