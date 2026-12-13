import React, { useState } from 'react';
import {
  ArrowRight,
  Briefcase,
  Heart,
  Search,
  Sparkles,
} from 'lucide-react';
import { useCMS } from '../context/CMSContext';
import { PageView } from '../types';
import {
  SERVICE_CATEGORIES,
  type MarketplaceCategoryId,
  type MarketplaceService,
} from '../data/marketplaceData';
import { ServiceCard } from './ServiceCard';

interface ClientDashboardPageProps {
  services: MarketplaceService[];
  favoriteIds: Set<string>;
  onToggleFavorite: (serviceId: string) => void;
  onViewService: (service: MarketplaceService) => void;
  onSearchServices: (query: string) => void;
  onSelectCategory: (catId: MarketplaceCategoryId | 'all') => void;
  onRequestSpecialist: () => void;
  onNavigate: (view: PageView) => void;
}

/**
 * Client Dashboard (/client-dashboard)
 * Inspired by service discovery and connections: real saved services, quick category discovery, and direct specialist requests.
 */
export const ClientDashboardPage: React.FC<ClientDashboardPageProps> = ({
  services,
  favoriteIds,
  onToggleFavorite,
  onViewService,
  onSearchServices,
  onSelectCategory,
  onRequestSpecialist,
  onNavigate,
}) => {
  const { user } = useCMS();
  const [quickQuery, setQuickQuery] = useState('');

  const savedServices = services.filter((s) => favoriteIds.has(s.id));
  const recommendedServices = services.slice(0, 4);

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onSearchServices(quickQuery.trim());
  };

  return (
    <section className="py-10 lg:py-12 min-h-[76vh]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Client Discovery Header */}
        <div className="rounded-3xl bg-white/95 border border-emerald-200/80 p-6 sm:p-8 shadow-xs space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <p className="text-xs font-bold uppercase tracking-widest text-[#00A859]">
                Client Discovery Hub
              </p>
              <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                {user?.displayName ? `Welcome, ${user.displayName}` : 'Client Dashboard'}
              </h1>
              <p className="text-sm text-slate-600 max-w-2xl">
                Discover verified Indian professionals, track your saved favorite services, and connect directly with specialists.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={onRequestSpecialist}
                className="sc-btn-primary px-5 py-2.5 rounded-full bg-[#00A859] hover:bg-[#00914C] text-white text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                <span>Request a Specialist</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('creator-dashboard')}
                className="px-5 py-2.5 rounded-full bg-white border border-slate-200 hover:border-[#00A859] text-slate-800 text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
              >
                <Briefcase className="w-4 h-4 text-[#00A859]" />
                <span>Creator Dashboard</span>
              </button>
            </div>
          </div>

          {/* Quick Service Discovery Bar */}
          <form
            onSubmit={handleQuickSearch}
            className="flex flex-col sm:flex-row gap-2.5 max-w-2xl"
          >
            <div className="flex-1 relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={quickQuery}
                onChange={(e) => setQuickQuery(e.target.value)}
                placeholder="Search web design, logo, video editing, consulting..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-[#00A859]"
              />
            </div>
            <button
              type="submit"
              className="sc-btn-primary px-5 py-2.5 rounded-xl bg-[#00A859] hover:bg-[#00914C] text-white text-xs font-bold cursor-pointer whitespace-nowrap"
            >
              Find Services
            </button>
          </form>
        </div>

        {/* Saved Favorites */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
              <Heart className="w-5 h-5 text-rose-500 fill-rose-500" />
              <span>Your Saved Services ({savedServices.length})</span>
            </h2>
            <button
              type="button"
              onClick={() => onSelectCategory('all')}
              className="text-xs font-bold text-[#00A859] hover:text-[#00914C] inline-flex items-center gap-1 cursor-pointer"
            >
              <span>Browse All Services</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {savedServices.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {savedServices.map((svc) => (
                <ServiceCard
                  key={svc.id}
                  service={svc}
                  isFavorite={true}
                  onToggleFavorite={onToggleFavorite}
                  onViewDetails={onViewService}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl bg-white/95 border border-slate-200 p-8 text-center space-y-3">
              <p className="text-sm font-bold text-slate-900">No saved services yet</p>
              <p className="text-xs text-slate-600 max-w-md mx-auto">
                Tap the heart icon on any service card across SkillConnect to bookmark it here for quick comparison.
              </p>
              <button
                type="button"
                onClick={() => onSelectCategory('all')}
                className="sc-btn-primary px-5 py-2 rounded-full bg-[#00A859] hover:bg-[#00914C] text-white text-xs font-bold cursor-pointer"
              >
                Explore Services
              </button>
            </div>
          )}
        </div>

        {/* Fast Category Discovery Strip */}
        <div className="space-y-3">
          <h2 className="text-lg font-extrabold text-slate-900">Jump Into a Category</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {SERVICE_CATEGORIES.slice(0, 8).map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => onSelectCategory(cat.id)}
                className="sc-3d-tilt-card p-4 rounded-2xl bg-white border border-slate-200 hover:border-[#00A859] text-left flex items-center justify-between gap-2 cursor-pointer"
              >
                <span className="text-xs font-bold text-slate-800">{cat.name}</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#00A859] shrink-0" />
              </button>
            ))}
          </div>
        </div>

        {/* Recommended Services */}
        <div className="space-y-4">
          <h2 className="text-xl font-extrabold text-slate-900">
            Featured Marketplace Services
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {recommendedServices.map((svc) => (
              <ServiceCard
                key={svc.id}
                service={svc}
                isFavorite={favoriteIds.has(svc.id)}
                onToggleFavorite={onToggleFavorite}
                onViewDetails={onViewService}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
