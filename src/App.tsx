import React, { useState, useEffect, useCallback, Suspense, lazy } from 'react';
import { PageView } from './types';
import { useCMS } from './context/CMSContext';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { ExploreServicesSection } from './components/ExploreServicesSection';
import { PopularServicesSection } from './components/PopularServicesSection';
import { VerifiedProfilesDirectorySection } from './components/VerifiedProfilesDirectorySection';
import { SocialCommunitySection } from './components/SocialCommunitySection';
import type { PublishedProviderProfile } from './services/profilePublishingService';
import {
  ExploreAllServicesPage,
  type PriceRangeFilter,
  type RatingFilter,
} from './components/ExploreAllServicesPage';
import { AboutSection } from './components/AboutSection';
import { FeaturesSection } from './components/FeaturesSection';
import { AppShowcaseSection } from './components/AppShowcaseSection';
import { LaunchInfoSection } from './components/LaunchInfoSection';
import { ContactSection } from './components/ContactSection';
import { AccountDeletionSection } from './components/AccountDeletionSection';
import { LegalSection } from './components/LegalSection';
import { Footer } from './components/Footer';
import type { CustomerModalConfig } from './components/CustomerActivityModal';
import { CommunityFeedbackSection } from './components/CommunityFeedbackSection';
import {
  ProviderRegistrationSection,
  type RegistrationHubTab,
} from './components/ProviderRegistrationSection';
import {
  MARKETPLACE_SERVICES,
  formatInr,
  type MarketplaceCategoryId,
  type MarketplaceService,
  type MarketplaceSortOption,
} from './data/marketplaceData';
import {
  fetchMarketplaceServices,
  fetchUserFavorites,
  toggleServiceFavorite,
} from './services/marketplaceService';
import {
  PublicAnnouncementBar,
  PublicPromotionalBanners,
  PublicUpcomingEventsSection,
} from './components/PublicCMSWidgets';
import { recordWebsitePageView } from './services/cmsService';
import {
  buildBreadcrumbJsonLdForView,
  getCanonicalUrlForView,
  getViewPath,
  handleSpaLinkClick,
  resolveViewFromLocation,
} from './utils/seoRouting';
import { resolveScenePreset } from './data/animationPresets';
import { SkillConnect3DBackground } from './components/SkillConnect3DBackground';
import { PageTransitionShell } from './components/PageTransitionShell';
import { AnimatedSkillConnectLogo } from './components/AnimatedSkillConnectLogo';
import { Eye, LayoutDashboard } from 'lucide-react';

const ExportGitHubPagesModal = lazy(() =>
  import('./components/ExportGitHubPagesModal').then((m) => ({
    default: m.ExportGitHubPagesModal,
  }))
);
const CustomerActivityModal = lazy(() =>
  import('./components/CustomerActivityModal').then((m) => ({
    default: m.CustomerActivityModal,
  }))
);
const ProviderRegistrationModal = lazy(() =>
  import('./components/ProviderRegistrationModal').then((m) => ({
    default: m.ProviderRegistrationModal,
  }))
);
const SubmitFeedbackModal = lazy(() =>
  import('./components/SubmitFeedbackModal').then((m) => ({
    default: m.SubmitFeedbackModal,
  }))
);
const FounderLoginModal = lazy(() =>
  import('./components/FounderLoginModal').then((m) => ({
    default: m.FounderLoginModal,
  }))
);
const FounderCMSDashboard = lazy(() =>
  import('./components/FounderCMSDashboard').then((m) => ({
    default: m.FounderCMSDashboard,
  }))
);
const UserAuthModal = lazy(() =>
  import('./components/UserAuthModal').then((m) => ({
    default: m.UserAuthModal,
  }))
);
const PublishServiceModal = lazy(() =>
  import('./components/PublishServiceModal').then((m) => ({
    default: m.PublishServiceModal,
  }))
);
const AuthPageView = lazy(() =>
  import('./components/AuthPageView').then((m) => ({
    default: m.AuthPageView,
  }))
);
const CreatorDashboardPage = lazy(() =>
  import('./components/CreatorDashboardPage').then((m) => ({
    default: m.CreatorDashboardPage,
  }))
);
const ClientDashboardPage = lazy(() =>
  import('./components/ClientDashboardPage').then((m) => ({
    default: m.ClientDashboardPage,
  }))
);

