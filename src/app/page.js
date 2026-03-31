import Link from "next/link";
import { getStats } from "@/lib/data";

export default function HomePage() {
  const stats = getStats();

  return (
    <div className="px-5 pt-12 animate-slide-up">
      {/* Logo */}
      <div className="flex items-center gap-3 mb-10">
        <div className="h-10 w-10 rounded-2xl bg-gradient-to-br from-emerald-500 to-blue-600 flex items-center justify-center text-white font-bold text-lg shadow-lg shadow-emerald-500/20">
          W
        </div>
        <span className="text-2xl font-bold tracking-tight">WorkPlates</span>
      </div>

      {/* Hero */}
      <h1 className="text-[2rem] font-bold leading-[1.15] mb-4">
        Swipe. Match.{" "}
        <span className="gradient-text">Grow.</span>
      </h1>
      <p className="text-zinc-400 text-[15px] leading-relaxed mb-8">
        Discover B2B partnerships with award-winning businesses in your area.
        Accept a strategy, unlock lending.
      </p>

      {/* Quick actions */}
      <div className="space-y-3 mb-10">
        <Link
          href="/directory"
          className="flex items-center gap-4 p-4 card active:scale-[0.98] transition-transform"
        >
          <div className="h-12 w-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center text-2xl">
            📂
          </div>
          <div className="flex-1">
            <div className="font-semibold text-[15px]">Browse Directory</div>
            <div className="text-sm text-zinc-500">{stats.total} BOLI award-winning businesses</div>
          </div>
          <svg className="w-5 h-5 text-zinc-600" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
          </svg>
        </Link>

        <Link
          href="/match"
          className="flex items-center gap-4 p-4 card active:scale-[0.98] transition-transform"
        >
          <div className="h-12 w-12 rounded-2xl bg-blue-500/10 flex items-center justify-center text-2xl">
            🤝
          </div>
          <div className="flex-1">
            <div className="font-semibold text-[15px]">Start Matching</div>
            <div className="text-sm text-zinc-500">Swipe through partnership opportunities</div>
          </div>
          <svg className="w-5 h-5 text-zinc-600" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
          </svg>
        </Link>

        <Link
          href="/profile"
          className="flex items-center gap-4 p-4 card active:scale-[0.98] transition-transform"
        >
          <div className="h-12 w-12 rounded-2xl bg-purple-500/10 flex items-center justify-center text-2xl">
            📊
          </div>
          <div className="flex-1">
            <div className="font-semibold text-[15px]">Your Business</div>
            <div className="text-sm text-zinc-500">Digital health, profile, insights</div>
          </div>
          <svg className="w-5 h-5 text-zinc-600" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
          </svg>
        </Link>
      </div>

      {/* Stats — real data */}
      <div className="grid grid-cols-3 gap-3 mb-8">
        {[
          { val: stats.total.toString(), label: "Businesses" },
          { val: stats.avgScore.toString(), label: "Avg Health" },
          { val: Object.keys(stats.categories).length.toString(), label: "Categories" },
        ].map((s) => (
          <div key={s.label} className="card p-3 text-center">
            <div className="text-xl font-bold gradient-text">{s.val}</div>
            <div className="text-[11px] text-zinc-500">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Feature adoption mini-grid */}
      <div className="card p-4 mb-4">
        <h3 className="text-sm font-semibold text-zinc-400 mb-3">Platform Insights</h3>
        <div className="space-y-2.5">
          {[
            { label: "With SSL", val: stats.features.withSSL, icon: "🔒" },
            { label: "Mobile Responsive", val: stats.features.withMobile, icon: "📱" },
            { label: "Online Ordering", val: stats.features.withOrdering, icon: "🛒" },
            { label: "Email Capture", val: stats.features.withEmail, icon: "📧" },
          ].map(f => (
            <div key={f.label} className="flex items-center justify-between text-sm">
              <span className="text-zinc-400">{f.icon} {f.label}</span>
              <span className="text-zinc-200 font-medium">
                {f.val}/{stats.total}
                <span className="text-zinc-500 ml-1">({Math.round(f.val/stats.total*100)}%)</span>
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Tagline */}
      <div className="card p-4 text-center mb-6">
        <p className="text-sm text-zinc-400">
          Powered by <span className="text-zinc-300 font-medium">FourLeaf Federal Credit Union</span>
        </p>
      </div>
    </div>
  );
}
