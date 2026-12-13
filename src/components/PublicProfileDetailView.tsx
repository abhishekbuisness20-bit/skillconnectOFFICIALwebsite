import React from 'react';
import {
  ArrowLeft,
  Award,
  BadgeCheck,
  Briefcase,
  Building2,
  ExternalLink,
  Layers,
  MapPin,
  Send,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import type { PublishedProviderProfile } from '../services/profilePublishingService';
import type { MarketplaceCategoryId } from '../data/marketplaceData';

interface PublicProfileDetailViewProps {
  profile: PublishedProviderProfile;
  allProfiles: PublishedProviderProfile[];
  onBack: () => void;
  onSelectCategory: (categoryId: MarketplaceCategoryId) => void;
  onSelectProfile: (profile: PublishedProviderProfile) => void;
  onRequestProfessional: (profile: PublishedProviderProfile) => void;
}

export const PublicProfileDetailView: React.FC<PublicProfileDetailViewProps> = ({
  profile,
  allProfiles,
  onBack,
  onSelectCategory,
  onSelectProfile,
  onRequestProfessional,
}) => {
  const relatedProfiles = allProfiles
    .filter(
      (item) =>
        item.providerId !== profile.providerId &&
        item.status === 'approved' &&
        (item.primaryCategoryId === profile.primaryCategoryId ||
          item.categoryIds.some((cid) => profile.categoryIds.includes(cid)))
    )
    .slice(0, 3);

  return (
    <section
      aria-label={`Public profile of ${profile.fullName}`}
      className="py-10 lg:py-12 bg-white/85 min-h-[75vh]"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Top Breadcrumb & Back Navigation */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200/80">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-slate-200 hover:border-[#00A859] text-slate-700 hover:text-[#00A859] text-xs font-bold transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Verified Professionals</span>
          </button>

          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span>Verified Directory</span>
            <span>/</span>
            <button
              type="button"
              onClick={() => onSelectCategory(profile.primaryCategoryId)}
              className="font-bold text-[#00A859] hover:underline cursor-pointer"
            >
              {profile.primaryCategoryName}
            </button>
            <span>/</span>
            <span className="font-semibold text-slate-800">{profile.fullName}</span>
          </div>
        </div>

        {/* Main Profile Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left 8 Columns: Public Profile Card & Bio */}
          <div className="lg:col-span-8 space-y-6">
            <div className="rounded-3xl bg-white border border-slate-200/90 p-6 sm:p-8 shadow-sm space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center gap-5">
                {/* Profile Photo or Initials Avatar */}
                {profile.photoUrl ? (
                  <img
                    src={profile.photoUrl}
                    alt={profile.fullName}
                    className="w-20 h-20 sm:w-24 sm:h-24 rounded-3xl object-cover border-2 border-emerald-500/30 shadow-md shrink-0"
                  />
                ) : (
                  <div
                    className={`w-20 h-20 sm:w-24 sm:h-24 rounded-3xl bg-gradient-to-br ${profile.avatarBg} text-white font-extrabold text-2xl sm:text-3xl flex items-center justify-center shadow-md shrink-0`}
                    aria-hidden="true"
                  >
                    {profile.avatarInitials}
                  </div>
                )}

                <div className="space-y-2 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-[#00A859] text-[11px] font-bold">
                      <BadgeCheck className="w-3.5 h-3.5" />
                      <span>CMS Verified Professional</span>
                    </span>
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 text-[11px] font-semibold">
                      <Award className="w-3.5 h-3.5 text-amber-500" />
                      <span>
                        {profile.experienceYears}{' '}
                        {profile.experienceYears === 1 ? 'Year' : 'Years'} Experience
                      </span>
                    </span>
                  </div>

                  <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                    {profile.fullName}
                  </h1>

                  <p className="text-sm sm:text-base font-semibold text-[#00A859]">
                    {profile.professionalTitle}
                  </p>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 pt-1">
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#00A859]" />
                      <span>
                        {profile.city}, {profile.state}
                      </span>
                    </span>

                    {profile.companyName && (
                      <span className="inline-flex items-center gap-1.5">
                        <Building2 className="w-3.5 h-3.5 text-slate-400" />
                        <span>{profile.companyName}</span>
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Published Categories (Supports Single & Multiple Categories) */}
              <div className="pt-4 border-t border-slate-100 space-y-2.5">
                <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
                  <Layers className="w-3.5 h-3.5 text-[#00A859]" />
                  <span>Published Service Categories</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {profile.categoryIds.map((catId, index) => {
                    const catName =
                      profile.categoryNames[index] || profile.primaryCategoryName;
                    return (
                      <button
                        key={catId}
                        type="button"
                        onClick={() => onSelectCategory(catId)}
                        className="px-3.5 py-1.5 rounded-xl bg-emerald-50/90 hover:bg-[#00A859] border border-emerald-200 text-[#00A859] hover:text-white text-xs font-bold transition-colors cursor-pointer"
                      >
                        {catName}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* About / Professional Bio */}
              <div className="pt-4 border-t border-slate-100 space-y-2.5">
                <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-900">
                  About &amp; Service Expertise
                </h2>
                <p className="text-sm sm:text-base text-slate-700 leading-relaxed whitespace-pre-line">
                  {profile.bio}
                </p>
              </div>

              {/* Verified Skills */}
              {profile.skills.length > 0 && (
                <div className="pt-4 border-t border-slate-100 space-y-2.5">
                  <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
                    <Sparkles className="w-3.5 h-3.5 text-[#00A859]" />
                    <span>Skills &amp; Specializations</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {profile.skills.map((skill) => (
                      <span
                        key={skill}
                        className="px-3 py-1.5 rounded-xl bg-slate-100 border border-slate-200/80 text-slate-800 text-xs font-semibold"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* External Portfolio Link */}
              {profile.portfolioUrl && (
                <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Verified Work Portfolio
                    </div>
                    <div className="text-xs text-slate-600 truncate max-w-md mt-0.5">
                      {profile.portfolioUrl}
                    </div>
                  </div>
                  <a
                    href={profile.portfolioUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-colors"
                  >
                    <span>Visit Portfolio</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              )}
            </div>
          </div>

          {/* Right 4 Columns: Privacy-Protected Project Inquiry Card */}
          <div className="lg:col-span-4 space-y-5">
            <div className="rounded-3xl bg-white border border-emerald-200/90 p-6 shadow-sm space-y-5">
              <div className="space-y-1.5">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#00A859]">
                  Connect on SkillConnect
                </span>
                <h2 className="text-lg font-extrabold text-slate-900">
                  Work with {profile.fullName}
                </h2>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Send a verified project brief or service request through SkillConnect to collaborate with {profile.fullName} in{' '}
                  <strong className="text-slate-900">{profile.primaryCategoryName}</strong>.
                </p>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Primary Field</span>
                  <span className="font-bold text-slate-900">{profile.rawCategory}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Experience</span>
                  <span className="font-bold text-slate-900">
                    {profile.experienceYears} {profile.experienceYears === 1 ? 'Year' : 'Years'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Location</span>
                  <span className="font-bold text-slate-900">
                    {profile.city}, {profile.state}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onRequestProfessional(profile)}
                className="sc-btn-primary w-full py-3.5 px-5 rounded-2xl bg-[#00A859] hover:bg-[#00914C] text-white text-xs font-bold uppercase tracking-wider shadow-md flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                <Send className="w-4 h-4" />
                <span>Request This Professional</span>
              </button>

              <div className="p-3.5 rounded-2xl bg-emerald-50/70 border border-emerald-200/80 flex items-start gap-2.5 text-[11px] text-slate-700">
                <ShieldCheck className="w-4 h-4 text-[#00A859] shrink-0 mt-0.5" />
                <span>
                  <strong>Privacy Protected:</strong> Personal email addresses and mobile numbers are never exposed publicly. All inquiries are routed securely through SkillConnect verification.
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Related Approved Profiles in the Same Category */}
        {relatedProfiles.length > 0 && (
          <div className="pt-8 border-t border-slate-200/80 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-slate-900">
                More Verified Professionals in {profile.primaryCategoryName}
              </h2>
              <button
                type="button"
                onClick={() => onSelectCategory(profile.primaryCategoryId)}
                className="text-xs font-bold text-[#00A859] hover:underline cursor-pointer"
              >
                View All in Category →
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {relatedProfiles.map((rel) => (
                <div
                  key={rel.providerId}
                  onClick={() => onSelectProfile(rel)}
                  className="sc-3d-tilt-card rounded-2xl bg-white border border-slate-200/90 hover:border-[#00A859] p-5 shadow-xs transition-all cursor-pointer space-y-3"
                >
                  <div className="flex items-center gap-3">
                    {rel.photoUrl ? (
                      <img
                        src={rel.photoUrl}
                        alt={rel.fullName}
                        className="w-12 h-12 rounded-2xl object-cover border border-emerald-500/30"
                      />
                    ) : (
                      <div
                        className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${rel.avatarBg} text-white font-bold text-sm flex items-center justify-center`}
                      >
                        {rel.avatarInitials}
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="flex items-center gap-1">
                        <h3 className="text-sm font-extrabold text-slate-900 truncate">
                          {rel.fullName}
                        </h3>
                        <BadgeCheck className="w-4 h-4 text-[#00A859] shrink-0" />
                      </div>
                      <p className="text-xs text-[#00A859] font-semibold truncate">
                        {rel.professionalTitle}
                      </p>
                    </div>
                  </div>
                  <p className="text-xs text-slate-600 line-clamp-2">{rel.bio}</p>
                  <div className="flex items-center justify-between text-[11px] text-slate-500 pt-2 border-t border-slate-100">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-[#00A859]" />
                      <span>{rel.city}</span>
                    </span>
                    <span className="inline-flex items-center gap-1 font-semibold text-slate-700">
                      <Briefcase className="w-3 h-3 text-slate-400" />
                      <span>{rel.experienceYears} yrs exp</span>
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