export default function App() {
  const {
    user,
    activeConfig,
    isFounderAuthorized,
    previewDraftMode,
    setPreviewDraftMode,
    publishedProfiles,
  } = useCMS();

  const [currentView, setCurrentView] = useState<PageView>(() => resolveViewFromLocation());
  const [activeRoutePath, setActiveRoutePath] = useState<string>(() => {
    if (typeof window === 'undefined') return '/';
    const clean = window.location.pathname.replace(/\/+$/, '').toLowerCase();
    return clean || '/';
  });

  // Marketplace data & interactive filters
  const [services, setServices] = useState<MarketplaceService[]>(MARKETPLACE_SERVICES);
  const [servicesLoading, setServicesLoading] = useState<boolean>(false);
  const [favoriteIds, setFavoriteIds] = useState<Set<string>>(() => new Set());
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<MarketplaceCategoryId | 'all'>('all');
  const [priceRange, setPriceRange] = useState<PriceRangeFilter>('all');
  const [minRating, setMinRating] = useState<RatingFilter>('all');
  const [sortBy, setSortBy] = useState<MarketplaceSortOption>('popular');
  const [favoritesOnly, setFavoritesOnly] = useState<boolean>(false);
  const [selectedService, setSelectedService] = useState<MarketplaceService | null>(null);
  const [selectedProfile, setSelectedProfile] = useState<PublishedProviderProfile | null>(null);

  // Modals & Registration Hub state
  const [exportGuideOpen, setExportGuideOpen] = useState(false);
  const [providerModalOpen, setProviderModalOpen] = useState(false);
  const [feedbackModalOpen, setFeedbackModalOpen] = useState(false);
  const [founderLoginOpen, setFounderLoginOpen] = useState(false);
  const [publishModalOpen, setPublishModalOpen] = useState(false);
  const [authModalState, setAuthModalState] = useState<{
    open: boolean;
    mode: 'signin' | 'join';
  }>({ open: false, mode: 'signin' });

  const [customerModalConfig, setCustomerModalConfig] = useState<CustomerModalConfig>({
    isOpen: false,
    actionType: '',
    targetFeature: '',
    defaultDetails: '',
  });
  const [registrationTab, setRegistrationTab] = useState<RegistrationHubTab>('provider');
  const [selectedSkillCategory, setSelectedSkillCategory] = useState<string | undefined>(undefined);

  // Load real Firestore marketplace services merged with curated SkillConnect catalog
  const refreshMarketplaceServices = useCallback(async () => {
    setServicesLoading(true);
    try {
      const merged = await fetchMarketplaceServices();
      setServices(merged);
    } finally {
      setServicesLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshMarketplaceServices();
  }, [refreshMarketplaceServices]);

  // Sync user's saved favorite services from Firestore (or localStorage when guest)
  useEffect(() => {
    let active = true;
    fetchUserFavorites(user?.uid).then((ids) => {
      if (active) {
        setFavoriteIds(new Set(ids));
      }
    });
    return () => {
      active = false;
    };
  }, [user?.uid]);

  const handleToggleFavorite = useCallback(
    async (serviceId: string) => {
      const currentlyFav = favoriteIds.has(serviceId);
      setFavoriteIds((prev) => {
        const next = new Set(prev);
        if (currentlyFav) {
          next.delete(serviceId);
        } else {
          next.add(serviceId);
        }
        return next;
      });
      await toggleServiceFavorite(serviceId, currentlyFav, user?.uid);
    },
    [favoriteIds, user?.uid]
  );

  const navigateTo = useCallback((view: PageView, explicitPath?: string) => {
    setCurrentView(view);
    const targetPath = explicitPath || getViewPath(view);
    setActiveRoutePath(targetPath);
    try {
      if (window.location.pathname !== targetPath || window.location.hash) {
        window.history.pushState({ view, path: targetPath }, '', targetPath);
      }
    } catch {
      window.location.hash = view === 'home' ? '' : `#${view}`;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (view !== 'founder-cms') {
      recordWebsitePageView(targetPath === '/services' ? 'services' : view);
    }
  }, []);

  const handleMarketplaceSearch = useCallback(
    (query: string) => {
      setSearchQuery(query);
      setSelectedCategory('all');
      setFavoritesOnly(false);
      setSelectedService(null);
      setSelectedProfile(null);
      navigateTo('services', '/services');
    },
    [navigateTo]
  );

  const handleSelectCategory = useCallback(
    (categoryId: MarketplaceCategoryId | 'all') => {
      setSelectedCategory(categoryId);
      setSearchQuery('');
      setFavoritesOnly(false);
      setSelectedService(null);
      setSelectedProfile(null);
      navigateTo('services', '/services');
    },
    [navigateTo]
  );

  const handleViewServiceDetails = useCallback(
    (service: MarketplaceService) => {
      setSelectedProfile(null);
      setSelectedService(service);
      navigateTo('services', '/services');
    },
    [navigateTo]
  );

  const handleViewProfileDetails = useCallback(
    (profile: PublishedProviderProfile) => {
      setSelectedService(null);
      setSelectedProfile(profile);
      navigateTo('services', '/services');
    },
    [navigateTo]
  );

  const handleViewFavorites = useCallback(() => {
    setFavoritesOnly(true);
    setSelectedCategory('all');
    setSearchQuery('');
    setSelectedService(null);
    setSelectedProfile(null);
    navigateTo('services', '/services');
  }, [navigateTo]);

  const openCustomerModal = (actionType: string, targetFeature?: string, defaultDetails?: string) => {
    setCustomerModalConfig({
      isOpen: true,
      actionType,
      targetFeature,
      defaultDetails,
    });
  };

  const handleRequestService = useCallback(
    (service: MarketplaceService, packageName: string, priceInr: number) => {
      openCustomerModal(
        'Service Request & Direct Seller Inquiry',
        service.title,
        `Service: ${service.title}\nCategory: ${service.categoryName}\nSeller: ${service.seller.displayName} (@${service.seller.username})\nSelected Package: ${packageName} (${formatInr(priceInr)})\n\nProject Brief: Please share timeline, requirements, and preferred schedule.`
      );
    },
    []
  );

  const handleRequestProfessional = useCallback(
    (profile: PublishedProviderProfile) => {
      openCustomerModal(
        'Verified Professional Project Inquiry',
        `${profile.fullName} (${profile.primaryCategoryName})`,
        `Verified Professional: ${profile.fullName}\nTitle: ${profile.professionalTitle}\nCategory: ${profile.categoryNames.join(', ')}\nLocation: ${profile.city}, ${profile.state}\n\nProject Brief: Please share your project requirements, timeline, and budget in INR.`
      );
    },
    []
  );

  const navigateToRegistrationHub = (tab: RegistrationHubTab, category?: string) => {
    setRegistrationTab(tab);
    if (category) {
      setSelectedSkillCategory(category);
    }

    const scrollToHub = () => {
      const targetEl = document.getElementById('provider-registration-hub');
      if (targetEl) {
        targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    };

    if (currentView !== 'home') {
      setCurrentView('home');
      setActiveRoutePath('/');
      try {
        if (window.location.pathname !== '/' || window.location.hash) {
          window.history.pushState({ view: 'home', path: '/' }, '', '/');
        }
      } catch {
        window.location.hash = '';
      }
      window.setTimeout(scrollToHub, 120);
    } else {
      scrollToHub();
    }
  };

  // Sync with both Clean Pathname URLs (/services, /about, /features, /contact) and URL Hash
  useEffect(() => {
    const syncLocation = () => {
      const resolvedView = resolveViewFromLocation();
      setCurrentView(resolvedView);
      const cleanPath = window.location.pathname.replace(/\/+$/, '').toLowerCase() || '/';
      setActiveRoutePath(cleanPath);
    };

    syncLocation();
    window.addEventListener('popstate', syncLocation);
    window.addEventListener('hashchange', syncLocation);
    return () => {
      window.removeEventListener('popstate', syncLocation);
      window.removeEventListener('hashchange', syncLocation);
    };
  }, []);

  // Dynamic SEO metadata, self-referencing canonical URL, and robots directives per view
  useEffect(() => {
    const seoPages = activeConfig.seo.pages;
    const currentMeta =
      currentView === 'founder-cms'
        ? {
            title: 'Founder CMS & Control Panel – SkillConnect Official',
            description: 'Secure Founder Content Management System for SkillConnect Official.',
          }
        : currentView === 'services'
        ? {
            title: selectedService
              ? `${selectedService.title} – SkillConnect Marketplace`
              : 'Explore All Services – SkillConnect Official Marketplace',
            description: selectedService
              ? selectedService.shortDescription
              : 'Discover verified Indian service providers across 12 categories including Web Development, Graphic Design, Video Editing, Digital Marketing, and more on SkillConnect.',
          }
        : currentView === 'login'
        ? {
            title: 'Sign In – SkillConnect Official Account',
            description:
              'Sign in to your verified SkillConnect account to manage creator services, saved favorites, and client requests.',
          }
        : currentView === 'register'
        ? {
            title: 'Join SkillConnect – Create Free Creator or Client Account',
            description:
              'Register on SkillConnect India as a service provider or client with verified email and mobile protection.',
          }
        : currentView === 'creator-dashboard'
        ? {
            title: 'Creator Dashboard – SkillConnect Seller Workspace',
            description:
              'Publish and manage your SkillConnect service listings and verified seller onboarding.',
          }
        : currentView === 'client-dashboard'
        ? {
            title: 'Client Dashboard – SkillConnect Service Discovery Hub',
            description:
              'Access your saved services, explore verified categories, and request skilled Indian specialists on SkillConnect.',
          }
        : currentView === 'community'
        ? {
            title: 'SkillConnect Community – Official WhatsApp, Telegram & Social Channels',
            description:
              'Connect with creators, clients, and professionals across India via SkillConnect official WhatsApp, Telegram, Instagram, LinkedIn, and YouTube channels.',
          }
        : seoPages[currentView] || seoPages.home;

    if (currentMeta) {
      document.title = currentMeta.title;

      const metaDescription = document.querySelector('meta[name="description"]');
      if (metaDescription) {
        metaDescription.setAttribute('content', currentMeta.description);
      }
      const metaTitle = document.querySelector('meta[name="title"]');
      if (metaTitle) {
        metaTitle.setAttribute('content', currentMeta.title);
      }
      const ogTitle = document.querySelector('meta[property="og:title"]');
      if (ogTitle) {
        ogTitle.setAttribute('content', currentMeta.title);
      }
      const ogDescription = document.querySelector('meta[property="og:description"]');
      if (ogDescription) {
        ogDescription.setAttribute('content', currentMeta.description);
      }
      const twitterTitle = document.querySelector('meta[name="twitter:title"]');
      if (twitterTitle) {
        twitterTitle.setAttribute('content', currentMeta.title);
      }
      const twitterDescription = document.querySelector('meta[name="twitter:description"]');
      if (twitterDescription) {
        twitterDescription.setAttribute('content', currentMeta.description);
      }
    }

    if (activeConfig.seo.keywords) {
      const metaKeywords = document.querySelector('meta[name="keywords"]');
      if (metaKeywords) {
        metaKeywords.setAttribute('content', activeConfig.seo.keywords);
      }
    }

    if (activeConfig.seo.ogImageUrl) {
      const ogImage = document.querySelector('meta[property="og:image"]');
      if (ogImage) {
        ogImage.setAttribute('content', activeConfig.seo.ogImageUrl);
      }
    }

    if (activeConfig.seo.twitterImageUrl) {
      const twitterImage = document.querySelector('meta[name="twitter:image"]');
      if (twitterImage) {
        twitterImage.setAttribute('content', activeConfig.seo.twitterImageUrl);
      }
    }

    const isNoIndexRoute =
      currentView === 'founder-cms' ||
      currentView === 'login' ||
      currentView === 'register' ||
      currentView === 'creator-dashboard' ||
      currentView === 'client-dashboard';

    const robotsDirective = isNoIndexRoute
      ? 'noindex, nofollow'
      : 'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1';

    const robotsMeta = document.querySelector('meta[name="robots"]');
    if (robotsMeta) {
      robotsMeta.setAttribute('content', robotsDirective);
    }
    const googlebotMeta = document.querySelector('meta[name="googlebot"]');
    if (googlebotMeta) {
      googlebotMeta.setAttribute('content', robotsDirective);
    }
    const bingbotMeta = document.querySelector('meta[name="bingbot"]');
    if (bingbotMeta) {
      bingbotMeta.setAttribute('content', robotsDirective);
    }

    const targetCanonicalUrl = getCanonicalUrlForView(currentView, activeRoutePath);
    const canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) {
      canonical.setAttribute('href', targetCanonicalUrl);
    }
    const hreflangLinks = document.querySelectorAll('link[rel="alternate"][hreflang]');
    hreflangLinks.forEach((linkEl) => {
      linkEl.setAttribute('href', targetCanonicalUrl);
    });
    const ogUrl = document.querySelector('meta[property="og:url"]');
    if (ogUrl) {
      ogUrl.setAttribute('content', targetCanonicalUrl);
    }
    const twitterUrl = document.querySelector('meta[name="twitter:url"]');
    if (twitterUrl) {
      twitterUrl.setAttribute('content', targetCanonicalUrl);
    }

    const breadcrumbScript = document.getElementById('active-route-breadcrumb-jsonld');
    if (breadcrumbScript && currentView !== 'founder-cms') {
      breadcrumbScript.textContent = JSON.stringify(
        buildBreadcrumbJsonLdForView(currentView, activeRoutePath)
      );
    }
  }, [currentView, activeRoutePath, activeConfig.seo, selectedService]);

  const renderHomepageSection = (sectionId: string) => {
    switch (sectionId) {
      case 'hero':
      case 'banners':
      case 'about':
      case 'features':
      case 'showcase':
        // Accessible cleanly via dedicated navigation pages so the homepage stays focused & scannable
        return null;
      case 'events':
        return <PublicUpcomingEventsSection key="events" />;
      case 'feedback':
        return (
          <div key="feedback" className="border-t border-slate-100">
            <CommunityFeedbackSection
              onNavigate={navigateTo}
              onOpenFeedbackModal={() => setFeedbackModalOpen(true)}
              onOpenProviderModal={() => setProviderModalOpen(true)}
            />
          </div>
        );
      case 'launch':
        return (
          <div key="launch" className="border-t border-slate-100">
            <LaunchInfoSection onNavigate={navigateTo} />
          </div>
        );
      case 'contact':
        return (
          <div key="contact" className="border-t border-slate-100">
            <ContactSection onNavigate={navigateTo} />
          </div>
        );
      default:
        return null;
    }
  };

  const activeScenePreset = resolveScenePreset(
    currentView,
    Boolean(selectedService || selectedProfile)
  );
  const pageTransitionKey = `${currentView}-${
    selectedService
      ? selectedService.id
      : selectedProfile
      ? selectedProfile.providerId
      : 'root'
  }`;

  return (
    <div className="min-h-screen bg-[#FAFDFB] text-slate-900 flex flex-col relative overflow-x-clip">
      {/* Persistent Global Three.js / WebGL 3D Brand Visual Identity */}
      <SkillConnect3DBackground preset={activeScenePreset} />

      {/* Accessible Keyboard Skip Navigation Link */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:px-4 focus:py-2.5 focus:rounded-xl focus:bg-[#00A859] focus:text-white focus:font-bold focus:text-xs focus:shadow-lg"
      >
        Skip to main content
      </a>

      {/* Marketplace Header & Navigation */}
      <Navbar
        currentView={currentView}
        searchQuery={searchQuery}
        onSearchSubmit={handleMarketplaceSearch}
        onSelectCategory={handleSelectCategory}
        onNavigate={navigateTo}
        onOpenAuthModal={(mode) => setAuthModalState({ open: true, mode })}
        onOpenBecomeSeller={() => setProviderModalOpen(true)}
        onOpenPublishService={() => setPublishModalOpen(true)}
        favoriteCount={favoriteIds.size}
        onViewFavorites={handleViewFavorites}
      />

      {/* Published or Draft-Previewed Announcements Bar */}
      {currentView !== 'founder-cms' && (
        <div className="relative z-10">
          <PublicAnnouncementBar onNavigate={navigateTo} />
        </div>
      )}

      {/* Main View Router with Page-by-Page Transitions */}
      <main id="main-content" tabIndex={-1} className="flex-1 relative z-10 focus:outline-none">
        <PageTransitionShell transitionKey={pageTransitionKey} presetId={activeScenePreset.id}>
        {currentView === 'home' && (
          <>
            <HeroSection
              onSearchSubmit={handleMarketplaceSearch}
              onSelectPopularTag={handleMarketplaceSearch}
            />

            <PublicPromotionalBanners onNavigate={navigateTo} />

            <ExploreServicesSection
              services={services}
              publishedProfiles={publishedProfiles}
              onSelectCategory={handleSelectCategory}
              onSeeAll={() => handleSelectCategory('all')}
            />

            <PopularServicesSection
              services={services}
              favoriteIds={favoriteIds}
              onToggleFavorite={handleToggleFavorite}
              onViewDetails={handleViewServiceDetails}
              onExploreAll={() => handleSelectCategory('all')}
            />

            <VerifiedProfilesDirectorySection
              profiles={publishedProfiles}
              onSelectProfile={handleViewProfileDetails}
              onOpenBecomeSeller={() => setProviderModalOpen(true)}
            />

            <SocialCommunitySection />

            <div className="border-t border-slate-100">
              <ProviderRegistrationSection
                activeTab={registrationTab}
                onTabChange={setRegistrationTab}
                preselectedCategory={selectedSkillCategory}
              />
            </div>

            {activeConfig.homepage.sections
              .filter((sec) => sec.visible)
              .map((sec) => renderHomepageSection(sec.id))}
          </>
        )}

        {currentView === 'services' && (
          <ExploreAllServicesPage
            services={services}
            publishedProfiles={publishedProfiles}
            loading={servicesLoading}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            selectedCategory={selectedCategory}
            onCategoryChange={setSelectedCategory}
            priceRange={priceRange}
            onPriceRangeChange={setPriceRange}
            minRating={minRating}
            onMinRatingChange={setMinRating}
            sortBy={sortBy}
            onSortChange={setSortBy}
            favoritesOnly={favoritesOnly}
            onFavoritesOnlyChange={setFavoritesOnly}
            favoriteIds={favoriteIds}
            onToggleFavorite={handleToggleFavorite}
            selectedService={selectedService}
            onSelectService={setSelectedService}
            selectedProfile={selectedProfile}
            onSelectProfile={setSelectedProfile}
            onOpenPublishService={() => setPublishModalOpen(true)}
            onOpenBecomeSeller={() => setProviderModalOpen(true)}
            onRequestService={handleRequestService}
            onRequestProfessional={handleRequestProfessional}
          />
        )}

        {currentView === 'about' && (
          <div className="pt-8">
            <AboutSection isStandalonePage onNavigate={navigateTo} />
            <div className="max-w-7xl mx-auto px-4 pb-16 text-center">
              <a
                href={getViewPath('services')}
                onClick={(e) => handleSpaLinkClick(e, 'services', navigateTo)}
                className="sc-btn-primary inline-block px-6 py-3 rounded-full font-bold text-xs uppercase tracking-wider text-white bg-[#00A859] hover:bg-[#00914C] shadow-md cursor-pointer transition-colors"
              >
                Explore Verified Services Marketplace →
              </a>
            </div>
          </div>
        )}

        {currentView === 'features' && (
          <div className="pt-8">
            <FeaturesSection
              isStandalonePage
              onNavigate={navigateTo}
              onOpenCustomerModal={openCustomerModal}
            />
            <ExploreServicesSection
              services={services}
              onSelectCategory={handleSelectCategory}
              onSeeAll={() => handleSelectCategory('all')}
            />
          </div>
        )}

        {currentView === 'showcase' && (
          <div className="pt-8">
            <AppShowcaseSection
              isStandalonePage
              onNavigate={navigateTo}
              onOpenCustomerModal={openCustomerModal}
            />
          </div>
        )}

        {currentView === 'launch' && (
          <div className="pt-8">
            <LaunchInfoSection isStandalonePage onNavigate={navigateTo} />
          </div>
        )}

        {currentView === 'feedback' && (
          <div className="pt-8">
            <CommunityFeedbackSection
              isStandalonePage
              onNavigate={navigateTo}
              onOpenFeedbackModal={() => setFeedbackModalOpen(true)}
              onOpenProviderModal={() => setProviderModalOpen(true)}
            />
            <div className="max-w-7xl mx-auto px-4 pb-16 text-center">
              <a
                href={getViewPath('launch')}
                onClick={(e) => handleSpaLinkClick(e, 'launch', navigateTo)}
                className="sc-btn-primary inline-block px-6 py-3 rounded-full font-bold text-xs uppercase tracking-wider text-white bg-[#00A859] hover:bg-[#00914C] shadow-md cursor-pointer transition-colors"
              >
                Proceed to Launch Milestone Information →
              </a>
            </div>
          </div>
        )}

        {currentView === 'contact' && (
          <div className="pt-8">
            <ContactSection isStandalonePage onNavigate={navigateTo} />
            <SocialCommunitySection />
          </div>
        )}

        {currentView === 'privacy' && (
          <div className="pt-8">
            <LegalSection initialTab="privacy" onNavigate={navigateTo} />
          </div>
        )}

        {currentView === 'terms' && (
          <div className="pt-8">
            <LegalSection initialTab="terms" onNavigate={navigateTo} />
          </div>
        )}

        {currentView === 'disclaimer' && (
          <div className="pt-8">
            <LegalSection initialTab="disclaimer" onNavigate={navigateTo} />
          </div>
        )}

        {currentView === 'deletion' && (
          <div className="pt-8">
            <AccountDeletionSection isStandalonePage onNavigate={navigateTo} />
          </div>
        )}

        {currentView === 'login' && (
          <Suspense
            fallback={
              <div className="min-h-[60vh] flex items-center justify-center text-sm font-semibold text-[#00A859]">
                Loading SkillConnect Sign In...
              </div>
            }
          >
            <AuthPageView mode="signin" onNavigate={navigateTo} />
          </Suspense>
        )}

        {currentView === 'register' && (
          <Suspense
            fallback={
              <div className="min-h-[60vh] flex items-center justify-center text-sm font-semibold text-[#00A859]">
                Loading SkillConnect Registration...
              </div>
            }
          >
            <AuthPageView mode="join" onNavigate={navigateTo} />
          </Suspense>
        )}

        {currentView === 'creator-dashboard' && (
          <Suspense
            fallback={
              <div className="min-h-[60vh] flex items-center justify-center text-sm font-semibold text-[#00A859]">
                Loading Creator Dashboard...
              </div>
            }
          >
            <CreatorDashboardPage
              services={services}
              favoriteIds={favoriteIds}
              onToggleFavorite={handleToggleFavorite}
              onViewService={handleViewServiceDetails}
              onOpenPublishService={() => setPublishModalOpen(true)}
              onOpenBecomeSeller={() => setProviderModalOpen(true)}
              onNavigate={navigateTo}
            />
          </Suspense>
        )}

        {currentView === 'client-dashboard' && (
          <Suspense
            fallback={
              <div className="min-h-[60vh] flex items-center justify-center text-sm font-semibold text-[#00A859]">
                Loading Client Dashboard...
              </div>
            }
          >
            <ClientDashboardPage
              services={services}
              favoriteIds={favoriteIds}
              onToggleFavorite={handleToggleFavorite}
              onViewService={handleViewServiceDetails}
              onSearchServices={handleMarketplaceSearch}
              onSelectCategory={handleSelectCategory}
              onRequestSpecialist={() =>
                openCustomerModal(
                  'Direct Specialist Request',
                  'Custom Project Inquiry',
                  'Please describe your service requirement, budget in INR, and preferred delivery timeline.'
                )
              }
              onNavigate={navigateTo}
            />
          </Suspense>
        )}

        {currentView === 'community' && (
          <div className="pt-10 pb-8">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-10">
              <div className="rounded-3xl bg-white/92 border border-emerald-200/80 p-7 sm:p-10 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-6 space-y-4">
                  <span className="text-xs font-bold uppercase tracking-widest text-[#00A859]">
                    SkillConnect Network
                  </span>
                  <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight">
                    Connected Creators, Clients &amp; Professionals
                  </h1>
                  <p className="text-base text-slate-600 leading-relaxed">
                    Join official SkillConnect community channels across India. Collaborate with skilled talent, receive verified updates ahead of the 1 January 2027 app launch, and share real reviews.
                  </p>
                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => navigateTo('register')}
                      className="sc-btn-primary px-5 py-2.5 rounded-full bg-[#00A859] hover:bg-[#00914C] text-white text-xs font-bold shadow-xs cursor-pointer"
                    >
                      Join SkillConnect Network
                    </button>
                    <button
                      type="button"
                      onClick={() => setFeedbackModalOpen(true)}
                      className="px-5 py-2.5 rounded-full border border-slate-200 hover:border-[#00A859] bg-white text-slate-800 hover:text-[#00A859] text-xs font-bold cursor-pointer"
                    >
                      Share Verified Review
                    </button>
                  </div>
                </div>
                <div className="lg:col-span-6 flex justify-center">
                  <AnimatedSkillConnectLogo mode="community-hub" />
                </div>
              </div>
            </div>

            <SocialCommunitySection />

            <div className="border-t border-slate-100">
              <CommunityFeedbackSection
                onNavigate={navigateTo}
                onOpenFeedbackModal={() => setFeedbackModalOpen(true)}
                onOpenProviderModal={() => setProviderModalOpen(true)}
              />
            </div>
          </div>
        )}

        {currentView === 'founder-cms' && (
          <Suspense
            fallback={
              <div className="min-h-[60vh] flex items-center justify-center text-sm font-semibold text-[#00A859]">
                Loading Founder CMS Control Panel...
              </div>
            }
          >
            <FounderCMSDashboard onNavigate={navigateTo} />
          </Suspense>
        )}
        </PageTransitionShell>
      </main>

      {/* Floating Draft Preview Indicator for Authorized Founder */}
      {isFounderAuthorized && previewDraftMode && currentView !== 'founder-cms' && (
        <div className="fixed bottom-5 right-5 z-50 rounded-2xl p-3.5 border border-amber-300 shadow-xl flex items-center gap-3 bg-white">
          <div className="flex items-center gap-2 text-xs text-amber-700 font-bold">
            <Eye className="w-4 h-4 text-amber-500" aria-hidden="true" />
            <span>Draft Preview Mode Active</span>
          </div>
          <button
            type="button"
            onClick={() => navigateTo('founder-cms')}
            className="sc-btn-primary px-3 py-1.5 rounded-xl bg-[#00A859] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer hover:bg-[#00914C]"
          >
            <LayoutDashboard className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Return to CMS</span>
          </button>
          <button
            type="button"
            onClick={() => setPreviewDraftMode(false)}
            className="text-[11px] font-semibold text-slate-500 hover:text-slate-900 cursor-pointer"
          >
            Exit Preview
          </button>
        </div>
      )}

      {/* Global Marketplace Footer */}
      <Footer
        onNavigate={navigateTo}
        onOpenExportGuide={() => setExportGuideOpen(true)}
        onOpenFounderLogin={() => setFounderLoginOpen(true)}
        onOpenBecomeSeller={() => navigateToRegistrationHub('provider')}
      />

      {/* Lazy-Loaded Modals */}
      <Suspense fallback={null}>
        {authModalState.open && (
          <UserAuthModal
            isOpen={authModalState.open}
            initialMode={authModalState.mode}
            onClose={() => setAuthModalState((prev) => ({ ...prev, open: false }))}
          />
        )}

        {publishModalOpen && (
          <PublishServiceModal
            isOpen={publishModalOpen}
            onClose={() => setPublishModalOpen(false)}
            onPublished={refreshMarketplaceServices}
            onRequireSignIn={() => {
              setPublishModalOpen(false);
              setAuthModalState({ open: true, mode: 'signin' });
            }}
          />
        )}

        {founderLoginOpen && (
          <FounderLoginModal
            isOpen={founderLoginOpen}
            onClose={() => setFounderLoginOpen(false)}
            onOpenDashboard={() => navigateTo('founder-cms')}
          />
        )}

        {exportGuideOpen && (
          <ExportGitHubPagesModal
            isOpen={exportGuideOpen}
            onClose={() => setExportGuideOpen(false)}
          />
        )}

        {customerModalConfig.isOpen && (
          <CustomerActivityModal
            config={customerModalConfig}
            onClose={() => setCustomerModalConfig((prev) => ({ ...prev, isOpen: false }))}
          />
        )}

        {providerModalOpen && (
          <ProviderRegistrationModal
            isOpen={providerModalOpen}
            onClose={() => setProviderModalOpen(false)}
          />
        )}

        {feedbackModalOpen && (
          <SubmitFeedbackModal
            isOpen={feedbackModalOpen}
            onClose={() => setFeedbackModalOpen(false)}
          />
        )}
      </Suspense>
    </div>
  );
}
