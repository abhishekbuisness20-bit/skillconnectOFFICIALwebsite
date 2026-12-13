import React from 'react';
import { ArrowRight } from 'lucide-react';
import type { MarketplaceService } from '../data/marketplaceData';
import { ServiceCard } from './ServiceCard';

interface PopularServicesSectionProps {
  services: MarketplaceService[];
  favoriteIds: Set<string>;
  onToggleFavorite: (serviceId: string) => void;
  onViewDetails: (service: MarketplaceService) => void;
  onExploreAll: () => void;
}

export const PopularServicesSection: React.FC<PopularServicesSectionProps> = ({
  services,
  favoriteIds,
  onToggleFavorite,
  onViewDetails,
  onExploreAll,
}) => {
  // Prioritize newly created Firestore listings + featured popular listings, up to 8 cards
  const featured = [
    ...services.filter((s) => s.source === 'firestore'),
    ...services.filter((s) => s.source !== 'firestore' && s.isPopular),
    ...services.filter((s) => s.source !== 'firestore' && !s.isPopular),
  ].slice(0, 8);

  return (
    <section
      id="popular-services"
      aria-labelledby="popular-services-heading"
      className="py-14 lg:py-16 bg-slate-50/55 border-y border-slate-100"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2
              id="popular-services-heading"
              className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900"
            >
              Popular Services
            </h2>
            <p className="text-sm sm:text-[15px] text-slate-500 mt-1.5">
              Top-rated services from our verified community across India
            </p>
          </div>

          <button
            type="button"
            onClick={onExploreAll}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white hover:bg-[#00A859] border border-slate-200 hover:border-[#00A859] text-sm font-bold text-slate-800 hover:text-white shadow-xs transition-colors self-start sm:self-auto cursor-pointer"
          >
            <span>Explore All</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* 4-Column Responsive Service Card Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {featured.map((service) => (
            <ServiceCard
              key={service.id}
              service={service}
              isFavorite={favoriteIds.has(service.id)}
              onToggleFavorite={onToggleFavorite}
              onViewDetails={onViewDetails}
            />
          ))}
        </div>
      </div>
    </section>
  );
};
