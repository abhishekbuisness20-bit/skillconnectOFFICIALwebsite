import React, { useState, useEffect, useCallback } from 'react';
import {
  Mail,
  ShieldCheck,
  Send,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Lock,
  KeyRound,
  Sparkles,
} from 'lucide-react';
import {
  auth,
  GoogleAuthProvider,
  signInWithPopup,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendEmailVerification,
  onIdTokenChanged,
} from '../lib/firebase';
import { validateEmailFormat } from '../utils/validation';
import {
  sendEmailOtpCode,
  verifyEmailOtpCode,
  getVerifiedEmailOtpSession,
  setVerifiedEmailOtpSession,
  clearVerifiedEmailOtpSession,
} from '../services/emailOtpService';

interface EmailVerificationFieldProps {
  email: string;
  onEmailChange: (email: string) => void;
  onVerificationChange?: (
    verified: boolean,
    verifiedEmail: string | null,
    uid: string | null,
    otpToken?: string | null
  ) => void;
  formType?: string;
  label?: string;
  placeholder?: string;
  disabled?: boolean;
  externalError?: string | null;
  id?: string;
}

export const EmailVerificationField: React.FC<EmailVerificationFieldProps> = ({
  email,
  onEmailChange,
  onVerificationChange,
  formType = 'general_form',
  label = 'Email Address (6-Digit OTP Verification Required)',
  placeholder = 'you@example.com',
  disabled = false,
  externalError,
  id = 'verified-email-input',
}) => {
  const [touched, setTouched] = useState(false);

  // Unified Cloud Function 6-Digit OTP states
  const [sendingOtp, setSendingOtp] = useState(false);
  const [verifyingOtp, setVerifyingOtp] = useState(false);
  const [otpSentTo, setOtpSentTo] = useState<string | null>(null);
  const [challengeId, setChallengeId] = useState<string | null>(null);
  const [otpInput, setOtpInput] = useState('');
  const [previewOtpCode, setPreviewOtpCode] = useState<string | null>(null);
  const [otpExpiresIn, setOtpExpiresIn] = useState(0);
  const [resendCooldown, setResendCooldown] = useState(0);

  // Secondary Firebase Link / Google states
  const [sendingLink, setSendingLink] = useState(false);
  const [checkingStatus, setCheckingStatus] = useState(false);
  const [googleVerifying, setGoogleVerifying] = useState(false);
  const [linkSentTo, setLinkSentTo] = useState<string | null>(null);
  const [mismatchedGoogleEmail, setMismatchedGoogleEmail] = useState<string | null>(null);

  // Shared status & verification state
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [verifiedEmail, setVerifiedEmail] = useState<string | null>(null);
  const [verifiedUid, setVerifiedUid] = useState<string | null>(null);
  const [verifiedMethodLabel, setVerifiedMethodLabel] = useState<string>('6-Digit Email OTP');

  const formatResult = validateEmailFormat(email);
  const normalizedTarget = formatResult.normalizedEmail;

  const syncAuthVerificationState = useCallback(() => {
    if (!formatResult.valid) {
      setVerifiedEmail(null);
      setVerifiedUid(null);
      onVerificationChange?.(false, null, null, null);
      return false;
    }

    // 1. Check if verified via Unified Email OTP Cloud Function
    const otpSession = getVerifiedEmailOtpSession(normalizedTarget);
    const currentUser = auth.currentUser;

    if (
      otpSession &&
      otpSession.email === normalizedTarget &&
      currentUser &&
      currentUser.email?.trim().toLowerCase() === normalizedTarget
    ) {
      setVerifiedEmail(normalizedTarget);
      setVerifiedUid(currentUser.uid);
      setVerifiedMethodLabel('6-Digit Email OTP');
      onVerificationChange?.(
        true,
        normalizedTarget,
        currentUser.uid,
        otpSession.otpVerificationToken
      );
      return true;
    }

    // 2. Check if verified via Firebase Auth Email Link or Google OAuth
    if (
      currentUser &&
      currentUser.emailVerified &&
      currentUser.email &&
      currentUser.email.trim().toLowerCase() === normalizedTarget
    ) {
      setVerifiedEmail(normalizedTarget);
      setVerifiedUid(currentUser.uid);
      setVerifiedMethodLabel('Firebase Auth Inbox Verified');
      onVerificationChange?.(true, normalizedTarget, currentUser.uid, null);
      return true;
    }

    setVerifiedEmail(null);
    setVerifiedUid(null);
    onVerificationChange?.(false, null, null, null);
    return false;
  }, [normalizedTarget, formatResult.valid, onVerificationChange]);

  useEffect(() => {
    syncAuthVerificationState();
    const unsub = onIdTokenChanged(auth, () => {
      syncAuthVerificationState();
    });
    return () => unsub();
  }, [syncAuthVerificationState]);

  useEffect(() => {
    if (resendCooldown <= 0 && otpExpiresIn <= 0) return;
    const timer = setInterval(() => {
      setResendCooldown((prev) => (prev > 0 ? prev - 1 : 0));
      setOtpExpiresIn((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [resendCooldown, otpExpiresIn]);

  const isCurrentlyVerified =
    formatResult.valid &&
    Boolean(verifiedEmail) &&
    verifiedEmail === normalizedTarget;

  // =========================================================================
  // PRIMARY FLOW: Unified Firebase Cloud Function — Send 6-Digit Email OTP
  // =========================================================================
  const handleSendOtp = async () => {
    setTouched(true);
    setErrorMsg(null);
    setStatusMessage(null);
    setMismatchedGoogleEmail(null);

    if (!formatResult.valid) {
      setErrorMsg(formatResult.error || 'Please enter a valid email address first.');
      return;
    }

    setSendingOtp(true);
    try {
      const res = await sendEmailOtpCode({
        email: normalizedTarget,
        formType,
      });

      setOtpSentTo(normalizedTarget);
      setChallengeId(res.challengeId || null);
      setOtpInput('');
      setPreviewOtpCode(res.previewOtpCode || null);
      setOtpExpiresIn(res.expiresInSeconds || 600);
      setResendCooldown(res.resendCooldownSeconds || 30);
      setStatusMessage(
        res.message ||
          `6-digit verification OTP sent to ${normalizedTarget}. Enter the code below to verify ownership.`
      );
    } catch (err: any) {
      setErrorMsg(
        err?.message || 'Failed to send 6-digit Email OTP. Please check your email address.'
      );
    } finally {
      setSendingOtp(false);
    }
  };

  // =========================================================================
  // PRIMARY FLOW: Unified Firebase Cloud Function — Verify 6-Digit Email OTP
  // =========================================================================
  const handleVerifyOtp = async (overrideOtp?: string) => {
    setErrorMsg(null);
    setStatusMessage(null);

    const codeToVerify = (overrideOtp ?? otpInput).trim().replace(/\s+/g, '');
    if (!/^[0-9]{6}$/.test(codeToVerify)) {
      setErrorMsg('Please enter the 6-digit numeric OTP code.');
      return;
    }

    setVerifyingOtp(true);
    try {
      const session = await verifyEmailOtpCode({
        email: normalizedTarget,
        otp: codeToVerify,
        challengeId: challengeId || undefined,
        formType,
      });

      setVerifiedEmail(session.email);
      setVerifiedUid(session.uid);
      setVerifiedMethodLabel('6-Digit Email OTP');
      setPreviewOtpCode(null);
      setOtpSentTo(null);
      setOtpInput('');
      onVerificationChange?.(
        true,
        session.email,
        session.uid,
        session.otpVerificationToken
      );
      setStatusMessage(
        `Email address ${session.email} verified via 6-digit OTP. You can now submit the form.`
      );
    } catch (err: any) {
      setErrorMsg(
        err?.message || 'Invalid or expired OTP code. Please verify the 6-digit code and try again.'
      );
    } finally {
      setVerifyingOtp(false);
    }
  };

  // =========================================================================
  // SECONDARY FLOW: Firebase Email Verification Link
  // =========================================================================
  const handleSendVerificationLink = async () => {
    setTouched(true);
    setErrorMsg(null);
    setStatusMessage(null);
    setMismatchedGoogleEmail(null);

    if (!formatResult.valid) {
      setErrorMsg(formatResult.error || 'Please enter a valid email address first.');
      return;
    }

    setSendingLink(true);
    try {
      const precheckRes = await fetch('/api/email-verification/precheck', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: normalizedTarget }),
      });
      const precheckData = await precheckRes.json();

      if (!precheckRes.ok || !precheckData.valid) {
        setErrorMsg(
          precheckData.error ||
            'Email domain could not be verified for receiving mail. Please check your email address.'
        );
        setSendingLink(false);
        return;
      }

      const verificationKey: string = precheckData.firebaseVerificationKey;
      let activeUser = auth.currentUser;

      if (!activeUser || activeUser.email?.toLowerCase() !== normalizedTarget) {
        try {
          const cred = await createUserWithEmailAndPassword(
            auth,
            normalizedTarget,
            verificationKey
          );
          activeUser = cred.user;
        } catch (authErr: any) {
          const code = String(authErr?.code || '');
          if (code === 'auth/email-already-in-use') {
            try {
              const signInCred = await signInWithEmailAndPassword(
                auth,
                normalizedTarget,
                verificationKey
              );
              activeUser = signInCred.user;
            } catch {
              setErrorMsg(
                'This email is linked to an existing account. Please use the 6-Digit Email OTP button or Instant Verify with Google.'
              );
              setSendingLink(false);
              return;
            }
          } else {
            setErrorMsg(
              authErr?.message ||
                'Unable to initiate email link verification. Please use the 6-Digit Email OTP option.'
            );
            setSendingLink(false);
            return;
          }
        }
      }

      if (!activeUser) {
        setErrorMsg('Could not establish verification session. Please try again.');
        setSendingLink(false);
        return;
      }

      await activeUser.reload();
      if (activeUser.emailVerified) {
        await activeUser.getIdToken(true);
        syncAuthVerificationState();
        setStatusMessage(`Inbox ownership for ${normalizedTarget} is already verified.`);
        setSendingLink(false);
        return;
      }

      await sendEmailVerification(activeUser);
      setLinkSentTo(normalizedTarget);
      setResendCooldown(30);
      setStatusMessage(
        `Verification link sent to ${normalizedTarget}. Click the link in your email inbox and press "I Clicked the Link — Confirm".`
      );
    } catch (err: any) {
      setErrorMsg(
        err?.message || 'Failed to send verification link. Please use the 6-Digit Email OTP option.'
      );
    } finally {
      setSendingLink(false);
    }
  };

  const handleCheckVerificationStatus = async () => {
    setErrorMsg(null);
    setStatusMessage(null);
    setCheckingStatus(true);

    try {
      const currentUser = auth.currentUser;
      if (!currentUser || currentUser.email?.toLowerCase() !== normalizedTarget) {
        setErrorMsg('Your verification session expired. Please use the 6-Digit Email OTP button.');
        setCheckingStatus(false);
        return;
      }

      await currentUser.reload();
      if (currentUser.emailVerified) {
        await currentUser.getIdToken(true);
        syncAuthVerificationState();
        setStatusMessage(`Email ownership verified for ${normalizedTarget}. You may now submit.`);
      } else {
        setErrorMsg(
          `Inbox link click is still pending for ${normalizedTarget}. Or use the 6-Digit Email OTP option above for instant code verification.`
        );
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Could not refresh verification status.');
    } finally {
      setCheckingStatus(false);
    }
  };

  // =========================================================================
  // SECONDARY FLOW: Instant Google OAuth Verification
  // =========================================================================
  const handleGoogleInstantVerify = async () => {
    setTouched(true);
    setErrorMsg(null);
    setStatusMessage(null);
    setMismatchedGoogleEmail(null);
    setGoogleVerifying(true);

    try {
      const provider = new GoogleAuthProvider();
      if (formatResult.valid) {
        provider.setCustomParameters({ login_hint: normalizedTarget, prompt: 'select_account' });
      } else {
        provider.setCustomParameters({ prompt: 'select_account' });
      }

      const result = await signInWithPopup(auth, provider);
      const googleUser = result.user;
      const googleEmail = (googleUser.email || '').trim().toLowerCase();

      if (!googleEmail || !googleUser.emailVerified) {
        setErrorMsg('Google account did not return a verified email address.');
        setGoogleVerifying(false);
        return;
      }

      await googleUser.getIdToken(true);

      if (!email.trim() || googleEmail === normalizedTarget) {
        onEmailChange(googleEmail);
        setVerifiedEmail(googleEmail);
        setVerifiedUid(googleUser.uid);
        setVerifiedMethodLabel('Google Inbox Verified');
        setVerifiedEmailOtpSession({
          email: googleEmail,
          uid: googleUser.uid,
          otpVerificationToken: '',
          verifiedAtIso: new Date().toISOString(),
          verificationMethod: 'google_oauth',
        });
        onVerificationChange?.(true, googleEmail, googleUser.uid, null);
        setStatusMessage(`Verified inbox ownership via Google (${googleEmail}).`);
      } else {
        setMismatchedGoogleEmail(googleEmail);
        setErrorMsg(
          `You signed in with ${googleEmail}, which differs from "${email.trim()}". Use ${googleEmail} or verify ${normalizedTarget} via 6-Digit OTP.`
        );
      }
    } catch (err: any) {
      const code = String(err?.code || '');
      if (code === 'auth/popup-closed-by-user') {
        setErrorMsg('Google verification window was closed before completing verification.');
      } else {
        setErrorMsg(
          err?.message || 'Google verification could not complete. Use "Send 6-Digit Email OTP" instead.'
        );
      }
    } finally {
      setGoogleVerifying(false);
    }
  };

  const showFormatError =
    Boolean(externalError) || (touched && !formatResult.valid && email.trim().length > 0);

  const formatCountdown = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return (
    <div className="w-full space-y-2.5">
      <div className="flex items-center justify-between">
        <label
          htmlFor={id}
          className="block text-[11px] font-bold uppercase tracking-wider text-slate-400"
        >
          {label} <span className="text-rose-400">*</span>
        </label>
        {isCurrentlyVerified ? (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/40 text-[10px] font-bold uppercase tracking-wider text-emerald-300">
            <ShieldCheck className="w-3 h-3 text-emerald-400" />
            {verifiedMethodLabel}
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/30 text-[10px] font-semibold text-amber-300">
            <Lock className="w-2.5 h-2.5" />
            OTP Verification Required
          </span>
        )}
      </div>

      {/* Email Input + Inline Send OTP Button */}
      <div className="flex flex-col sm:flex-row gap-2">
        <div className="relative flex-1">
          <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            id={id}
            type="email"
            required
            disabled={disabled}
            value={email}
            onBlur={() => setTouched(true)}
            onChange={(e) => {
              const nextVal = e.target.value;
              onEmailChange(nextVal);
              setErrorMsg(null);
              setMismatchedGoogleEmail(null);
              if (verifiedEmail && nextVal.trim().toLowerCase() !== verifiedEmail) {
                clearVerifiedEmailOtpSession(verifiedEmail);
                setVerifiedEmail(null);
                setVerifiedUid(null);
                onVerificationChange?.(false, null, null, null);
              }
            }}
            placeholder={placeholder}
            className={`w-full pl-10 pr-10 py-3 rounded-xl bg-slate-950/90 border text-white placeholder-slate-600 text-sm focus:outline-none transition-colors disabled:opacity-60 ${
              showFormatError || errorMsg
                ? 'border-rose-500/60 focus:border-rose-400'
                : isCurrentlyVerified
                ? 'border-emerald-500/60 focus:border-emerald-400'
                : 'border-slate-800 focus:border-cyan-500/60'
            }`}
          />
          {isCurrentlyVerified && (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          )}
        </div>

        {!isCurrentlyVerified && (
          <button
            type="button"
            disabled={disabled || sendingOtp || !formatResult.valid || resendCooldown > 0}
            onClick={handleSendOtp}
            className="shrink-0 inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl bg-gradient-to-r from-[#08C8F0] to-[#27D879] text-[#071426] text-xs font-extrabold uppercase tracking-wider hover:brightness-110 transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer shadow-[0_0_16px_rgba(8,200,240,0.25)]"
          >
            {sendingOtp ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <KeyRound className="w-3.5 h-3.5" />
            )}
            <span>
              {resendCooldown > 0
                ? `Resend OTP (${resendCooldown}s)`
                : otpSentTo === normalizedTarget
                ? 'Resend 6-Digit OTP'
                : 'Send 6-Digit OTP'}
            </span>
          </button>
        )}
      </div>

      {/* Format Error */}
      {(externalError || (touched && !formatResult.valid)) && (
        <div className="flex items-start gap-1.5 text-xs text-rose-300">
          <AlertCircle className="w-3.5 h-3.5 text-rose-400 shrink-0 mt-0.5" />
          <span>{externalError || formatResult.error}</span>
        </div>
      )}

      {/* Unified Cloud Function 6-Digit OTP Verification Panel */}
      {!isCurrentlyVerified && (
        <div className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800 space-y-3">
          {otpSentTo === normalizedTarget ? (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-semibold text-cyan-300 flex items-center gap-1.5">
                  <KeyRound className="w-3.5 h-3.5 text-cyan-400" />
                  Enter 6-Digit Verification OTP for{' '}
                  <strong className="text-white">{normalizedTarget}</strong>
                </span>
                {otpExpiresIn > 0 && (
                  <span className="text-[11px] font-mono text-amber-300 bg-amber-500/10 border border-amber-500/25 px-2 py-0.5 rounded">
                    Expires in {formatCountdown(otpExpiresIn)}
                  </span>
                )}
              </div>

              {/* Cloud Function Live OTP Dispatch Preview Banner (when external SMTP relay is not configured) */}
              {previewOtpCode && (
                <div className="p-2.5 rounded-xl bg-cyan-950/50 border border-cyan-500/35 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs text-cyan-200">
                    <Sparkles className="w-4 h-4 text-cyan-400 shrink-0" />
                    <span>
                      Cloud Function OTP Code:{' '}
                      <strong className="font-mono text-sm tracking-widest text-[#27D879] bg-slate-950 px-2 py-0.5 rounded border border-[#27D879]/40">
                        {previewOtpCode}
                      </strong>
                    </span>
                  </div>
                  <button
                    type="button"
                    disabled={verifyingOtp}
                    onClick={() => {
                      setOtpInput(previewOtpCode);
                      void handleVerifyOtp(previewOtpCode);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-[#27D879]/20 hover:bg-[#27D879]/30 border border-[#27D879]/40 text-[#27D879] text-[11px] font-bold transition-colors cursor-pointer shrink-0"
                  >
                    Auto-Fill &amp; Verify OTP
                  </button>
                </div>
              )}

              {/* 6-Digit OTP Input & Verify Button */}
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  id={`${id}-otp-code`}
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={otpInput}
                  onChange={(e) => {
                    const digits = e.target.value.replace(/[^0-9]/g, '').slice(0, 6);
                    setOtpInput(digits);
                    setErrorMsg(null);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && otpInput.length === 6) {
                      e.preventDefault();
                      void handleVerifyOtp();
                    }
                  }}
                  placeholder="Enter 6-digit OTP (e.g. 482910)"
                  aria-label="6-Digit Email OTP Code"
                  className="flex-1 px-4 py-2.5 rounded-xl bg-slate-950 border border-cyan-500/40 text-white font-mono text-base tracking-[0.25em] placeholder:tracking-normal placeholder:font-sans placeholder:text-xs placeholder-slate-500 focus:outline-none focus:border-[#27D879]"
                />
                <button
                  type="button"
                  disabled={disabled || verifyingOtp || otpInput.length !== 6}
                  onClick={() => void handleVerifyOtp()}
                  className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs uppercase tracking-wider transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer flex items-center justify-center gap-1.5"
                >
                  {verifyingOtp ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Verifying OTP...</span>
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="w-4 h-4" />
                      <span>Verify OTP</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          ) : (
            <p className="text-[11px] text-slate-300 leading-relaxed">
              <strong className="text-cyan-400">Unified Email OTP Verification:</strong> Enter your email address and click{' '}
              <strong className="text-white">&quot;Send 6-Digit OTP&quot;</strong> to verify inbox ownership before final submission.
            </p>
          )}

          {/* Secondary Verification Methods (Google OAuth & Firebase Link) */}
          <div className="pt-2 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2">
            <span className="text-[10px] uppercase tracking-wider font-semibold text-slate-400">
              Or verify via:
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={disabled || googleVerifying}
                onClick={handleGoogleInstantVerify}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-[11px] font-semibold transition-all disabled:opacity-50 cursor-pointer"
              >
                {googleVerifying ? (
                  <Loader2 className="w-3 h-3 animate-spin text-cyan-400" />
                ) : (
                  <ShieldCheck className="w-3 h-3 text-cyan-400" />
                )}
                <span>Instant Verify with Google</span>
              </button>

              <button
                type="button"
                disabled={disabled || sendingLink || !formatResult.valid}
                onClick={handleSendVerificationLink}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-800/70 hover:bg-slate-800 border border-slate-700/80 text-slate-300 text-[11px] font-medium transition-all disabled:opacity-50 cursor-pointer"
              >
                {sendingLink ? (
                  <Loader2 className="w-3 h-3 animate-spin" />
                ) : (
                  <Send className="w-3 h-3" />
                )}
                <span>Send Inbox Link</span>
              </button>

              {linkSentTo === normalizedTarget && (
                <button
                  type="button"
                  disabled={disabled || checkingStatus}
                  onClick={handleCheckVerificationStatus}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 text-emerald-300 text-[11px] font-bold transition-all disabled:opacity-50 cursor-pointer"
                >
                  {checkingStatus ? (
                    <Loader2 className="w-3 h-3 animate-spin" />
                  ) : (
                    <RefreshCw className="w-3 h-3" />
                  )}
                  <span>I Clicked the Link — Confirm</span>
                </button>
              )}
            </div>
          </div>

          {mismatchedGoogleEmail && (
            <div className="pt-1">
              <button
                type="button"
                onClick={() => {
                  onEmailChange(mismatchedGoogleEmail);
                  setMismatchedGoogleEmail(null);
                  setErrorMsg(null);
                  setStatusMessage(`Adopted verified email ${mismatchedGoogleEmail}.`);
                }}
                className="text-xs font-semibold text-cyan-400 hover:text-cyan-300 underline cursor-pointer"
              >
                Use {mismatchedGoogleEmail} as my verified form email
              </button>
            </div>
          )}

          {statusMessage && (
            <div className="flex items-start gap-1.5 text-xs text-cyan-300 bg-cyan-950/40 border border-cyan-500/30 rounded-lg p-2.5">
              <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
              <span>{statusMessage}</span>
            </div>
          )}

          {errorMsg && (
            <div className="flex items-start gap-1.5 text-xs text-rose-300 bg-rose-950/40 border border-rose-500/30 rounded-lg p-2.5">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}
        </div>
      )}

      {/* Verified Confirmation Banner */}
      {isCurrentlyVerified && (
        <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-emerald-950/35 border border-emerald-500/30 text-xs text-emerald-300">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>
              <strong>Verified Email Owner ({verifiedMethodLabel}):</strong> {verifiedEmail}{' '}
              {verifiedUid && (
                <span className="text-[10px] text-emerald-400/90 font-mono">
                  [UID: {verifiedUid.slice(0, 8)}…]
                </span>
              )}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
