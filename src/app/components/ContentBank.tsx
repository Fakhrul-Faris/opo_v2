/**
 * MODULE: Content Bank (M02 — Asset Library)
 *
 * Purpose: The canonical library of all content assets created for Fleap's
 * growth channels. Stores hooks, captions, scripts, threads, and Reddit posts
 * across TikTok, Threads, and Reddit — both manually written and AI-generated.
 *
 * Key features:
 * - Asset grid/list with search, platform filter, theme filter, and status filter
 * - Performance tiers (Top / Average / Underperforming) with engagement metrics:
 *   views, engagement rate, shares, saves, app download attribution, circle attribution
 * - AddAssetModal: form to manually create a new asset with platform, content type,
 *   theme, status, body, and source (Manual vs. AI-generated)
 * - Star/bookmark/share actions on each asset card
 *
 * Types:
 * - Platform: "TikTok" | "Threads" | "Reddit"
 * - ContentType: "Hook" | "Caption" | "Script" | "Thread" | "Reddit post"
 * - ContentTheme: 6 Fleap-specific themes (Arisan education, Trust building, etc.)
 * - ContentStatus: "Draft" | "Scheduled" | "Published" | "Archived"
 * - ContentSource: "Manual" | "AI-generated"
 * - PerformanceTier: "Top" | "Average" | "Underperforming"
 *
 * State:
 * - assets: ContentAsset[] — mutable; AddAssetModal prepends new assets
 * - showAddModal: controls AddAssetModal visibility
 * - filters: platform, theme, status, search query, performance tier
 *
 * Data: Mock assets pre-loaded with performance data. In production, sync with
 * a `content_assets` table. AI-generated content from ContentGenerator (M04)
 * should optionally save here.
 */
import { useState } from "react";
import { Search, Plus, Star, Eye, Share2, Bookmark, TrendingUp, TrendingDown, Minus, X, FileText } from "lucide-react";

type Platform = "TikTok" | "Threads" | "Reddit";
type ContentTheme = "Arisan education" | "Trust building" | "Success story" | "Feature explainer" | "Cultural" | "Founder story";
type ContentType = "Hook" | "Caption" | "Script" | "Thread" | "Reddit post";
type ContentStatus = "Draft" | "Scheduled" | "Published" | "Archived";
type ContentSource = "Manual" | "AI-generated";
type PerformanceTier = "Top" | "Average" | "Underperforming";

interface ContentAsset {
  id: string;
  title: string;
  type: ContentType;
  platform: Platform;
  theme: ContentTheme;
  body: string;
  status: ContentStatus;
  source: ContentSource;
  publishedDate?: string;
  views?: number;
  engagementRate?: number;
  shares?: number;
  saves?: number;
  downloadAttribution?: number;
  circleAttribution?: number;
  performanceTier?: PerformanceTier;
  campaign?: string;
}

