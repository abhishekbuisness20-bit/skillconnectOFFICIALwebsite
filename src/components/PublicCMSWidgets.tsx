import React from 'react';
import { useCMS } from '../context/CMSContext';
import {
  Megaphone,
  Calendar,
  MapPin,
  ArrowUpRight,
  Sparkles,
  Bell,
  AlertTriangle,
  ExternalLink,
  Eye,
} from 'lucide-react';
import { PageView } from '../types';
import { parseInternalCmsLink } from '../utils/seoRouting';

function isWithinDateWindow(startDate?: string, endDate?: string): boolean {
  const now = new Date();
  if (startDate && startDate.trim() !== '') {
    const start = new Date(startDate);
    if (!isNaN(start.getTime()) && now < start) {
      return false;
    }
  }
  if (endDate && endDate.trim() !== '') {
    const end = new Date(endDate);
    if (endDate.length <= 10) {
      end.setHours(23, 59, 59, 999);
    }
    if (!isNaN(end.getTime()) && now > end) {
      return false;
    }
  }
  return true;
}

export const PublicAnnouncementBar: React.FC<{ onNavigate?: (view: PageView) => void }> = ({
  onNavigate,
}) => {
  const { publicAnnouncements, activeConfig, previewDraftMode, isFounderAuthorized } = useCMS();

  if (activeConfig.customization?.showAnnouncementBar === false) {
    return null;
  }

  const visibleAnnouncements = publicAnnouncements.filter((item) => {
    if (!previewDraftMode && item.status !== 'published') return false;
    return isWithinDateWindow(item.startDate, item.expiryDate);
  });

  if (visibleAnnouncements.length === 0) return null;

  return (
    <div className="bg-emerald-50/75 border-b border-emerald-200/70 relative z-30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 space-y-2">
        {visibleAnnouncements.map((ann) => {
          const badgeStyle =
            ann.type === 'alert'
              ? 'bg-rose-100 text-rose-700 border-rose-200'
              : ann.type === 'festival'
              ? 'bg-amber-100 text-amber-800 border-amber-200'
              : ann.type === 'event'
              ? 'bg-purple-100 text-purple-700 border-purple-200'
              : ann.type === 'launch'
              ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
              : 'bg-sky-100 text-sky-800 border-sky-200';

          return (
            <div
              key={ann.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-3.5 py-2 rounded-xl bg-white border border-emerald-200/70 text-xs shadow-2xs"
            >
              <div className="flex items-start sm:items-center gap-2.5 flex-wrap">
                <span
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider border ${badgeStyle}`}
                >
                  {ann.type === 'alert' ? (
                    <AlertTriangle className="w-3 h-3" />
                  ) : ann.type === 'festival' ? (
                    <Sparkles className="w-3 h-3" />
                  ) : (
                    <Megaphone className="w-3 h-3" />
                  )}
                  <span>{ann.type === 'festival' ? 'Festival Greeting' : ann.type}</span>
                </span>

                {ann.status === 'draft' && isFounderAuthorized && previewDraftMode && (
                  <span className="px-2 py-0.5 rounded bg-amber-100 border border-amber-300 text-amber-800 text-[10px] font-mono font-bold">
                    DRAFT PREVIEW
                  </span>
                )}

                <strong className="text-slate-900 font-bold">{ann.title}:</strong>
                <span className="text-slate-600">{ann.message}</span>
              </div>

              {ann.linkUrl && (() => {
                const parsedLink = parseInternalCmsLink(ann.linkUrl);
                return (
                  <a
                    href={parsedLink.href}
                    target={parsedLink.isExternal ? '_blank' : undefined}
                    rel={parsedLink.isExternal ? 'noopener noreferrer' : undefined}
                    onClick={(e) => {
                      if (!parsedLink.isExternal && parsedLink.targetView && onNavigate) {
                        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
                          return;
                        }
                        e.preventDefault();
                        onNavigate(parsedLink.targetView);
                      }
                    }}
                    className="inline-flex items-center gap-1 text-[#00A859] hover:text-[#00914C] font-bold whitespace-nowrap self-start sm:self-center"
                  >
                    <span>{ann.linkText || 'Learn More'}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                );
              })()}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const PublicPromotionalBanners: React.FC<{ onNavigate?: (view: PageView) => void }> = ({
  onNavigate,
}) => {
  const { publicBanners, activeConfig, previewDraftMode, isFounderAuthorized } = useCMS();

  if (activeConfig.customization?.showPromotionalBanners === false) {
    return null;
  }

  const activeBanners = publicBanners.filter((b) => {
    if (!b.enabled) return false;
    if (!previewDraftMode && b.status !== 'published') return false;
    return isWithinDateWindow(b.startDate, b.endDate);
  });

  if (activeBanners.length === 0) return null;

  return (
    <section className="py-8 bg-white relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
        {activeBanners.map((banner) => (
          <div
            key={banner.id}
            className="rounded-3xl overflow-hidden bg-gradient-to-r from-emerald-50 via-white to-emerald-50/50 border border-emerald-200/80 shadow-sm relative group"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 items-center">
              <div className="lg:col-span-7 p-6 sm:p-9 space-y-3.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-widest bg-emerald-100 text-[#00914C] border border-emerald-200">
                    <Sparkles className="w-3 h-3 text-[#00A859]" />
                    <span>
                      {banner.bannerType === 'event'
                        ? 'Featured Platform Event'
                        : 'Official Highlight'}
                    </span>
                  </span>

                  {banner.status === 'draft' && isFounderAuthorized && previewDraftMode && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-100 border border-amber-300 text-amber-800 text-[10px] font-mono font-bold">
                      <Eye className="w-3 h-3" /> DRAFT PREVIEW
                    </span>
                  )}
                </div>

                <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight leading-tight">
                  {banner.title}
                </h2>

                {banner.subtitle && (
                  <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl">
                    {banner.subtitle}
                  </p>
                )}

                {banner.buttonText && banner.buttonLink && (() => {
                  const parsedLink = parseInternalCmsLink(banner.buttonLink);
                  return (
                    <div className="pt-1">
                      <a
                        href={parsedLink.href}
                        target={parsedLink.isExternal ? '_blank' : undefined}
                        rel={parsedLink.isExternal ? 'noopener noreferrer' : undefined}
                        onClick={(e) => {
                          if (!parsedLink.isExternal && parsedLink.targetView && onNavigate) {
                            if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
                              return;
                            }
                            e.preventDefault();
                            onNavigate(parsedLink.targetView);
                          }
                        }}
                        className="sc-btn-primary inline-flex items-center gap-2 px-5 py-2.5 rounded-full font-bold text-xs uppercase tracking-wider text-white bg-[#00A859] hover:bg-[#00914C] shadow-sm transition-all"
                      >
                        <span>{banner.buttonText}</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  );
                })()}
              </div>

              {banner.imageUrl && (
                <div className="lg:col-span-5 h-56 lg:h-full min-h-[220px] relative overflow-hidden bg-slate-100 border-t lg:border-t-0 lg:border-l border-emerald-100">
                  <img
                    src={banner.imageUrl}
                    alt={banner.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                  />
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export const PublicUpcomingEventsSection: React.FC = () => {
  const { publicEvents, previewDraftMode, isFounderAuthorized } = useCMS();

  const visibleEvents = publicEvents.filter((ev) => {
    if (!previewDraftMode && ev.status !== 'published') return false;
    return true;
  });

  if (visibleEvents.length === 0) return null;

  return (
    <section className="py-16 bg-white relative border-t border-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mb-10">
          <div className="text-xs font-bold uppercase tracking-widest text-[#00A859] mb-2 flex items-center gap-1.5">
            <Bell className="w-3.5 h-3.5" />
            <span>Platform Milestones & Community Events</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            Upcoming SkillConnect Events
          </h2>
          <p className="text-sm sm:text-base text-slate-600 mt-2.5 leading-relaxed">
            Join official briefings, beta workshops, and skill-exchange meetups organized by SkillConnect Official across India.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {visibleEvents.map((ev) => (
            <div
              key={ev.id}
              className="sc-card rounded-2xl overflow-hidden bg-white border border-slate-200 flex flex-col justify-between"
            >
              <div>
                {ev.posterUrl && (
                  <div className="h-44 w-full bg-slate-100 overflow-hidden border-b border-slate-100 relative">
                    <img
                      src={ev.posterUrl}
                      alt={ev.title}
                      className="w-full h-full object-cover"
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                    />
                    {ev.status === 'draft' && isFounderAuthorized && previewDraftMode && (
                      <span className="absolute top-3 right-3 px-2 py-0.5 rounded bg-amber-400 text-slate-950 font-bold text-[10px] font-mono">
                        DRAFT
                      </span>
                    )}
                  </div>
                )}

                <div className="p-5">
                  <div className="flex flex-wrap items-center gap-3 text-xs text-[#00A859] font-semibold mb-2.5">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>{ev.eventDate}</span>
                    </span>
                    {ev.location && (
                      <span className="inline-flex items-center gap-1 text-slate-600">
                        <MapPin className="w-3.5 h-3.5 text-[#00A859]" />
                        <span>{ev.location}</span>
                      </span>
                    )}
                  </div>

                  <h3 className="text-lg font-bold text-slate-900 mb-2 tracking-tight">
                    {ev.title}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{ev.description}</p>
                </div>
              </div>

              {ev.registrationLink && (
                <div className="px-5 pb-5 pt-2">
                  <a
                    href={ev.registrationLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="sc-btn-primary w-full py-2.5 px-4 rounded-xl text-xs font-bold text-white bg-[#00A859] hover:bg-[#00914C] flex items-center justify-center gap-1.5 transition-all"
                  >
                    <span>Event Details / Register</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
