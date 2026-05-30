/**
 * MODULE: Competitor Intelligence (M07 — Competitive Analysis)
 *
 * Purpose: Tracks known competitors in Fleap's market — direct digital Arisan
 * apps, adjacent fintech players, and informal/traditional alternatives. Helps
 * the growth team monitor positioning, trust mechanisms, and weak spots.
 *
 * Key features:
 * - Competitor cards grouped by category tab
 *   (All / Direct digital Arisan / Adjacent fintech / Informal / Traditional)
 * - Per-competitor profile: name, category badge, platforms, estimated audience,
 *   positioning statement, trust mechanisms, primary acquisition channel,
 *   recent activity, and known weaknesses
 * - "Run Scan" button: simulates a competitive scan with animated progress bar,
 *   then marks the last-updated timestamp as "just now"
 * - AddCompetitorModal: full form to add a new competitor entry manually
 *
 * Types:
 * - CompetitorCategory: "Direct digital Arisan" | "Adjacent fintech" | "Informal / Traditional"
 * - Competitor: { id, name, category, platforms[], estimatedAudience, positioning,
 *   trustMechanisms, primaryChannel, lastUpdated, recentActivity?, weaknesses? }
 *
 * State:
 * - competitors: Competitor[] — mutable; AddCompetitorModal prepends new entries
 * - activeCategory: filter tab
 * - isScanning: boolean — true during simulated scan animation
 * - showAddModal: controls AddCompetitorModal visibility
 *
 * Data: Mock competitor profiles. In production, competitor data can be updated
 * by the team manually (via this form) or partially automated via web scraping.
 * Store in a `competitors` table with a scan_log for historical snapshots.
 */
import { useState } from "react";
import { Eye, Play, Clock, Plus, MoreHorizontal, X, Shield } from "lucide-react";

type CompetitorCategory = "Direct digital Arisan" | "Adjacent fintech" | "Informal / Traditional";

interface Competitor {
  id: string;
  name: string;
  category: CompetitorCategory;
  platforms: string[];
  estimatedAudience: string;
  positioning: string;
  trustMechanisms: string;
  primaryChannel: string;
  lastUpdated: string;
  recentActivity?: string;
  weaknesses?: string;
}

