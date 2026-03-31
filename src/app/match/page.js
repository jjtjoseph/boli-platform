"use client";

import { useState } from "react";

const demoMatches = [
  {
    id: 1,
    partner_name: "Men On The Move",
    partner_industry: "Moving & Estate Services",
    partner_location: "Farmingdale, NY",
    distance: "4.2 mi",
    boli_category: "Best Moving Company",
    match_type: "cross-referral",
    score: 85,
    headline: "Estate cleanouts meet fine jewelry appraisals.",
    why_it_works:
      "They handle 200+ moves/year. Estate cleanouts frequently include jewelry. A referral arrangement could channel these leads directly to you.",
    what_you_get: "15-30 new appraisal leads/month",
    what_they_get: "Trusted jewelry partner for clients",
    estimated_impact: "$18K-$36K/yr",
    confidence: "inferred",
    strategy: {
      title: "Estate Jewelry Referral Program",
      steps: [
        "Meet for coffee to discuss referral terms",
        "Create co-branded referral cards",
        "Set up 10% finder's fee per appraisal",
        "Track referrals monthly",
      ],
      investment_needed: "$2,000 — marketing collateral + setup",
      lending: {
        product: "Business Line of Credit",
        amount: "$10,000-$15,000",
        why: "Fund marketing collateral and part-time appraiser to handle increased volume",
      },
    },
  },
  {
    id: 2,
    partner_name: "Jameson Anne Interiors",
    partner_industry: "Interior Design",
    partner_location: "Oyster Bay, NY",
    distance: "8.1 mi",
    boli_category: "Best Interior Designer",
    match_type: "co-marketing",
    score: 71,
    headline: "Luxury home redesigns produce high-value finds.",
    why_it_works:
      "North Shore luxury renovations turn up vintage jewelry and heirloom pieces. A referral agreement could produce 5-10 quality leads per month.",
    what_you_get: "5-10 leads/month from renovations",
    what_they_get: "'We even handle the jewelry' — client value-add",
    estimated_impact: "$8K-$15K/yr",
    confidence: "speculative",
    strategy: {
      title: "Luxury Renovation Partnership",
      steps: [
        "Joint client seminar: 'What's in your jewelry box?'",
        "Offer free appraisal day for their clients",
        "Cross-promote on Instagram",
      ],
      investment_needed: "$500 — event space + materials",
      lending: null,
    },
  },
  {
    id: 3,
    partner_name: "Island Auto Works",
    partner_industry: "Automotive Services",
    partner_location: "Bethpage, NY",
    distance: "2.8 mi",
    boli_category: "Best Auto Body",
    match_type: "network-amplification",
    score: 52,
    headline: "Same corridor, different customers, shared visibility.",
    why_it_works:
      "Both on the same commercial corridor. Joint community events and cross-promotion could increase foot traffic for both businesses.",
    what_you_get: "Shared foot traffic, joint event visibility",
    what_they_get: "Same benefits — mutual corridor marketing",
    estimated_impact: "Indirect — brand visibility",
    confidence: "speculative",
    strategy: {
      title: "Commercial Corridor Co-Marketing",
      steps: [
        "Joint sidewalk event for community day",
        "Cross-display business cards",
        "Shared parking lot signage",
      ],
      investment_needed: "$300 — signage and event costs",
      lending: null,
    },
  },
];

function ScoreRing({ score, size = 50 }) {
  const circumference = 2 * Math.PI * 19;
  const offset = circumference - (score / 100) * circumference;
  const color = score >= 80 ? "#10b981" : score >= 60 ? "#f59e0b" : "#a1a1aa";

  return (
    <svg width={size} height={size} viewBox="0 0 50 50">
      <circle cx="25" cy="25" r="19" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="3.5" />
      <circle
        cx="25" cy="25" r="19"
        fill="none" stroke={color} strokeWidth="3.5" strokeLinecap="round"
        strokeDasharray={circumference} strokeDashoffset={offset}
        transform="rotate(-90 25 25)"
      />
      <text x="25" y="29" textAnchor="middle" className="fill-white text-xs font-bold">{score}</text>
    </svg>
  );
}

