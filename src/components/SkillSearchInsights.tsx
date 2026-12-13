import React, { useState } from 'react';
import { Search, Globe, ExternalLink, Loader2, Sparkles, AlertCircle } from 'lucide-react';
import { MARKETPLACE_CATEGORIES } from '../data/websiteContent';

interface GroundingSource {
  title: string;
  url: string;
}

interface InsightsResult {
  query: string;
  focus: string;
  answer: string;
  sources: GroundingSource[];
  searchQueries?: string[];
  grounded: boolean;
  generatedAt: string;
}

const CATEGORY_PRESETS = MARKETPLACE_CATEGORIES.map((category) => ({
  category,
  query: `Current client demand and verified freelance skill trends for ${category} across India`,
}));

export const SkillSearchInsights: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<string>(CATEGORY_PRESETS[0].category);
  const [query, setQuery] = useState(CATEGORY_PRESETS[0].query);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<{ message: string; isRateLimit?: boolean } | null>(null);
  const [result, setResult] = useState<InsightsResult | null>(null);
  const clientCacheRef = React.useRef<Map<string, InsightsResult>>(new Map());

  const runSearch = async (targetQuery: string, targetFocus: string) => {
    const trimmed = targetQuery.trim();
    if (trimmed.length < 3) {
      setError({ message: 'Please enter at least 3 characters to explore skill demand insights.' });
      return;
    }

    const cacheKey = `${targetFocus.toLowerCase()}::${trimmed.toLowerCase()}`;
    const cachedResult = clientCacheRef.current.get(cacheKey);
    if (cachedResult) {
      setError(null);
      setResult(cachedResult);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/skill-insights', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: trimmed, focus: targetFocus }),
      });

      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        setError({
          message:
            typeof payload.error === 'string'
              ? payload.error
              : 'Unable to fetch grounded demand insights right now.',
          isRateLimit: response.status === 429 || Boolean(payload.rateLimited),
        });
        return;
      }

      const typedPayload = payload as InsightsResult;
      clientCacheRef.current.set(cacheKey, typedPayload);
      setResult(typedPayload);
    } catch (err: unknown) {
      setError({
        message:
          err instanceof Error
            ? err.message
            : 'Unable to reach grounded skill insights service right now.',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runSearch(query, selectedCategory);
  };

  return (
    <div
      id="india-demand-insights"
      className="mt-14 glass-card rounded-3xl p-6 sm:p-8 border border-[#08C8F0]/25"
    >
      <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
        <div className="max-w-3xl">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#08C8F0] mb-2">
            <Globe className="w-4 h-4 text-[#27D879]" aria-hidden="true" />
            <span>India-Wide Skill Demand Intelligence · Live Search Grounding</span>
          </div>
          <h3 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight [text-wrap:balance]">
            Explore Grounded Demand Insights Across India
          </h3>
          <p className="text-xs sm:text-sm text-slate-300 mt-2.5 leading-relaxed">
            Search live, web-grounded demand signals across Indian skill categories and cities. Responses cite real public search sources—SkillConnect never fabricates market statistics, demand figures, or user counts.
          </p>
        </div>
      </div>

      {/* Category Filter Buttons */}
      <div
        className="flex flex-wrap gap-2 mb-5"
        role="group"
        aria-label="Select a skill category to explore India demand insights"
      >
        {CATEGORY_PRESETS.map((preset) => {
          const isActive = selectedCategory === preset.category;
          return (
            <button
              key={preset.category}
              type="button"
              aria-pressed={isActive}
              onClick={() => {
                setSelectedCategory(preset.category);
                setQuery(preset.query);
                runSearch(preset.query, preset.category);
              }}
              disabled={loading}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-medium transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap border ${
                isActive
                  ? 'bg-[#08C8F0]/20 border-[#08C8F0] text-white'
                  : 'bg-[#071426]/80 border-white/10 text-slate-300 hover:text-white hover:border-[#08C8F0]/50'
              }`}
            >
              {preset.category}
            </button>
          );
        })}
      </div>

      {/* Search Form */}
      <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
        <label htmlFor="skill-pulse-query" className="sr-only">
          Search Indian skill categories and demand insights
        </label>
        <input
          id="skill-pulse-query"
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          maxLength={220}
          placeholder="Search demand for Website Development, Digital Marketing, or Video Editing across India..."
          className="flex-1 min-h-[46px] px-4 py-2.5 rounded-xl bg-[#071426]/90 border border-white/15 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-[#08C8F0]"
        />
        <button
          type="submit"
          disabled={loading}
          className="min-h-[46px] px-6 py-2.5 rounded-xl font-semibold text-xs uppercase tracking-wider text-[#071426] bg-gradient-to-r from-[#08C8F0] to-[#27D879] hover:brightness-110 transition-all shadow-[0_0_20px_rgba(8,200,240,0.3)] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 whitespace-nowrap"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              <span>Searching...</span>
            </>
          ) : (
            <>
              <Search className="w-4 h-4" aria-hidden="true" />
              <span>Explore Insights</span>
            </>
          )}
        </button>
      </form>

      {/* Error / Quota Notice State */}
      {error && (
        <div
          role="alert"
          className={`mt-5 p-4 rounded-xl text-xs flex items-start gap-2.5 border ${
            error.isRateLimit
              ? 'bg-amber-500/10 border-amber-400/35 text-amber-200'
              : 'bg-rose-500/10 border-rose-500/30 text-rose-200'
          }`}
        >
          <AlertCircle
            className={`w-4 h-4 shrink-0 mt-0.5 ${
              error.isRateLimit ? 'text-amber-400' : 'text-rose-400'
            }`}
            aria-hidden="true"
          />
          <span>{error.message}</span>
        </div>
      )}

      {/* Grounded Result Panel */}
      {result && (
        <div className="mt-6 p-5 rounded-2xl bg-[#071426]/85 border border-[#27D879]/30 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#27D879] font-semibold">
            <span className="flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              Grounded Demand Brief · {result.focus}
            </span>
            <span className="text-[11px] font-normal text-slate-400 tabular-nums">
              {new Date(result.generatedAt).toLocaleTimeString('en-IN', {
                hour: '2-digit',
                minute: '2-digit',
              })}
            </span>
          </div>

          <div className="text-xs sm:text-sm text-slate-200 leading-relaxed whitespace-pre-line">
            {result.answer}
          </div>

          {result.sources.length > 0 && (
            <div className="pt-3 border-t border-white/10 space-y-2.5">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Verified Search Sources
              </div>
              <div className="flex flex-wrap gap-2">
                {result.sources.map((src) => (
                  <a
                    key={src.url}
                    href={src.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 border border-[#08C8F0]/25 hover:border-[#08C8F0] text-xs text-[#08C8F0] hover:text-white transition-colors"
                  >
                    <span className="truncate max-w-[220px]">{src.title}</span>
                    <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                  </a>
                ))}
              </div>
              {result.searchQueries && result.searchQueries.length > 0 && (
                <div className="text-[11px] text-slate-400">
                  Search queries: {result.searchQueries.join(' · ')}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
