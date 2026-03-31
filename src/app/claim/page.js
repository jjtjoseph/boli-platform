"use client";

import { useState } from "react";

const tiers = [
  {
    id: 0,
    title: "Claim your business",
    time: "15 sec",
    reward: "See your digital health",
    fields: [
      { key: "name", label: "Business Name", type: "text", placeholder: "e.g. Good Old Gold" },
      { key: "zip", label: "ZIP Code", type: "text", placeholder: "11762" },
      { key: "what", label: "What do you do?", type: "text", placeholder: "e.g. Fine jewelry, appraisals" },
    ],
  },
  {
    id: 1,
    title: "A bit more about you",
    time: "60 sec",
    reward: "Category comparison",
    fields: [
      { key: "owner", label: "Your Name", type: "text", placeholder: "Steven Singer" },
      { key: "year", label: "Year Founded", type: "text", placeholder: "1988" },
      { key: "size", label: "Employees", type: "pills", options: ["1-5", "5-10", "10-25", "25-50", "50+"] },
      { key: "product", label: "Main Offering", type: "text", placeholder: "Custom engagement rings" },
      { key: "price", label: "Price Range", type: "pills", options: ["$", "$$", "$$$", "$$$$"] },
    ],
  },
  {
    id: 2,
    title: "How's business?",
    time: "2-3 min",
    reward: "3 growth opportunities",
    fields: [
      { key: "rev", label: "Revenue", type: "pills", options: ["<$100K", "$100-500K", "$500K-1M", "$1-5M", "$5M+"] },
      { key: "trend", label: "Trend (3yr)", type: "pills", options: ["Growing", "Stable", "Declining"] },
      { key: "cap", label: "Capacity", type: "pills", options: ["Room to grow", "About right", "Maxed out"] },
      { key: "challenge", label: "Biggest Challenge", type: "text", placeholder: "What's holding you back?" },
      { key: "growth", label: "Growth Goals", type: "pills", options: ["Aggressive", "Moderate", "Maintain"] },
      { key: "diff", label: "Your Edge", type: "text", placeholder: "What makes you different?" },
    ],
  },
  {
    id: 3,
    title: "Your operations",
    time: "3 min",
    reward: "Partner matches",
    fields: [
      { key: "space", label: "Space", type: "pills", options: ["Own", "Lease"] },
      { key: "feel", label: "Space Feeling", type: "pills", options: ["Too small", "Right", "Too big"] },
      { key: "equip", label: "Equipment Age", type: "pills", options: ["New", "3-5yr", "5-10yr", "10yr+"] },
      { key: "tech", label: "Tech Satisfaction", type: "pills", options: ["Love it", "Okay", "Hate it"] },
      { key: "loans", label: "Outstanding Loans?", type: "pills", options: ["No", "Yes"] },
      { key: "cash", label: "Cash Comfort", type: "pills", options: ["Good", "Month-to-month", "Tight"] },
      { key: "ref_in", label: "Who sends you business?", type: "text", placeholder: "e.g. estate attorneys" },
      { key: "ref_out", label: "Who do you refer to?", type: "text", placeholder: "e.g. goldsmiths" },
    ],
  },
  {
    id: 4,
    title: "The dream",
    time: "2 min",
    reward: "Business value estimate",
    fields: [
      { key: "dream", label: "If money were no object...", type: "text", placeholder: "What would you do?" },
      { key: "loc2", label: "Second Location?", type: "pills", options: ["Yes", "No", "Someday"] },
      { key: "hire", label: "Hardest Role to Fill", type: "text", placeholder: "e.g. goldsmith" },
      { key: "plan", label: "Long-Term Plan", type: "pills", options: ["Grow", "Maintain", "Sell", "Family"] },
      { key: "certs", label: "Awards / Certifications", type: "text", placeholder: "GIA certified, BBB A+" },
    ],
  },
];

export default function ClaimPage() {
  const [tier, setTier] = useState(0);
  const [data, setData] = useState({});
  const [done, setDone] = useState(new Set());

  const current = tiers[tier];
  const pct = (done.size / tiers.length) * 100;

  function set(key, val) {
    setData((d) => ({ ...d, [key]: val }));
  }

  function next() {
    setDone((d) => new Set(d).add(tier));
    if (tier < tiers.length - 1) setTier(tier + 1);
  }

  return (
    <div className="px-5 pt-6 animate-slide-up">
      {/* Progress dots */}
      <div className="flex items-center gap-2 mb-6">
        {tiers.map((t) => (
          <div
            key={t.id}
            className={`h-1.5 flex-1 rounded-full transition-all ${
              done.has(t.id)
                ? "bg-emerald-500"
                : t.id === tier
                ? "bg-emerald-500/50"
                : "bg-white/5"
            }`}
          />
        ))}
      </div>

      {/* Tier header */}
      <div className="mb-6">
        <p className="text-[11px] text-zinc-500 uppercase tracking-wider mb-1">
          Step {tier + 1} of {tiers.length} · {current.time}
        </p>
        <h1 className="text-2xl font-bold mb-1">{current.title}</h1>
        <div className="pill pill-emerald">🎁 {current.reward}</div>
      </div>

      {/* Fields */}
      <div className="space-y-5 mb-8">
        {current.fields.map((f) => (
          <div key={f.key}>
            <label className="block text-sm font-medium text-zinc-300 mb-2">{f.label}</label>

            {f.type === "text" && (
              <input
                type="text"
                placeholder={f.placeholder}
                value={data[f.key] || ""}
                onChange={(e) => set(f.key, e.target.value)}
                className="w-full rounded-xl border border-white/8 bg-white/3 px-4 py-3 text-[15px] text-zinc-100 placeholder:text-zinc-600 focus:border-emerald-500/40 focus:outline-none transition-colors"
              />
            )}

            {f.type === "pills" && (
              <div className="flex flex-wrap gap-2">
                {f.options.map((opt) => (
                  <button
                    key={opt}
                    onClick={() => set(f.key, opt)}
                    className={`px-4 py-2.5 rounded-xl text-sm font-medium transition-all active:scale-95 border ${
                      data[f.key] === opt
                        ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/25"
                        : "bg-white/3 text-zinc-400 border-white/8"
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Nav */}
      <div className="flex items-center gap-3 mb-6">
        {tier > 0 && (
          <button
            onClick={() => setTier(tier - 1)}
            className="py-3.5 px-5 rounded-2xl bg-white/5 border border-white/10 text-zinc-400 font-medium text-[15px] active:scale-[0.97] transition-transform"
          >
            Back
          </button>
        )}
        <button
          onClick={next}
          className="flex-1 py-3.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-emerald-600 text-white font-semibold text-[15px] active:scale-[0.97] transition-transform shadow-lg shadow-emerald-500/20"
        >
          {tier < tiers.length - 1 ? "Continue" : "Complete Profile"}
        </button>
      </div>

      {/* Done */}
      {done.size === tiers.length && (
        <div className="card glow-emerald p-5 text-center mb-6 animate-slide-up">
          <div className="text-3xl mb-2">🎉</div>
          <h3 className="text-lg font-bold mb-1">Profile Complete!</h3>
          <p className="text-sm text-zinc-400">34 fields → 200+ AI data points generated.</p>
        </div>
      )}
    </div>
  );
}