const MOCK_ASSETS: ContentAsset[] = [
  {
    id: "a1",
    title: "Arisan digital — kenapa lebih aman? (Hook)",
    type: "Hook",
    platform: "TikTok",
    theme: "Trust building",
    body: "Pernah ikut arisan dan uangnya hilang? Ini yang buat arisan Fleap beda — ada escrow protection yang jamin uang kamu aman sampai putaran selesai.",
    status: "Published",
    source: "AI-generated",
    publishedDate: "2026-05-18",
    views: 12400,
    engagementRate: 6.8,
    shares: 142,
    saves: 89,
    downloadAttribution: 23,
    circleAttribution: 3,
    performanceTier: "Top",
    campaign: "TikTok OJK Beta Awareness Wave 1",
  },
  {
    id: "a2",
    title: "5 alasan arisan digital lebih aman — Thread series",
    type: "Thread",
    platform: "Threads",
    theme: "Arisan education",
    body: "Thread: 5 alasan kenapa arisan digital di Fleap lebih aman dari arisan WhatsApp biasa 🧵\n\n1/ Escrow protection — uang terkunci sampai putaran selesai...",
    status: "Published",
    source: "Manual",
    publishedDate: "2026-05-20",
    views: 3200,
    engagementRate: 4.2,
    shares: 67,
    saves: 45,
    downloadAttribution: 8,
    circleAttribution: 1,
    performanceTier: "Average",
    campaign: "Reddit Trust Building — r/finansial",
  },
  {
    id: "a3",
    title: "Pengalaman arisan digital — cerita sukses Bu Sari",
    type: "Script",
    platform: "TikTok",
    theme: "Success story",
    body: "Full script for 60s video featuring Ketua Arisan success story. Opens with pain point: 'Dulu arisan saya sering ada yang kabur' ...",
    status: "Published",
    source: "Manual",
    publishedDate: "2026-05-21",
    views: 8700,
    engagementRate: 5.4,
    shares: 98,
    saves: 67,
    downloadAttribution: 15,
    circleAttribution: 2,
    performanceTier: "Top",
  },
  {
    id: "a4",
    title: "r/finansial: Gimana kalian manage arisan?",
    type: "Reddit post",
    platform: "Reddit",
    theme: "Cultural",
    body: "Hi r/finansial. Curious — buat yang ikut arisan, gimana kalian manage supaya semua orang bayar tepat waktu? Saya lagi explore solusi digital dan ingin dengar pengalaman yang udah pernah coba.",
    status: "Published",
    source: "Manual",
    publishedDate: "2026-05-19",
    views: 1840,
    engagementRate: 8.1,
    shares: 12,
    saves: 28,
    downloadAttribution: 4,
    circleAttribution: 0,
    performanceTier: "Top",
    campaign: "Reddit Trust Building — r/finansial",
  },
  {
    id: "a5",
    title: "Fleap feature explainer — Rank Mechanics",
    type: "Caption",
    platform: "TikTok",
    theme: "Feature explainer",
    body: "Makin sering ikut arisan, makin naik rank kamu di Fleap! Dari Bronze ke Gold — setiap rank unlock benefit baru. Ini cara Fleap reward member yang konsisten 💎",
    status: "Scheduled",
    source: "AI-generated",
    performanceTier: undefined,
    campaign: "TikTok OJK Beta Awareness Wave 1",
  },
  {
    id: "a6",
    title: "Gotong royong di era digital — Founder story",
    type: "Thread",
    platform: "Threads",
    theme: "Founder story",
    body: "Kenapa saya bikin Fleap? Karena saya lihat sendiri arisan ibu-ibu di kampung saya gagal berkali-kali karena satu orang tidak bayar. Teknologi bisa fix ini.",
    status: "Draft",
    source: "Manual",
  },
  {
    id: "a7",
    title: "TikTok script — Ketua Arisan recruitment",
    type: "Script",
    platform: "TikTok",
    theme: "Cultural",
    body: "30s script targeting potential Ketua Arisan. Opens: 'Kamu sering jadi panitia arisan? Ini cara upgrade ke versi digital yang lebih aman dan mudah dikelola.'",
    status: "Published",
    source: "AI-generated",
    publishedDate: "2026-05-16",
    views: 4200,
    engagementRate: 3.1,
    shares: 34,
    saves: 19,
    downloadAttribution: 5,
    circleAttribution: 0,
    performanceTier: "Underperforming",
    campaign: "Ketua Arisan Outreach Wave 1",
  },
];

const TIER_CFG: Record<PerformanceTier, { bg: string; text: string; icon: typeof Star }> = {
  Top: { bg: "bg-[#dcfce7]", text: "text-[#16a34a]", icon: TrendingUp },
  Average: { bg: "bg-[#fef9c3]", text: "text-[#b45309]", icon: Minus },
  Underperforming: { bg: "bg-[#fee2e2]", text: "text-[#dc2626]", icon: TrendingDown },
};

const PLATFORM_COLORS: Record<Platform, string> = {
  TikTok: "bg-[#010101] text-white",
  Threads: "bg-[#1d1d1d] text-white",
  Reddit: "bg-[#ff4500] text-white",
};

const THEME_COLORS: Record<ContentTheme, string> = {
  "Arisan education": "bg-[#e0e7ff] text-[#4f46e5]",
  "Trust building": "bg-[#dcfce7] text-[#16a34a]",
  "Success story": "bg-[#fef9c3] text-[#b45309]",
  "Feature explainer": "bg-[#e0e7ff] text-[#4338ca]",
  "Cultural": "bg-[#fdf2f8] text-[#9d174d]",
  "Founder story": "bg-[#f5f3ff] text-[#6d28d9]",
};

