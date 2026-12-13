import React, { useState } from 'react';
import { PageView } from '../types';
import { BRAND_CONFIG, LEGAL_TEXTS } from '../data/websiteContent';
import {
  Trash2,
  AlertTriangle,
  CheckCircle,
  ShieldCheck,
  Copy,
  Check,
  AlertCircle,
  Loader2,
  Database,
} from 'lucide-react';
import { EmailVerificationField } from './EmailVerificationField';
import { PhoneInputField } from './PhoneInputField';
import { validateEmailFormat, validateMobileNumber } from '../utils/validation';
import { submitActivityReport } from '../services/firestoreService';

interface AccountDeletionSectionProps {
  onNavigate?: (view: PageView) => void;
  isStandalonePage?: boolean;
}

export const AccountDeletionSection: React.FC<AccountDeletionSectionProps> = ({
  isStandalonePage = false,
}) => {
  const HeadingTag = isStandalonePage ? 'h1' : 'h2';
  const SubHeadingTag = isStandalonePage ? 'h2' : 'h3';
  const [accountEmail, setAccountEmail] = useState('');
  const [isEmailVerified, setIsEmailVerified] = useState(false);
  const [countryCode, setCountryCode] = useState('+91');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [username, setUsername] = useState('');
  const [reason, setReason] = useState('Personal choice / no longer using platform');
  const [confirmedCheck, setConfirmedCheck] = useState(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [savedToDb, setSavedToDb] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [copied, setCopied] = useState(false);

  const phoneCheck = validateMobileNumber(countryCode, phoneNumber);
  const formattedPhone = phoneCheck.valid ? phoneCheck.e164 : `${countryCode}${phoneNumber}`;

  const deletionTemplate = `ACCOUNT DELETION REQUEST - SKILLCONNECT
--------------------------------------------------
To: Founder Abhishek Singh (${BRAND_CONFIG.founderEmail})
Date: ${new Date().toISOString()}

Registered & Verified Email: ${accountEmail}
Registered Mobile Number: ${formattedPhone}
Username / Profile Handle: ${username || 'Not specified'}
Reason for Deletion: ${reason}

Request Statement:
"I hereby explicitly request the permanent deletion of my SkillConnect account and all associated personal data, authentication credentials, earned badges, and portfolio artifacts in accordance with GDPR Article 17 and Google Play User Data Policy."
--------------------------------------------------`;

  const validate = () => {
    const errs: { [key: string]: string } = {};
    const emailResult = validateEmailFormat(accountEmail);
    if (!emailResult.valid) {
      errs.email = emailResult.error || 'Please enter a valid registered email address.';
    } else if (!isEmailVerified) {
      errs.email =
        'Email OTP verification required: Click "Send 6-Digit OTP" and verify your 6-digit code before submitting a deletion request.';
    }
    const mobileResult = validateMobileNumber(countryCode, phoneNumber);
    if (!mobileResult.valid) {
      errs.phone = mobileResult.error || 'A valid mobile number with country code is required.';
    }
    if (!confirmedCheck) {
      errs.confirm = 'Please check the confirmation box acknowledging permanent data deletion.';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMessage(null);
    setErrors({});
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      await submitActivityReport({
        actionType: 'Account & Data Deletion Request',
        targetFeature: 'GDPR & Google Play Data Erasure',
        customerName: username.trim() || accountEmail.split('@')[0],
        customerEmail: accountEmail.trim(),
        phone: formattedPhone,
        details: `Verified Email: ${accountEmail.trim()}\nVerified Mobile: ${formattedPhone}\nUsername: ${
          username.trim() || 'Not specified'
        }\nReason: ${reason}`,
      });
      setSavedToDb(true);

      const mailto = `mailto:${BRAND_CONFIG.founderEmail}?subject=${encodeURIComponent(
        `[SkillConnect Account Deletion Request] ${accountEmail}`
      )}&body=${encodeURIComponent(deletionTemplate)}`;

      window.location.href = mailto;
      setStatusMessage(
        'Verified deletion request recorded in SkillConnect Cloud Firestore and mail client dispatched.'
      );
    } catch (err: any) {
      setErrors({
        form:
          err?.message ||
          'Unable to submit deletion request. Please verify your email inbox ownership and mobile number.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCopy = () => {
    if (!validate()) return;
    navigator.clipboard.writeText(deletionTemplate).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    });
  };

  return (
    <section className="py-20 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="max-w-3xl mb-12">
          <div className="text-xs font-semibold uppercase tracking-widest text-cyan-400 mb-2">
            User Rights &amp; Compliance
          </div>
          <HeadingTag className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Account &amp; Data Deletion
          </HeadingTag>
          <p className="text-base text-slate-300 mt-4 leading-relaxed">
            {LEGAL_TEXTS.accountDeletion.intro}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Deletion Form */}
          <div className="lg:col-span-7 glass-card rounded-3xl p-6 sm:p-8 border border-rose-500/20 shadow-2xl">
            <div className="flex items-center gap-3 mb-6 pb-4 border-b border-white/5">
              <div className="w-10 h-10 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-400">
                <Trash2 className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <SubHeadingTag className="text-base font-bold text-white">
                  Submit Verified Deletion Request
                </SubHeadingTag>
                <p className="text-xs text-slate-300">
                  Requires inbox ownership verification &amp; mandatory mobile number
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              {errors.form && (
                <div
                  role="alert"
                  className="p-3 bg-rose-950/40 border border-rose-500/30 rounded-xl text-rose-300 text-xs flex items-center gap-2"
                >
                  <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{errors.form}</span>
                </div>
              )}

              {/* Centralized 6-Digit Email OTP Verification */}
              <EmailVerificationField
                id="deletion-account-email"
                formType="account_deletion"
                label="Account Email Address (6-Digit OTP Verification Required)"
                email={accountEmail}
                onEmailChange={(val) => {
                  setAccountEmail(val);
                  if (errors.email) setErrors((prev) => ({ ...prev, email: '' }));
                }}
                onVerificationChange={(verified) => {
                  setIsEmailVerified(verified);
                  if (verified && errors.email) setErrors((prev) => ({ ...prev, email: '' }));
                }}
                externalError={errors.email || null}
              />

              {/* Mandatory Mobile Number */}
              <PhoneInputField
                id="deletion-phone"
                countryCode={countryCode}
                onCountryCodeChange={setCountryCode}
                phoneNumber={phoneNumber}
                onPhoneNumberChange={(val) => {
                  setPhoneNumber(val);
                  if (errors.phone) setErrors((prev) => ({ ...prev, phone: '' }));
                }}
                externalError={errors.phone || null}
              />

              <div>
                <label
                  htmlFor="deletion-username"
                  className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5"
                >
                  Username or Profile Handle (Optional)
                </label>
                <input
                  id="deletion-username"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="e.g. rahul_dev"
                  className="w-full px-4 py-2.5 bg-slate-950/90 border border-slate-800 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-rose-400"
                />
              </div>

              <div>
                <label
                  htmlFor="deletion-reason"
                  className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5"
                >
                  Reason for Deletion
                </label>
                <select
                  id="deletion-reason"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-950/90 border border-slate-800 rounded-xl text-sm text-white focus:outline-none focus:border-rose-400"
                >
                  <option value="Personal choice / no longer using platform">
                    Personal choice / no longer using platform
                  </option>
                  <option value="Privacy concerns">Privacy concerns</option>
                  <option value="Creating a new account">Creating a new account</option>
                  <option value="Other / Unspecified">Other / Unspecified</option>
                </select>
              </div>

              <div className="pt-2">
                <label
                  htmlFor="deletion-confirm-check"
                  className="flex items-start gap-3 cursor-pointer select-none"
                >
                  <input
                    id="deletion-confirm-check"
                    type="checkbox"
                    checked={confirmedCheck}
                    onChange={(e) => {
                      setConfirmedCheck(e.target.checked);
                      if (e.target.checked && errors.confirm) {
                        setErrors((prev) => ({ ...prev, confirm: '' }));
                      }
                    }}
                    className="mt-1 h-4 w-4 rounded border-slate-700 bg-slate-900 text-rose-500 focus:ring-rose-400 cursor-pointer"
                  />
                  <span className="text-xs text-slate-300 leading-relaxed">
                    I understand that this action is permanent. All profile information, peer endorsements, badges, and communication records will be permanently erased.
                  </span>
                </label>
                {errors.confirm && (
                  <p role="alert" className="text-xs text-rose-300 mt-1.5 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" /> {errors.confirm}
                  </p>
                )}
              </div>

              <div className="pt-4 flex flex-col sm:flex-row gap-3">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 px-5 py-3 rounded-xl font-semibold text-xs uppercase tracking-wider text-white bg-gradient-to-r from-rose-600 to-rose-700 hover:from-rose-500 hover:to-rose-600 transition-all shadow-[0_0_20px_rgba(225,29,72,0.3)] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                      <span>Verifying &amp; Submitting...</span>
                    </>
                  ) : (
                    <>
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                      <span>Send Verified Deletion Request</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleCopy}
                  className="px-5 py-3 rounded-xl font-semibold text-xs uppercase tracking-wider text-slate-200 glass-card hover:text-white hover:border-rose-400/40 transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  {copied ? (
                    <Check className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                  ) : (
                    <Copy className="w-4 h-4" aria-hidden="true" />
                  )}
                  <span>{copied ? 'Copied Request' : 'Copy Request'}</span>
                </button>
              </div>

              {savedToDb && (
                <div
                  role="status"
                  className="p-3 bg-emerald-950/40 border border-emerald-500/30 rounded-xl text-xs text-emerald-200 flex items-start gap-2"
                >
                  <Database className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>
                    Verified deletion request logged in SkillConnect Cloud Firestore (
                    <strong className="text-white">global-capsule-zbcxw</strong>).
                  </span>
                </div>
              )}

              {statusMessage && (
                <div
                  role="status"
                  className="p-3 bg-slate-900 border border-cyan-500/30 rounded-xl text-xs text-cyan-200 flex items-start gap-2"
                >
                  <ShieldCheck className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{statusMessage}</span>
                </div>
              )}
            </form>
          </div>

          {/* Right Column: Exact Regulatory Disclosure */}
          <div className="lg:col-span-5 space-y-6">
            <div className="glass-panel rounded-3xl p-6 sm:p-8 border border-white/10">
              <SubHeadingTag className="text-base font-bold text-white mb-3 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-400" aria-hidden="true" />
                <span>What Happens During Deletion</span>
              </SubHeadingTag>
              <p className="text-xs text-slate-300 mb-4 leading-relaxed">
                SkillConnect guarantees that all records tied to your identity are erased in accordance with global data protection statutes:
              </p>
              <ul className="space-y-2 text-xs text-slate-300">
                {LEGAL_TEXTS.accountDeletion.whatIsDeleted.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <CheckCircle className="w-3.5 h-3.5 text-rose-400 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-6 pt-4 border-t border-white/5">
                <div className="text-[11px] text-slate-400">
                  <strong className="text-slate-200 block mb-0.5">Erasure Timeline:</strong>
                  {LEGAL_TEXTS.accountDeletion.retentionTimeframe}
                </div>
              </div>
            </div>

            <div className="glass-card rounded-2xl p-5 border border-cyan-500/20 text-xs text-slate-400">
              <strong className="text-white block mb-1">Direct Manual Escalation</strong>
              Users can also email founder Abhishek Singh directly at{' '}
              <span className="text-cyan-300 font-mono">{BRAND_CONFIG.founderEmail}</span> from their registered email with the subject line{' '}
              <code>&quot;DELETE MY SKILLCONNECT ACCOUNT&quot;</code>.
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
