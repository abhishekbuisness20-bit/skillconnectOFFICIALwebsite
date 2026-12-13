import React, { useState } from 'react';
import { PageView } from '../types';
import { BRAND_CONFIG } from '../data/websiteContent';
import { OFFICIAL_URLS } from '../data/socialLinks';
import { useCMS } from '../context/CMSContext';
import {
  Mail,
  User,
  Send,
  Copy,
  Check,
  AlertCircle,
  MessageSquare,
  ShieldCheck,
  Instagram,
  Database,
  Loader2,
  Briefcase,
} from 'lucide-react';
import { submitContactInquiry } from '../services/firestoreService';
import { EmailVerificationField } from './EmailVerificationField';
import { PhoneInputField } from './PhoneInputField';
import { validateEmailFormat, validateMobileNumber } from '../utils/validation';

interface ContactSectionProps {
  onNavigate?: (view: PageView) => void;
  isStandalonePage?: boolean;
}

const INQUIRY_TYPES = [
  'General Enquiry',
  'Business & Partnership Enquiry',
  'Service Provider Onboarding Enquiry',
  'Customer / Hiring Requirement',
  'Job / Apprenticeship Application',
  'Technical & Platform Support',
];

export const ContactSection: React.FC<ContactSectionProps> = ({
  isStandalonePage = false,
}) => {
  const HeadingTag = isStandalonePage ? 'h1' : 'h2';
  const SubHeadingTag = isStandalonePage ? 'h2' : 'h3';
  const { activeConfig } = useCMS();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [isEmailVerified, setIsEmailVerified] = useState(false);
  const [countryCode, setCountryCode] = useState('+91');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [inquiryType, setInquiryType] = useState(INQUIRY_TYPES[0]);
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');

  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [copied, setCopied] = useState(false);
  const [dispatchTriggered, setDispatchTriggered] = useState(false);
  const [savedToDb, setSavedToDb] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validate = () => {
    const newErrors: { [key: string]: string } = {};
    if (!fullName.trim() || fullName.trim().length < 2) {
      newErrors.fullName = 'Please enter your full name (minimum 2 characters).';
    }
    const emailResult = validateEmailFormat(email);
    if (!emailResult.valid) {
      newErrors.email = emailResult.error || 'Please enter a valid email address.';
    } else if (!isEmailVerified) {
      newErrors.email =
        'Email OTP verification required: Click "Send 6-Digit OTP" and verify your 6-digit code before submitting.';
    }

    const phoneResult = validateMobileNumber(countryCode, phoneNumber);
    if (!phoneResult.valid) {
      newErrors.phone = phoneResult.error || 'A valid mobile number with country code is required.';
    }

    if (!subject.trim()) newErrors.subject = 'Please specify a subject.';
    if (!message.trim() || message.trim().length < 10) {
      newErrors.message = 'Please provide a message with at least 10 characters.';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const phoneValidation = validateMobileNumber(countryCode, phoneNumber);
  const formattedPhone = phoneValidation.valid ? phoneValidation.e164 : `${countryCode}${phoneNumber}`;

  const formattedMessage = `Sender: ${fullName}
Email: ${email} (Verified Inbox Owner)
Mobile: ${formattedPhone}
Inquiry Category: ${inquiryType}
Subject: ${subject}
Date: ${new Date().toISOString()}

Message:
${message}

---
Sent via SkillConnect Official Web Portal (skillconnectofficial.cloud.run)
Recipient: Founder & Developer Abhishek Singh (${activeConfig.contact.founderEmail})`;

  const handleSendEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      await submitContactInquiry({
        fullName,
        email,
        phone: formattedPhone,
        inquiryType,
        subject: `[${inquiryType}] ${subject.trim()}`,
        message,
      });
      setSavedToDb(true);

      // Construct mailto URL to founder
      const mailtoUrl = `mailto:${activeConfig.contact.founderEmail}?subject=${encodeURIComponent(
        `[SkillConnect ${inquiryType}] ${subject}`
      )}&body=${encodeURIComponent(
        `Hi Abhishek,\n\nName: ${fullName}\nVerified Email: ${email}\nMobile Number: ${formattedPhone}\nCategory: ${inquiryType}\n\nMessage:\n${message}\n\n---\nSent via SkillConnect Official Portal`
      )}`;

      window.location.href = mailtoUrl;
      setDispatchTriggered(true);
    } catch (err: any) {
      setErrors({
        form:
          err?.message ||
          'Unable to submit inquiry. Please verify your email inbox ownership and mobile number.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCopyClipboard = () => {
    if (!validate()) return;
    navigator.clipboard.writeText(formattedMessage).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    });
  };

  return (
    <section className="py-20 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="max-w-3xl mb-14">
          <div className="text-xs font-semibold uppercase tracking-widest text-cyan-400 mb-2">
            Direct Communication
          </div>
          <HeadingTag className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            {activeConfig.contact.contactHeading}
          </HeadingTag>
          <p className="text-base text-slate-300 mt-4 leading-relaxed">
            {activeConfig.contact.contactSubtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left Column: Verified Contact Form */}
          <div className="lg:col-span-7 glass-card rounded-3xl p-6 sm:p-8 border border-cyan-500/20 shadow-2xl">
            <SubHeadingTag className="text-lg font-bold text-white mb-2">
              Send a Verified Inquiry
            </SubHeadingTag>
            <p className="text-xs text-slate-300 mb-6">
              Verify your email inbox ownership and enter your mandatory mobile number below to submit directly to SkillConnect Cloud Firestore and Founder Abhishek Singh.
            </p>

            <form onSubmit={handleSendEmail} noValidate className="space-y-4">
              {errors.form && (
                <div
                  role="alert"
                  className="p-3.5 rounded-xl bg-rose-950/50 border border-rose-500/40 text-xs text-rose-200 flex items-start gap-2"
                >
                  <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                  <span>{errors.form}</span>
                </div>
              )}

              {/* Full Name & Inquiry Type */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="contact-full-name"
                    className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5"
                  >
                    Full Name <span className="text-rose-400">*</span>
                  </label>
                  <div className="relative">
                    <User
                      aria-hidden="true"
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400"
                    />
                    <input
                      id="contact-full-name"
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Rahul Sharma"
                      aria-invalid={Boolean(errors.fullName)}
                      aria-describedby={errors.fullName ? 'contact-full-name-error' : undefined}
                      className="w-full pl-10 pr-4 py-3 bg-slate-950/90 border border-slate-800 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 transition-colors"
                    />
                  </div>
                  {errors.fullName && (
                    <p
                      id="contact-full-name-error"
                      role="alert"
                      className="text-xs text-rose-300 mt-1 flex items-center gap-1"
                    >
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />{' '}
                      {errors.fullName}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-inquiry-type"
                    className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5"
                  >
                    Enquiry Category <span className="text-rose-400">*</span>
                  </label>
                  <div className="relative">
                    <Briefcase
                      aria-hidden="true"
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none"
                    />
                    <select
                      id="contact-inquiry-type"
                      value={inquiryType}
                      onChange={(e) => setInquiryType(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 bg-slate-950/90 border border-slate-800 rounded-xl text-sm text-white focus:outline-none focus:border-cyan-400 transition-colors"
                    >
                      {INQUIRY_TYPES.map((t) => (
                        <option key={t} value={t} className="bg-slate-950 text-white">
                          {t}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Centralized Email Ownership Verification */}
              <EmailVerificationField
                id="contact-email"
                email={email}
                onEmailChange={(val) => {
                  setEmail(val);
                  if (errors.email) setErrors((prev) => ({ ...prev, email: '' }));
                }}
                onVerificationChange={(verified) => {
                  setIsEmailVerified(verified);
                  if (verified && errors.email) {
                    setErrors((prev) => ({ ...prev, email: '' }));
                  }
                }}
                externalError={errors.email || null}
              />

              {/* Mandatory Mobile Number with Country Code */}
              <PhoneInputField
                id="contact-mobile"
                countryCode={countryCode}
                onCountryCodeChange={setCountryCode}
                phoneNumber={phoneNumber}
                onPhoneNumberChange={(val) => {
                  setPhoneNumber(val);
                  if (errors.phone) setErrors((prev) => ({ ...prev, phone: '' }));
                }}
                externalError={errors.phone || null}
              />

              {/* Subject */}
              <div>
                <label
                  htmlFor="contact-subject"
                  className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5"
                >
                  Subject <span className="text-rose-400">*</span>
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="e.g. Partnership inquiry / Platform beta question"
                  aria-invalid={Boolean(errors.subject)}
                  aria-describedby={errors.subject ? 'contact-subject-error' : undefined}
                  className="w-full px-4 py-3 bg-slate-950/90 border border-slate-800 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 transition-colors"
                />
                {errors.subject && (
                  <p
                    id="contact-subject-error"
                    role="alert"
                    className="text-xs text-rose-300 mt-1 flex items-center gap-1"
                  >
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />{' '}
                    {errors.subject}
                  </p>
                )}
              </div>

              {/* Message */}
              <div>
                <label
                  htmlFor="contact-message"
                  className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5"
                >
                  Your Message <span className="text-rose-400">*</span>
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Describe your inquiry, feedback, or collaboration interest..."
                  aria-invalid={Boolean(errors.message)}
                  aria-describedby={errors.message ? 'contact-message-error' : undefined}
                  className="w-full px-4 py-3 bg-slate-950/90 border border-slate-800 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 transition-colors resize-y"
                />
                {errors.message && (
                  <p
                    id="contact-message-error"
                    role="alert"
                    className="text-xs text-rose-300 mt-1 flex items-center gap-1"
                  >
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />{' '}
                    {errors.message}
                  </p>
                )}
              </div>

              {/* Action Buttons */}
              <div className="pt-2 flex flex-col sm:flex-row gap-3">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 px-5 py-3 rounded-xl font-semibold text-xs uppercase tracking-wider text-white bg-gradient-to-r from-cyan-500 to-purple-600 hover:from-cyan-400 hover:to-purple-500 shadow-[0_0_20px_rgba(0,242,254,0.3)] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                      <span>Verifying &amp; Dispatching...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" aria-hidden="true" />
                      <span>Send Verified Inquiry</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleCopyClipboard}
                  className="px-5 py-3 rounded-xl font-semibold text-xs uppercase tracking-wider text-slate-200 glass-card hover:text-white hover:border-cyan-400/40 transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  {copied ? (
                    <Check className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                  ) : (
                    <Copy className="w-4 h-4" aria-hidden="true" />
                  )}
                  <span>{copied ? 'Copied to Clipboard' : 'Copy Message Text'}</span>
                </button>
              </div>

              {savedToDb && (
                <div
                  role="status"
                  className="p-3 bg-emerald-950/40 border border-emerald-500/30 rounded-xl text-xs text-emerald-200 flex items-start gap-2"
                >
                  <Database className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>
                    Verified inquiry and mobile number secured in SkillConnect Cloud Firestore (
                    <strong className="text-white">global-capsule-zbcxw</strong>) with verified email ownership timestamp.
                  </span>
                </div>
              )}

              {dispatchTriggered && (
                <div
                  role="status"
                  className="p-3 bg-cyan-950/40 border border-cyan-500/30 rounded-xl text-xs text-cyan-200 flex items-start gap-2"
                >
                  <ShieldCheck className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>
                    Your email client was triggered with your prefilled inquiry addressed to Abhishek Singh (
                    <strong className="text-white">{activeConfig.contact.founderEmail}</strong>). If your mail application did not open automatically, click{' '}
                    <strong>&quot;Copy Message Text&quot;</strong> and send it directly.
                  </span>
                </div>
              )}
            </form>
          </div>

          {/* Right Column: Founder Direct Coordinates & Response SLA */}
          <div className="lg:col-span-5 space-y-6">
            <div className="glass-panel rounded-3xl p-6 sm:p-8 border border-purple-500/20">
              <SubHeadingTag className="text-base font-bold text-white mb-2">
                Direct Founder Contact
              </SubHeadingTag>
              <p className="text-xs text-slate-300 leading-relaxed mb-6">
                SkillConnect is currently in active pre-launch engineering ahead of our{' '}
                <strong className="text-white">1 January 2027</strong> launch. Abhishek Singh personally reviews and answers all verified correspondence.
              </p>

              <div className="space-y-4 text-xs">
                <div className="flex items-start gap-3 p-3 rounded-xl bg-slate-900/80 border border-white/5">
                  <Mail className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-mono">
                      Official SkillConnect Gmail
                    </span>
                    <a
                      href={OFFICIAL_URLS.gmailMailto}
                      className="text-white hover:text-cyan-300 font-mono text-xs transition-colors"
                    >
                      {OFFICIAL_URLS.gmailAddress}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 rounded-xl bg-slate-900/80 border border-white/5">
                  <User className="w-4 h-4 text-purple-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-mono">
                      Lead Contact &amp; Role
                    </span>
                    <span className="text-white font-medium">
                      {BRAND_CONFIG.founder} · {BRAND_CONFIG.founderRole}
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 rounded-xl bg-slate-900/80 border border-white/5">
                  <Instagram className="w-4 h-4 text-pink-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-mono">
                      Official Platform Instagram
                    </span>
                    <a
                      href={OFFICIAL_URLS.instagram}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-white hover:text-pink-300 font-mono text-xs transition-colors inline-flex items-center gap-1"
                    >
                      @skillconnectofficial
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 rounded-xl bg-slate-900/80 border border-white/5">
                  <Instagram className="w-4 h-4 text-pink-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-mono">
                      Founder &amp; Developer Instagram
                    </span>
                    <a
                      href={activeConfig.contact.founderInstagramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-white hover:text-pink-300 font-mono text-xs transition-colors inline-flex items-center gap-1"
                    >
                      {activeConfig.contact.founderInstagramHandle}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 rounded-xl bg-slate-900/80 border border-white/5">
                  <MessageSquare className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-mono">
                      Expected Response SLA
                    </span>
                    <span className="text-slate-300">{activeConfig.contact.responseSla}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Zero Fake Submission Guarantee */}
            <div className="glass-card rounded-2xl p-5 border border-white/5 text-xs text-slate-400">
              <strong className="text-slate-200 block mb-1">
                Verified Inbox &amp; Mobile Security
              </strong>
              Every submission requires real email ownership verification and a validated mobile number to prevent spam, impersonation, and unverified inquiries.
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
