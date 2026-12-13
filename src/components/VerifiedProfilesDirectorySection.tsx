import React, { useMemo, useState, useEffect } from 'react';
import {
  Award,
  BadgeCheck,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Layers,
  MapPin,
  Search,
  Sparkles,
  UserPlus,
  X,
} from 'lucide-react';
import {
  SERVICE_CATEGORIES,
  type MarketplaceCategoryId,
} from '../data/marketplaceData';
import type { PublishedProviderProfile } from '../services/profilePublishingService';

interface VerifiedProfilesDirectorySectionProps {
  profiles: PublishedProviderProfile[];
  selectedCategory?: MarketplaceCategoryId | 'all';
  onCategoryChange?: (categoryId: MarketplaceCategoryId | 'all') => void;
  externalSearchQuery?: string;
  onSelectProfile: (profile: PublishedProviderProfile) => void;
  onOpenBecomeSeller?: () => void;
  pageSize?: number;
  compactHeader?: boolean;
}

export const VerifiedProfilesDirectorySection: React.FC<
  VerifiedProfilesDirectorySectionProps
> = ({
  profiles,
  selectedCategory: controlledCategory,
  onCategoryChange,
  externalSearchQuery = '',
  onSelectProfile,
  onOpenBecomeSeller,
  pageSize = 6,
  compactHeader = false,
}) => {
  const [internalCategory, setInternalCategory] = useState<MarketplaceCategoryId | 'all'>('all');
  const [localSearch, setLocalSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const activeCategory =
    controlledCategory !== undefined ? controlledCategory : internalCategory;

  const handleCategorySelect = (catId: MarketplaceCategoryId | 'all') => {
    if (onCategoryChange) {
      onCategoryChange(catId);
    } else {
      setInternalCategory(catId);
    }
    setCurrentPage(1);
  };

  // Strictly enforce client-side filter that only status === 'approved' profiles are displayed
  const approvedProfilesOnly = useMemo(
    () => profiles.filter((p) => p.status === 'approved'),
    [profiles]
  );

  // Count approved profiles per category (supporting multi-category assignments)
  const categoryProfileCounts = useMemo(() => {
    const counts: Record<string, number> = { all: approvedProfilesOnly.length };
    SERVICE_CATEGORIES.forEach((cat) => {
      counts[cat.id] = approvedProfilesOnly.filter(
        (p) =>
          p.primaryCategoryId === cat.id ||
          (Array.isArray(p.categoryIds) && p.categoryIds.includes(cat.id))
      ).length;
    });
    return counts;
  }, [approvedProfilesOnly]);

  const effectiveQuery = (localSearch.trim() || externalSearchQuery.trim()).toLowerCase();

  const filteredProfiles = useMemo(() => {
    return approvedProfilesOnly.filter((profile) => {
      if (activeCategory !== 'all') {
        const inCategory =
          profile.primaryCategoryId === activeCategory ||
          (Array.isArray(profile.categoryIds) &&
            profile.categoryIds.includes(activeCategory));
        if (!inCategory) return false;
      }

      if (effectiveQuery) {
        const haystack = [
          profile.fullName,
          profile.companyName || '',
          profile.professionalTitle,
          profile.primaryCategoryName,
          ...(profile.categoryNames || []),
          ...(profile.skills || []),
          profile.city,
          profile.state,
          profile.bio,
        ]
          .join(' ')
          .toLowerCase();

        if (!haystack.includes(effectiveQuery)) {
          return false;
        }
      }

      return true;
    });
  }, [approvedProfilesOnly, activeCategory, effectiveQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredProfiles.length / pageSize));

  useEffect(() => {
    setCurrentPage(1);
  }, [activeCategory, effectiveQuery]);

  const paginatedProfiles = useMemo(() => {
    const safePage = Math.min(currentPage, totalPages);
    const start = (safePage - 1) * pageSize;
    return filteredProfiles.slice(start, start + pageSize);
  }, [filteredProfiles, currentPage, totalPages, pageSize]);

  const activeCategoryMeta = SERVICE_CATEGORIES.find((c) => c.id === activeCategory);

  return (
    <section
      id="verified-professionals-directory"
      aria-labelledby="verified-directory-heading"
      className={compactHeader ? 'py-8' : 'py-14 lg:py-16 bg-white/80 border-t border-slate-100'}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#00A859] mb-1">
              <BadgeCheck className="w-4 h-4" />
              <span>CMS-Verified Talent Directory</span>
            </div>
            <h2
              id="verified-directory-heading"
              className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight"
            >
              {activeCategoryMeta
                ? `Verified Professionals in ${activeCategoryMeta.name}`
                : 'Discover Verified Professionals by Category'}
            </h2>
            <p className="text-sm text-slate-500 mt-1 max-w-2xl">
              Every profile listed below has been verified and approved through the SkillConnect CMS and automatically published to its matching service categories.
            </p>
          </div>

          {onOpenBecomeSeller && (
            <button
              type="button"
              onClick={onOpenBecomeSeller}
              className="sc-btn-primary inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#00A859] hover:bg-[#00914C] text-white text-xs font-bold shadow-xs cursor-pointer shrink-0 transition-colors"
            >
              <UserPlus className="w-4 h-4" />
              <span>Submit Your Profile</span>
            </button>
          )}
        </div>

        {/* Search & Category Filter Controls */}
        <div className="space-y-3">
          {/* Search Input */}
          <div className="relative max-w-md">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="text"
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              placeholder="Search approved profiles by name, skill, category, or city..."
              aria-label="Search approved professional profiles"
              className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-white border border-slate-200 text-xs sm:text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#00A859]"
            />
            {localSearch && (
              <button
                type="button"
                onClick={() => setLocalSearch('')}
                aria-label="Clear profile search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Category Filter Bar */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 pt-1">
            <button
              type="button"
              onClick={() => handleCategorySelect('all')}
              className={`shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl text-xs font-bold border transition-all cursor-pointer ${
                activeCategory === 'all'
                  ? 'bg-[#00A859] border-[#00A859] text-white shadow-sm'
                  : 'bg-white border-slate-200 text-slate-700 hover:border-[#00A859] hover:text-[#00A859]'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>All Categories ({categoryProfileCounts.all || 0})</span>
            </button>

            {SERVICE_CATEGORIES.map((cat) => {
              const isSelected = activeCategory === cat.id;
              const count = categoryProfileCounts[cat.id] || 0;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleCategorySelect(cat.id)}
                  className={`shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl text-xs font-bold border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#00A859] border-[#00A859] text-white shadow-sm'
                      : 'bg-white border-slate-200 text-slate-700 hover:border-[#00A859] hover:text-[#00A859]'
                  }`}
                >
                  <span>{cat.name}</span>
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] font-mono ${
                      isSelected
                        ? 'bg-white/20 text-white'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Profile Cards Grid or Empty Category State */}
        {paginatedProfiles.length === 0 ? (
          <div className="rounded-3xl border border-slate-200 bg-slate-50/70 p-10 text-center space-y-3">
            <div className="w-11 h-11 mx-auto rounded-2xl bg-white border border-slate-200 flex items-center justify-center text-[#00A859]">
              <Sparkles className="w-5 h-5" />
            </div>
            <h3 className="text-base font-extrabold text-slate-900">
              {approvedProfilesOnly.length === 0
                ? 'No approved public profiles published yet'
                : 'No approved profiles match this category or search'}
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto">
              {approvedProfilesOnly.length === 0
                ? 'Submitted service provider profiles appear here automatically in real time as soon as they are approved in the SkillConnect CMS.'
                : 'Try selecting "All Categories" or clearing your search keywords to browse all CMS-approved professionals.'}
            </p>
            {(activeCategory !== 'all' || localSearch.trim()) && (
              <button
                type="button"
                onClick={() => {
                  handleCategorySelect('all');
                  setLocalSearch('');
                }}
                className="px-4 py-2 rounded-full bg-white border border-slate-200 hover:border-[#00A859] text-xs font-bold text-slate-700 hover:text-[#00A859] cursor-pointer"
              >
                Show All Approved Profiles
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {paginatedProfiles.map((profile) => (
              <article
                key={profile.providerId}
                onClick={() => onSelectProfile(profile)}
                className="sc-3d-tilt-card group rounded-2xl bg-white border border-slate-200/90 hover:border-[#00A859] p-5 shadow-xs hover:shadow-md transition-all cursor-pointer flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3.5">
                  {/* Avatar + Name + Verified Badge */}
                  <div className="flex items-start gap-3.5">
                    {profile.photoUrl ? (
                      <img
                        src={profile.photoUrl}
                        alt={profile.fullName}
                        className="w-14 h-14 rounded-2xl object-cover border border-emerald-500/30 shrink-0"
                      />
                    ) : (
                      <div
                        className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${profile.avatarBg} text-white font-extrabold text-base flex items-center justify-center shrink-0 shadow-xs`}
                        aria-hidden="true"
                      >
                        {profile.avatarInitials}
                      </div>
                    )}

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <h3 className="text-base font-extrabold text-slate-900 group-hover:text-[#00A859] transition-colors truncate">
                          {profile.fullName}
                        </h3>
                        <BadgeCheck
                          className="w-4 h-4 text-[#00A859] shrink-0"
                          aria-label="Verified Profile"
                        />
                      </div>
                      <p className="text-xs font-semibold text-[#00A859] truncate">
                        {profile.professionalTitle}
                      </p>
                      <div className="flex flex-wrap items-center gap-2.5 text-[11px] text-slate-500 mt-1">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-[#00A859]" />
                          <span>
                            {profile.city}, {profile.state}
                          </span>
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Award className="w-3 h-3 text-amber-500" />
                          <span>{profile.experienceYears} yrs</span>
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Assigned Category Badges */}
                  <div className="flex flex-wrap gap-1.5">
                    {profile.categoryNames.map((catName) => (
                      <span
                        key={catName}
                        className="px-2.5 py-0.5 rounded-lg bg-emerald-50 border border-emerald-200/80 text-[#00A859] text-[11px] font-bold"
                      >
                        {catName}
                      </span>
                    ))}
                  </div>

                  {/* Bio Excerpt */}
                  <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                    {profile.bio}
                  </p>

                  {/* Skills Tags */}
                  {profile.skills.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {profile.skills.slice(0, 4).map((skill) => (
                        <span
                          key={skill}
                          className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[11px] font-medium"
                        >
                          {skill}
                        </span>
                      ))}
                      {profile.skills.length > 4 && (
                        <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-500 text-[11px] font-medium">
                          +{profile.skills.length - 4}
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {/* Card Footer CTA */}
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold">
                  <span className="text-[#00A859] group-hover:underline">
                    View Public Profile →
                  </span>
                  {profile.portfolioUrl && (
                    <span className="inline-flex items-center gap-1 text-[11px] text-slate-500">
                      <ExternalLink className="w-3 h-3" />
                      <span>Portfolio</span>
                    </span>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}

        {/* Pagination Controls */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between pt-4 border-t border-slate-100">
            <span className="text-xs text-slate-500">
              Page <strong className="text-slate-900">{currentPage}</strong> of{' '}
              <strong className="text-slate-900">{totalPages}</strong> (
              {filteredProfiles.length} approved profiles)
            </span>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={currentPage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-700 hover:border-[#00A859] disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Prev</span>
              </button>

              {Array.from({ length: totalPages }).map((_, i) => {
                const pageNum = i + 1;
                return (
                  <button
                    key={pageNum}
                    type="button"
                    onClick={() => setCurrentPage(pageNum)}
                    className={`w-8 h-8 rounded-xl text-xs font-bold border cursor-pointer ${
                      currentPage === pageNum
                        ? 'bg-[#00A859] border-[#00A859] text-white'
                        : 'bg-white border-slate-200 text-slate-700 hover:border-[#00A859]'
                    }`}
                  >
                    {pageNum}
                  </button>
                );
              })}

              <button
                type="button"
                disabled={currentPage >= totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-700 hover:border-[#00A859] disabled:opacity-40 cursor-pointer"
              >
                <span>Next</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