function AssetCard({ asset }: { asset: ContentAsset }) {
  const tier = asset.performanceTier;
  const TierIcon = tier ? TIER_CFG[tier].icon : null;

  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden hover:shadow-md transition-shadow">
      <div className="p-4">
        <div className="flex items-start justify-between gap-2 mb-2.5">
          <div className="flex flex-wrap gap-1.5">
            <span className={`text-[10px] px-1.5 py-0.5 rounded ${PLATFORM_COLORS[asset.platform]}`}>{asset.platform}</span>
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-gray-100 text-gray-600">{asset.type}</span>
            <span className={`text-[10px] px-1.5 py-0.5 rounded ${THEME_COLORS[asset.theme]}`}>{asset.theme}</span>
          </div>
          {asset.source === "AI-generated" && (
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#ede9fe] text-[#7c3aed] flex-shrink-0">AI</span>
          )}
        </div>

        <h4 className="text-[13px] text-gray-900 mb-2 leading-snug">{asset.title}</h4>

        <p className="text-[12px] text-gray-500 line-clamp-2 mb-3">{asset.body}</p>

        {/* Status + Tier */}
        <div className="flex items-center justify-between mb-3">
          <span className={`text-[11px] px-2 py-0.5 rounded-full ${
            asset.status === "Published" ? "bg-[#dcfce7] text-[#16a34a]" :
            asset.status === "Scheduled" ? "bg-[#e0e7ff] text-[#4338ca]" :
            asset.status === "Draft" ? "bg-gray-100 text-gray-600" :
            "bg-gray-100 text-gray-400"
          }`} style={{ fontWeight: 500 }}>{asset.status}</span>
          {tier && TierIcon && (
            <span className={`inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full ${TIER_CFG[tier].bg} ${TIER_CFG[tier].text}`}>
              <TierIcon size={11} />
              {tier}
            </span>
          )}
        </div>

        {/* Metrics */}
        {asset.views !== undefined && (
          <div className="grid grid-cols-4 gap-2 bg-[#f8fafc] rounded-lg p-2.5 border border-gray-100">
            <div className="text-center">
              <div className="flex items-center justify-center gap-0.5 text-[12px] text-gray-800" style={{ fontWeight: 600 }}>
                <Eye size={10} className="text-gray-400" />{(asset.views / 1000).toFixed(1)}k
              </div>
              <div className="text-[9px] text-gray-400">Views</div>
            </div>
            <div className="text-center">
              <div className="text-[12px] text-gray-800" style={{ fontWeight: 600 }}>{asset.engagementRate}%</div>
              <div className="text-[9px] text-gray-400">Engag.</div>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center gap-0.5 text-[12px] text-gray-800" style={{ fontWeight: 600 }}>
                <Share2 size={10} className="text-gray-400" />{asset.shares}
              </div>
              <div className="text-[9px] text-gray-400">Shares</div>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center gap-0.5 text-[12px] text-gray-800" style={{ fontWeight: 600 }}>
                <Bookmark size={10} className="text-gray-400" />{asset.saves}
              </div>
              <div className="text-[9px] text-gray-400">Saves</div>
            </div>
          </div>
        )}

        {/* Attribution */}
        {asset.downloadAttribution !== undefined && (
          <div className="flex gap-3 mt-2">
            <span className="text-[11px] text-gray-500">
              <span className="text-[#16a34a]" style={{ fontWeight: 600 }}>{asset.downloadAttribution}</span> downloads
            </span>
            <span className="text-[11px] text-gray-500">
              <span className="text-[#6366f1]" style={{ fontWeight: 600 }}>{asset.circleAttribution}</span> circles
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

function AddAssetModal({ onClose, onAdd }: { onClose: () => void; onAdd: (asset: ContentAsset) => void }) {
  const [form, setForm] = useState({
    title: "",
    platform: "TikTok" as Platform,
    theme: "Trust building" as ContentTheme,
    type: "Hook" as ContentType,
    body: "",
    status: "Draft" as ContentStatus,
    source: "Manual" as ContentSource,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const CONTENT_TYPES_BY_PLATFORM: Record<Platform, ContentType[]> = {
    TikTok: ["Hook", "Script", "Caption"],
    Threads: ["Thread", "Caption"],
    Reddit: ["Reddit post"],
  };

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.title.trim()) e.title = "Title is required";
    if (!form.body.trim()) e.body = "Content body is required";
    return e;
  };

  const handleSubmit = () => {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    onAdd({
      id: `a${Date.now()}`,
      ...form,
    });
    onClose();
  };

  const availableTypes = CONTENT_TYPES_BY_PLATFORM[form.platform];

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-2xl shadow-2xl flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 flex-shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center">
              <FileText size={15} className="text-indigo-600" />
            </div>
            <div>
              <h2 className="text-gray-900 text-[16px]">Add Content Asset</h2>
              <p className="text-[11px] text-gray-400">Manually add content to the bank</p>
            </div>
          </div>
          <button onClick={onClose} className="w-7 h-7 rounded-lg flex items-center justify-center text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors">
            <X size={15} />
          </button>
        </div>

        {/* Body */}
        <div className="overflow-y-auto flex-1 p-6 space-y-5">
          {/* Title */}
          <div>
            <label className="block text-[13px] text-gray-600 mb-1.5" style={{ fontWeight: 500 }}>Title *</label>
            <input
              value={form.title}
              onChange={e => { setForm({ ...form, title: e.target.value }); setErrors(v => ({ ...v, title: "" })); }}
              placeholder="e.g. Arisan digital — kenapa lebih aman? (Hook)"
              className={`w-full px-3 py-2 rounded-lg border text-[13px] focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400 ${errors.title ? "border-red-300 bg-red-50" : "border-gray-200"}`}
            />
            {errors.title && <p className="text-[11px] text-red-500 mt-1">{errors.title}</p>}
          </div>

          {/* Platform + Type row */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[13px] text-gray-600 mb-1.5" style={{ fontWeight: 500 }}>Platform *</label>
              <div className="flex gap-2">
                {(["TikTok", "Threads", "Reddit"] as Platform[]).map(p => (
                  <button
                    key={p}
                    onClick={() => {
                      const types = CONTENT_TYPES_BY_PLATFORM[p];
                      setForm({ ...form, platform: p, type: types[0] });
                    }}
                    className={`flex-1 py-2 rounded-lg border text-[12px] transition-all ${
                      form.platform === p
                        ? p === "TikTok" ? "bg-[#010101] border-[#010101] text-white" : p === "Threads" ? "bg-[#1d1d1d] border-[#1d1d1d] text-white" : "bg-[#ff4500] border-[#ff4500] text-white"
                        : "border-gray-200 text-gray-600 hover:border-gray-300"
                    }`}
                    style={{ fontWeight: form.platform === p ? 600 : 400 }}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-[13px] text-gray-600 mb-1.5" style={{ fontWeight: 500 }}>Content type *</label>
              <select
                value={form.type}
                onChange={e => setForm({ ...form, type: e.target.value as ContentType })}
                className="w-full px-3 py-2 rounded-lg border border-gray-200 text-[13px] bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
              >
                {availableTypes.map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
          </div>

          {/* Theme + Status row */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[13px] text-gray-600 mb-1.5" style={{ fontWeight: 500 }}>Theme *</label>
              <select
                value={form.theme}
                onChange={e => setForm({ ...form, theme: e.target.value as ContentTheme })}
                className="w-full px-3 py-2 rounded-lg border border-gray-200 text-[13px] bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
              >
                {(["Arisan education","Trust building","Success story","Feature explainer","Cultural","Founder story"] as ContentTheme[]).map(t => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[13px] text-gray-600 mb-1.5" style={{ fontWeight: 500 }}>Status</label>
              <select
                value={form.status}
                onChange={e => setForm({ ...form, status: e.target.value as ContentStatus })}
                className="w-full px-3 py-2 rounded-lg border border-gray-200 text-[13px] bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
              >
                {(["Draft","Scheduled","Published","Archived"] as ContentStatus[]).map(s => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Content body */}
          <div>
            <label className="block text-[13px] text-gray-600 mb-1.5" style={{ fontWeight: 500 }}>Content body *</label>
            <textarea
              value={form.body}
              onChange={e => { setForm({ ...form, body: e.target.value }); setErrors(v => ({ ...v, body: "" })); }}
              placeholder={`Paste or type your ${form.type} content here...`}
              rows={6}
              className={`w-full px-3 py-2.5 rounded-lg border text-[13px] resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400 ${errors.body ? "border-red-300 bg-red-50" : "border-gray-200"}`}
            />
            {errors.body && <p className="text-[11px] text-red-500 mt-1">{errors.body}</p>}
            <p className="text-[11px] text-gray-400 mt-1">{form.body.length} characters</p>
          </div>

          {/* Source toggle */}
          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-100">
            <div>
              <p className="text-[13px] text-gray-700" style={{ fontWeight: 500 }}>Source</p>
              <p className="text-[11px] text-gray-400">How was this content created?</p>
            </div>
            <div className="flex gap-1 bg-white rounded-lg border border-gray-200 p-0.5">
              {(["Manual", "AI-generated"] as ContentSource[]).map(s => (
                <button
                  key={s}
                  onClick={() => setForm({ ...form, source: s })}
                  className={`px-3 py-1.5 rounded-md text-[12px] transition-all ${
                    form.source === s ? "bg-indigo-600 text-white shadow-sm" : "text-gray-600 hover:bg-gray-50"
                  }`}
                  style={{ fontWeight: form.source === s ? 500 : 400 }}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-between flex-shrink-0 bg-gray-50/50">
          <p className="text-[11px] text-gray-400">* Required fields</p>
          <div className="flex gap-2">
            <button onClick={onClose} className="px-4 py-2 text-[13px] text-gray-600 hover:bg-gray-100 rounded-lg border border-gray-200 transition-colors">
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              className="px-5 py-2 text-[13px] text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors"
              style={{ fontWeight: 500 }}
            >
              Add to Content Bank
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ContentBank() {
  const [search, setSearch] = useState("");
  const [filterPlatform, setFilterPlatform] = useState<Platform | "All">("All");
  const [filterTheme, setFilterTheme] = useState<ContentTheme | "All">("All");
  const [filterTier, setFilterTier] = useState<PerformanceTier | "All">("All");
  const [showAddModal, setShowAddModal] = useState(false);
  const [assets, setAssets] = useState<ContentAsset[]>(MOCK_ASSETS);

  const filtered = assets.filter(a => {
    return (
      (filterPlatform === "All" || a.platform === filterPlatform) &&
      (filterTheme === "All" || a.theme === filterTheme) &&
      (filterTier === "All" || a.performanceTier === filterTier) &&
      (a.title.toLowerCase().includes(search.toLowerCase()) || a.body.toLowerCase().includes(search.toLowerCase()))
    );
  });

  return (
    <div className="p-6 max-w-[1400px]">
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-gray-900 mb-1">Content Bank</h1>
          <p className="text-[13px] text-gray-500">{assets.filter(a => a.status === "Published").length} published · {assets.length} total assets</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
          style={{ fontWeight: 500 }}
        >
          <Plus size={15} />
          <span className="text-[13px]">Add Asset</span>
        </button>
      </div>

      {/* Stats row */}
      <div className="flex gap-3 mb-5">
        {(["Top", "Average", "Underperforming"] as PerformanceTier[]).map(tier => {
          const count = assets.filter(a => a.performanceTier === tier).length;
          const cfg = TIER_CFG[tier];
          return (
            <div key={tier} className={`flex items-center gap-2 px-3 py-2 rounded-lg ${cfg.bg} cursor-pointer`} onClick={() => setFilterTier(tier === filterTier ? "All" : tier)}>
              <span className={`text-[13px] ${cfg.text}`} style={{ fontWeight: 600 }}>{count}</span>
              <span className={`text-[12px] ${cfg.text}`}>{tier} performers</span>
            </div>
          );
        })}
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3 mb-5 flex-wrap">
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search content..."
            className="pl-8 pr-3 py-2 rounded-lg border border-gray-200 text-[13px] bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30 w-64"
          />
        </div>
        <select
          value={filterPlatform}
          onChange={e => setFilterPlatform(e.target.value as any)}
          className="px-3 py-2 rounded-lg border border-gray-200 text-[13px] bg-white focus:outline-none"
        >
          <option value="All">All platforms</option>
          <option>TikTok</option>
          <option>Threads</option>
          <option>Reddit</option>
        </select>
        <select
          value={filterTheme}
          onChange={e => setFilterTheme(e.target.value as any)}
          className="px-3 py-2 rounded-lg border border-gray-200 text-[13px] bg-white focus:outline-none"
        >
          <option value="All">All themes</option>
          {["Arisan education","Trust building","Success story","Feature explainer","Cultural","Founder story"].map(t => (
            <option key={t}>{t}</option>
          ))}
        </select>
        <select
          value={filterTier}
          onChange={e => setFilterTier(e.target.value as any)}
          className="px-3 py-2 rounded-lg border border-gray-200 text-[13px] bg-white focus:outline-none"
        >
          <option value="All">All tiers</option>
          <option>Top</option>
          <option>Average</option>
          <option>Underperforming</option>
        </select>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map(asset => (
          <AssetCard key={asset.id} asset={asset} />
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-16 text-gray-400">
          <Star size={32} className="mx-auto mb-3 opacity-40" />
          <p className="text-[14px]">No assets match your filters</p>
        </div>
      )}

      {showAddModal && (
        <AddAssetModal
          onClose={() => setShowAddModal(false)}
          onAdd={asset => setAssets(prev => [asset, ...prev])}
        />
      )}
    </div>
  );
}
