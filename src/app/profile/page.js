"use client";

// Mobile profile page — your business profile with digital health
const demoBusiness = {
  name: "Good Old Gold Jewelers",
  owner: "Steven Singer",
  industry: "Fine Jewelry",
  location: "Massapequa Park, NY",
  years: 38,
  boli: "Best Jeweler 2025",
  completeness: 72,
  digital_health: 68,
  reviews: { count: 312, rating: 4.9 },
  site_speed: 54,
  ecommerce: false,
  social: ["Instagram", "Facebook"],
  matches: 2,
  strategies_accepted: 1,
};

export default function ProfilePage() {
  const biz = demoBusiness;

  return (
    <div className="px-5 pt-8 animate-slide-up">
      {/* Header */}
      <div className="text-center mb-6">
        <div className="h-16 w-16 rounded-3xl bg-gradient-to-br from-emerald-500 to-blue-600 flex items-center justify-center text-white text-2xl font-bold mx-auto mb-3 shadow-lg shadow-emerald-500/20">
          {biz.name.charAt(0)}
        </div>
        <h1 className="text-xl font-bold">{biz.name}</h1>
        <p className="text-sm text-zinc-400">{biz.industry} · {biz.location}</p>
        <div className="pill pill-amber mt-2">🏆 {biz.boli}</div>
      </div>

      {/* Profile completeness */}
      <div className="card p-4 mb-4">
        <div className="flex items-center justify-between text-sm mb-2">
          <span className="text-zinc-400">Profile</span>
          <span className="font-medium">{biz.completeness}%</span>
        </div>
        <div className="h-2 rounded-full bg-white/5 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-blue-500"
            style={{ width: `${biz.completeness}%` }}
          />
        </div>
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-3 gap-3 mb-4">
        <div className="card p-3 text-center">
          <div className="text-2xl font-bold gradient-text">{biz.digital_health}</div>
          <div className="text-[11px] text-zinc-500">Health Score</div>
        </div>
        <div className="card p-3 text-center">
          <div className="text-2xl font-bold text-emerald-400">{biz.matches}</div>
          <div className="text-[11px] text-zinc-500">Matches</div>
        </div>
        <div className="card p-3 text-center">
          <div className="text-2xl font-bold text-amber-400">{biz.strategies_accepted}</div>
          <div className="text-[11px] text-zinc-500">Strategies</div>
        </div>
      </div>

      {/* Digital health breakdown */}
      <div className="card p-4 mb-4">
        <h3 className="text-sm font-semibold text-zinc-400 mb-3">Digital Health</h3>
        <div className="space-y-3">
          {[
            { label: "Google Reviews", value: `${biz.reviews.count} (${biz.reviews.rating}★)`, ok: true },
            { label: "Site Speed", value: `${biz.site_speed}/100`, ok: biz.site_speed >= 60 },
            { label: "E-commerce", value: biz.ecommerce ? "Active" : "None", ok: biz.ecommerce },
            { label: "Social", value: biz.social.join(", "), ok: true },
          ].map((row) => (
            <div key={row.label} className="flex items-center justify-between text-sm">
              <span className="text-zinc-400">{row.label}</span>
              <span className={row.ok ? "text-zinc-200" : "text-amber-400"}>{row.value}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Info grid */}
      <div className="card p-4 mb-4">
        <h3 className="text-sm font-semibold text-zinc-400 mb-3">Details</h3>
        <div className="space-y-3 text-sm">
          {[
            ["Owner", biz.owner],
            ["Years", `${biz.years} years`],
            ["Location", biz.location],
          ].map(([label, value]) => (
            <div key={label} className="flex items-center justify-between">
              <span className="text-zinc-500">{label}</span>
              <span className="text-zinc-200">{value}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Complete profile CTA */}
      {biz.completeness < 100 && (
        <a
          href="/claim"
          className="block w-full py-3.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-emerald-600 text-white font-semibold text-center text-[15px] active:scale-[0.97] transition-transform shadow-lg shadow-emerald-500/20 mb-6"
        >
          Complete Profile — Unlock More Matches
        </a>
      )}
    </div>
  );
}
