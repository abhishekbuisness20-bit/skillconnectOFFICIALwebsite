import React, { useState, useEffect } from 'react';
import {
  X,
  Check,
  AlertCircle,
  Briefcase,
  User,
  MapPin,
  Award,
  Loader2,
  Database,
} from 'lucide-react';
import { submitServiceProviderRegistration } from '../services/firestoreService';
import { MARKETPLACE_CATEGORIES } from '../data/websiteContent';
import { EmailVerificationField } from './EmailVerificationField';
import { PhoneInputField } from './PhoneInputField';
import { validateEmailFormat, validateMobileNumber } from '../utils/validation';

interface ProviderRegistrationModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const POPULAR_CATEGORIES = [
  ...MARKETPLACE_CATEGORIES,
  'Electrical & Wiring',
  'Plumbing & Sanitation',
  'Carpentry & Woodwork',
  'AC & Refrigerator Repair',
  'Academic Tutoring & Mentorship',
  'Other Skilled Trade',
];

export const ProviderRegistrationModal: React.FC<ProviderRegistrationModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [fullName, setFullName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [professionalTitle, setProfessionalTitle] = useState('');
  const [skillsInput, setSkillsInput] = useState('');
  const [additionalCategories, setAdditionalCategories] = useState<string[]>([]);
  const [countryCode, setCountryCode] = useState('+91');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [email, setEmail] = useState('');
  const [isEmailVerified, setIsEmailVerified] = useState(false);
  const [category, setCategory] = useState<string>(POPULAR_CATEGORIES[0]);
  const [city, setCity] = useState('');
  const [state, setState] = useState('Uttar Pradesh');
  const [experienceYears, setExperienceYears] = useState('3');
  const [portfolioUrl, setPortfolioUrl] = useState('');
  const [bio, setBio] = useState('');

  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const toggleAdditionalCategory = (catName: string) => {
    if (catName === category) return;
    setAdditionalCategories((prev) => {
      if (prev.includes(catName)) return prev.filter((c) => c !== catName);
      if (prev.length >= 3) return prev;
      return [...prev, catName];
    });
  };

  const validate = () => {
    const errs: { [key: string]: string } = {};
    if (!fullName.trim() || fullName.trim().length < 2) {
      errs.fullName = 'Please enter your full name (at least 2 characters).';
    }
    const emailCheck = validateEmailFormat(email);
    if (!emailCheck.valid) {
      errs.email = emailCheck.error || 'Please provide a valid email address.';
    } else if (!isEmailVerified) {
      errs.email =
        'Email OTP verification required: Click "Send 6-Digit OTP" and verify your 6-digit code before submitting.';
    }
    const phoneCheck = validateMobileNumber(countryCode, phoneNumber);
    if (!phoneCheck.valid) {
      errs.phone = phoneCheck.error || 'Please provide a valid mobile number with country code.';
    }
    if (!city.trim()) {
      errs.city = 'Please enter your operational city.';
    }
    if (!state.trim()) {
      errs.state = 'Please specify your state.';
    }
    const expNum = parseInt(experienceYears, 10);
    if (isNaN(expNum) || expNum < 0 || expNum > 50) {
      errs.experienceYears = 'Experience must be between 0 and 50 years.';
    }
    if (portfolioUrl.trim() && !/^https?:\/\/.+/i.test(portfolioUrl.trim())) {
      errs.portfolioUrl = 'Portfolio URL must start with https:// or http://';
    }
    if (!bio.trim() || bio.trim().length < 10) {
      errs.bio = 'Please provide a brief bio describing your services (minimum 10 characters).';
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const phoneCheck = validateMobileNumber(countryCode, phoneNumber);
    setIsSubmitting(true);
    setErrors({});
    try {
      const mergedCategories = Array.from(
        new Set([category, ...additionalCategories.filter((c) => c !== category)])
      );
      const parsedSkills = skillsInput
        .split(',')
        .map((s) => s.trim())
        .filter((s) => s.length >= 2)
        .slice(0, 8);

      await submitServiceProviderRegistration({
        fullName: fullName.trim(),
        companyName: companyName.trim() || undefined,
        professionalTitle: professionalTitle.trim() || undefined,
        phone: phoneCheck.e164,
        email: email.trim(),
        category,
        categories: mergedCategories,
        skills: parsedSkills.length > 0 ? parsedSkills : undefined,
        city: city.trim(),
        state: state.trim(),
        experienceYears: parseInt(experienceYears, 10),
        portfolioUrl: portfolioUrl.trim() || undefined,
        bio: bio.trim(),
      });
      setSubmitted(true);
    } catch (err: any) {
      console.error('Registration failed:', err);
      setErrors({
        form:
          err?.message ||
          'Submission error. Please ensure your email inbox is verified and your mobile number is valid.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setSubmitted(false);
    setFullName('');
    setCompanyName('');
    setProfessionalTitle('');
    setSkillsInput('');
    setAdditionalCategories([]);
    setPhoneNumber('');
    setCity('');
    setPortfolioUrl('');
    setBio('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
      aria-labelledby="provider-modal-title"
    >
      <div className="glass-card w-full max-w-lg rounded-3xl p-6 sm:p-8 border border-cyan-500/30 shadow-[0_0_50px_rgba(0,242,254,0.2)] max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-6">
          <div>
            <span className="text-[10px] text-cyan-400 font-mono uppercase tracking-wider block">
              SkillConnect Verified Talent Network
            </span>
            <h2 id="provider-modal-title" className="text-lg font-bold text-white tracking-tight">
              Service Professional Registration
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Pre-register for early verified onboarding across India ahead of the 1 January 2027 launch.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white rounded-lg glass-panel cursor-pointer"
            aria-label="Close Modal"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {submitted ? (
          <div className="space-y-4 py-4 text-center" role="status">
            <div className="w-14 h-14 mx-auto rounded-full bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center text-emerald-400">
              <Check className="w-7 h-7" aria-hidden="true" />
            </div>
            <h3 className="text-base font-bold text-white">Application Successfully Registered!</h3>
            <p className="text-xs text-slate-300 leading-relaxed max-w-sm mx-auto">
              Your verified profile and mobile number have been saved to SkillConnect Cloud Firestore (
              <strong className="text-cyan-400">global-capsule-zbcxw</strong>) under verification review. Abhishek Singh and the administration team will review your credentials.
            </p>
            <div className="p-3 bg-cyan-950/40 border border-cyan-500/20 rounded-xl text-xs text-cyan-200 flex items-center justify-center gap-2">
              <Database className="w-4 h-4 text-cyan-400" aria-hidden="true" />
              <span>Status: Pending Verification</span>
            </div>
            <div className="pt-2">
              <button
                type="button"
                onClick={handleReset}
                className="px-6 py-2.5 rounded-xl font-semibold text-xs uppercase tracking-wider text-white bg-gradient-to-r from-cyan-500 to-purple-600 hover:from-cyan-400 hover:to-purple-500 cursor-pointer"
              >
                Close &amp; Return
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 text-xs" noValidate>
            {errors.form && (
              <div
                role="alert"
                className="p-3 bg-rose-950/40 border border-rose-500/30 rounded-xl text-rose-300 text-xs flex items-center gap-2"
              >
                <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{errors.form}</span>
              </div>
            )}

            {/* Full Name & Company */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="provider-full-name"
                  className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5"
                >
                  Full Name <span className="text-rose-400">*</span>
                </label>
                <div className="relative">
                  <User
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="provider-full-name"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Ramesh Verma"
                    aria-invalid={Boolean(errors.fullName)}
                    aria-describedby={errors.fullName ? 'provider-fullname-error' : undefined}
                    className="w-full pl-9 pr-3 py-2.5 bg-slate-950/90 border border-slate-800 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
                  />
                </div>
                {errors.fullName && (
                  <p id="provider-fullname-error" role="alert" className="text-[11px] text-rose-400 mt-1">
                    {errors.fullName}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="provider-company-name"
                  className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5"
                >
                  Business / Company Name
                </label>
                <input
                  id="provider-company-name"
                  type="text"
                  maxLength={120}
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="Optional studio or company"
                  className="w-full px-3 py-2.5 bg-slate-950/90 border border-slate-800 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
                />
              </div>
            </div>

            {/* Centralized 6-Digit Email OTP Verification */}
            <EmailVerificationField
              id="provider-email"
              formType="service_provider_registration"
              email={email}
              onEmailChange={(val) => {
                setEmail(val);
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
              id="provider-phone"
              countryCode={countryCode}
              onCountryCodeChange={setCountryCode}
              phoneNumber={phoneNumber}
              onPhoneNumberChange={(val) => {
                setPhoneNumber(val);
                if (errors.phone) setErrors((prev) => ({ ...prev, phone: '' }));
              }}
              externalError={errors.phone || null}
            />

            {/* Skill Category & Experience */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="provider-category"
                  className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5"
                >
                  Primary Skill Category <span className="text-rose-400">*</span>
                </label>
                <div className="relative">
                  <Briefcase
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none"
                    aria-hidden="true"
                  />
                  <select
                    id="provider-category"
                    value={category}
                    onChange={(e) => {
                      const nextCat = e.target.value;
                      setCategory(nextCat);
                      setAdditionalCategories((prev) => prev.filter((c) => c !== nextCat));
                    }}
                    className="w-full pl-9 pr-3 py-2.5 bg-slate-950/90 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-cyan-400"
                  >
                    {POPULAR_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat} className="bg-slate-900 text-white">
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="provider-experience"
                  className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5"
                >
                  Experience (Years) <span className="text-rose-400">*</span>
                </label>
                <div className="relative">
                  <Award
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="provider-experience"
                    type="number"
                    min="0"
                    max="50"
                    required
                    value={experienceYears}
                    onChange={(e) => setExperienceYears(e.target.value)}
                    aria-invalid={Boolean(errors.experienceYears)}
                    aria-describedby={errors.experienceYears ? 'provider-experience-error' : undefined}
                    className="w-full pl-9 pr-3 py-2.5 bg-slate-950/90 border border-slate-800 rounded-xl text-sm text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>
                {errors.experienceYears && (
                  <p id="provider-experience-error" role="alert" className="text-[11px] text-rose-400 mt-1">
                    {errors.experienceYears}
                  </p>
                )}
              </div>
            </div>

            {/* Public Professional Title & Skills */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="provider-professional-title"
                  className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5"
                >
                  Professional Title
                </label>
                <input
                  id="provider-professional-title"
                  type="text"
                  maxLength={100}
                  value={professionalTitle}
                  onChange={(e) => setProfessionalTitle(e.target.value)}
                  placeholder="e.g. Senior Web & UI Designer"
                  className="w-full px-3 py-2.5 bg-slate-950/90 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
                />
              </div>
              <div>
                <label
                  htmlFor="provider-skills"
                  className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5"
                >
                  Key Skills (Comma-Separated)
                </label>
                <input
                  id="provider-skills"
                  type="text"
                  maxLength={180}
                  value={skillsInput}
                  onChange={(e) => setSkillsInput(e.target.value)}
                  placeholder="e.g. React, Figma, WordPress"
                  className="w-full px-3 py-2.5 bg-slate-950/90 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
                />
              </div>
            </div>

            {/* Additional Categories for Automatic Multi-Category Publishing */}
            <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 space-y-2">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-bold uppercase tracking-wider text-slate-400">
                  Additional Categories (Optional, max 3)
                </span>
                <span className="font-mono text-cyan-400">{additionalCategories.length}/3</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {MARKETPLACE_CATEGORIES.filter((c) => c !== category).map((catName) => {
                  const selected = additionalCategories.includes(catName);
                  return (
                    <button
                      key={catName}
                      type="button"
                      onClick={() => toggleAdditionalCategory(catName)}
                      className={`px-2 py-1 rounded-lg text-[10px] font-semibold border cursor-pointer ${
                        selected
                          ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                          : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      {selected ? `✓ ${catName}` : `+ ${catName}`}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* City & State in India */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="provider-city"
                  className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5"
                >
                  City <span className="text-rose-400">*</span>
                </label>
                <div className="relative">
                  <MapPin
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="provider-city"
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="e.g. Lucknow / Bengaluru"
                    aria-invalid={Boolean(errors.city)}
                    aria-describedby={errors.city ? 'provider-city-error' : undefined}
                    className="w-full pl-9 pr-3 py-2.5 bg-slate-950/90 border border-slate-800 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
                  />
                </div>
                {errors.city && (
                  <p id="provider-city-error" role="alert" className="text-[11px] text-rose-400 mt-1">
                    {errors.city}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="provider-state"
                  className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5"
                >
                  State in India <span className="text-rose-400">*</span>
                </label>
                <input
                  id="provider-state"
                  type="text"
                  required
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  placeholder="e.g. Uttar Pradesh, Karnataka"
                  aria-invalid={Boolean(errors.state)}
                  aria-describedby={errors.state ? 'provider-state-error' : undefined}
                  className="w-full px-3 py-2.5 bg-slate-950/90 border border-slate-800 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
                />
                {errors.state && (
                  <p id="provider-state-error" role="alert" className="text-[11px] text-rose-400 mt-1">
                    {errors.state}
                  </p>
                )}
              </div>
            </div>

            {/* Portfolio URL */}
            <div>
              <label
                htmlFor="provider-portfolio"
                className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5"
              >
                Portfolio / Website URL
              </label>
              <input
                id="provider-portfolio"
                type="url"
                maxLength={300}
                value={portfolioUrl}
                onChange={(e) => setPortfolioUrl(e.target.value)}
                placeholder="https://yourportfolio.com"
                className="w-full px-3 py-2.5 bg-slate-950/90 border border-slate-800 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
              />
              {errors.portfolioUrl && (
                <p role="alert" className="text-[11px] text-rose-400 mt-1">
                  {errors.portfolioUrl}
                </p>
              )}
            </div>

            {/* Bio / Services */}
            <div>
              <label
                htmlFor="provider-bio"
                className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5"
              >
                Short Description of Services <span className="text-rose-400">*</span>
              </label>
              <textarea
                id="provider-bio"
                rows={3}
                required
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Mention your tools, certifications, completed work, or key projects..."
                aria-invalid={Boolean(errors.bio)}
                aria-describedby={errors.bio ? 'provider-bio-error' : undefined}
                className="w-full px-3 py-2.5 bg-slate-950/90 border border-slate-800 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 resize-y"
              />
              {errors.bio && (
                <p id="provider-bio-error" role="alert" className="text-[11px] text-rose-400 mt-1">
                  {errors.bio}
                </p>
              )}
            </div>

            {/* Submit Button */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full px-5 py-3 rounded-xl font-bold text-xs uppercase tracking-wider text-[#071426] bg-gradient-to-r from-[#08C8F0] to-[#27D879] hover:brightness-110 shadow-[0_0_20px_rgba(8,200,240,0.3)] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Verifying &amp; Saving to Firestore...</span>
                  </>
                ) : (
                  <>
                    <Database className="w-4 h-4" />
                    <span>Submit for Verification</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
