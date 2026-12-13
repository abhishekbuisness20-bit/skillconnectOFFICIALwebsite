import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  User,
  X,
} from 'lucide-react';
import { updateProfile, sendPasswordResetEmail } from 'firebase/auth';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import {
  auth,
  createUserWithEmailAndPassword,
  db,
  GoogleAuthProvider,
  sendEmailVerification,
  signInWithEmailAndPassword,
  signInWithPopup,
} from '../lib/firebase';
import { PhoneInputField } from './PhoneInputField';
import { validateEmailFormat, validateMobileNumber } from '../utils/validation';
import { AnimatedSkillConnectLogo } from './AnimatedSkillConnectLogo';

interface UserAuthModalProps {
  isOpen: boolean;
  initialMode: 'signin' | 'join';
  onClose: () => void;
}

export const UserAuthModal: React.FC<UserAuthModalProps> = ({
  isOpen,
  initialMode,
  onClose,
}) => {
  const [mode, setMode] = useState<'signin' | 'join'>(initialMode);
  const [accountRole, setAccountRole] = useState<'customer' | 'seller'>('customer');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [countryCode, setCountryCode] = useState('+91');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setMode(initialMode);
      setError(null);
      setSuccessMsg(null);
    }
  }, [isOpen, initialMode]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const persistUserDoc = async (uid: string, displayName: string, userEmail: string, photoURL?: string | null) => {
    try {
      const payload: Record<string, unknown> = {
        userId: uid,
        email: userEmail.toLowerCase(),
        displayName: displayName.slice(0, 100),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (photoURL) {
        payload.photoURL = photoURL.slice(0, 500);
      }
      await setDoc(doc(db, 'users', uid), payload, { merge: true });
    } catch {
      // Non-blocking profile sync
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    const emailCheck = validateEmailFormat(email);
    if (!emailCheck.valid) {
      setError(emailCheck.error || 'Please enter a valid email address.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    if (mode === 'join') {
      if (fullName.trim().length < 2) {
        setError('Please enter your full name (minimum 2 characters).');
        return;
      }
      const phoneCheck = validateMobileNumber(countryCode, phoneNumber);
      if (!phoneCheck.valid) {
        setError(phoneCheck.error || 'A valid mobile number with country code is required.');
        return;
      }
    }

    setLoading(true);
    try {
      if (mode === 'signin') {
        await signInWithEmailAndPassword(auth, emailCheck.normalizedEmail, password);
        onClose();
      } else {
        const cred = await createUserWithEmailAndPassword(
          auth,
          emailCheck.normalizedEmail,
          password
        );
        const cleanName = fullName.trim();
        await updateProfile(cred.user, { displayName: cleanName });
        await persistUserDoc(cred.user.uid, cleanName, emailCheck.normalizedEmail, cred.user.photoURL);
        try {
          await sendEmailVerification(cred.user);
        } catch {
          // Ignore rate limit if verification email was already triggered
        }
        setSuccessMsg(
          `Welcome to SkillConnect, ${cleanName}! A verification email was sent to ${emailCheck.normalizedEmail}.`
        );
        window.setTimeout(() => {
          onClose();
        }, 1600);
      }
    } catch (err: any) {
      const code = String(err?.code || '');
      if (code === 'auth/email-already-in-use') {
        setError('This email is already registered. Switch to Sign In to access your account.');
      } else if (
        code === 'auth/invalid-credential' ||
        code === 'auth/wrong-password' ||
        code === 'auth/user-not-found'
      ) {
        setError('Invalid email or password. Please check your credentials and try again.');
      } else if (code === 'auth/weak-password') {
        setError('Please choose a stronger password (at least 6 characters).');
      } else {
        setError(err?.message || 'Authentication could not be completed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError(null);
    setSuccessMsg(null);
    setGoogleLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      const res = await signInWithPopup(auth, provider);
      if (res.user.email) {
        await persistUserDoc(
          res.user.uid,
          res.user.displayName || res.user.email.split('@')[0],
          res.user.email,
          res.user.photoURL
        );
      }
      onClose();
    } catch (err: any) {
      if (err?.code !== 'auth/popup-closed-by-user') {
        setError(err?.message || 'Google sign-in failed. Please try email sign-in instead.');
      }
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleResetPassword = async () => {
    setError(null);
    setSuccessMsg(null);
    const emailCheck = validateEmailFormat(email);
    if (!emailCheck.valid) {
      setError('Enter your registered email address first to receive a password reset link.');
      return;
    }
    try {
      await sendPasswordResetEmail(auth, emailCheck.normalizedEmail);
      setSuccessMsg(`Password reset instructions sent to ${emailCheck.normalizedEmail}.`);
    } catch (err: any) {
      setError(err?.message || 'Could not send password reset email.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div className="w-full max-w-md rounded-3xl bg-white border border-slate-200 shadow-2xl p-6 sm:p-7 max-h-[92vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-3 pb-4 border-b border-slate-100 mb-5">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#00A859]">
              SkillConnect Account
            </span>
            <h2 id="auth-modal-title" className="text-xl font-extrabold text-slate-900 mt-0.5">
              {mode === 'signin' ? 'Sign in to SkillConnect' : 'Join SkillConnect India'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close authentication modal"
            className="w-9 h-9 rounded-xl border border-slate-200 text-slate-500 hover:text-slate-900 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {mode === 'signin' && (
          <div className="mb-4">
            <AnimatedSkillConnectLogo mode="login-halo" />
          </div>
        )}

        {/* Mode Switcher */}
        <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-100 mb-5">
          <button
            type="button"
            onClick={() => {
              setMode('signin');
              setError(null);
            }}
            className={`py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
              mode === 'signin'
                ? 'bg-white text-[#00A859] shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('join');
              setError(null);
            }}
            className={`py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
              mode === 'join'
                ? 'bg-white text-[#00A859] shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Join Free
          </button>
        </div>

        {/* Google Auth Button */}
        <button
          type="button"
          disabled={googleLoading || loading}
          onClick={handleGoogleSignIn}
          className="w-full py-2.5 px-4 rounded-xl border border-slate-200 hover:border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
        >
          {googleLoading ? (
            <Loader2 className="w-4 h-4 animate-spin text-[#00A859]" />
          ) : (
            <ShieldCheck className="w-4 h-4 text-[#00A859]" />
          )}
          <span>Continue with Google</span>
        </button>

        <div className="flex items-center gap-3 my-4 text-xs text-slate-400">
          <div className="flex-1 h-px bg-slate-200" />
          <span>or with email</span>
          <div className="flex-1 h-px bg-slate-200" />
        </div>

        {error && (
          <div
            role="alert"
            className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-start gap-2"
          >
            <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div
            role="status"
            className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-start gap-2"
          >
            <CheckCircle2 className="w-4 h-4 text-[#00A859] shrink-0 mt-0.5" />
            <span>{successMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5" noValidate>
          {mode === 'join' && (
            <>
              <div>
                <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                  I am joining as
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setAccountRole('customer')}
                    className={`py-2 px-3 rounded-xl border text-xs font-bold cursor-pointer transition-colors ${
                      accountRole === 'customer'
                        ? 'border-[#00A859] bg-emerald-50 text-[#00A859]'
                        : 'border-slate-200 bg-white text-slate-600'
                    }`}
                  >
                    Customer / Buyer
                  </button>
                  <button
                    type="button"
                    onClick={() => setAccountRole('seller')}
                    className={`py-2 px-3 rounded-xl border text-xs font-bold cursor-pointer transition-colors ${
                      accountRole === 'seller'
                        ? 'border-[#00A859] bg-emerald-50 text-[#00A859]'
                        : 'border-slate-200 bg-white text-slate-600'
                    }`}
                  >
                    Service Provider
                  </button>
                </div>
              </div>

              <div>
                <label
                  htmlFor="auth-fullname"
                  className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1"
                >
                  Full Name <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="auth-fullname"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Aarav Sharma"
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-[#00A859]"
                  />
                </div>
              </div>
            </>
          )}

          <div>
            <label
              htmlFor="auth-email"
              className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1"
            >
              Email Address <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="auth-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-[#00A859]"
              />
            </div>
          </div>

          {mode === 'join' && (
            <PhoneInputField
              id="auth-join-phone"
              countryCode={countryCode}
              onCountryCodeChange={setCountryCode}
              phoneNumber={phoneNumber}
              onPhoneNumberChange={setPhoneNumber}
            />
          )}

          <div>
            <div className="flex items-center justify-between mb-1">
              <label
                htmlFor="auth-password"
                className="block text-[11px] font-bold uppercase tracking-wider text-slate-500"
              >
                Password <span className="text-rose-500">*</span>
              </label>
              {mode === 'signin' && (
                <button
                  type="button"
                  onClick={handleResetPassword}
                  className="text-[11px] font-semibold text-[#00A859] hover:underline cursor-pointer"
                >
                  Forgot password?
                </button>
              )}
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="auth-password"
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-[#00A859]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="sc-btn-primary w-full py-3 rounded-xl bg-[#00A859] hover:bg-[#00914C] text-white text-sm font-bold shadow-sm transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 mt-2"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>{mode === 'signin' ? 'Sign In' : 'Create SkillConnect Account'}</span>
          </button>
        </form>
      </div>
    </div>
  );
};
