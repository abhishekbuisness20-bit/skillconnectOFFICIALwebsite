import React, { useMemo } from 'react';
import {
  ArrowUpDown,
  BookOpen,
  Briefcase,
  Code2,
  Compass,
  Database,
  FileText,
  Film,
  Heart,
  Image as ImageIcon,
  Layers,
  PenTool,
  PlusCircle,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sparkles,
  Star,
  Terminal,
  TrendingUp,
  X,
} from 'lucide-react';
import {
  SERVICE_CATEGORIES,
  type MarketplaceCategoryId,
  type MarketplaceService,
  type MarketplaceSortOption,
} from '../data/marketplaceData';
import { ServiceCard } from './ServiceCard';
import { ServiceDetailView } from './ServiceDetailView';
import { PublicProfileDetailView } from './PublicProfileDetailView';
import { VerifiedProfilesDirectorySection } from './VerifiedProfilesDirectorySection';
import type { PublishedProviderProfile } from '../services/profilePublishingService';

export type PriceRangeFilter = 'all' | 'under_1000' | '1000_3000' | '3000_10000' | 'above_10000';
export type RatingFilter = 'all' | '4.5' | '4.8' | '5.0';

const EXPLORE_CATEGORY_ICONS = {
  Code2,
  PenTool,
  Film,
  TrendingUp,
  FileText,
  Database,
  Terminal,
  Briefcase,
  Compass,
  BookOpen,
  Image: ImageIcon,
  Sparkles,
};

interface ExploreAllServicesPageProps {
  services: MarketplaceService[];
  publishedProfiles?: PublishedProviderProfile[];
  loading: boolean;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  selectedCategory: MarketplaceCategoryId | 'all';
  onCategoryChange: (cat: MarketplaceCategoryId | 'all') => void;
  priceRange: PriceRangeFilter;
  onPriceRangeChange: (p: PriceRangeFilter) => void;
  minRating: RatingFilter;
  onMinRatingChange: (r: RatingFilter) => void;
  sortBy: MarketplaceSortOption;
  onSortChange: (s: MarketplaceSortOption) => void;
  favoritesOnly: boolean;
  onFavoritesOnlyChange: (v: boolean) => void;
  favoriteIds: Set<string>;
  onToggleFavorite: (serviceId: string) => void;
  selectedService: MarketplaceService | null;
  onSelectService: (service: MarketplaceService | null) => void;
  selectedProfile?: PublishedProviderProfile | null;
  onSelectProfile?: (profile: PublishedProviderProfile | null) => void;
  onOpenPublishService: () => void;
  onOpenBecomeSeller?: () => void;
  onRequestService: (service: MarketplaceService, packageName: string, priceInr: number) => void;
  onRequestProfessional?: (profile: PublishedProviderProfile) => void;
}

