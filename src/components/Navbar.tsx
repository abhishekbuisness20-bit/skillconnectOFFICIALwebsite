import React, { useState, useEffect, useRef } from 'react';
import { PageView } from '../types';
import { BRAND_CONFIG } from '../data/websiteContent';
import {
  SERVICE_CATEGORIES,
  type MarketplaceCategoryId,
} from '../data/marketplaceData';
import { useCMS } from '../context/CMSContext';
import { getViewPath, handleSpaLinkClick } from '../utils/seoRouting';
import { auth, signOut } from '../lib/firebase';
import {
  Bell,
  Briefcase,
  Check,
  ChevronDown,
  ChevronRight,
  Code2,
  Compass,
  Database,
  FileText,
  Film,
  Heart,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Menu,
  PenTool,
  PlusCircle,
  Rocket,
  Search,
  ShieldCheck,
  Sparkles,
  Terminal,
  TrendingUp,
  UserPlus,
  Users,
  X,
  BookOpen,
} from 'lucide-react';

interface NavbarProps {
  currentView: PageView;
  searchQuery: string;
  onSearchSubmit: (query: string) => void;
  onSelectCategory: (categoryId: MarketplaceCategoryId | 'all') => void;
  onNavigate: (view: PageView, explicitPath?: string) => void;
  onOpenAuthModal: (mode: 'signin' | 'join') => void;
  onOpenBecomeSeller: () => void;
  onOpenPublishService: () => void;
  favoriteCount: number;
  onViewFavorites: () => void;
}

