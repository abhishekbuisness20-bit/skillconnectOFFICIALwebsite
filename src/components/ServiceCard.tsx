import React, { useState } from 'react';
import {
  ArrowRight,
  BadgeCheck,
  Heart,
  Star,
} from 'lucide-react';
import {
  formatInr,
  type MarketplaceService,
} from '../data/marketplaceData';

interface ServiceCardProps {
  service: MarketplaceService;
  isFavorite: boolean;
  onToggleFavorite: (serviceId: string) => void;
  onViewDetails: (service: MarketplaceService) => void;
}

export const ServiceCard: React.FC<ServiceCardProps> = ({
  service,
  isFavorite,
  onToggleFavorite,
  onViewDetails,
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <article className="sc-card rounded-2xl overflow-hidden bg-white flex flex-col justify-between group">
      <div>
        {/* 16:9 Service Thumbnail with Favourite Toggle */}
        <div
          onClick={() => onViewDetails(service)}
          className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100 cursor-pointer"
        >
          {!imgFailed ? (
            <img
              src={service.thumbnail}
              alt={service.title}
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
              loading="lazy"
              decoding="async"
              onError={() => setImgFailed(true)}
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-emerald-50 to-slate-100 flex items-center justify-center p-4 text-center">
              <span className="text-xs font-bold text-slate-600">{service.categoryName}</span>
            </div>
          )}

          {/* Subtle gradient scrim for heart button contrast */}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-slate-900/35 to-transparent" />

          {/* Favourite / Heart Button */}
          <button
            type="button"
            aria-pressed={isFavorite}
            aria-label={isFavorite ? `Remove ${service.title} from favorites` : `Save ${service.title} to favorites`}
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite(service.id);
            }}
            className={`absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center backdrop-blur-sm transition-all cursor-pointer ${
              isFavorite
                ? 'bg-white text-rose-500 shadow-md'
                : 'bg-slate-900/40 text-white hover:bg-white hover:text-rose-500'
            }`}
          >
            <Heart
              className={`w-4 h-4 transition-transform ${
                isFavorite ? 'fill-rose-500 text-rose-500 scale-110' : ''
              }`}
              aria-hidden="true"
            />
          </button>

          {/* Single crisp category caption bottom-left */}
          <span className="absolute bottom-2.5 left-3 px-2.5 py-1 rounded-lg bg-slate-900/75 backdrop-blur-xs text-[10px] font-semibold text-white sc-on-dark">
            {service.categoryName}
          </span>
        </div>

        {/* Card Body */}
        <div className="p-4 space-y-2.5">
          {/* Seller Profile Picture, Username & Verified Badge */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <div
                className={`w-7 h-7 rounded-full ${service.seller.avatarBg} text-white text-[11px] font-bold flex items-center justify-center shrink-0 sc-on-dark`}
              >
                {service.seller.avatarInitials}
              </div>
              <span className="text-xs text-slate-500 truncate">
                by{' '}
                <strong className="font-semibold text-slate-800">
                  {service.seller.username}
                </strong>
              </span>
              {service.seller.verified && (
                <BadgeCheck
                  className="w-4 h-4 text-sky-500 shrink-0"
                  aria-label="Verified Seller"
                />
              )}
            </div>
          </div>

          {/* Star Rating & Review Count */}
          <div className="flex items-center gap-1.5 text-xs">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400 shrink-0" aria-hidden="true" />
            <span className="font-bold text-slate-900 tabular-nums">
              {service.rating.toFixed(1)}
            </span>
            <span className="text-slate-500 tabular-nums">
              ({service.reviewCountLabel})
            </span>
          </div>

          {/* Service Title */}
          <h3 className="text-[15px] font-bold text-slate-900 leading-snug line-clamp-2 min-h-[2.6rem]">
            <button
              type="button"
              onClick={() => onViewDetails(service)}
              className="text-left hover:text-[#00A859] transition-colors cursor-pointer"
            >
              {service.title}
            </button>
          </h3>
        </div>
      </div>

      {/* Footer: View Details + Starting Price in INR */}
      <div className="px-4 py-3 border-t border-slate-100 flex items-center justify-between gap-2 bg-slate-50/40">
        <button
          type="button"
          onClick={() => onViewDetails(service)}
          className="inline-flex items-center gap-1 text-xs font-bold text-[#00A859] hover:text-[#00914C] transition-colors cursor-pointer"
        >
          <span>View Details</span>
          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </button>

        <div className="text-right">
          <span className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold block leading-none">
            Starting at
          </span>
          <span className="text-base font-extrabold text-slate-900 tabular-nums">
            {formatInr(service.startingPriceInr)}+
          </span>
        </div>
      </div>
    </article>
  );
};