export const ExploreAllServicesPage: React.FC<ExploreAllServicesPageProps> = ({
  services,
  publishedProfiles = [],
  loading,
  searchQuery,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  priceRange,
  onPriceRangeChange,
  minRating,
  onMinRatingChange,
  sortBy,
  onSortChange,
  favoritesOnly,
  onFavoritesOnlyChange,
  favoriteIds,
  onToggleFavorite,
  selectedService,
  onSelectService,
  selectedProfile,
  onSelectProfile,
  onOpenPublishService,
  onOpenBecomeSeller,
  onRequestService,
  onRequestProfessional,
}) => {
  const filteredServices = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const matches = services.filter((svc) => {
      if (favoritesOnly && !favoriteIds.has(svc.id)) return false;

      if (selectedCategory !== 'all' && svc.categoryId !== selectedCategory) {
        return false;
      }

      if (priceRange === 'under_1000' && svc.startingPriceInr >= 1000) return false;
      if (
        priceRange === '1000_3000' &&
        (svc.startingPriceInr < 1000 || svc.startingPriceInr > 3000)
      ) {
        return false;
      }
      if (
        priceRange === '3000_10000' &&
        (svc.startingPriceInr < 3000 || svc.startingPriceInr > 10000)
      ) {
        return false;
      }
      if (priceRange === 'above_10000' && svc.startingPriceInr <= 10000) return false;

      if (minRating !== 'all' && svc.rating < Number(minRating)) {
        return false;
      }

      if (q) {
        const haystack = [
          svc.title,
          svc.categoryName,
          svc.shortDescription,
          svc.seller.username,
          svc.seller.displayName,
          svc.seller.city,
          ...svc.tags,
        ]
          .join(' ')
          .toLowerCase();

        // Also match category keywords so tags like "App Development" or "Website Design" always match cleanly
        const catMeta = SERVICE_CATEGORIES.find((c) => c.id === svc.categoryId);
        const keywordBlob = catMeta ? catMeta.keywords.join(' ').toLowerCase() : '';
        if (!haystack.includes(q) && !keywordBlob.includes(q)) {
          return false;
        }
      }

      return true;
    });

    const sorted = [...matches];
    if (sortBy === 'price_asc') {
      sorted.sort((a, b) => a.startingPriceInr - b.startingPriceInr);
    } else if (sortBy === 'newest') {
      sorted.sort((a, b) => b.createdAtTimestamp - a.createdAtTimestamp);
    } else {
      // Popular: prioritize higher reviewCount & rating
      sorted.sort((a, b) => {
        const scoreA = a.reviewCount + (a.isPopular ? 500 : 0) + a.rating * 10;
        const scoreB = b.reviewCount + (b.isPopular ? 500 : 0) + b.rating * 10;
        return scoreB - scoreA;
      });
    }

    return sorted;
  }, [
    services,
    searchQuery,
    selectedCategory,
    priceRange,
    minRating,
    sortBy,
    favoritesOnly,
    favoriteIds,
  ]);

  if (selectedProfile && onSelectProfile) {
    return (
      <PublicProfileDetailView
        profile={selectedProfile}
        allProfiles={publishedProfiles}
        onBack={() => onSelectProfile(null)}
        onSelectCategory={(catId) => {
          onSelectProfile(null);
          onCategoryChange(catId);
        }}
        onSelectProfile={(prof) => {
          onSelectProfile(prof);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onRequestProfessional={(prof) => {
          if (onRequestProfessional) {
            onRequestProfessional(prof);
          }
        }}
      />
    );
  }

  if (selectedService) {
    return (
      <ServiceDetailView
        service={selectedService}
        allServices={services}
        isFavorite={favoriteIds.has(selectedService.id)}
        onToggleFavorite={onToggleFavorite}
        onBack={() => onSelectService(null)}
        onSelectCategory={(catId) => {
          onSelectService(null);
          onCategoryChange(catId);
        }}
        onViewService={(svc) => {
          onSelectService(svc);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onRequestService={onRequestService}
      />
    );
  }

  const activeCategoryMeta = SERVICE_CATEGORIES.find((c) => c.id === selectedCategory);
  const hasActiveFilters =
    searchQuery.trim().length > 0 ||
    selectedCategory !== 'all' ||
    priceRange !== 'all' ||
    minRating !== 'all' ||
    favoritesOnly;

  const resetAllFilters = () => {
    onSearchChange('');
    onCategoryChange('all');
    onPriceRangeChange('all');
    onMinRatingChange('all');
    onFavoritesOnlyChange(false);
    onSortChange('popular');
  };

  return (
    <section className="py-10 lg:py-12 bg-white/72 min-h-[75vh]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-slate-100">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#00A859] mb-1">
              SkillConnect Marketplace
            </p>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              {favoritesOnly
                ? 'Your Saved Services'
                : activeCategoryMeta
                ? activeCategoryMeta.name
                : 'Explore All Services'}
            </h1>
            <p className="text-sm text-slate-500 mt-1.5 max-w-2xl">
              {activeCategoryMeta
                ? activeCategoryMeta.description
                : 'Filter verified Indian service providers by category, INR budget, rating, and popularity.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => onFavoritesOnlyChange(!favoritesOnly)}
              aria-pressed={favoritesOnly}
              className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border text-xs font-bold transition-colors cursor-pointer ${
                favoritesOnly
                  ? 'border-rose-300 bg-rose-50 text-rose-600'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-rose-300 hover:text-rose-600'
              }`}
            >
              <Heart
                className={`w-3.5 h-3.5 ${favoritesOnly ? 'fill-rose-500 text-rose-500' : ''}`}
              />
              <span>Saved ({favoriteIds.size})</span>
            </button>

            <button
              type="button"
              onClick={onOpenPublishService}
              className="sc-btn-primary inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#00A859] hover:bg-[#00914C] text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Post a Service</span>
            </button>
          </div>
        </div>

        {/* Interactive 3D Category Icon Filter Bar */}
        <div className="flex items-center gap-2.5 overflow-x-auto pb-2.5 pt-1 -mx-1 px-1">
          <button
            type="button"
            onClick={() => onCategoryChange('all')}
            className={`sc-3d-tilt-card shrink-0 inline-flex items-center gap-2 px-3.5 py-2 rounded-2xl text-xs font-bold border transition-all cursor-pointer ${
              selectedCategory === 'all'
                ? 'sc-btn-primary bg-[#00A859] border-[#00A859] text-white shadow-md shadow-emerald-500/20'
                : 'bg-white border-slate-200 text-slate-700 hover:border-[#00A859] hover:text-[#00A859]'
            }`}
          >
            <span
              className={`w-6 h-6 rounded-lg flex items-center justify-center ${
                selectedCategory === 'all'
                  ? 'bg-white/20 text-white'
                  : 'bg-emerald-50 text-[#00A859]'
              }`}
            >
              <Layers className="w-3.5 h-3.5" aria-hidden="true" />
            </span>
            <span>All Categories</span>
          </button>

          {SERVICE_CATEGORIES.map((cat) => {
            const isSelected = selectedCategory === cat.id;
            const Icon = EXPLORE_CATEGORY_ICONS[cat.iconName];
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onCategoryChange(cat.id)}
                className={`sc-3d-tilt-card group shrink-0 inline-flex items-center gap-2 px-3.5 py-2 rounded-2xl text-xs font-bold border transition-all cursor-pointer ${
                  isSelected
                    ? 'sc-btn-primary bg-[#00A859] border-[#00A859] text-white shadow-md shadow-emerald-500/20'
                    : 'bg-white border-slate-200 text-slate-700 hover:border-[#00A859] hover:text-[#00A859]'
                }`}
              >
                <span
                  className={`w-6 h-6 rounded-lg flex items-center justify-center transition-transform duration-200 group-hover:scale-110 group-hover:-rotate-6 ${
                    isSelected ? 'bg-white/20 text-white' : `${cat.iconBg} ${cat.iconColor}`
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
                <span>{cat.name}</span>
              </button>
            );
          })}
        </div>

        {/* Live Search, Price, Rating & Sorting Controls */}
        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-center">
          {/* Live Search Input */}
          <div className="lg:col-span-4 relative">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Filter by service, skill, or city..."
              aria-label="Filter services live"
              className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-white border border-slate-200 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#00A859]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear search text"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Price Filter (INR) */}
          <div className="lg:col-span-3 flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-slate-400 shrink-0 hidden sm:block" />
            <select
              aria-label="Filter by price in INR"
              value={priceRange}
              onChange={(e) => onPriceRangeChange(e.target.value as PriceRangeFilter)}
              className="w-full px-3 py-2.5 rounded-xl bg-white border border-slate-200 text-sm font-medium text-slate-700 focus:outline-none focus:border-[#00A859]"
            >
              <option value="all">Budget: All Prices (INR)</option>
              <option value="under_1000">Under ₹1,000</option>
              <option value="1000_3000">₹1,000 – ₹3,000</option>
              <option value="3000_10000">₹3,000 – ₹10,000</option>
              <option value="above_10000">Above ₹10,000</option>
            </select>
          </div>

          {/* Rating Filter */}
          <div className="lg:col-span-2 flex items-center gap-2">
            <Star className="w-4 h-4 text-amber-400 shrink-0 hidden sm:block" />
            <select
              aria-label="Filter by minimum rating"
              value={minRating}
              onChange={(e) => onMinRatingChange(e.target.value as RatingFilter)}
              className="w-full px-3 py-2.5 rounded-xl bg-white border border-slate-200 text-sm font-medium text-slate-700 focus:outline-none focus:border-[#00A859]"
            >
              <option value="all">Rating: All</option>
              <option value="4.5">4.5+ Stars</option>
              <option value="4.8">4.8+ Stars</option>
              <option value="5.0">5.0 Stars Only</option>
            </select>
          </div>

          {/* Sorting */}
          <div className="lg:col-span-3 flex items-center gap-2">
            <ArrowUpDown className="w-4 h-4 text-slate-400 shrink-0 hidden sm:block" />
            <select
              aria-label="Sort services"
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value as MarketplaceSortOption)}
              className="w-full px-3 py-2.5 rounded-xl bg-white border border-slate-200 text-sm font-semibold text-slate-800 focus:outline-none focus:border-[#00A859]"
            >
              <option value="popular">Sort: Popular</option>
              <option value="newest">Sort: Newest</option>
              <option value="price_asc">Sort: Price Low to High</option>
            </select>
          </div>
        </div>

        {/* Results Count & Clear Filters */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <span>
            Showing <strong className="text-slate-900">{filteredServices.length}</strong>{' '}
            {filteredServices.length === 1 ? 'service' : 'services'}
            {searchQuery.trim() ? (
              <>
                {' '}
                for <strong className="text-slate-900">&ldquo;{searchQuery.trim()}&rdquo;</strong>
              </>
            ) : null}
          </span>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetAllFilters}
              className="inline-flex items-center gap-1 font-bold text-[#00A859] hover:text-[#00914C] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset All Filters</span>
            </button>
          )}
        </div>

        {/* Service Cards Grid or Empty State */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {Array.from({ length: 8 }).map((_, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-slate-200 bg-white overflow-hidden animate-pulse"
              >
                <div className="aspect-[16/10] bg-slate-100" />
                <div className="p-4 space-y-3">
                  <div className="h-4 w-2/3 bg-slate-100 rounded" />
                  <div className="h-4 w-full bg-slate-100 rounded" />
                  <div className="h-4 w-1/2 bg-slate-100 rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredServices.length === 0 ? (
          <div className="py-16 px-6 rounded-3xl border border-slate-200 bg-slate-50/70 text-center space-y-4">
            <div className="w-12 h-12 mx-auto rounded-2xl bg-white border border-slate-200 flex items-center justify-center text-slate-400">
              <Search className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h2 className="text-lg font-extrabold text-slate-900">
                No matching services found
              </h2>
              <p className="text-sm text-slate-500 max-w-md mx-auto">
                Try adjusting your search keywords, INR price range, rating filter, or browse all 12 SkillConnect categories.
              </p>
            </div>
            <button
              type="button"
              onClick={resetAllFilters}
              className="sc-btn-primary inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#00A859] hover:bg-[#00914C] text-white text-xs font-bold cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>View All Services</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {filteredServices.map((service) => (
              <ServiceCard
                key={service.id}
                service={service}
                isFavorite={favoriteIds.has(service.id)}
                onToggleFavorite={onToggleFavorite}
                onViewDetails={(svc) => {
                  onSelectService(svc);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            ))}
          </div>
        )}

        {/* Approved Professional Profiles in Selected Category */}
        <div className="pt-8 border-t border-slate-200/80">
          <VerifiedProfilesDirectorySection
            profiles={publishedProfiles}
            selectedCategory={selectedCategory}
            onCategoryChange={onCategoryChange}
            externalSearchQuery={searchQuery}
            onSelectProfile={(prof) => {
              if (onSelectProfile) {
                onSelectProfile(prof);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }
            }}
            onOpenBecomeSeller={onOpenBecomeSeller}
            compactHeader
          />
        </div>
      </div>
    </section>
  );
};
