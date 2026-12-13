import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  PlusCircle,
  ShieldCheck,
  X,
} from 'lucide-react';
import {
  SERVICE_CATEGORIES,
  type MarketplaceCategoryId,
} from '../data/marketplaceData';
import { publishMarketplaceService } from '../services/marketplaceService';
import { useCMS } from '../context/CMSContext';

interface PublishServiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPublished: () => void;
  onRequireSignIn: () => void;
}

export const PublishServiceModal: React.FC<PublishServiceModalProps> = ({
  isOpen,
  onClose,
  onPublished,
  onRequireSignIn,
}) => {
  const { user } = useCMS();
  const [title, setTitle] = useState('');
  const [categoryId, setCategoryId] = useState<MarketplaceCategoryId>('web-development-design');
  const [startingPriceInr, setStartingPriceInr] = useState('1499');
  const [deliveryDays, setDeliveryDays] = useState('3');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('');
  const [shortDescription, setShortDescription] = useState('');
  const [fullDescription, setFullDescription] = useState('');
  const [deliverablesText, setDeliverablesText] = useState('');
  const [tagsText, setTagsText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setError(null);
    setSuccess(false);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!user) {
      onRequireSignIn();
      return;
    }

    if (title.trim().length < 8) {
      setError('Please write a clear service title (minimum 8 characters).');
      return;
    }
    const price = Number(startingPriceInr);
    if (Number.isNaN(price) || price < 199 || price > 500000) {
      setError('Starting price must be between ₹199 and ₹5,00,000.');
      return;
    }
    const days = Number(deliveryDays);
    if (Number.isNaN(days) || days < 1 || days > 90) {
      setError('Delivery time must be between 1 and 90 days.');
      return;
    }
    if (city.trim().length < 2 || stateName.trim().length < 2) {
      setError('Please enter your city and state in India.');
      return;
    }
    if (shortDescription.trim().length < 15) {
      setError('Please provide a short service summary (minimum 15 characters).');
      return;
    }

    setSubmitting(true);
    try {
      const displayName = user.displayName || user.email?.split('@')[0] || 'SkillConnect Pro';
      const username = (user.email?.split('@')[0] || displayName).replace(/[^a-zA-Z0-9_]/g, '_');

      await publishMarketplaceService({
        title: title.trim(),
        categoryId,
        startingPriceInr: price,
        deliveryDays: days,
        city: city.trim(),
        state: stateName.trim(),
        shortDescription: shortDescription.trim(),
        fullDescription: fullDescription.trim() || shortDescription.trim(),
        sellerDisplayName: displayName,
        sellerUsername: username,
        deliverables: deliverablesText
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        tags: tagsText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      });

      setSuccess(true);
      onPublished();
      window.setTimeout(() => {
        setTitle('');
        setShortDescription('');
        setFullDescription('');
        setDeliverablesText('');
        setTagsText('');
        onClose();
      }, 1200);
    } catch (err: any) {
      setError(
        err?.message || 'Unable to publish service right now. Please ensure you are signed in.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="publish-service-title"
    >
      <div className="w-full max-w-xl rounded-3xl bg-white border border-slate-200 shadow-2xl p-6 sm:p-7 max-h-[92vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-3 pb-4 border-b border-slate-100 mb-5">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#00A859]">
              SkillConnect Seller Studio
            </span>
            <h2 id="publish-service-title" className="text-xl font-extrabold text-slate-900 mt-0.5">
              Publish a Service Listing
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              List your skill with transparent INR pricing directly to Cloud Firestore.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close publish service modal"
            className="w-9 h-9 rounded-xl border border-slate-200 text-slate-500 hover:text-slate-900 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {!user ? (
          <div className="py-6 text-center space-y-4">
            <div className="w-12 h-12 mx-auto rounded-2xl bg-emerald-50 text-[#00A859] flex items-center justify-center">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Sign in to publish your service
              </h3>
              <p className="text-sm text-slate-500 mt-1 max-w-sm mx-auto">
                Create or sign in to your SkillConnect account to list services in the live marketplace.
              </p>
            </div>
            <button
              type="button"
              onClick={onRequireSignIn}
              className="sc-btn-primary px-6 py-2.5 rounded-full bg-[#00A859] hover:bg-[#00914C] text-white text-sm font-bold cursor-pointer"
            >
              Sign In / Join Free
            </button>
          </div>
        ) : success ? (
          <div className="py-8 text-center space-y-3" role="status">
            <div className="w-14 h-14 mx-auto rounded-full bg-emerald-50 text-[#00A859] flex items-center justify-center">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <h3 className="text-lg font-extrabold text-slate-900">Service Published Live!</h3>
            <p className="text-sm text-slate-500">
              Your listing is now saved in Cloud Firestore and visible in Explore All Services.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            {error && (
              <div
                role="alert"
                className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-start gap-2"
              >
                <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label
                htmlFor="pub-title"
                className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1"
              >
                Service Title <span className="text-rose-500">*</span>
              </label>
              <input
                id="pub-title"
                type="text"
                required
                maxLength={120}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Custom Business Website Design in React & Tailwind"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-[#00A859]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-1">
                <label
                  htmlFor="pub-cat"
                  className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1"
                >
                  Category <span className="text-rose-500">*</span>
                </label>
                <select
                  id="pub-cat"
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value as MarketplaceCategoryId)}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-800 focus:outline-none focus:bg-white focus:border-[#00A859]"
                >
                  {SERVICE_CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="pub-price"
                  className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1"
                >
                  Starting Price (₹) <span className="text-rose-500">*</span>
                </label>
                <input
                  id="pub-price"
                  type="number"
                  min={199}
                  max={500000}
                  value={startingPriceInr}
                  onChange={(e) => setStartingPriceInr(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-[#00A859]"
                />
              </div>

              <div>
                <label
                  htmlFor="pub-days"
                  className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1"
                >
                  Delivery (Days) <span className="text-rose-500">*</span>
                </label>
                <input
                  id="pub-days"
                  type="number"
                  min={1}
                  max={90}
                  value={deliveryDays}
                  onChange={(e) => setDeliveryDays(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-[#00A859]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="pub-city"
                  className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1"
                >
                  City <span className="text-rose-500">*</span>
                </label>
                <input
                  id="pub-city"
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="e.g. Bengaluru"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-[#00A859]"
                />
              </div>
              <div>
                <label
                  htmlFor="pub-state"
                  className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1"
                >
                  State <span className="text-rose-500">*</span>
                </label>
                <input
                  id="pub-state"
                  type="text"
                  required
                  value={stateName}
                  onChange={(e) => setStateName(e.target.value)}
                  placeholder="e.g. Karnataka"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-[#00A859]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="pub-short"
                className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1"
              >
                Short Summary <span className="text-rose-500">*</span>
              </label>
              <input
                id="pub-short"
                type="text"
                required
                maxLength={260}
                value={shortDescription}
                onChange={(e) => setShortDescription(e.target.value)}
                placeholder="One-line overview of what clients will receive"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-[#00A859]"
              />
            </div>

            <div>
              <label
                htmlFor="pub-full"
                className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1"
              >
                Full Service Description
              </label>
              <textarea
                id="pub-full"
                rows={3}
                maxLength={1800}
                value={fullDescription}
                onChange={(e) => setFullDescription(e.target.value)}
                placeholder="Explain your process, tools, revisions, and what makes your service stand out..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-[#00A859] resize-y"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="pub-deliv"
                  className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1"
                >
                  Deliverables (one per line)
                </label>
                <textarea
                  id="pub-deliv"
                  rows={2}
                  value={deliverablesText}
                  onChange={(e) => setDeliverablesText(e.target.value)}
                  placeholder={'Responsive Design\nSource Files'}
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 focus:outline-none focus:bg-white focus:border-[#00A859]"
                />
              </div>

              <div>
                <label
                  htmlFor="pub-tags"
                  className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1"
                >
                  Tags (comma separated)
                </label>
                <textarea
                  id="pub-tags"
                  rows={2}
                  value={tagsText}
                  onChange={(e) => setTagsText(e.target.value)}
                  placeholder="Website Design, React, SEO"
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 focus:outline-none focus:bg-white focus:border-[#00A859]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="sc-btn-primary w-full py-3 rounded-xl bg-[#00A859] hover:bg-[#00914C] text-white text-sm font-bold shadow-sm transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              {submitting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <PlusCircle className="w-4 h-4" />
              )}
              <span>Publish Service to Marketplace</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
