import React from 'react';
import {
  Briefcase,
  CheckCircle2,
  Compass,
  PlusCircle,
  ShieldCheck,
  Sparkles,
  UserPlus,
} from 'lucide-react';
import { useCMS } from '../context/CMSContext';
import { PageView } from '../types';
import {
  formatInr,
  type MarketplaceService,
} from '../data/marketplaceData';
import { ServiceCard } from './ServiceCard';

interface CreatorDashboardPageProps {
  services: MarketplaceService[];
  favoriteIds: Set<string>;
  onToggleFavorite: (serviceId: string) => void;
  onViewService: (service: MarketplaceService) => void;
  onOpenPublishService: () => void;
  onOpenBecomeSeller: () => void;
  onNavigate: (view: PageView) => void;
}

/**
 * Creator Dashboard (/creator-dashboard)
 * Displays the authenticated creator's real Firestore-backed listings with distraction-free precision geometry.
 */
export const CreatorDashboardPage: React.FC<CreatorDashboardPageProps> = ({
  services,
  favoriteIds,
  onToggleFavorite,
  onViewService,
  onOpenPublishService,
  onOpenBecomeSeller,
  onNavigate,
}) => {
  const { user } = useCMS();

  const myServices = user
    ? services.filter((s) => s.source === 'firestore' && s.seller.id === user.uid)
    : [];

  const avgStartingPrice =
    myServices.length > 0
      ? Math.round(
          myServices.reduce((acc, s) => acc + s.startingPriceInr, 0) / myServices.length
        )
      : 0;

  return (
    <section className="py-10 lg:py-12 min-h-[76vh]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Top Workspace Header */}
        <div className="rounded-3xl bg-white/95 border border-slate-200 p-6 sm:p-8 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <p className="text-xs font-bold uppercase tracking-widest text-[#00A859]">
              Creator Workspace
            </p>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              Creator Dashboard
            </h1>
            <p className="text-sm text-slate-600 max-w-2xl">
              {user
                ? `Signed in as ${user.displayName || user.email}. Publish INR-priced services, manage your listings, and complete verified Indian provider onboarding.`
                : 'Sign in to publish and manage your live services on SkillConnect India.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {user ? (
              <>
                <button
                  type="button"
                  onClick={onOpenPublishService}
                  className="sc-btn-primary px-5 py-2.5 rounded-full bg-[#00A859] hover:bg-[#00914C] text-white text-xs font-bold inline-flex items-center gap-2 shadow-xs cursor-pointer"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>Post a New Service</span>
                </button>
                <button
                  type="button"
                  onClick={onOpenBecomeSeller}
                  className="px-5 py-2.5 rounded-full bg-white hover:bg-emerald-50 border border-slate-200 hover:border-[#00A859] text-slate-800 text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
                >
                  <ShieldCheck className="w-4 h-4 text-[#00A859]" />
                  <span>Verified Seller Profile</span>
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => onNavigate('login')}
                  className="sc-btn-primary px-5 py-2.5 rounded-full bg-[#00A859] hover:bg-[#00914C] text-white text-xs font-bold cursor-pointer"
                >
                  Sign In as Creator
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('register')}
                  className="px-5 py-2.5 rounded-full bg-white border border-slate-200 hover:border-[#00A859] text-slate-800 text-xs font-bold cursor-pointer"
                >
                  Join SkillConnect
                </button>
              </>
            )}
          </div>
        </div>

        {/* Real Account Metrics Strip (No Fake/Inflated Numbers) */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-2xl bg-white/95 border border-slate-200 p-5">
            <p className="text-xs font-semibold text-slate-500">Published Services</p>
            <p className="text-3xl font-extrabold text-slate-900 mt-1 tabular-nums">
              {myServices.length}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Live in Firestore marketplace
            </p>
          </div>

          <div className="rounded-2xl bg-white/95 border border-slate-200 p-5">
            <p className="text-xs font-semibold text-slate-500">Average Starting Price</p>
            <p className="text-3xl font-extrabold text-[#00A859] mt-1 tabular-nums">
              {avgStartingPrice > 0 ? formatInr(avgStartingPrice) : '—'}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Transparent INR pricing
            </p>
          </div>

          <div className="rounded-2xl bg-white/95 border border-slate-200 p-5">
            <p className="text-xs font-semibold text-slate-500">Account Verification</p>
            <p className="text-lg font-extrabold text-slate-900 mt-2 flex items-center gap-2">
              {user?.emailVerified ? (
                <>
                  <CheckCircle2 className="w-5 h-5 text-[#00A859]" />
                  <span>Verified Email</span>
                </>
              ) : user ? (
                <>
                  <Sparkles className="w-5 h-5 text-amber-500" />
                  <span>Verification Pending</span>
                </>
              ) : (
                <span>Not Signed In</span>
              )}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Protected by Firebase Auth &amp; 6-digit OTP
            </p>
          </div>
        </div>

        {/* Published Listings Section */}
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-xl font-extrabold text-slate-900">
              Your Published Services
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('client-dashboard')}
              className="text-xs font-bold text-[#00A859] hover:text-[#00914C] inline-flex items-center gap-1 cursor-pointer"
            >
              <Compass className="w-3.5 h-3.5" />
              <span>Switch to Client Dashboard</span>
            </button>
          </div>

          {myServices.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {myServices.map((svc) => (
                <ServiceCard
                  key={svc.id}
                  service={svc}
                  isFavorite={favoriteIds.has(svc.id)}
                  onToggleFavorite={onToggleFavorite}
                  onViewDetails={onViewService}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-3xl bg-white/95 border border-slate-200 p-10 text-center space-y-4">
              <div className="w-12 h-12 mx-auto rounded-2xl bg-emerald-50 text-[#00A859] flex items-center justify-center">
                <Briefcase className="w-6 h-6" />
              </div>
              <div className="space-y-1 max-w-md mx-auto">
                <h3 className="text-lg font-extrabold text-slate-900">
                  {user ? 'Publish Your First Service Listing' : 'Sign In to Manage Your Services'}
                </h3>
                <p className="text-sm text-slate-600">
                  {user
                    ? 'List your expertise with clear INR pricing and turnaround time so clients across India can discover and request your work.'
                    : 'Create or access your SkillConnect creator account to publish services directly to the live marketplace.'}
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                {user ? (
                  <>
                    <button
                      type="button"
                      onClick={onOpenPublishService}
                      className="sc-btn-primary px-5 py-2.5 rounded-full bg-[#00A859] hover:bg-[#00914C] text-white text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
                    >
                      <PlusCircle className="w-4 h-4" />
                      <span>Post a Service Now</span>
                    </button>
                    <button
                      type="button"
                      onClick={onOpenBecomeSeller}
                      className="px-5 py-2.5 rounded-full bg-white border border-slate-200 hover:border-[#00A859] text-slate-700 text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
                    >
                      <UserPlus className="w-4 h-4 text-[#00A859]" />
                      <span>Submit OTP-Verified Seller Application</span>
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => onNavigate('login')}
                    className="sc-btn-primary px-6 py-2.5 rounded-full bg-[#00A859] hover:bg-[#00914C] text-white text-xs font-bold cursor-pointer"
                  >
                    Sign In to Continue
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
