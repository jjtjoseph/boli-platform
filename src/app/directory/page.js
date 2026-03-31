"use client";

import { useState, useMemo } from "react";
import { businesses, getCategories, searchBusinesses, getScoreTier } from "@/lib/data";

function HealthBar({ score }) {
  const tier = getScoreTier(score);
  const colors = {
    emerald: "from-emerald-500 to-emerald-400",
    blue: "from-blue-500 to-blue-400",
    amber: "from-amber-500 to-amber-400",
    zinc: "from-zinc-500 to-zinc-400",
  };
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-1.5 rounded-full bg-white/5 overflow-hidden">
        <div
          className={`h-full rounded-full bg-gradient-to-r ${colors[tier.color]}`}
          style={{ width: `${score}%` }}
        />
      </div>
      <span className="text-[11px] text-zinc-500 w-6 text-right">{score}</span>
    </div>
  );
}

function BusinessCard({ biz }) {
  const [expanded, setExpanded] = useState(false);
  const score = biz.enrichment?.digital_health_score ?? 0;
  const tier = getScoreTier(score);
  const socials = biz.enrichment?.website_social_links || [];
  const cms = biz.enrichment?.website_cms_platform;
  
  const tierColors = {
    emerald: "text-emerald-400",
    blue: "text-blue-400",
    amber: "text-amber-400",
    zinc: "text-zinc-400",
  };

  return (
    <div className="card p-4 active:scale-[0.995] transition-transform" onClick={() => setExpanded(!expanded)}>
      {/* Header row */}
      <div className="flex items-start justify-between gap-3 mb-2">
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-[15px] leading-tight truncate">{biz.name}</h3>
          <p className="text-xs text-zinc-500 mt-0.5 truncate">
            {biz.boli_subcategory?.split(' | ')[0]}
          </p>
        </div>
        <div className="text-right flex-shrink-0">
          <div className={`text-lg font-bold ${tierColors[tier.color]}`}>{score}</div>
          <div className="text-[10px] text-zinc-500">{tier.label}</div>
        </div>
      </div>

      {/* Health bar */}
      <HealthBar score={score} />

      {/* Category pills */}
      <div className="flex flex-wrap gap-1 mt-2">
        {biz.boli_category.split(' | ').map(cat => (
          <span key={cat} className="pill pill-amber text-[10px] py-0.5 px-2">🏆 {cat}</span>
        ))}
      </div>

      {/* Expanded details */}
      {expanded && (
        <div className="mt-3 pt-3 border-t border-white/5 animate-fade-in">
          {/* Contact */}
          <div className="space-y-1.5 text-sm mb-3">
            {biz.address && (
              <div className="flex items-start gap-2">
                <span className="text-zinc-500">📍</span>
                <span className="text-zinc-300">{biz.address}</span>
              </div>
            )}
            {biz.phone && (
              <div className="flex items-center gap-2">
                <span className="text-zinc-500">📞</span>
                <a href={`tel:${biz.phone}`} className="text-zinc-300">{biz.phone}</a>
              </div>
            )}
            {biz.website && (
              <div className="flex items-center gap-2">
                <span className="text-zinc-500">🌐</span>
                <a href={biz.website} target="_blank" rel="noopener noreferrer" className="text-emerald-400 truncate">
                  {biz.website.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')}
                </a>
              </div>
            )}
          </div>

          {/* Digital health breakdown */}
          <div className="grid grid-cols-2 gap-2 mb-3">
            <div className="rounded-lg bg-white/[0.02] border border-white/5 p-2 text-center">
              <div className={`text-sm font-semibold ${biz.enrichment?.website_ssl ? 'text-emerald-400' : 'text-red-400'}`}>
                {biz.enrichment?.website_ssl ? '✓ SSL' : '✗ No SSL'}
              </div>
            </div>
            <div className="rounded-lg bg-white/[0.02] border border-white/5 p-2 text-center">
              <div className={`text-sm font-semibold ${biz.enrichment?.website_mobile_responsive ? 'text-emerald-400' : 'text-red-400'}`}>
                {biz.enrichment?.website_mobile_responsive ? '✓ Mobile' : '✗ No Mobile'}
              </div>
            </div>
            <div className="rounded-lg bg-white/[0.02] border border-white/5 p-2 text-center">
              <div className={`text-sm font-semibold ${biz.enrichment?.website_has_online_ordering ? 'text-emerald-400' : 'text-amber-400'}`}>
                {biz.enrichment?.website_has_online_ordering ? '✓ Ordering' : '— No Ordering'}
              </div>
            </div>
            <div className="rounded-lg bg-white/[0.02] border border-white/5 p-2 text-center">
              <div className={`text-sm font-semibold ${biz.enrichment?.website_has_email_capture ? 'text-emerald-400' : 'text-amber-400'}`}>
                {biz.enrichment?.website_has_email_capture ? '✓ Email' : '— No Email'}
              </div>
            </div>
          </div>

          {/* CMS + Social */}
          <div className="flex flex-wrap gap-1">
            {cms && <span className="pill pill-blue text-[10px] py-0.5 px-2">🛠 {cms.split(' ')[0]}</span>}
            {socials.map(s => (
              <span key={s.platform} className="pill pill-zinc text-[10px] py-0.5 px-2">
                {s.platform}
              </span>
            ))}
          </div>

          {/* Narrative */}
          {biz.narrative && (
            <p className="text-xs text-zinc-500 mt-3 leading-relaxed line-clamp-3">
              {biz.narrative}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

export default function DirectoryPage() {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [sortBy, setSortBy] = useState("score"); // score, name, category
  const categories = useMemo(() => getCategories(), []);

  const filtered = useMemo(() => {
    let results = searchBusinesses(search, selectedCategory);
    
    if (sortBy === "score") {
      results = [...results].sort((a, b) => 
        (b.enrichment?.digital_health_score ?? 0) - (a.enrichment?.digital_health_score ?? 0)
      );
    } else if (sortBy === "name") {
      results = [...results].sort((a, b) => a.name.localeCompare(b.name));
    }
    
    return results;
  }, [search, selectedCategory, sortBy]);

  const avgScore = useMemo(() => {
    const scores = filtered
      .map(b => b.enrichment?.digital_health_score)
      .filter(s => s != null && s > 0);
    return scores.length > 0
      ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)
      : 0;
  }, [filtered]);

  return (
    <div className="px-4 pt-6 animate-slide-up">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-lg font-bold">Business Directory</h1>
          <p className="text-xs text-zinc-500">{filtered.length} businesses · avg score {avgScore}</p>
        </div>
      </div>

      {/* Search */}
      <div className="relative mb-3">
        <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
        </svg>
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search businesses, categories..."
          className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/[0.03] border border-white/[0.06] text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-emerald-500/30 transition-colors"
        />
      </div>

      {/* Sort */}
      <div className="flex gap-2 mb-3">
        {[
          { key: "score", label: "By Score" },
          { key: "name", label: "A-Z" },
        ].map(s => (
          <button
            key={s.key}
            onClick={() => setSortBy(s.key)}
            className={`text-xs px-3 py-1.5 rounded-lg transition-colors ${
              sortBy === s.key
                ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                : "bg-white/[0.03] text-zinc-500 border border-white/[0.06]"
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      {/* Category filter */}
      <div className="flex gap-1.5 overflow-x-auto pb-3 mb-3 -mx-4 px-4 scrollbar-hide">
        <button
          onClick={() => setSelectedCategory(null)}
          className={`flex-shrink-0 text-xs px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap ${
            !selectedCategory
              ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
              : "bg-white/[0.03] text-zinc-500 border border-white/[0.06]"
          }`}
        >
          All
        </button>
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(selectedCategory === cat ? null : cat)}
            className={`flex-shrink-0 text-xs px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap ${
              selectedCategory === cat
                ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                : "bg-white/[0.03] text-zinc-500 border border-white/[0.06]"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Business list */}
      <div className="space-y-2.5 pb-6">
        {filtered.length === 0 && (
          <div className="card p-8 text-center">
            <div className="text-3xl mb-2">🔍</div>
            <p className="text-sm text-zinc-500">No businesses found</p>
          </div>
        )}
        {filtered.map((biz, i) => (
          <BusinessCard key={`${biz.name}-${i}`} biz={biz} />
        ))}
      </div>
    </div>
  );
}