const CATEGORY_ICONS = {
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

interface NotificationItem {
  id: string;
  title: string;
  message: string;
  time: string;
  unread: boolean;
  actionView?: PageView;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentView,
  searchQuery,
  onSearchSubmit,
  onSelectCategory,
  onNavigate,
  onOpenAuthModal,
  onOpenBecomeSeller,
  onOpenPublishService,
  favoriteCount,
  onViewFavorites,
}) => {
  const { user, isFounderAuthorized } = useCMS();
  const [localSearch, setLocalSearch] = useState(searchQuery);
  const [browseOpen, setBrowseOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileCategoriesOpen, setMobileCategoriesOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([
    {
      id: 'notif-launch',
      title: 'Official App Launch: 1 January 2027',
      message: 'Android Play Store release & verified provider onboarding are now scheduled for 1 January 2027.',
      time: 'Official',
      unread: true,
      actionView: 'launch',
    },
    {
      id: 'notif-marketplace',
      title: '12 Skill Categories Live',
      message: 'Explore verified services in Web Design, Logo Design, Video Editing, App Development & more.',
      time: 'Marketplace',
      unread: true,
      actionView: 'services',
    },
    {
      id: 'notif-verify',
      title: 'Verified Email OTP & Mobile Protection',
      message: 'Every seller registration and service inquiry is protected by real 6-digit OTP verification.',
      time: 'Security',
      unread: false,
      actionView: 'features',
    },
  ]);

  const browseRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const accountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setLocalSearch(searchQuery);
  }, [searchQuery]);

  // Enforce clean light theme class for SkillConnect marketplace
  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('dark');
    root.classList.add('light');
    const themeColorMeta = document.querySelector('meta[name="theme-color"]');
    if (themeColorMeta) {
      themeColorMeta.setAttribute('content', '#00A859');
    }
  }, []);

  // Close popovers on outside click or Escape
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (browseRef.current && !browseRef.current.contains(e.target as Node)) {
        setBrowseOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
      if (accountRef.current && !accountRef.current.contains(e.target as Node)) {
        setAccountOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setBrowseOpen(false);
        setNotifOpen(false);
        setAccountOpen(false);
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  // Lock body scroll when mobile drawer is open
  useEffect(() => {
    document.body.style.overflow = mobileMenuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  const unreadCount = notifications.filter((n) => n.unread).length;

  const handleMarkAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
  };

  const handleSearchFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearchSubmit(localSearch.trim());
    setMobileMenuOpen(false);
  };

  const handleCategoryPick = (catId: MarketplaceCategoryId | 'all') => {
    setBrowseOpen(false);
    setMobileMenuOpen(false);
    onSelectCategory(catId);
  };

  const handleNavClick = (view: PageView, explicitPath?: string) => {
    setBrowseOpen(false);
    setNotifOpen(false);
    setAccountOpen(false);
    setMobileMenuOpen(false);
    onNavigate(view, explicitPath);
  };

  const handleSignOut = async () => {
    setAccountOpen(false);
    setMobileMenuOpen(false);
    try {
      await signOut(auth);
    } catch {
      // Ignore sign-out errors
    }
  };

  const userInitials = (
    user?.displayName ||
    user?.email?.split('@')[0] ||
    'SC'
  )
    .split(/[\s._-]+/)
    .filter(Boolean)
    .map((w) => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const secondaryLinks: { label: string; view: PageView }[] = [
    { label: 'Community Hub', view: 'community' },
    { label: 'Creator Dashboard', view: 'creator-dashboard' },
    { label: 'Client Dashboard', view: 'client-dashboard' },
    { label: 'About Us', view: 'about' },
    { label: 'Verified Features', view: 'features' },
    { label: 'App Showcase', view: 'showcase' },
    { label: 'Launch Info (1 Jan 2027)', view: 'launch' },
    { label: 'Community Feedback', view: 'feedback' },
    { label: 'Contact Us', view: 'contact' },
  ];

  return (
    <>
      <header className="sticky top-0 left-0 right-0 z-50 bg-white/95 border-b border-slate-200/90 shadow-[0_1px_12px_rgba(15,23,42,0.04)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-3 lg:gap-5 h-[72px]">
            {/* 1. Original SkillConnect Brand Logo (Left) */}
            <a
              href={getViewPath('home')}
              onClick={(e) => handleSpaLinkClick(e, 'home', handleNavClick)}
              className="flex items-center gap-2.5 shrink-0 group rounded-xl py-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00A859]"
              aria-label="SkillConnect Home"
            >
              <div className="w-10 h-10 rounded-xl bg-[#00A859] p-1 shadow-sm flex items-center justify-center overflow-hidden border border-emerald-600/20 group-hover:bg-[#00914C] transition-colors shrink-0">
                <img
                  src={BRAND_CONFIG.logoPath}
                  alt="SkillConnect Official Logo"
                  className="w-full h-full object-cover rounded-lg"
                  width="36"
                  height="36"
                  decoding="async"
                />
              </div>
              <span className="text-xl sm:text-[22px] font-extrabold tracking-tight text-[#00A859] whitespace-nowrap">
                SkillConnect
              </span>
            </a>

            {/* 2. Large Service Search Bar (Desktop & Tablet) */}
            <form
              onSubmit={handleSearchFormSubmit}
              role="search"
              aria-label="Search SkillConnect services"
              className="hidden md:flex flex-1 max-w-xl items-center"
            >
              <div className="flex w-full items-center rounded-full border border-slate-300 bg-white focus-within:border-[#00A859] focus-within:ring-2 focus-within:ring-[#00A859]/15 transition-all pl-4 pr-1.5 py-1 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
                <input
                  type="search"
                  value={localSearch}
                  onChange={(e) => setLocalSearch(e.target.value)}
                  placeholder="Search for services..."
                  aria-label="Search for services"
                  className="w-full bg-transparent text-sm text-slate-800 placeholder-slate-400 focus:outline-none pr-2"
                />
                <button
                  type="submit"
                  aria-label="Search services"
                  className="sc-btn-primary shrink-0 w-9 h-9 rounded-full bg-[#00A859] hover:bg-[#00914C] text-white flex items-center justify-center transition-colors cursor-pointer"
                >
                  <Search className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </form>

            {/* 3. Right Desktop Navigation & Actions */}
            <div className="hidden lg:flex items-center gap-1.5 xl:gap-2.5 shrink-0">
              {/* Browse Services Dropdown */}
              <div className="relative" ref={browseRef}>
                <button
                  type="button"
                  onClick={() => {
                    setBrowseOpen((prev) => !prev);
                    setNotifOpen(false);
                    setAccountOpen(false);
                  }}
                  aria-expanded={browseOpen}
                  className={`inline-flex items-center gap-1 px-3 py-2 rounded-xl text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    currentView === 'services' || browseOpen
                      ? 'text-[#00A859] bg-emerald-50/70'
                      : 'text-slate-700 hover:text-[#00A859] hover:bg-slate-50'
                  }`}
                >
                  <span>Browse Services</span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform duration-150 ${
                      browseOpen ? 'rotate-180 text-[#00A859]' : 'text-slate-400'
                    }`}
                    aria-hidden="true"
                  />
                </button>

                {browseOpen && (
                  <div className="absolute right-0 mt-2.5 w-[560px] rounded-2xl bg-white border border-slate-200 shadow-2xl p-4 z-50">
                    <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100">
                      <div>
                        <p className="text-xs font-bold uppercase tracking-wider text-[#00A859]">
                          Explore 12 Categories
                        </p>
                        <p className="text-xs text-slate-500">
                          Verified professionals across India
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCategoryPick('all')}
                        className="text-xs font-bold text-[#00A859] hover:text-[#00914C] inline-flex items-center gap-1 cursor-pointer"
                      >
                        <span>Explore All Services</span>
                        <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-1.5">
                      {SERVICE_CATEGORIES.map((cat) => {
                        const Icon = CATEGORY_ICONS[cat.iconName];
                        return (
                          <button
                            key={cat.id}
                            type="button"
                            onClick={() => handleCategoryPick(cat.id)}
                            className="flex items-center gap-2.5 p-2 rounded-xl hover:bg-emerald-50/70 text-left transition-colors group cursor-pointer"
                          >
                            <div
                              className={`w-8 h-8 rounded-lg ${cat.iconBg} ${cat.iconColor} flex items-center justify-center shrink-0`}
                            >
                              <Icon className="w-4 h-4" aria-hidden="true" />
                            </div>
                            <span className="text-xs font-semibold text-slate-700 group-hover:text-[#00A859] leading-tight">
                              {cat.name}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div className="flex flex-wrap items-center gap-3">
                        <a
                          href="/community"
                          onClick={(e) => handleSpaLinkClick(e, 'community', handleNavClick)}
                          className="text-[#00A859] hover:text-[#00914C] font-semibold"
                        >
                          Community
                        </a>
                        <a
                          href="/creator-dashboard"
                          onClick={(e) => handleSpaLinkClick(e, 'creator-dashboard', handleNavClick)}
                          className="text-slate-600 hover:text-[#00A859] font-medium"
                        >
                          Creator Hub
                        </a>
                        <a
                          href="/client-dashboard"
                          onClick={(e) => handleSpaLinkClick(e, 'client-dashboard', handleNavClick)}
                          className="text-slate-600 hover:text-[#00A859] font-medium"
                        >
                          Client Hub
                        </a>
                        <a
                          href="/about"
                          onClick={(e) => handleSpaLinkClick(e, 'about', handleNavClick)}
                          className="text-slate-600 hover:text-[#00A859] font-medium"
                        >
                          About Us
                        </a>
                        <a
                          href="/launch"
                          onClick={(e) => handleSpaLinkClick(e, 'launch', handleNavClick)}
                          className="text-slate-600 hover:text-[#00A859] font-medium"
                        >
                          1 Jan 2027 Launch
                        </a>
                        <a
                          href="/contact"
                          onClick={(e) => handleSpaLinkClick(e, 'contact', handleNavClick)}
                          className="text-slate-600 hover:text-[#00A859] font-medium"
                        >
                          Contact
                        </a>
                      </div>
                      <span className="text-[11px] font-semibold text-slate-400">
                        SkillConnect Official
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* Become a Seller */}
              <button
                type="button"
                onClick={onOpenBecomeSeller}
                className="px-3 py-2 rounded-xl text-sm font-semibold text-slate-700 hover:text-[#00A859] hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap"
              >
                Become a Seller
              </button>

              {/* Notifications Bell Popover */}
              <div className="relative" ref={notifRef}>
                <button
                  type="button"
                  onClick={() => {
                    setNotifOpen((prev) => !prev);
                    setBrowseOpen(false);
                    setAccountOpen(false);
                  }}
                  aria-label="Notifications"
                  aria-expanded={notifOpen}
                  className="relative w-10 h-10 rounded-xl text-slate-600 hover:text-[#00A859] hover:bg-slate-100 flex items-center justify-center transition-colors cursor-pointer"
                >
                  <Bell className="w-[19px] h-[19px]" aria-hidden="true" />
                  {unreadCount > 0 && (
                    <span className="absolute top-1.5 right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-[#00A859] text-white text-[10px] font-bold flex items-center justify-center sc-on-dark">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {notifOpen && (
                  <div className="absolute right-0 mt-2.5 w-80 sm:w-96 rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden z-50">
                    <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
                      <span className="text-sm font-bold text-slate-900">Notifications</span>
                      <div className="flex items-center gap-3">
                        {favoriteCount > 0 && (
                          <button
                            type="button"
                            onClick={() => {
                              setNotifOpen(false);
                              onViewFavorites();
                            }}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:text-rose-700 cursor-pointer"
                          >
                            <Heart className="w-3.5 h-3.5 fill-rose-500 text-rose-500" />
                            <span>{favoriteCount} Saved</span>
                          </button>
                        )}
                        {unreadCount > 0 && (
                          <button
                            type="button"
                            onClick={handleMarkAllRead}
                            className="text-xs font-semibold text-[#00A859] hover:text-[#00914C] cursor-pointer"
                          >
                            Mark all read
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="divide-y divide-slate-100 max-h-80 overflow-y-auto">
                      {notifications.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            setNotifications((prev) =>
                              prev.map((n) => (n.id === item.id ? { ...n, unread: false } : n))
                            );
                            setNotifOpen(false);
                            if (item.actionView) {
                              handleNavClick(item.actionView);
                            }
                          }}
                          className={`w-full text-left p-4 hover:bg-slate-50 transition-colors cursor-pointer flex items-start gap-3 ${
                            item.unread ? 'bg-emerald-50/40' : 'bg-white'
                          }`}
                        >
                          <div className="w-8 h-8 rounded-full bg-emerald-100 text-[#00A859] flex items-center justify-center shrink-0 mt-0.5">
                            <Rocket className="w-4 h-4" aria-hidden="true" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2">
                              <p className="text-xs font-bold text-slate-900 truncate">
                                {item.title}
                              </p>
                              <span className="text-[10px] font-semibold text-slate-400 shrink-0">
                                {item.time}
                              </span>
                            </div>
                            <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                              {item.message}
                            </p>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Auth Actions: Sign In / Join OR Authenticated User Menu */}
              {user ? (
                <div className="relative" ref={accountRef}>
                  <button
                    type="button"
                    onClick={() => {
                      setAccountOpen((prev) => !prev);
                      setBrowseOpen(false);
                      setNotifOpen(false);
                    }}
                    className="flex items-center gap-2 pl-1.5 pr-3 py-1.5 rounded-full border border-slate-200 hover:border-[#00A859] bg-white transition-colors cursor-pointer"
                  >
                    <span className="w-7 h-7 rounded-full bg-[#00A859] text-white text-xs font-bold flex items-center justify-center sc-on-dark">
                      {userInitials}
                    </span>
                    <span className="text-xs font-semibold text-slate-800 max-w-[110px] truncate">
                      {user.displayName || user.email?.split('@')[0] || 'Account'}
                    </span>
                    <ChevronDown className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                  </button>

                  {accountOpen && (
                    <div className="absolute right-0 mt-2.5 w-64 rounded-2xl bg-white border border-slate-200 shadow-2xl p-2 z-50">
                      <div className="px-3 py-2.5 border-b border-slate-100">
                        <p className="text-xs font-bold text-slate-900 truncate">
                          {user.displayName || 'SkillConnect Member'}
                        </p>
                        <p className="text-[11px] text-slate-500 truncate">{user.email}</p>
                        {user.emailVerified && (
                          <span className="mt-1 inline-flex items-center gap-1 text-[10px] font-semibold text-[#00A859]">
                            <Check className="w-3 h-3" /> Verified Email
                          </span>
                        )}
                      </div>

                      <div className="py-1 space-y-0.5">
                        <button
                          type="button"
                          onClick={() => handleNavClick('creator-dashboard')}
                          className="w-full px-3 py-2 rounded-xl text-left text-xs font-semibold text-slate-700 hover:bg-emerald-50 hover:text-[#00A859] flex items-center gap-2 cursor-pointer"
                        >
                          <Briefcase className="w-4 h-4 text-[#00A859]" />
                          <span>Creator Dashboard</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleNavClick('client-dashboard')}
                          className="w-full px-3 py-2 rounded-xl text-left text-xs font-semibold text-slate-700 hover:bg-emerald-50 hover:text-[#00A859] flex items-center gap-2 cursor-pointer"
                        >
                          <Compass className="w-4 h-4 text-[#00A859]" />
                          <span>Client Dashboard</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleNavClick('community')}
                          className="w-full px-3 py-2 rounded-xl text-left text-xs font-semibold text-slate-700 hover:bg-emerald-50 hover:text-[#00A859] flex items-center gap-2 cursor-pointer"
                        >
                          <Users className="w-4 h-4 text-[#00A859]" />
                          <span>Community Hub</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setAccountOpen(false);
                            onOpenPublishService();
                          }}
                          className="w-full px-3 py-2 rounded-xl text-left text-xs font-semibold text-slate-700 hover:bg-emerald-50 hover:text-[#00A859] flex items-center gap-2 cursor-pointer"
                        >
                          <PlusCircle className="w-4 h-4 text-[#00A859]" />
                          <span>Post a New Service</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setAccountOpen(false);
                            onViewFavorites();
                          }}
                          className="w-full px-3 py-2 rounded-xl text-left text-xs font-semibold text-slate-700 hover:bg-slate-50 flex items-center justify-between cursor-pointer"
                        >
                          <span className="inline-flex items-center gap-2">
                            <Heart className="w-4 h-4 text-rose-500" />
                            <span>Saved Services</span>
                          </span>
                          <span className="text-[11px] font-bold text-slate-500">
                            {favoriteCount}
                          </span>
                        </button>

                        {isFounderAuthorized && (
                          <button
                            type="button"
                            onClick={() => handleNavClick('founder-cms')}
                            className="w-full px-3 py-2 rounded-xl text-left text-xs font-semibold text-[#00A859] hover:bg-emerald-50 flex items-center gap-2 cursor-pointer"
                          >
                            <LayoutDashboard className="w-4 h-4" />
                            <span>Founder CMS Panel</span>
                          </button>
                        )}
                      </div>

                      <div className="pt-1 border-t border-slate-100">
                        <button
                          type="button"
                          onClick={handleSignOut}
                          className="w-full px-3 py-2 rounded-xl text-left text-xs font-semibold text-rose-600 hover:bg-rose-50 flex items-center gap-2 cursor-pointer"
                        >
                          <LogOut className="w-4 h-4" />
                          <span>Sign Out</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex items-center gap-2 pl-1">
                  <button
                    type="button"
                    onClick={() => handleNavClick('login')}
                    className="px-4 py-2 rounded-full border border-[#00A859] text-[#00A859] hover:bg-emerald-50 text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Sign In
                  </button>
                  <button
                    type="button"
                    onClick={() => handleNavClick('register')}
                    className="sc-btn-primary px-5 py-2 rounded-full bg-[#00A859] hover:bg-[#00914C] text-white text-sm font-semibold shadow-sm transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Join
                  </button>
                </div>
              )}
            </div>

            {/* 4. Mobile & Tablet Controls */}
            <div className="flex lg:hidden items-center gap-2">
              {!user && (
                <button
                  type="button"
                  onClick={() => handleNavClick('register')}
                  className="sc-btn-primary hidden sm:inline-flex px-4 py-2 rounded-full bg-[#00A859] hover:bg-[#00914C] text-white text-xs font-bold cursor-pointer"
                >
                  Join
                </button>
              )}

              <button
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                aria-expanded={mobileMenuOpen}
                aria-controls="mobile-navigation-drawer"
                aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
                className="w-11 h-11 rounded-xl border border-slate-200 text-slate-700 hover:border-[#00A859] hover:text-[#00A859] flex items-center justify-center transition-colors cursor-pointer"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Responsive Hamburger Drawer */}
      <div
        className={`lg:hidden fixed inset-0 z-50 transition-opacity duration-200 ${
          mobileMenuOpen
            ? 'opacity-100 pointer-events-auto visible'
            : 'opacity-0 pointer-events-none invisible'
        }`}
        aria-hidden={!mobileMenuOpen}
      >
        <div
          onClick={() => setMobileMenuOpen(false)}
          className="absolute inset-0 bg-slate-900/50"
        />

        <aside
          id="mobile-navigation-drawer"
          aria-label="Mobile Navigation"
          className={`absolute top-0 right-0 bottom-0 w-[88vw] max-w-sm bg-white border-l border-slate-200 shadow-2xl flex flex-col justify-between overflow-y-auto transition-transform duration-200 ${
            mobileMenuOpen ? 'translate-x-0' : 'translate-x-full'
          }`}
        >
          <div>
            {/* Drawer Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#00A859] p-1 flex items-center justify-center overflow-hidden">
                  <img
                    src={BRAND_CONFIG.logoPath}
                    alt="SkillConnect Logo"
                    className="w-full h-full object-cover rounded-lg"
                  />
                </div>
                <span className="text-lg font-extrabold text-[#00A859]">SkillConnect</span>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close mobile menu"
                className="w-10 h-10 rounded-xl border border-slate-200 text-slate-600 flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Mobile Search Input */}
            <div className="p-4 border-b border-slate-100">
              <form onSubmit={handleSearchFormSubmit} className="flex items-center gap-1.5">
                <div className="flex-1 flex items-center rounded-full border border-slate-300 bg-slate-50 px-3.5 py-2 focus-within:border-[#00A859] focus-within:bg-white">
                  <Search className="w-4 h-4 text-slate-400 mr-2 shrink-0" />
                  <input
                    type="search"
                    value={localSearch}
                    onChange={(e) => setLocalSearch(e.target.value)}
                    placeholder="Search for services..."
                    className="w-full bg-transparent text-sm text-slate-900 placeholder-slate-400 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="sc-btn-primary px-4 py-2 rounded-full bg-[#00A859] text-white text-xs font-bold cursor-pointer"
                >
                  Go
                </button>
              </form>
            </div>

            {/* Mobile Primary Links */}
            <div className="p-4 space-y-1">
              <button
                type="button"
                onClick={() => handleCategoryPick('all')}
                className="w-full px-3.5 py-3 rounded-xl text-left text-sm font-bold text-slate-900 hover:bg-emerald-50 hover:text-[#00A859] flex items-center justify-between cursor-pointer"
              >
                <span>Explore All Services</span>
                <ChevronRight className="w-4 h-4 text-[#00A859]" />
              </button>

              {/* Collapsible 12 Categories */}
              <div>
                <button
                  type="button"
                  onClick={() => setMobileCategoriesOpen((prev) => !prev)}
                  className="w-full px-3.5 py-3 rounded-xl text-left text-sm font-semibold text-slate-800 hover:bg-slate-50 flex items-center justify-between cursor-pointer"
                >
                  <span>Browse Categories (12)</span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-500 transition-transform ${
                      mobileCategoriesOpen ? 'rotate-180 text-[#00A859]' : ''
                    }`}
                  />
                </button>

                {mobileCategoriesOpen && (
                  <div className="pl-2 pr-1 py-1 space-y-1">
                    {SERVICE_CATEGORIES.map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => handleCategoryPick(cat.id)}
                        className="w-full px-3 py-2 rounded-lg text-left text-xs font-medium text-slate-700 hover:bg-emerald-50 hover:text-[#00A859] flex items-center justify-between cursor-pointer"
                      >
                        <span>{cat.name}</span>
                        <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenBecomeSeller();
                }}
                className="w-full px-3.5 py-3 rounded-xl text-left text-sm font-semibold text-slate-800 hover:bg-emerald-50 hover:text-[#00A859] flex items-center justify-between cursor-pointer"
              >
                <span className="inline-flex items-center gap-2">
                  <UserPlus className="w-4 h-4 text-[#00A859]" />
                  <span>Become a Seller</span>
                </span>
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </button>

              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onViewFavorites();
                }}
                className="w-full px-3.5 py-3 rounded-xl text-left text-sm font-semibold text-slate-800 hover:bg-slate-50 flex items-center justify-between cursor-pointer"
              >
                <span className="inline-flex items-center gap-2">
                  <Heart className="w-4 h-4 text-rose-500" />
                  <span>Saved Services</span>
                </span>
                <span className="text-xs font-bold text-slate-500">{favoriteCount}</span>
              </button>

              <div className="pt-3 mt-3 border-t border-slate-100">
                <p className="px-3.5 pb-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  SkillConnect Portal
                </p>
                {secondaryLinks.map((item) => (
                  <a
                    key={item.view}
                    href={getViewPath(item.view)}
                    onClick={(e) => handleSpaLinkClick(e, item.view, handleNavClick)}
                    className={`px-3.5 py-2.5 rounded-xl text-sm font-medium flex items-center justify-between ${
                      currentView === item.view
                        ? 'bg-emerald-50 text-[#00A859] font-semibold'
                        : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span>{item.label}</span>
                    <ChevronRight className="w-4 h-4 text-slate-400" />
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Drawer Footer Auth Buttons */}
          <div className="p-4 border-t border-slate-100 bg-slate-50 space-y-2.5">
            {user ? (
              <>
                <div className="px-2 pb-1">
                  <p className="text-xs font-bold text-slate-900 truncate">
                    {user.displayName || 'Signed In'}
                  </p>
                  <p className="text-[11px] text-slate-500 truncate">{user.email}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenPublishService();
                  }}
                  className="sc-btn-primary w-full py-2.5 rounded-xl bg-[#00A859] text-white text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>Post a New Service</span>
                </button>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="w-full py-2.5 rounded-xl border border-rose-200 bg-white text-rose-600 text-xs font-bold cursor-pointer"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => handleNavClick('login')}
                  className="py-2.5 rounded-xl border border-[#00A859] bg-white text-[#00A859] text-sm font-bold cursor-pointer"
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => handleNavClick('register')}
                  className="sc-btn-primary py-2.5 rounded-xl bg-[#00A859] text-white text-sm font-bold cursor-pointer"
                >
                  Join
                </button>
              </div>
            )}
            <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-500 pt-1">
              <ShieldCheck className="w-3.5 h-3.5 text-[#00A859]" />
              <span>SkillConnect Official · India</span>
            </div>
          </div>
        </aside>
      </div>
    </>
  );
};