const MOCK_COMPETITORS: Competitor[] = [
  {
    id: "comp1",
    name: "Arisan Yuk",
    category: "Direct digital Arisan",
    platforms: ["Android", "iOS"],
    estimatedAudience: "~5,000 users (estimated)",
    positioning: "Simple digital arisan app. Minimal trust infrastructure — no escrow, basic payment tracking.",
    trustMechanisms: "None visible — relies on member trust networks",
    primaryChannel: "Organic app store discovery",
    lastUpdated: "2026-05-15",
    recentActivity: "No active marketing seen. App last updated 8 months ago — potential stagnation.",
    weaknesses: "No escrow, no OJK recognition, poor UI. Trust building absent from comms.",
  },
  {
    id: "comp2",
    name: "GoPay Tabungan",
    category: "Adjacent fintech",
    platforms: ["GoJek app (Android/iOS)"],
    estimatedAudience: "Millions (GoJek user base)",
    positioning: "Individual savings within GoJek ecosystem. Not arisan-specific but perceived as trusted by association.",
    trustMechanisms: "OJK licensed, backed by Gojek brand. POJK-compliant. Strong brand trust.",
    primaryChannel: "GoJek app ecosystem — captive distribution",
    lastUpdated: "2026-05-20",
    recentActivity: "Running savings milestone challenges. Heavy in-app promotion to GoJek users.",
    weaknesses: "Individual savings only — no community/circle mechanic. Not addressing arisan use case.",
  },
  {
    id: "comp3",
    name: "Jenius Tabungan",
    category: "Adjacent fintech",
    platforms: ["iOS", "Android"],
    estimatedAudience: "~4M users (BTPN)",
    positioning: "Premium digital banking for young professionals. High trust, aspirational positioning.",
    trustMechanisms: "OJK licensed bank (BTPN). LPS coverage. Highest trust tier in market.",
    primaryChannel: "Social media, influencer, word of mouth among young professionals",
    lastUpdated: "2026-05-18",
    recentActivity: "New 'catat tagihan' feature — budget tracking expansion. Ongoing lifestyle content marketing.",
    weaknesses: "No social/community savings feature. Arisan completely out of scope. High UX bar sets expectations.",
  },
  {
    id: "comp4",
    name: "WhatsApp Arisan Groups",
    category: "Informal / Traditional",
    platforms: ["WhatsApp"],
    estimatedAudience: "Tens of millions (Indonesia)",
    positioning: "Community-organized arisan via existing trusted social networks. No platform positioning — just trust in relationships.",
    trustMechanisms: "Social trust between group members. Ketua Arisan accountability. No technological safeguards.",
    primaryChannel: "Word of mouth, existing social networks",
    lastUpdated: "2026-05-10",
    recentActivity: "Not trackable — manually maintained based on community observation",
    weaknesses: "No accountability technology. Ketua bears full liability. Scales only to known social circles. Manual tracking error-prone.",
  },
  {
    id: "comp5",
    name: "Kakek Digital (hypothetical)",
    category: "Direct digital Arisan",
    platforms: ["Web"],
    estimatedAudience: "Unknown — possible stealth launch",
    positioning: "Unknown — monitoring recommended",
    trustMechanisms: "Unknown",
    primaryChannel: "Unknown",
    lastUpdated: "2026-05-01",
    recentActivity: "Domain registered 3 months ago. Social accounts dormant. No public launch yet.",
    weaknesses: "Unknown",
  },
];

const CATEGORY_COLORS: Record<CompetitorCategory, { bg: string; text: string; border: string }> = {
  "Direct digital Arisan": { bg: "bg-[#fee2e2]", text: "text-[#dc2626]", border: "border-[#fecaca]" },
  "Adjacent fintech": { bg: "bg-[#e0e7ff]", text: "text-[#4338ca]", border: "border-[#c7d2fe]" },
  "Informal / Traditional": { bg: "bg-[#f5f3ff]", text: "text-[#6d28d9]", border: "border-[#ddd6fe]" },
};

function CompetitorCard({ competitor }: { competitor: Competitor }) {
  const [expanded, setExpanded] = useState(false);
  const cc = CATEGORY_COLORS[competitor.category];

  return (
    <div className={`bg-white rounded-xl border shadow-sm overflow-hidden ${cc.border}`}>
      <div className="p-4">
        <div className="flex items-start justify-between gap-2 mb-3">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className={`text-[10px] px-1.5 py-0.5 rounded ${cc.bg} ${cc.text}`} style={{ fontWeight: 500 }}>
                {competitor.category}
              </span>
            </div>
            <h4 className="text-[15px] text-gray-900">{competitor.name}</h4>
          </div>
          <button className="text-gray-400 hover:text-gray-600 p-1 rounded">
            <MoreHorizontal size={14} />
          </button>
        </div>

        <div className="space-y-2.5 mb-3">
          <div>
            <p className="text-[10px] text-gray-400 mb-0.5">Positioning</p>
            <p className="text-[12px] text-gray-700">{competitor.positioning}</p>
          </div>
          <div>
            <p className="text-[10px] text-gray-400 mb-0.5">Trust mechanisms</p>
            <p className="text-[12px] text-gray-700">{competitor.trustMechanisms}</p>
          </div>
          <div className="flex gap-4">
            <div>
              <p className="text-[10px] text-gray-400 mb-0.5">Est. audience</p>
              <p className="text-[12px] text-gray-700">{competitor.estimatedAudience}</p>
            </div>
            <div>
              <p className="text-[10px] text-gray-400 mb-0.5">Primary channel</p>
              <p className="text-[12px] text-gray-700">{competitor.primaryChannel}</p>
            </div>
          </div>
        </div>

        {competitor.recentActivity && (
          <div className="bg-[#f8fafc] rounded-lg p-2.5 mb-2.5 border border-gray-100">
            <p className="text-[10px] text-gray-400 mb-0.5">Recent activity</p>
            <p className="text-[12px] text-gray-700">{competitor.recentActivity}</p>
          </div>
        )}

        {competitor.weaknesses && (
          <button
            onClick={() => setExpanded(!expanded)}
            className="text-[11px] text-[#dc2626] hover:underline"
          >
            {expanded ? "Hide weaknesses" : "View weaknesses & opportunities →"}
          </button>
        )}
        {expanded && competitor.weaknesses && (
          <div className="mt-2 bg-[#fff5f5] rounded-lg p-2.5 border border-[#fecaca]">
            <p className="text-[11px] text-[#dc2626]" style={{ fontWeight: 500 }}>Weaknesses / Fleap opportunity</p>
            <p className="text-[12px] text-gray-700 mt-1">{competitor.weaknesses}</p>
          </div>
        )}

        <div className="flex items-center gap-1 mt-3 text-[10px] text-gray-400">
          <Clock size={9} />
          Updated {competitor.lastUpdated}
        </div>
      </div>
    </div>
  );
}