export default function MatchPage() {
  const [decisions, setDecisions] = useState({});
  const [expandedStrategy, setExpandedStrategy] = useState(null);
  const [showLending, setShowLending] = useState(null);

  function handleInterested(match) {
    setDecisions((d) => ({ ...d, [match.id]: "interested" }));
    setExpandedStrategy(match);
  }

  function handlePass(id) {
    setDecisions((d) => ({ ...d, [id]: "pass" }));
  }

  function handleAcceptStrategy(match) {
    setExpandedStrategy(null);
    if (match.strategy?.lending) {
      setShowLending(match);
    }
  }

  function handleSkipStrategy() {
    setExpandedStrategy(null);
  }

  function handleLendingDone() {
    setShowLending(null);
  }

  // Lending overlay
  if (showLending) {
    const lo = showLending.strategy.lending;
    return (
      <div className="px-5 pt-8 animate-slide-up">
        <div className="text-center mb-6">
          <div className="text-4xl mb-3">🏦</div>
          <h2 className="text-xl font-bold">Fund This Growth</h2>
          <p className="text-sm text-zinc-400 mt-1">
            Partnership with {showLending.partner_name}
          </p>
        </div>

        <div className="card glow-gold p-5 mb-6">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold">{lo.product}</h3>
            <span className="text-lg font-bold text-amber-400">{lo.amount}</span>
          </div>
          <p className="text-sm text-zinc-400 mb-3">{lo.why}</p>
          <div className="pill pill-amber">FourLeaf Credit Union</div>
        </div>

        <div className="space-y-3">
          <button
            onClick={handleLendingDone}
            className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-600 text-white font-semibold text-[15px] active:scale-[0.97] transition-transform shadow-lg shadow-amber-500/20"
          >
            I&apos;m Interested — Connect Me
          </button>
          <button
            onClick={handleLendingDone}
            className="w-full py-3.5 rounded-2xl bg-white/5 border border-white/10 text-zinc-400 font-medium text-[15px] active:scale-[0.97] transition-transform"
          >
            Not Right Now
          </button>
        </div>
      </div>
    );
  }

  // Strategy overlay
  if (expandedStrategy) {
    const s = expandedStrategy.strategy;
    return (
      <div className="px-5 pt-8 animate-slide-up">
        <button
          onClick={handleSkipStrategy}
          className="text-sm text-zinc-500 mb-4 active:text-zinc-300"
        >
          ← Back to matches
        </button>

        <div className="text-center mb-6">
          <div className="text-4xl mb-3">📋</div>
          <h2 className="text-xl font-bold">{s.title}</h2>
          <p className="text-sm text-zinc-400 mt-1">
            Partnership with {expandedStrategy.partner_name}
          </p>
        </div>

        <div className="card p-5 mb-4">
          <h3 className="text-sm font-semibold text-zinc-400 mb-3">Recommended Steps</h3>
          <div className="space-y-3">
            {s.steps.map((step, i) => (
              <div key={i} className="flex items-start gap-3">
                <div className="h-6 w-6 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">
                  {i + 1}
                </div>
                <span className="text-sm text-zinc-300">{step}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="card p-4 mb-6">
          <div className="flex items-center justify-between text-sm">
            <span className="text-zinc-400">Investment needed</span>
            <span className="font-semibold text-zinc-200">{s.investment_needed}</span>
          </div>
        </div>

        <div className="space-y-3">
          <button
            onClick={() => handleAcceptStrategy(expandedStrategy)}
            className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-emerald-600 text-white font-semibold text-[15px] active:scale-[0.97] transition-transform shadow-lg shadow-emerald-500/20"
          >
            {s.lending ? "Accept — Show Lending Options" : "Accept Strategy"}
          </button>
          <button
            onClick={handleSkipStrategy}
            className="w-full py-3.5 rounded-2xl bg-white/5 border border-white/10 text-zinc-400 font-medium text-[15px] active:scale-[0.97] transition-transform"
          >
            Skip for Now
          </button>
        </div>
      </div>
    );
  }

  // Main feed
  return (
    <div className="px-5 pt-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <h1 className="text-lg font-bold">Discover</h1>
        <span className="text-sm text-zinc-500">
          {demoMatches.length} matches
        </span>
      </div>

      {/* Scrollable card feed */}
      <div className="space-y-4 pb-6">
        {demoMatches.map((match) => {
          const decision = decisions[match.id];

          return (
            <div
              key={match.id}
              className={`card p-5 transition-opacity ${
                decision === "pass" ? "opacity-40" : ""
              }`}
            >
              {/* Header */}
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1 min-w-0">
                  <h2 className="text-lg font-bold leading-tight">{match.partner_name}</h2>
                  <p className="text-sm text-zinc-500 mt-0.5">
                    {match.partner_industry} · {match.distance}
                  </p>
                </div>
                <ScoreRing score={match.score} />
              </div>

              {/* Badges */}
              <div className="flex flex-wrap gap-1.5 mb-3">
                <span className="pill pill-amber">🏆 {match.boli_category}</span>
                <span className="pill pill-zinc">{match.match_type}</span>
              </div>

              {/* Headline */}
              <p className="text-emerald-400 font-medium text-[15px] mb-2">{match.headline}</p>

              {/* Why */}
              <p className="text-sm text-zinc-400 leading-relaxed mb-4">{match.why_it_works}</p>

              {/* Value exchange */}
              <div className="space-y-2 mb-4">
                <div className="rounded-xl bg-emerald-500/5 border border-emerald-500/10 p-3">
                  <div className="text-[11px] text-zinc-500 uppercase tracking-wider mb-0.5">You get</div>
                  <div className="text-sm text-zinc-200">{match.what_you_get}</div>
                </div>
                <div className="rounded-xl bg-blue-500/5 border border-blue-500/10 p-3">
                  <div className="text-[11px] text-zinc-500 uppercase tracking-wider mb-0.5">They get</div>
                  <div className="text-sm text-zinc-200">{match.what_they_get}</div>
                </div>
              </div>

              {/* Impact */}
              <div className="flex items-center justify-between mb-4">
                <span className="text-sm font-semibold text-zinc-300">{match.estimated_impact}</span>
                <span className={`pill ${match.confidence === "inferred" ? "pill-amber" : "pill-zinc"}`}>
                  {match.confidence}
                </span>
              </div>

              {/* Actions */}
              {!decision && (
                <div className="flex gap-3">
                  <button
                    onClick={() => handleInterested(match)}
                    className="flex-1 py-3 rounded-2xl bg-emerald-500/10 text-emerald-400 font-semibold text-[15px] active:scale-[0.97] transition-transform border border-emerald-500/20"
                  >
                    I&apos;m Interested
                  </button>
                  <button
                    onClick={() => handlePass(match.id)}
                    className="py-3 px-5 rounded-2xl bg-white/5 text-zinc-500 font-medium text-[15px] active:scale-[0.97] transition-transform border border-white/10"
                  >
                    Pass
                  </button>
                </div>
              )}

              {decision === "interested" && (
                <div className="flex items-center gap-2 text-emerald-400 text-sm font-medium">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                  </svg>
                  Interested — strategy reviewed
                </div>
              )}

              {decision === "pass" && (
                <div className="text-sm text-zinc-600">Dismissed</div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
