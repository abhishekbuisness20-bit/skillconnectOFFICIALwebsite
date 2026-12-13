import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  Award,
  Briefcase,
  Building2,
  CheckCircle2,
  Globe,
  Loader2,
  MapPin,
  Send,
  ShieldCheck,
  User,
  UserPlus,
} from 'lucide-react';
import { MARKETPLACE_CATEGORIES } from '../data/websiteContent';
import {
  submitActivityReport,
  submitServiceProviderRegistration,
} from '../services/firestoreService';
import { EmailVerificationField } from './EmailVerificationField';
import { PhoneInputField } from './PhoneInputField';
import { validateEmailFormat, validateMobileNumber } from '../utils/validation';

export type RegistrationHubTab = 'provider' | 'specialist';

interface ProviderRegistrationSectionProps {
  activeTab: RegistrationHubTab;
  onTabChange: (tab: RegistrationHubTab) => void;
  preselectedCategory?: string;
}

const ALL_PROVIDER_CATEGORIES = [
  ...MARKETPLACE_CATEGORIES,
  'Electrical & Wiring',
  'Plumbing & Sanitation',
  'Carpentry & Woodwork',
  'Academic Tutoring & Mentorship',
  'Other Verified Skill',
];

export const ProviderRegistrationSection: React.FC<ProviderRegistrationSectionProps> = ({
  activeTab,
  onTabChange,
  preselectedCategory,
}) => {
  // Provider Registration State
  const [fullName, setFullName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [professionalTitle, setProfessionalTitle] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');
  const [email, setEmail] = useState('');
  const [providerEmailVerified, setProviderEmailVerified] = useState(false);
  const [providerCountryCode, setProviderCountryCode] = useState('+91');
  const [providerPhone, setProviderPhone] = useState('');
  const [category, setCategory] = useState<string>(MARKETPLACE_CATEGORIES[0]);
  const [additionalCategories, setAdditionalCategories] = useState<string[]>([]);
  const [skillsInput, setSkillsInput] = useState('');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('');
  const [experienceYears, setExperienceYears] = useState('2');
  const [portfolioUrl, setPortfolioUrl] = useState('');
  const [bio, setBio] = useState('');
  const [providerErrors, setProviderErrors] = useState<Record<string, string>>({});
  const [providerSubmitting, setProviderSubmitting] = useState(false);
  const [providerSuccessId, setProviderSuccessId] = useState<string | null>(null);

  // Customer Requirement / Specialist Request State
  const [clientName, setClientName] = useState('');
  const [clientCompany, setClientCompany] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [clientEmailVerified, setClientEmailVerified] = useState(false);
  const [clientCountryCode, setClientCountryCode] = useState('+91');
  const [clientPhone, setClientPhone] = useState('');
  const [requestedCategory, setRequestedCategory] = useState<string>(MARKETPLACE_CATEGORIES[0]);
  const [clientCity, setClientCity] = useState('');
  const [projectScope, setProjectScope] = useState('');
  const [clientErrors, setClientErrors] = useState<Record<string, string>>({});
  const [clientSubmitting, setClientSubmitting] = useState(false);
  const [clientSuccessId, setClientSuccessId] = useState<string | null>(null);

  useEffect(() => {
    if (preselectedCategory) {
      setCategory(preselectedCategory);
      setRequestedCategory(preselectedCategory);
    }
  }, [preselectedCategory]);

  const toggleAdditionalCategory = (catName: string) => {
    if (catName === category) return;
    setAdditionalCategories((prev) => {
      if (prev.includes(catName)) {
        return prev.filter((c) => c !== catName);
      }
      if (prev.length >= 3) return prev;
      return [...prev, catName];
    });
  };

  const validateProviderForm = () => {
    const errs: Record<string, string> = {};
    if (!fullName.trim() || fullName.trim().length < 2) {
      errs.fullName = 'Please enter your full name (minimum 2 characters).';
    }
    const emailCheck = validateEmailFormat(email);
    if (!emailCheck.valid) {
      errs.email = emailCheck.error || 'Please enter a valid email address.';
    } else if (!providerEmailVerified) {
      errs.email =
        'Email OTP verification required: Click "Send 6-Digit OTP" and verify your 6-digit code before submitting.';
    }
    const phoneCheck = validateMobileNumber(providerCountryCode, providerPhone);
    if (!phoneCheck.valid) {
      errs.phone = phoneCheck.error || 'Please enter a valid mobile number with country code.';
    }
    if (!city.trim() || city.trim().length < 2) {
      errs.city = 'Please enter your city or location.';
    }
    if (!stateName.trim() || stateName.trim().length < 2) {
      errs.stateName = 'Please enter your state in India.';
    }
    const expNum = Number(experienceYears);
    if (Number.isNaN(expNum) || expNum < 0 || expNum > 50) {
      errs.experienceYears = 'Please enter years of experience between 0 and 50.';
    }
    if (portfolioUrl.trim() && !/^https?:\/\/.+/i.test(portfolioUrl.trim())) {
      errs.portfolioUrl = 'Portfolio URL must start with https:// or http://';
    }
    if (photoUrl.trim() && !/^https?:\/\/.+/i.test(photoUrl.trim())) {
      errs.photoUrl = 'Profile photo URL must start with https:// or http://';
    }
    if (!bio.trim() || bio.trim().length < 10) {
      errs.bio = 'Please write a short description of your services (minimum 10 characters).';
    }
    setProviderErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleProviderSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateProviderForm()) return;

    const phoneCheck = validateMobileNumber(providerCountryCode, providerPhone);
    setProviderSubmitting(true);
    setProviderErrors({});
    try {
      const mergedCategories = Array.from(
        new Set([category, ...additionalCategories.filter((c) => c !== category)])
      );
      const parsedSkills = skillsInput
        .split(',')
        .map((s) => s.trim())
        .filter((s) => s.length >= 2)
        .slice(0, 8);

      const res = await submitServiceProviderRegistration({
        fullName: fullName.trim(),
        companyName: companyName.trim() || undefined,
        professionalTitle: professionalTitle.trim() || undefined,
        photoUrl: photoUrl.trim() || undefined,
        email: email.trim(),
        phone: phoneCheck.e164,
        category,
        categories: mergedCategories,
        skills: parsedSkills.length > 0 ? parsedSkills : undefined,
        city: city.trim(),
        state: stateName.trim(),
        experienceYears: Number(experienceYears),
        portfolioUrl: portfolioUrl.trim() || undefined,
        bio: bio.trim(),
      });
      setProviderSuccessId(res.id);
      setFullName('');
      setCompanyName('');
      setProfessionalTitle('');
      setPhotoUrl('');
      setAdditionalCategories([]);
      setSkillsInput('');
      setProviderPhone('');
      setCity('');
      setStateName('');
      setExperienceYears('2');
      setPortfolioUrl('');
      setBio('');
    } catch (err: any) {
      console.warn('Service provider registration submission failed:', err);
      setProviderErrors({
        form:
          err?.message ||
          'Unable to submit registration right now. Please ensure your email inbox is verified and your mobile number is valid.',
      });
    } finally {
      setProviderSubmitting(false);
    }
  };

  const validateClientForm = () => {
    const errs: Record<string, string> = {};
    if (!clientName.trim() || clientName.trim().length < 2) {
      errs.clientName = 'Please enter your full name (minimum 2 characters).';
    }
    const emailCheck = validateEmailFormat(clientEmail);
    if (!emailCheck.valid) {
      errs.clientEmail = emailCheck.error || 'Please enter a valid email address.';
    } else if (!clientEmailVerified) {
      errs.clientEmail =
        'Email OTP verification required: Click "Send 6-Digit OTP" and verify your 6-digit code before submitting.';
    }
    const phoneCheck = validateMobileNumber(clientCountryCode, clientPhone);
    if (!phoneCheck.valid) {
      errs.clientPhone = phoneCheck.error || 'A valid mobile number with country code is required.';
    }
    if (!clientCity.trim() || clientCity.trim().length < 2) {
      errs.clientCity = 'Please enter your city or location.';
    }
    if (!projectScope.trim() || projectScope.trim().length < 10) {
      errs.projectScope = 'Please describe your requirement (minimum 10 characters).';
    }
    setClientErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleClientSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateClientForm()) return;

    const phoneCheck = validateMobileNumber(clientCountryCode, clientPhone);
    setClientSubmitting(true);
    setClientErrors({});
    try {
      const compiledDetails = [
        `Requested Category: ${requestedCategory}`,
        clientCompany.trim() ? `Company / Organization: ${clientCompany.trim()}` : null,
        `Verified Contact Mobile: ${phoneCheck.e164}`,
        `Location: ${clientCity.trim()}`,
        `Project Requirement: ${projectScope.trim()}`,
      ]
        .filter(Boolean)
        .join('\n');

      const res = await submitActivityReport({
        actionType: 'Specialist Requirement Request',
        targetFeature: requestedCategory,
        customerName: clientName.trim(),
        customerEmail: clientEmail.trim(),
        phone: phoneCheck.e164,
        details: compiledDetails,
      });
      setClientSuccessId(res.id);
      setClientName('');
      setClientCompany('');
      setClientPhone('');
      setClientCity('');
      setProjectScope('');
    } catch (err: any) {
      console.warn('Specialist request submission failed:', err);
      setClientErrors({
        form:
          err?.message ||
          'Unable to submit your requirement right now. Please verify your email inbox ownership and mobile number.',
      });
    } finally {
      setClientSubmitting(false);
    }
  };

  return (
    <section
      id="provider-registration-hub"
      aria-labelledby="provider-hub-heading"
      className="py-20 relative border-t border-white/5"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left Column: Process Overview & Verification Expectations */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <div className="text-xs font-semibold uppercase tracking-widest text-[#08C8F0] mb-2">
                Verified Onboarding &amp; Talent Matching
              </div>
              <h2
                id="provider-hub-heading"
                className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight [text-wrap:balance]"
              >
                Register as a Service Provider or Request a Specialist
              </h2>
              <p className="text-sm sm:text-base text-slate-300 mt-4 leading-relaxed">
                Pre-register your profile ahead of our <strong className="text-white">1 January 2027</strong> launch or submit a customer requirement so our administration team can match you with verified Indian specialists.
              </p>
            </div>

            <div className="space-y-4 pt-2 border-t border-white/10">
              <div className="flex items-start gap-3">
                <span className="text-xs font-mono font-bold text-[#08C8F0] mt-0.5 shrink-0">01.</span>
                <div>
                  <h3 className="text-sm font-bold text-white">Verify Real Email Inbox &amp; Mobile Number</h3>
                  <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                    Every provider registration and client requirement requires verified email inbox ownership and a mandatory mobile number.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <span className="text-xs font-mono font-bold text-[#27D879] mt-0.5 shrink-0">02.</span>
                <div>
                  <h3 className="text-sm font-bold text-white">Administration Verification Review</h3>
                  <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                    Submissions are recorded directly in SkillConnect Cloud Firestore for review by Founder Abhishek Singh and the administration team.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <span className="text-xs font-mono font-bold text-[#08C8F0] mt-0.5 shrink-0">03.</span>
                <div>
                  <h3 className="text-sm font-bold text-white">Priority 1 January 2027 Marketplace Onboarding</h3>
                  <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                    Verified providers and early client requirements receive priority matching as SkillConnect launches across India on 1 January 2027.
                  </p>
                </div>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-[#071426]/90 border border-[#08C8F0]/25 text-xs text-slate-300 flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-[#27D879] shrink-0 mt-0.5" aria-hidden="true" />
              <p className="leading-relaxed">
                All registration and requirement records are protected under SkillConnect&apos;s strict privacy, Firebase Security Rules, and zero data-sale policy.
              </p>
            </div>
          </div>

          {/* Right Column: Dual-Tab Interactive Form */}
          <div className="lg:col-span-7 glass-card rounded-3xl p-6 sm:p-8 border border-[#08C8F0]/25 shadow-2xl">
            {/* Dual-Tab Switcher */}
            <div
              role="tablist"
              aria-label="Choose registration or specialist request mode"
              className="grid grid-cols-1 sm:grid-cols-2 gap-2 p-1.5 rounded-2xl bg-[#071426] border border-white/10 mb-6"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'provider'}
                onClick={() => {
                  onTabChange('provider');
                  setProviderSuccessId(null);
                }}
                className={`min-h-[44px] px-4 py-2.5 rounded-xl text-xs font-semibold transition-all flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap ${
                  activeTab === 'provider'
                    ? 'bg-gradient-to-r from-[#08C8F0] to-[#27D879] text-[#071426] shadow-md'
                    : 'text-slate-300 hover:text-white hover:bg-white/5'
                }`}
              >
                <UserPlus className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Pre-Register as Service Provider</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'specialist'}
                onClick={() => {
                  onTabChange('specialist');
                  setClientSuccessId(null);
                }}
                className={`min-h-[44px] px-4 py-2.5 rounded-xl text-xs font-semibold transition-all flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap ${
                  activeTab === 'specialist'
                    ? 'bg-gradient-to-r from-[#08C8F0] to-[#27D879] text-[#071426] shadow-md'
                    : 'text-slate-300 hover:text-white hover:bg-white/5'
                }`}
              >
                <Briefcase className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Request a Specialist</span>
              </button>
            </div>

            {/* TAB 1: Service Provider Registration Form */}
            {activeTab === 'provider' && (
              <div role="tabpanel" aria-label="Service Provider Verification Registration">
                {providerSuccessId ? (
                  <div
                    role="status"
                    className="py-8 px-4 text-center space-y-4 rounded-2xl bg-[#071426]/80 border border-[#27D879]/35"
                  >
                    <div className="w-14 h-14 mx-auto rounded-full bg-[#27D879]/15 border border-[#27D879]/40 flex items-center justify-center text-[#27D879]">
                      <CheckCircle2 className="w-7 h-7" aria-hidden="true" />
                    </div>
                    <h3 className="text-lg font-bold text-white">
                      Submitted for SkillConnect Verification
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-300 max-w-md mx-auto leading-relaxed">
                      Your verified service provider profile and mobile number have been saved securely in Firebase Firestore under{' '}
                      <strong className="text-[#08C8F0]">Pending Verification</strong>. Reference ID:{' '}
                      <span className="font-mono text-white">{providerSuccessId}</span>
                    </p>
                    <button
                      type="button"
                      onClick={() => setProviderSuccessId(null)}
                      className="min-h-[44px] px-5 py-2.5 rounded-xl text-xs font-semibold uppercase tracking-wider text-white bg-white/10 hover:bg-white/15 border border-white/15 cursor-pointer"
                    >
                      Register Another Profile
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleProviderSubmit} className="space-y-4" noValidate>
                    {providerErrors.form && (
                      <div
                        role="alert"
                        className="p-3.5 rounded-xl bg-rose-950/50 border border-rose-500/35 text-rose-200 text-xs flex items-center gap-2"
                      >
                        <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" aria-hidden="true" />
                        <span>{providerErrors.form}</span>
                      </div>
                    )}

                    {/* Row 1: Full Name & Business/Company Name */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="hub-full-name"
                          className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5"
                        >
                          Full Name <span className="text-rose-400">*</span>
                        </label>
                        <div className="relative">
                          <User
                            className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none"
                            aria-hidden="true"
                          />
                          <input
                            id="hub-full-name"
                            type="text"
                            required
                            maxLength={100}
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            placeholder="e.g. Aarav Sharma"
                            className="w-full min-h-[44px] pl-10 pr-3.5 py-2.5 bg-slate-950/90 border border-slate-800 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#08C8F0]"
                          />
                        </div>
                        {providerErrors.fullName && (
                          <p role="alert" className="text-xs text-rose-300 mt-1">
                            {providerErrors.fullName}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="hub-company-name"
                          className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5"
                        >
                          Business / Company Name
                        </label>
                        <div className="relative">
                          <Building2
                            className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none"
                            aria-hidden="true"
                          />
                          <input
                            id="hub-company-name"
                            type="text"
                            maxLength={120}
                            value={companyName}
                            onChange={(e) => setCompanyName(e.target.value)}
                            placeholder="Optional studio or company name"
                            className="w-full min-h-[44px] pl-10 pr-3.5 py-2.5 bg-slate-950/90 border border-slate-800 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#08C8F0]"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Row 2: Centralized 6-Digit Email OTP Verification */}
                    <EmailVerificationField
                      id="hub-email"
                      formType="service_provider_registration"
                      email={email}
                      onEmailChange={(val) => {
                        setEmail(val);
                        if (providerErrors.email) {
                          setProviderErrors((prev) => ({ ...prev, email: '' }));
                        }
                      }}
                      onVerificationChange={(verified) => {
                        setProviderEmailVerified(verified);
                        if (verified && providerErrors.email) {
                          setProviderErrors((prev) => ({ ...prev, email: '' }));
                        }
                      }}
                      externalError={providerErrors.email || null}
                    />

                    {/* Row 3: Mandatory Mobile Number */}
                    <PhoneInputField
                      id="hub-phone"
                      countryCode={providerCountryCode}
                      onCountryCodeChange={setProviderCountryCode}
                      phoneNumber={providerPhone}
                      onPhoneNumberChange={(val) => {
                        setProviderPhone(val);
                        if (providerErrors.phone) {
                          setProviderErrors((prev) => ({ ...prev, phone: '' }));
                        }
                      }}
                      externalError={providerErrors.phone || null}
                    />

                    {/* Row 4: Primary Skill Category & Years of Experience */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="hub-category"
                          className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5"
                        >
                          Primary Skill Category <span className="text-rose-400">*</span>
                        </label>
                        <div className="relative">
                          <Briefcase
                            className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none"
                            aria-hidden="true"
                          />
                          <select
                            id="hub-category"
                            value={category}
                            onChange={(e) => {
                              const nextCat = e.target.value;
                              setCategory(nextCat);
                              setAdditionalCategories((prev) => prev.filter((c) => c !== nextCat));
                            }}
                            className="w-full min-h-[44px] pl-10 pr-3.5 py-2.5 bg-slate-950/90 border border-slate-800 rounded-xl text-sm text-white focus:outline-none focus:border-[#08C8F0]"
                          >
                            {ALL_PROVIDER_CATEGORIES.map((cat) => (
                              <option key={cat} value={cat} className="bg-[#071426] text-white">
                                {cat}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="hub-experience"
                          className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5"
                        >
                          Years of Experience <span className="text-rose-400">*</span>
                        </label>
                        <div className="relative">
                          <Award
                            className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none"
                            aria-hidden="true"
                          />
                          <input
                            id="hub-experience"
                            type="number"
                            min={0}
                            max={50}
                            required
                            value={experienceYears}
                            onChange={(e) => setExperienceYears(e.target.value)}
                            className="w-full min-h-[44px] pl-10 pr-3.5 py-2.5 bg-slate-950/90 border border-slate-800 rounded-xl text-sm text-white focus:outline-none focus:border-[#08C8F0] tabular-nums"
                          />
                        </div>
                        {providerErrors.experienceYears && (
                          <p role="alert" className="text-xs text-rose-300 mt-1">
                            {providerErrors.experienceYears}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Row 4B: Professional Title & Skills (for Public Profile Discovery) */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="hub-professional-title"
                          className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5"
                        >
                          Public Professional Title
                        </label>
                        <input
                          id="hub-professional-title"
                          type="text"
                          maxLength={100}
                          value={professionalTitle}
                          onChange={(e) => setProfessionalTitle(e.target.value)}
                          placeholder="e.g. Full-Stack Web Developer & UI/UX Engineer"
                          className="w-full min-h-[44px] px-3.5 py-2.5 bg-slate-950/90 border border-slate-800 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#08C8F0]"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="hub-skills"
                          className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5"
                        >
                          Key Skills (Comma-Separated)
                        </label>
                        <input
                          id="hub-skills"
                          type="text"
                          maxLength={180}
                          value={skillsInput}
                          onChange={(e) => setSkillsInput(e.target.value)}
                          placeholder="e.g. React, TypeScript, Figma, SEO"
                          className="w-full min-h-[44px] px-3.5 py-2.5 bg-slate-950/90 border border-slate-800 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#08C8F0]"
                        />
                      </div>
                    </div>

                    {/* Row 4C: Optional Additional Categories for Automatic Multi-Category Publishing */}
                    <div className="p-3.5 rounded-2xl bg-slate-950/70 border border-slate-800/90 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-300">
                          Additional Categories (Optional — Up to 3 for Multi-Category Publishing)
                        </span>
                        <span className="text-[11px] font-mono text-[#27D879]">
                          {additionalCategories.length}/3 selected
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {MARKETPLACE_CATEGORIES.filter((c) => c !== category).map((catName) => {
                          const isSelected = additionalCategories.includes(catName);
                          return (
                            <button
                              key={catName}
                              type="button"
                              onClick={() => toggleAdditionalCategory(catName)}
                              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer ${
                                isSelected
                                  ? 'bg-[#27D879]/20 border-[#27D879] text-[#27D879]'
                                  : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-600 hover:text-white'
                              }`}
                            >
                              {isSelected ? `✓ ${catName}` : `+ ${catName}`}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Row 5: City / Location & State */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="hub-city"
                          className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5"
                        >
                          City / Location <span className="text-rose-400">*</span>
                        </label>
                        <div className="relative">
                          <MapPin
                            className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none"
                            aria-hidden="true"
                          />
                          <input
                            id="hub-city"
                            type="text"
                            required
                            maxLength={60}
                            value={city}
                            onChange={(e) => setCity(e.target.value)}
                            placeholder="e.g. Bengaluru, Mumbai, Lucknow"
                            className="w-full min-h-[44px] pl-10 pr-3.5 py-2.5 bg-slate-950/90 border border-slate-800 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#08C8F0]"
                          />
                        </div>
                        {providerErrors.city && (
                          <p role="alert" className="text-xs text-rose-300 mt-1">
                            {providerErrors.city}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="hub-state"
                          className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5"
                        >
                          State (India) <span className="text-rose-400">*</span>
                        </label>
                        <input
                          id="hub-state"
                          type="text"
                          required
                          maxLength={60}
                          value={stateName}
                          onChange={(e) => setStateName(e.target.value)}
                          placeholder="e.g. Karnataka, Maharashtra, UP"
                          className="w-full min-h-[44px] px-3.5 py-2.5 bg-slate-950/90 border border-slate-800 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#08C8F0]"
                        />
                        {providerErrors.stateName && (
                          <p role="alert" className="text-xs text-rose-300 mt-1">
                            {providerErrors.stateName}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Row 6: Portfolio / Website URL & Optional Profile Photo URL */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="hub-portfolio"
                          className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5"
                        >
                          Portfolio / Website URL
                        </label>
                        <div className="relative">
                          <Globe
                            className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none"
                            aria-hidden="true"
                          />
                          <input
                            id="hub-portfolio"
                            type="url"
                            maxLength={300}
                            value={portfolioUrl}
                            onChange={(e) => setPortfolioUrl(e.target.value)}
                            placeholder="https://yourportfolio.com or GitHub / Behance"
                            className="w-full min-h-[44px] pl-10 pr-3.5 py-2.5 bg-slate-950/90 border border-slate-800 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#08C8F0]"
                          />
                        </div>
                        {providerErrors.portfolioUrl && (
                          <p role="alert" className="text-xs text-rose-300 mt-1">
                            {providerErrors.portfolioUrl}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="hub-photo-url"
                          className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5"
                        >
                          Profile Photo URL (Optional)
                        </label>
                        <input
                          id="hub-photo-url"
                          type="url"
                          maxLength={500}
                          value={photoUrl}
                          onChange={(e) => setPhotoUrl(e.target.value)}
                          placeholder="https://... (or auto initials avatar)"
                          className="w-full min-h-[44px] px-3.5 py-2.5 bg-slate-950/90 border border-slate-800 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#08C8F0]"
                        />
                        {providerErrors.photoUrl && (
                          <p role="alert" className="text-xs text-rose-300 mt-1">
                            {providerErrors.photoUrl}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Row 7: Short Description of Services */}
                    <div>
                      <label
                        htmlFor="hub-bio"
                        className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5"
                      >
                        Short Description of Services <span className="text-rose-400">*</span>
                      </label>
                      <textarea
                        id="hub-bio"
                        rows={3}
                        required
                        maxLength={1000}
                        value={bio}
                        onChange={(e) => setBio(e.target.value)}
                        placeholder="Summarize your core services, tools, completed client work, and service availability..."
                        className="w-full px-3.5 py-2.5 bg-slate-950/90 border border-slate-800 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#08C8F0] resize-y"
                      />
                      {providerErrors.bio && (
                        <p role="alert" className="text-xs text-rose-300 mt-1">
                          {providerErrors.bio}
                        </p>
                      )}
                    </div>

                    <button
                      type="submit"
                      disabled={providerSubmitting}
                      className="w-full min-h-[48px] px-6 py-3 rounded-xl font-bold text-xs uppercase tracking-wider text-[#071426] bg-gradient-to-r from-[#08C8F0] to-[#27D879] hover:brightness-110 shadow-[0_0_24px_rgba(8,200,240,0.3)] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                    >
                      {providerSubmitting ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                          <span>Verifying &amp; Submitting to SkillConnect...</span>
                        </>
                      ) : (
                        <>
                          <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                          <span>Submit for Verification</span>
                        </>
                      )}
                    </button>
                  </form>
                )}
              </div>
            )}

            {/* TAB 2: Customer Requirement / Request a Specialist Form */}
            {activeTab === 'specialist' && (
              <div role="tabpanel" aria-label="Submit Customer Requirement or Request a Specialist">
                {clientSuccessId ? (
                  <div
                    role="status"
                    className="py-8 px-4 text-center space-y-4 rounded-2xl bg-[#071426]/80 border border-[#08C8F0]/35"
                  >
                    <div className="w-14 h-14 mx-auto rounded-full bg-[#08C8F0]/15 border border-[#08C8F0]/40 flex items-center justify-center text-[#08C8F0]">
                      <CheckCircle2 className="w-7 h-7" aria-hidden="true" />
                    </div>
                    <h3 className="text-lg font-bold text-white">
                      Verified Specialist Requirement Received
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-300 max-w-md mx-auto leading-relaxed">
                      Your verified requirement and mobile contact have been recorded securely in SkillConnect Cloud Firestore for specialist matching. Reference ID:{' '}
                      <span className="font-mono text-white">{clientSuccessId}</span>
                    </p>
                    <button
                      type="button"
                      onClick={() => setClientSuccessId(null)}
                      className="min-h-[44px] px-5 py-2.5 rounded-xl text-xs font-semibold uppercase tracking-wider text-white bg-white/10 hover:bg-white/15 border border-white/15 cursor-pointer"
                    >
                      Submit Another Requirement
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleClientSubmit} className="space-y-4" noValidate>
                    {clientErrors.form && (
                      <div
                        role="alert"
                        className="p-3.5 rounded-xl bg-rose-950/50 border border-rose-500/35 text-rose-200 text-xs flex items-center gap-2"
                      >
                        <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" aria-hidden="true" />
                        <span>{clientErrors.form}</span>
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="req-name"
                          className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5"
                        >
                          Your Full Name <span className="text-rose-400">*</span>
                        </label>
                        <input
                          id="req-name"
                          type="text"
                          required
                          maxLength={100}
                          value={clientName}
                          onChange={(e) => setClientName(e.target.value)}
                          placeholder="e.g. Priya Mehta"
                          className="w-full min-h-[44px] px-3.5 py-2.5 bg-slate-950/90 border border-slate-800 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#08C8F0]"
                        />
                        {clientErrors.clientName && (
                          <p role="alert" className="text-xs text-rose-300 mt-1">
                            {clientErrors.clientName}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="req-company"
                          className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5"
                        >
                          Company / Organization
                        </label>
                        <input
                          id="req-company"
                          type="text"
                          maxLength={100}
                          value={clientCompany}
                          onChange={(e) => setClientCompany(e.target.value)}
                          placeholder="Optional company or startup name"
                          className="w-full min-h-[44px] px-3.5 py-2.5 bg-slate-950/90 border border-slate-800 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#08C8F0]"
                        />
                      </div>
                    </div>

                    {/* Centralized 6-Digit Email OTP Verification */}
                    <EmailVerificationField
                      id="req-email"
                      formType="specialist_request"
                      label="Work or Personal Email (6-Digit OTP Verification Required)"
                      email={clientEmail}
                      onEmailChange={(val) => {
                        setClientEmail(val);
                        if (clientErrors.clientEmail) {
                          setClientErrors((prev) => ({ ...prev, clientEmail: '' }));
                        }
                      }}
                      onVerificationChange={(verified) => {
                        setClientEmailVerified(verified);
                        if (verified && clientErrors.clientEmail) {
                          setClientErrors((prev) => ({ ...prev, clientEmail: '' }));
                        }
                      }}
                      externalError={clientErrors.clientEmail || null}
                    />

                    {/* Mandatory Mobile Number (Previously Optional, Now Strictly Required) */}
                    <PhoneInputField
                      id="req-phone"
                      countryCode={clientCountryCode}
                      onCountryCodeChange={setClientCountryCode}
                      phoneNumber={clientPhone}
                      onPhoneNumberChange={(val) => {
                        setClientPhone(val);
                        if (clientErrors.clientPhone) {
                          setClientErrors((prev) => ({ ...prev, clientPhone: '' }));
                        }
                      }}
                      externalError={clientErrors.clientPhone || null}
                    />

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="req-category"
                          className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5"
                        >
                          Skill Category Needed <span className="text-rose-400">*</span>
                        </label>
                        <select
                          id="req-category"
                          value={requestedCategory}
                          onChange={(e) => setRequestedCategory(e.target.value)}
                          className="w-full min-h-[44px] px-3.5 py-2.5 bg-slate-950/90 border border-slate-800 rounded-xl text-sm text-white focus:outline-none focus:border-[#08C8F0]"
                        >
                          {MARKETPLACE_CATEGORIES.map((cat) => (
                            <option key={cat} value={cat} className="bg-[#071426] text-white">
                              {cat}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor="req-city"
                          className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5"
                        >
                          City / Remote Preference <span className="text-rose-400">*</span>
                        </label>
                        <input
                          id="req-city"
                          type="text"
                          required
                          maxLength={80}
                          value={clientCity}
                          onChange={(e) => setClientCity(e.target.value)}
                          placeholder="e.g. Delhi NCR, Pune, or Remote (India)"
                          className="w-full min-h-[44px] px-3.5 py-2.5 bg-slate-950/90 border border-slate-800 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#08C8F0]"
                        />
                        {clientErrors.clientCity && (
                          <p role="alert" className="text-xs text-rose-300 mt-1">
                            {clientErrors.clientCity}
                          </p>
                        )}
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="req-scope"
                        className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5"
                      >
                        Project Requirement &amp; Deliverables <span className="text-rose-400">*</span>
                      </label>
                      <textarea
                        id="req-scope"
                        rows={4}
                        required
                        maxLength={2000}
                        value={projectScope}
                        onChange={(e) => setProjectScope(e.target.value)}
                        placeholder="Describe the skill expertise, project deliverables, expected timeline, and any portfolio criteria..."
                        className="w-full px-3.5 py-2.5 bg-slate-950/90 border border-slate-800 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#08C8F0] resize-y"
                      />
                      {clientErrors.projectScope && (
                        <p role="alert" className="text-xs text-rose-300 mt-1">
                          {clientErrors.projectScope}
                        </p>
                      )}
                    </div>

                    <button
                      type="submit"
                      disabled={clientSubmitting}
                      className="w-full min-h-[48px] px-6 py-3 rounded-xl font-bold text-xs uppercase tracking-wider text-[#071426] bg-gradient-to-r from-[#08C8F0] to-[#27D879] hover:brightness-110 shadow-[0_0_24px_rgba(8,200,240,0.3)] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                    >
                      {clientSubmitting ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                          <span>Verifying &amp; Submitting Requirement...</span>
                        </>
                      ) : (
                        <>
                          <Send className="w-4 h-4" aria-hidden="true" />
                          <span>Submit Verified Customer Requirement</span>
                        </>
                      )}
                    </button>
                  </form>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
