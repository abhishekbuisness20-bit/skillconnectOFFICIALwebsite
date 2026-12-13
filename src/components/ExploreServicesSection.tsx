import React from 'react';
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  Code2,
  Compass,
  Database,
  FileText,
  Film,
  Image as ImageIcon,
  PenTool,
  Sparkles,
  Terminal,
  TrendingUp,
} from 'lucide-react';
import {
  SERVICE_CATEGORIES,
  type MarketplaceCategoryId,
  type MarketplaceService,
} from '../data/marketplaceData';
import type { PublishedProviderProfile } from '../services/profilePublishingService';

interface ExploreServicesSectionProps {
  services: MarketplaceService[];
  publishedProfiles?: PublishedProviderProfile[];
  onSelectCategory: (categoryId: MarketplaceCategoryId) => void;
  onSeeAll: () => void;
}

const ICON_MAP = {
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

export const ExploreServicesSection: React.FC<ExploreServicesSectionProps> = ({
  services,
  publishedProfiles = [],
  onSelectCategory,
  onSeeAll,
}) => {
  return (
    <section
      id="explore-services"
      aria-labelledby="explore-services-heading"
      className="py-14 lg:py-16 bg-white/75"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2
              id="explore-services-heading"
              className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900"
            >
              Explore <span className="text-[#00A859]">Services</span>
            </h2>
            <p className="text-sm sm:text-[15px] text-slate-500 mt-1.5">
              Browse through our 12 specialized categories and discover verified Indian talent
            </p>
          </div>

          <button
            type="button"
            onClick={onSeeAll}
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#00A859] hover:text-[#00914C] transition-colors self-start sm:self-auto cursor-pointer group"
          >
            <span>See all</span>
            <ArrowRight
              className="w-4 h-4 transition-transform group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </button>
        </div>

        {/* All 12 Interactive Category Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {SERVICE_CATEGORIES.map((category) => {
            const Icon = ICON_MAP[category.iconName];
            const serviceCount = services.filter((s) => s.categoryId === category.id).length;
            const profileCount = publishedProfiles.filter(
              (p) =>
                p.status === 'approved' &&
                (p.primaryCategoryId === category.id ||
                  (Array.isArray(p.categoryIds) && p.categoryIds.includes(category.id)))
            ).length;

            return (
              <button
                key={category.id}
                type="button"
                onClick={() => onSelectCategory(category.id)}
                className="sc-card sc-3d-tilt-card group rounded-2xl p-4 text-left flex items-center justify-between gap-3 cursor-pointer bg-white"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div
                    className={`w-12 h-12 rounded-xl ${category.iconBg} ${category.iconColor} flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3 shadow-xs`}
                  >
                    <Icon className="w-6 h-6" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-slate-900 group-hover:text-[#00A859] transition-colors leading-snug">
                      {category.name}
                    </h3>
                    <p className="text-[11px] text-slate-500 mt-0.5 truncate">
                      {serviceCount} {serviceCount === 1 ? 'service' : 'services'}
                      {profileCount > 0
                        ? ` · ${profileCount} ${profileCount === 1 ? 'profile' : 'profiles'}`
                        : ''}
                    </p>
                  </div>
                </div>

                <div className="w-8 h-8 rounded-full bg-slate-50 group-hover:bg-[#00A859] text-slate-500 group-hover:text-white flex items-center justify-center shrink-0 transition-colors">
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
