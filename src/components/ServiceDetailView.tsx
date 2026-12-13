import React, { useState } from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  CheckCircle2,
  Clock,
  Globe,
  Heart,
  MapPin,
  MessageSquare,
  RefreshCw,
  ShieldCheck,
  Star,
} from 'lucide-react';
import {
  formatInr,
  type MarketplaceService,
} from '../data/marketplaceData';
import { ServiceCard } from './ServiceCard';

interface ServiceDetailViewProps {
  service: MarketplaceService;
  allServices: MarketplaceService[];
  isFavorite: boolean;
  onToggleFavorite: (serviceId: string) => void;
  onBack: () => void;
  onSelectCategory: (categoryId: MarketplaceService['categoryId']) => void;
  onViewService: (service: MarketplaceService) => void;
  onRequestService: (service: MarketplaceService, packageName: string, priceInr: number) => void;
}

export const ServiceDetailView: React.FC<ServiceDetailViewProps> = ({
  service,
  allServices,
  isFavorite,
  onToggleFavorite,
  onBack,
  onSelectCategory,
  onViewService,
  onRequestService,
}) => {
  const [selectedPkgIndex, setSelectedPkgIndex] = useState(0);
  const activePkg = service.packages[selectedPkgIndex] || service.packages[0];

  const relatedServices = allServices
    .filter((s) => s.id !== service.id && s.categoryId === service.categoryId)
    .concat(allServices.filter((s) => s.id !== service.id && s.categoryId !== service.categoryId))
    .slice(0, 4);

  return (
    <section className="py-8 lg:py-12 bg-white/78">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Breadcrumb & Back Control */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1.5 font-bold text-slate-700 hover:text-[#00A859] cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>All Services</span>
            </button>
            <span>/</span>
            <button
              type="button"
              onClick={() => onSelectCategory(service.categoryId)}
              className="font-semibold text-slate-600 hover:text-[#00A859] cursor-pointer"
            >
              {service.categoryName}
            </button>
            <span>/</span>
            <span className="text-slate-900 font-semibold truncate max-w-[240px] sm:max-w-md">
              {service.title}
            </span>
          </div>

          <button
            type="button"
            onClick={() => onToggleFavorite(service.id)}
            aria-pressed={isFavorite}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border text-xs font-bold transition-colors cursor-pointer ${
              isFavorite
                ? 'border-rose-200 bg-rose-50 text-rose-600'
                : 'border-slate-200 bg-white text-slate-700 hover:border-rose-300 hover:text-rose-600'
            }`}
          >
            <Heart
              className={`w-3.5 h-3.5 ${isFavorite ? 'fill-rose-500 text-rose-500' : ''}`}
              aria-hidden="true"
            />
            <span>{isFavorite ? 'Saved to Favorites' : 'Save Service'}</span>
          </button>
        </div>

        {/* Main 2-Column Service Detail Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column (7 cols): Media, Description, Deliverables & Seller Profile */}
          <div className="lg:col-span-7 space-y-8">
            <div className="space-y-4">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight leading-snug">
                {service.title}
              </h1>

              {/* Seller Summary Bar */}
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pb-4 border-b border-slate-100">
                <div className="flex items-center gap-2.5">
                  <div
                    className={`w-10 h-10 rounded-full ${service.seller.avatarBg} text-white text-xs font-bold flex items-center justify-center sc-on-dark`}
                  >
                    {service.seller.avatarInitials}
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm font-bold text-slate-900">
                        {service.seller.displayName}
                      </span>
                      <span className="text-xs text-slate-500">@{service.seller.username}</span>
                      {service.seller.verified && (
                        <BadgeCheck className="w-4 h-4 text-sky-500" aria-label="Verified Seller" />
                      )}
                    </div>
                    <p className="text-xs text-slate-500">{service.seller.title}</p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 text-xs bg-amber-50 px-2.5 py-1 rounded-full border border-amber-100">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  <strong className="text-slate-900 tabular-nums">{service.rating.toFixed(1)}</strong>
                  <span className="text-slate-500">({service.reviewCountLabel} reviews)</span>
                </div>

                <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                  <MapPin className="w-3.5 h-3.5 text-[#00A859]" />
                  {service.seller.city}, {service.seller.state}
                </span>
              </div>
            </div>

            {/* Service Preview Thumbnail */}
            <div className="rounded-2xl overflow-hidden border border-slate-200 bg-slate-100 aspect-[16/10] shadow-sm">
              <img
                src={service.thumbnail}
                alt={service.title}
                className="w-full h-full object-cover"
              />
            </div>

            {/* About This Service */}
            <div className="space-y-4">
              <h2 className="text-xl font-extrabold text-slate-900">About This Service</h2>
              <p className="text-sm sm:text-[15px] text-slate-600 leading-relaxed">
                {service.fullDescription}
              </p>

              <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
                <h3 className="text-sm font-bold text-slate-900">What You Receive</h3>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {service.deliverables.map((item) => (
                    <li key={item} className="flex items-start gap-2 text-xs sm:text-sm text-slate-700">
                      <CheckCircle2 className="w-4 h-4 text-[#00A859] shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Service Tags */}
              {service.tags.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  {service.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-semibold"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Seller Profile Card */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-5 shadow-xs">
              <div className="flex items-center justify-between gap-4">
                <h2 className="text-lg font-extrabold text-slate-900">About the Seller</h2>
                {service.seller.verified && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-[11px] font-bold text-[#00A859]">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Verified SkillConnect Professional
                  </span>
                )}
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                <div
                  className={`w-16 h-16 rounded-2xl ${service.seller.avatarBg} text-white text-xl font-extrabold flex items-center justify-center shrink-0 sc-on-dark`}
                >
                  {service.seller.avatarInitials}
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-base font-extrabold text-slate-900">
                      {service.seller.displayName}
                    </h3>
                    <span className="text-xs font-medium text-slate-500">
                      @{service.seller.username}
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-[#00A859]">{service.seller.title}</p>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 pt-0.5">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      {service.seller.city}, {service.seller.state}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Globe className="w-3.5 h-3.5 text-slate-400" />
                      {service.seller.languages.join(', ')}
                    </span>
                  </div>
                </div>
              </div>

              <p className="text-sm text-slate-600 leading-relaxed">{service.seller.bio}</p>

              <div className="grid grid-cols-3 gap-3 pt-4 border-t border-slate-100 text-center">
                <div className="p-3 rounded-xl bg-slate-50">
                  <p className="text-[11px] text-slate-500 font-medium">Response Time</p>
                  <p className="text-xs sm:text-sm font-bold text-slate-900 mt-0.5">
                    {service.seller.responseTime}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-slate-50">
                  <p className="text-[11px] text-slate-500 font-medium">Completed Work</p>
                  <p className="text-xs sm:text-sm font-bold text-slate-900 mt-0.5 tabular-nums">
                    {service.seller.completedProjects}+
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-slate-50">
                  <p className="text-[11px] text-slate-500 font-medium">Member Since</p>
                  <p className="text-xs sm:text-sm font-bold text-slate-900 mt-0.5 tabular-nums">
                    {service.seller.memberSince}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {service.seller.skills.map((skill) => (
                  <span
                    key={skill}
                    className="px-2.5 py-1 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column (5 cols, Sticky): Contiguous Package Pricing & Verified Inquiry Module */}
          <aside className="lg:col-span-5 lg:sticky lg:top-24 space-y-4">
            <div className="rounded-2xl border border-slate-200 bg-white shadow-lg overflow-hidden">
              {/* Package Tier Tabs */}
              <div
                role="tablist"
                aria-label="Service pricing tiers"
                className="grid grid-cols-3 border-b border-slate-200 bg-slate-50"
              >
                {service.packages.map((pkg, idx) => {
                  const isActive = idx === selectedPkgIndex;
                  return (
                    <button
                      key={pkg.name}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setSelectedPkgIndex(idx)}
                      className={`py-3.5 text-xs sm:text-sm font-bold transition-colors cursor-pointer border-b-2 ${
                        isActive
                          ? 'bg-white text-[#00A859] border-[#00A859]'
                          : 'text-slate-500 hover:text-slate-800 border-transparent'
                      }`}
                    >
                      {pkg.name}
                    </button>
                  );
                })}
              </div>

              {/* Active Package Details */}
              <div className="p-6 space-y-5">
                <div className="flex items-baseline justify-between gap-3">
                  <h2 className="text-base font-bold text-slate-900">
                    {activePkg.name} Scope
                  </h2>
                  <span className="text-2xl font-extrabold text-slate-900 tabular-nums">
                    {formatInr(activePkg.priceInr)}
                  </span>
                </div>

                <p className="text-sm text-slate-600 leading-relaxed">{activePkg.summary}</p>

                <div className="flex items-center gap-5 text-xs font-bold text-slate-700">
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-[#00A859]" />
                    {activePkg.deliveryDays} {activePkg.deliveryDays === 1 ? 'Day' : 'Days'} Delivery
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <RefreshCw className="w-4 h-4 text-[#00A859]" />
                    {activePkg.revisions}
                  </span>
                </div>

                <ul className="space-y-2.5 pt-2 border-t border-slate-100">
                  {activePkg.deliverables.map((deliv) => (
                    <li key={deliv} className="flex items-start gap-2 text-xs sm:text-sm text-slate-700">
                      <CheckCircle2 className="w-4 h-4 text-[#00A859] shrink-0 mt-0.5" />
                      <span>{deliv}</span>
                    </li>
                  ))}
                </ul>

                <div className="space-y-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() =>
                      onRequestService(service, activePkg.name, activePkg.priceInr)
                    }
                    className="sc-btn-primary w-full py-3.5 px-5 rounded-xl bg-[#00A859] hover:bg-[#00914C] text-white text-sm font-bold shadow-sm transition-colors flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <MessageSquare className="w-4 h-4" />
                    <span>Request Service / Contact Seller</span>
                  </button>

                  <p className="text-[11px] text-slate-500 text-center leading-relaxed">
                    Direct verified inquiry via 6-digit Email OTP &amp; mobile number. No fake payment checkout—finalize milestones directly with the verified seller.
                  </p>
                </div>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200/70 flex items-start gap-3 text-xs text-slate-700">
              <ShieldCheck className="w-5 h-5 text-[#00A859] shrink-0 mt-0.5" />
              <p className="leading-relaxed">
                <strong className="text-slate-900">SkillConnect Verified Protection:</strong> Every seller inquiry is logged securely in Cloud Firestore with verified inbox ownership and transparent communication.
              </p>
            </div>
          </aside>
        </div>

        {/* Related Services */}
        {relatedServices.length > 0 && (
          <div className="mt-16 pt-12 border-t border-slate-100">
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 mb-6">
              More Services You May Like
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {relatedServices.map((rel) => (
                <ServiceCard
                  key={rel.id}
                  service={rel}
                  isFavorite={false}
                  onToggleFavorite={onToggleFavorite}
                  onViewDetails={onViewService}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
