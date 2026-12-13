import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Loader2,
  Lock,
  Mail,
  Network,
  ShieldCheck,
  User,
} from 'lucide-react';
import { sendPasswordResetEmail, updateProfile } from 'firebase/auth';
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
import { useCMS } from '../context/CMSContext';
import { PageView } from '../types';
import { PhoneInputField } from './PhoneInputField';
import { AnimatedSkillConnectLogo } from './AnimatedSkillConnectLogo';
import { validateEmailFormat, validateMobileNumber } from '../utils/validation';

interface AuthPageViewProps {
  mode: 'signin' | 'join';
  onNavigate: (view: PageView) => void;
}

/**
 * Dedicated Login (/login) and Registration (/register) pages.
 * - Login showcases the official SkillConnect logo with an animated emerald/silver outline and soft light halo.
 * - Registration pairs an animated Creators ↔ Clients connected-node graphic with real Firebase Auth + mandatory mobile validation.
 */
export const AuthPageView: React.FC<AuthPageViewProps> = ({ mode, onNavigate }) => {
  const { user } = useCMS();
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

  const persistUserDoc = async (
    uid: string,
    displayName: string,
    userEmail: string,
    photoURL?: string | null
  ) => {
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
        onNavigate('client-dashboard');
      } else {
        const cred = await createUserWithEmailAndPassword(
          auth,
          emailCheck.normalizedEmail,
          password
        );
        const cleanName = fullName.trim();
        await updateProfile(cred.user, { displayName: cleanName });
        await persistUserDoc(
          cred.user.uid,
          cleanName,
          emailCheck.normalizedEmail,
          cred.user.photoURL
        );
        try {
          await sendEmailVerification(cred.user);
        } catch {
          // Ignore rate-limit error if already triggered
        }
        setSuccessMsg(
          `Welcome to SkillConnect, ${cleanName}! Verification email sent to ${emailCheck.normalizedEmail}.`
        );
        const targetView: PageView =
          accountRole === 'seller' ? 'creator-dashboard' : 'client-dashboard';
        window.setTimeout(() => onNavigate(targetView), 1200);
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
      onNavigate(mode === 'join' && accountRole === 'seller' ? 'creator-dashboard' : 'client-dashboard');
    } catch (err: any) {
      if (err?.code !== 'auth/popup-closed-by-user') {
        setError(err?.message || 'Google sign-in failed. Please try email authentication.');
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
      setSuccessMsg(`Password reset link sent to ${emailCheck.normalizedEmail}.`);
    } catch (err: any) {
      setError(err?.message || 'Could not send password reset email.');
    }
  };

  return (
    <section className="py-12 lg:py-16 min-h-[78vh] flex items-center">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Visual Identity Panel */}
          <div className="lg:col-span-5 space-y-6">
            {mode === 'signin' ? (
              <div className="rounded-3xl bg-white/95 border border-emerald-200/80 p-8 shadow-[0_20px_50px_-20px_rgba(0,168,89,0.2)] text-center space-y-5">
                <AnimatedSkillConnectLogo mode="login-halo" />
                <div className="space-y-2">
                  <p className="text-xs font-bold uppercase tracking-widest text-[#00A859]">
                    SkillConnect Secure Access
                  </p>
                  <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight text-balance">
                    Welcome Back to SkillConnect
                  </h1>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Sign in to manage your published services, inspect saved talent, and connect directly with verified professionals across India.
                  </p>
                </div>
                <div className="pt-2 border-t border-slate-100 flex items-center justify-center gap-3 text-xs font-medium text-slate-500">
                  <span>Firebase Secured</span>
                  <span aria-hidden="true">·</span>
                  <span>Real Account Sync</span>
                </div>
              </div>
            ) : (
              <div className="rounded-3xl bg-white/95 border border-emerald-200/80 p-7 sm:p-8 shadow-[0_20px_50px_-20px_rgba(0,168,89,0.18)] space-y-5">
                {/* Creators ↔ Clients Connected Node Graphic */}
                <div className="relative rounded-2xl bg-gradient-to-br from-[#F0FDF4] via-white to-slate-50 border border-emerald-100 p-5 overflow-hidden">
                  <svg
                    viewBox="0 0 360 150"
                    aria-hidden="true"
                    className="w-full h-36"
                  >
                    <g stroke="#00A859" strokeOpacity="0.28" strokeWidth="1.6">
                      <line x1="64" y1="42" x2="180" y2="75" />
                      <line x1="64" y1="112" x2="180" y2="75" />
                      <line x1="296" y1="42" x2="180" y2="75" />
                      <line x1="296" y1="112" x2="180" y2="75" />
                      <line x1="64" y1="42" x2="296" y2="42" strokeDasharray="4 5" stroke="#94A3B8" />
                      <line x1="64" y1="112" x2="296" y2="112" strokeDasharray="4 5" stroke="#94A3B8" />
                    </g>
                    <circle cx="64" cy="42" r="14" fill="#ECFDF3" stroke="#00A859" strokeWidth="2" />
                    <circle cx="64" cy="112" r="14" fill="#ECFDF3" stroke="#00A859" strokeWidth="2" />
                    <circle cx="296" cy="42" r="14" fill="#F8FAFC" stroke="#64748B" strokeWidth="2" />
                    <circle cx="296" cy="112" r="14" fill="#F8FAFC" stroke="#64748B" strokeWidth="2" />
                    <circle cx="180" cy="75" r="22" fill="#00A859" />
                    <text x="64" y="46" textAnchor="middle" fill="#00A859" fontSize="10" fontWeight="700">C1</text>
                    <text x="64" y="116" textAnchor="middle" fill="#00A859" fontSize="10" fontWeight="700">C2</text>
                    <text x="296" y="46" textAnchor="middle" fill="#334155" fontSize="10" fontWeight="700">B1</text>
                    <text x="296" y="116" textAnchor="middle" fill="#334155" fontSize="10" fontWeight="700">B2</text>
                    <text x="180" y="79" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="800">SC</text>
                  </svg>
                  <div className="flex items-center justify-between text-[11px] font-bold pt-1">
                    <span className="text-[#00A859]">Verified Creators</span>
                    <span className="inline-flex items-center gap-1 text-slate-500">
                      <Network className="w-3.5 h-3.5 text-[#00A859]" />
                      Live Skill Network
                    </span>
                    <span className="text-slate-700">Indian Clients</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="text-xs font-bold uppercase tracking-widest text-[#00A859]">
                    Join the Network
                  </p>
                  <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight text-balance">
                    Connect Creators &amp; Clients Across India
                  </h1>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Create your verified SkillConnect account to hire trusted talent or publish your own INR-priced services in minutes.
                  </p>
                </div>
              </div>
            )}

            {user && (
              <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div className="text-xs text-emerald-900">
                  Signed in as <strong>{user.displayName || user.email}</strong>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onNavigate('creator-dashboard')}
                    className="sc-btn-primary px-3 py-1.5 rounded-lg bg-[#00A859] text-white text-xs font-bold cursor-pointer"
                  >
                    Creator Dashboard
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('client-dashboard')}
                    className="px-3 py-1.5 rounded-lg bg-white border border-emerald-300 text-[#00914C] text-xs font-bold cursor-pointer"
                  >
                    Client Dashboard
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Right Form Card */}
          <div className="lg:col-span-7">
            <div className="rounded-3xl bg-white border border-slate-200 shadow-[0_20px_50px_-20px_rgba(15,23,42,0.12)] p-6 sm:p-8">
              <div className="flex items-center justify-between gap-3 pb-4 mb-5 border-b border-slate-100">
                <div>
                  <h2 className="text-xl font-extrabold text-slate-900">
                    {mode === 'signin' ? 'Sign In to Your Account' : 'Create Your SkillConnect Account'}
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {mode === 'signin'
                      ? 'Access your Creator or Client Dashboard instantly.'
                      : 'Choose your role and complete verified registration.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate(mode === 'signin' ? 'register' : 'login')}
                  className="text-xs font-bold text-[#00A859] hover:text-[#00914C] whitespace-nowrap cursor-pointer"
                >
                  {mode === 'signin' ? 'Need an account? Join →' : 'Have an account? Sign In →'}
                </button>
              </div>

              <button
                type="button"
                disabled={googleLoading || loading}
                onClick={handleGoogleSignIn}
                className="w-full py-2.5 px-4 rounded-xl border border-slate-200 hover:border-[#00A859] bg-white hover:bg-emerald-50/40 text-slate-800 text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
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

              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                {mode === 'join' && (
                  <>
                    <div>
                      <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                        I am joining as
                      </span>
                      <div className="grid grid-cols-2 gap-2.5">
                        <button
                          type="button"
                          onClick={() => setAccountRole('customer')}
                          className={`py-2.5 px-3 rounded-xl border text-xs font-bold cursor-pointer transition-colors ${
                            accountRole === 'customer'
                              ? 'border-[#00A859] bg-emerald-50 text-[#00A859]'
                              : 'border-slate-200 bg-white text-slate-600'
                          }`}
                        >
                          Client / Customer
                        </button>
                        <button
                          type="button"
                          onClick={() => setAccountRole('seller')}
                          className={`py-2.5 px-3 rounded-xl border text-xs font-bold cursor-pointer transition-colors ${
                            accountRole === 'seller'
                              ? 'border-[#00A859] bg-emerald-50 text-[#00A859]'
                              : 'border-slate-200 bg-white text-slate-600'
                          }`}
                        >
                          Creator / Service Provider
                        </button>
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="auth-page-name"
                        className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1"
                      >
                        Full Name <span className="text-rose-500">*</span>
                      </label>
                      <div className="relative">
                        <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          id="auth-page-name"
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
                    htmlFor="auth-page-email"
                    className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1"
                  >
                    Email Address <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="auth-page-email"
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
                    id="auth-page-phone"
                    countryCode={countryCode}
                    onCountryCodeChange={setCountryCode}
                    phoneNumber={phoneNumber}
                    onPhoneNumberChange={setPhoneNumber}
                  />
                )}

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label
                      htmlFor="auth-page-password"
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
                      id="auth-page-password"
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
                  className="sc-btn-primary w-full py-3 rounded-xl bg-[#00A859] hover:bg-[#00914C] text-white text-sm font-bold shadow-sm transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>
                    {mode === 'signin' ? 'Sign In to SkillConnect' : 'Create SkillConnect Account'}
                  </span>
                  {!loading && <ArrowRight className="w-4 h-4" />}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
