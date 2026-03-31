// Admin dashboard — FourLeaf lender view (mobile)
// Uses real scraped data for stats + demo data for pipeline/activity

import { getStats } from "@/lib/data";

export default function AdminPage() {
  const s = getStats();

  const stats = [
    { val: s.total.toString(), label: "Businesses", color: "text-white" },
    { val: s.avgScore.toString(), label: "Avg Score", color: "text-emerald-400" },
    { val: s.highHealth.toString(), label: "High Health", color: "text-blue-400" },
    { val: s.lowHealth.toString(), label: "Low Health", color: "text-amber-400" },
  ];

  const pipeline = [
    {
      biz: "Good Old Gold Jewelers",
      product: "Line of Credit",
      amount: "$15K-$25K",
      use: "E-commerce launch",
      confidence: "pre-qualified",
      pct: 72,
      context: "Partnership with Men On The Move creates growth demand",
    },
    {
      biz: "Tony's Pizzeria",
      product: "Equipment Financing",
      amount: "$30K-$45K",
      use: "Replace 12yr oven",
      confidence: "qualified",
      pct: 85,
      context: "At capacity — new oven increases throughput 40%",
    },
    {
      biz: "Island Auto Works",
      product: "SBA 7(a)",
      amount: "$100K-$150K",
      use: "Second bay expansion",
      confidence: "signal_only",
      pct: 45,
      context: "3 insurance agency referral partnerships identified",
    },
  ];

  // Top CMS platforms from real data
  const topCMS = Object.entries(s.cms)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6);

  // Category distribution from real data
  const topCategories = Object.entries(s.categories)
    .sort((a, b) => b[1] - a[1]);

  // Social distribution
  const socialEntries = Object.entries(s.social)
    .sort((a, b) => b[1] - a[1]);

  const funnel = [
    { label: "Scraped", val: s.total, pct: 100 },
    { label: "With Website", val: s.withWebsite, pct: Math.round(s.withWebsite / s.total * 100) },
    { label: "High Health (70+)", val: s.highHealth, pct: Math.round(s.highHealth / s.total * 100) },
    { label: "With Ordering", val: s.features.withOrdering, pct: Math.round(s.features.withOrdering / s.total * 100) },
    { label: "Email Capture", val: s.features.withEmail, pct: Math.round(s.features.withEmail / s.total * 100) },
  ];

  return (
    <div className="px-5 pt-8 animate-slide-up">
      <h1 className="text-xl font-bold mb-1">FourLeaf Admin</h1>
      <p className="text-sm text-zinc-500 mb-6">WorkPlates Intelligence Dashboard</p>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-2 mb-6">
        {stats.map((st) => (
          <div key={st.label} className="card p-3 text-center">
            <div className={`text-lg font-bold ${st.color}`}>{st.val}</div>
            <div className="text-[10px] text-zinc-500">{st.label}</div>
          </div>
        ))}
      </div>

      {/* Category Distribution */}
      <h2 className="text-sm font-semibold text-zinc-400 mb-3">Category Distribution</h2>
      <div className="card p-4 mb-6">
        <div className="space-y-2">
          {topCategories.map(([cat, count]) => (
            <div key={cat}>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-zinc-400 truncate mr-2">{cat}</span>
                <span className="text-zinc-300 font-medium flex-shrink-0">{count}</span>
              </div>
              <div className="h-1.5 rounded-full bg-white/5 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-emerald-500/50 to-blue-500/50"
                  style={{ width: `${(count / topCategories[0][1]) * 100}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Digital Health Funnel */}
      <h2 className="text-sm font-semibold text-zinc-400 mb-3">Data Quality Funnel</h2>
      <div className="card p-4 mb-6">
        <div className="space-y-2.5">
          {funnel.map((f) => (
            <div key={f.label}>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-zinc-400">{f.label}</span>
                <span className="text-zinc-300 font-medium">{f.val} <span className="text-zinc-500">({f.pct}%)</span></span>
              </div>
              <div className="h-1.5 rounded-full bg-white/5 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-emerald-500/50 to-purple-500/50"
                  style={{ width: `${f.pct}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* CMS + Social */}
      <div className="grid grid-cols-2 gap-3 mb-6">
        <div>
          <h2 className="text-sm font-semibold text-zinc-400 mb-3">Top CMS</h2>
          <div className="card p-3">
            <div className="space-y-1.5">
              {topCMS.map(([cms, count]) => (
                <div key={cms} className="flex justify-between text-xs">
                  <span className="text-zinc-400 truncate mr-2">{cms}</span>
                  <span className="text-zinc-300 font-medium">{count}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div>
          <h2 className="text-sm font-semibold text-zinc-400 mb-3">Social Presence</h2>
          <div className="card p-3">
            <div className="space-y-1.5">
              {socialEntries.map(([platform, count]) => (
                <div key={platform} className="flex justify-between text-xs">
                  <span className="text-zinc-400 capitalize">{platform}</span>
                  <span className="text-zinc-300 font-medium">{count}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Pipeline — still demo */}
      <h2 className="text-sm font-semibold text-zinc-400 mb-3">Lending Pipeline <span className="text-zinc-600">(demo)</span></h2>
      <div className="space-y-3 mb-6">
        {pipeline.map((p) => (
          <div key={p.biz} className="card p-4">
            <div className="flex items-start justify-between mb-2">
              <div>
                <h3 className="font-semibold text-[15px]">{p.biz}</h3>
                <p className="text-xs text-zinc-500">{p.product}</p>
              </div>
              <span
                className={`pill ${
                  p.confidence === "qualified"
                    ? "pill-emerald"
                    : p.confidence === "pre-qualified"
                    ? "pill-amber"
                    : "pill-zinc"
                }`}
              >
                {p.confidence}
              </span>
            </div>

            <div className="flex items-center justify-between text-sm mb-2">
              <span className="text-zinc-400">{p.use}</span>
              <span className="font-semibold text-zinc-200">{p.amount}</span>
            </div>

            <p className="text-xs text-zinc-500 mb-2">{p.context}</p>

            <div className="flex items-center gap-2">
              <div className="flex-1 h-1 rounded-full bg-white/5 overflow-hidden">
                <div
                  className="h-full rounded-full bg-emerald-500/50"
                  style={{ width: `${p.pct}%` }}
                />
              </div>
              <span className="text-[11px] text-zinc-500">{p.pct}%</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