function AddCompetitorModal({ onClose, onAdd }: { onClose: () => void; onAdd: (c: Competitor) => void }) {
  const [form, setForm] = useState({
    name: "",
    category: "Direct digital Arisan" as CompetitorCategory,
    platforms: "",
    estimatedAudience: "",
    positioning: "",
    trustMechanisms: "",
    primaryChannel: "",
    recentActivity: "",
    weaknesses: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.name.trim()) e.name = "Name is required";
    if (!form.positioning.trim()) e.positioning = "Positioning is required";
    return e;
  };

  const handleSubmit = () => {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    onAdd({
      id: `comp${Date.now()}`,
      name: form.name,
      category: form.category,
      platforms: form.platforms ? form.platforms.split(",").map(s => s.trim()).filter(Boolean) : ["Unknown"],
      estimatedAudience: form.estimatedAudience || "Unknown",
      positioning: form.positioning,
      trustMechanisms: form.trustMechanisms || "Unknown",
      primaryChannel: form.primaryChannel || "Unknown",
      lastUpdated: new Date().toISOString().slice(0, 10),
      recentActivity: form.recentActivity || undefined,
      weaknesses: form.weaknesses || undefined,
    });
    onClose();
  };

  const field = (
    label: string,
    key: keyof typeof form,
    placeholder: string,
    required = false,
    hint?: string
  ) => (
    <div>
      <label className="block text-[13px] text-gray-600 mb-1.5" style={{ fontWeight: 500 }}>
        {label}{required && " *"}
      </label>
      <input
        value={form[key]}
        onChange={e => { setForm(f => ({ ...f, [key]: e.target.value })); setErrors(v => ({ ...v, [key]: "" })); }}
        placeholder={placeholder}
        className={`w-full px-3 py-2 rounded-lg border text-[13px] focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400 ${errors[key] ? "border-red-300 bg-red-50" : "border-gray-200"}`}
      />
      {errors[key] && <p className="text-[11px] text-red-500 mt-1">{errors[key]}</p>}
      {hint && !errors[key] && <p className="text-[11px] text-gray-400 mt-1">{hint}</p>}
    </div>
  );

  const textarea = (label: string, key: keyof typeof form, placeholder: string, rows = 3) => (
    <div>
      <label className="block text-[13px] text-gray-600 mb-1.5" style={{ fontWeight: 500 }}>{label}</label>
      <textarea
        value={form[key]}
        onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
        placeholder={placeholder}
        rows={rows}
        className="w-full px-3 py-2.5 rounded-lg border border-gray-200 text-[13px] resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400"
      />
    </div>
  );

  const cc = CATEGORY_COLORS[form.category];

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-xl shadow-2xl flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 flex-shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gray-50 border border-gray-200 flex items-center justify-center">
              <Shield size={15} className="text-gray-500" />
            </div>
            <div>
              <h2 className="text-gray-900 text-[16px]">Add Competitor</h2>
              <p className="text-[11px] text-gray-400">Track a new competitor or adjacent player</p>
            </div>
          </div>
          <button onClick={onClose} className="w-7 h-7 rounded-lg flex items-center justify-center text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors">
            <X size={15} />
          </button>
        </div>

        {/* Body */}
        <div className="overflow-y-auto flex-1 p-6 space-y-4">
          {/* Name */}
          {field("Competitor name", "name", "e.g. Arisan Yuk, GoPay Tabungan", true)}

          {/* Category */}
          <div>
            <label className="block text-[13px] text-gray-600 mb-1.5" style={{ fontWeight: 500 }}>Category *</label>
            <div className="grid grid-cols-3 gap-2">
              {(["Direct digital Arisan", "Adjacent fintech", "Informal / Traditional"] as CompetitorCategory[]).map(cat => {
                const c = CATEGORY_COLORS[cat];
                const isActive = form.category === cat;
                return (
                  <button
                    key={cat}
                    onClick={() => setForm(f => ({ ...f, category: cat }))}
                    className={`px-2 py-2.5 rounded-lg border text-[11px] text-left transition-all ${
                      isActive ? `${c.bg} ${c.text} ${c.border}` : "border-gray-200 text-gray-600 hover:bg-gray-50"
                    }`}
                    style={{ fontWeight: isActive ? 600 : 400 }}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Platforms */}
          {field("Platforms", "platforms", "e.g. Android, iOS, Web", false, "Comma-separated")}

          {/* Audience + Channel */}
          <div className="grid grid-cols-2 gap-4">
            {field("Estimated audience", "estimatedAudience", "e.g. ~5,000 users (estimated)")}
            {field("Primary channel", "primaryChannel", "e.g. App store organic, Social media")}
          </div>

          {/* Positioning */}
          {textarea("Positioning *", "positioning", "How does this competitor position itself? What problem do they claim to solve?")}
          {errors.positioning && <p className="text-[11px] text-red-500 -mt-3">{errors.positioning}</p>}

          {/* Trust mechanisms */}
          {textarea("Trust mechanisms", "trustMechanisms", "e.g. OJK licensed, social trust only, bank-backed brand")}

          {/* Recent activity */}
          {textarea("Recent activity", "recentActivity", "Any recent campaigns, launches, or notable marketing moves observed?")}

          {/* Weaknesses */}
          {textarea("Weaknesses / Fleap opportunity", "weaknesses", "Where are they vulnerable? What do they lack that Fleap offers?")}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-between flex-shrink-0 bg-gray-50/50">
          <p className="text-[11px] text-gray-400">* Required fields · Last updated set to today</p>
          <div className="flex gap-2">
            <button onClick={onClose} className="px-4 py-2 text-[13px] text-gray-600 hover:bg-gray-100 rounded-lg border border-gray-200 transition-colors">
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              className="px-5 py-2 text-[13px] text-white bg-gray-900 hover:bg-gray-800 rounded-lg transition-colors"
              style={{ fontWeight: 500 }}
            >
              Add to Board
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function CompetitorIntelligence() {
  const [activeCategory, setActiveCategory] = useState<CompetitorCategory | "All">("All");
  const [isScanning, setIsScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const [competitors, setCompetitors] = useState<Competitor[]>(MOCK_COMPETITORS);
  const [showAddModal, setShowAddModal] = useState(false);

  const categories: (CompetitorCategory | "All")[] = ["All", "Direct digital Arisan", "Adjacent fintech", "Informal / Traditional"];

  const filtered = competitors.filter(c =>
    activeCategory === "All" || c.category === activeCategory
  );

  const runScan = async () => {
    setIsScanning(true);
    setScanProgress(0);
    for (let i = 0; i <= 100; i += 15) {
      await new Promise(r => setTimeout(r, 250));
      setScanProgress(Math.min(i, 100));
    }
    setIsScanning(false);
  };

  return (
    <div className="p-6 max-w-[1400px]">
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-gray-900 mb-1">Competitor Intelligence Board</h1>
          <p className="text-[13px] text-gray-500">{competitors.length} tracked · Direct digital · Adjacent fintech · Informal traditional</p>
        </div>
        <div className="flex items-center gap-3">
          {isScanning ? (
            <div className="flex items-center gap-3 bg-white border border-gray-200 rounded-lg px-4 py-2">
              <div className="w-24 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                <div className="h-full bg-indigo-500 rounded-full transition-all" style={{ width: `${scanProgress}%` }} />
              </div>
              <span className="text-[12px] text-gray-500">Scanning... {scanProgress}%</span>
            </div>
          ) : (
            <button
              onClick={runScan}
              className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-all"
              style={{ fontWeight: 500 }}
            >
              <Play size={13} />
              <span className="text-[13px]">Run Competitor Scan</span>
            </button>
          )}
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 transition-all"
            style={{ fontWeight: 500 }}
          >
            <Plus size={13} />
            <span className="text-[13px]">Add Competitor</span>
          </button>
        </div>
      </div>

      {/* Messaging comparison banner */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 mb-5">
        <h3 className="text-[14px] text-gray-900 mb-3">Fleap vs Competitive Positioning</h3>
        <div className="grid grid-cols-4 gap-3">
          {[
            { label: "Trust mechanism", fleap: "Escrow + OJK Sandbox + Rank system", competitors: "Social trust only (WhatsApp) or bank license (Jenius)" },
            { label: "Target audience", fleap: "Community leaders + social savers", competitors: "Individual savers (Jenius) or existing GoJek users" },
            { label: "Community angle", fleap: "Gotong royong digital — arisan is the product", competitors: "Individual product with social features added later" },
            { label: "Regulatory positioning", fleap: "OJK Sandbox active — transparency as trust signal", competitors: "Full OJK license (Jenius) or none visible (Arisan Yuk)" },
          ].map(row => (
            <div key={row.label} className="bg-[#f8fafc] rounded-lg p-3 border border-gray-100">
              <p className="text-[10px] text-gray-400 mb-2" style={{ fontWeight: 500 }}>{row.label}</p>
              <div className="space-y-2">
                <div className="bg-[#dcfce7] rounded p-1.5">
                  <p className="text-[9px] text-[#16a34a] mb-0.5" style={{ fontWeight: 600 }}>FLEAP</p>
                  <p className="text-[11px] text-gray-800">{row.fleap}</p>
                </div>
                <div className="bg-gray-100 rounded p-1.5">
                  <p className="text-[9px] text-gray-500 mb-0.5" style={{ fontWeight: 600 }}>COMPETITORS</p>
                  <p className="text-[11px] text-gray-700">{row.competitors}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Category tabs */}
      <div className="flex gap-2 mb-5">
        {categories.map(cat => {
          const count = cat === "All" ? competitors.length : competitors.filter(c => c.category === cat).length;
          return (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-[12px] transition-all flex items-center gap-1.5 ${
                activeCategory === cat
                  ? "bg-indigo-600 text-white"
                  : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-50"
              }`}
            >
              {cat}
              <span className={`text-[10px] px-1 rounded ${activeCategory === cat ? "bg-white/20 text-white" : "bg-gray-100 text-gray-500"}`}>
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map(c => (
          <CompetitorCard key={c.id} competitor={c} />
        ))}
      </div>

      {showAddModal && (
        <AddCompetitorModal
          onClose={() => setShowAddModal(false)}
          onAdd={c => setCompetitors(prev => [...prev, c])}
        />
      )}
    </div>
  );
}
