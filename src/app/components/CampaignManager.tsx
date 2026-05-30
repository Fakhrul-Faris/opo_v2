/**
 * MODULE: Campaign Manager (M01 — Campaign Lifecycle)
 *
 * Purpose: Central place for creating and tracking all marketing campaigns.
 * Each campaign maps to a specific growth objective (app downloads, circle
 * creation, OJK beta sign-ups, etc.) and is tracked from Draft → Active →
 * Paused → Completed.
 *
 * Key features:
 * - Campaign list with status tabs (All / Active / Draft / Paused / Completed)
 * - Campaign card: shows objective, channel, budget, target metric vs. actual,
 *   compliance dependency flag, AI-indexed flag, and optional notes (expandable)
 * - CreateCampaignModal: full form to add a new campaign with all required fields
 * - Search and filter by status
 *
 * Types:
 * - CampaignStatus: "Draft" | "Active" | "Paused" | "Completed"
 * - CampaignObjective: maps to specific Fleap growth goals
 * - CampaignChannel: "TikTok" | "Threads" | "Reddit" | "Multi"
 *
 * State:
 * - campaigns: Campaign[] (mutable list — new campaigns added via modal)
 * - activeTab: filters the visible campaign list
 * - showModal: controls CreateCampaignModal visibility
 * - expandedId: which campaign card shows its notes section
 *
 * Data: Mock campaigns pre-loaded. In production, load from a `campaigns` table
 * and persist new/updated campaigns via API.
 */
import { useState } from "react";
import { Plus, Search, Filter, MoreHorizontal, Target, Calendar, AlertTriangle, Archive, ChevronDown } from "lucide-react";

type CampaignStatus = "Draft" | "Active" | "Paused" | "Completed";
type CampaignObjective = "App download" | "Circle creation" | "Circle join" | "Ketua Arisan activation" | "OJK beta sign-up" | "Brand awareness";
type CampaignChannel = "TikTok" | "Threads" | "Reddit" | "Multi";

interface Campaign {
  id: string;
  name: string;
  objective: CampaignObjective;
  channel: CampaignChannel;
  status: CampaignStatus;
  startDate: string;
  endDate?: string;
  budget: number;
  targetMetric: string;
  actualMetric?: string;
  complianceDependent: boolean;
  aiIndexed: boolean;
  notes?: string;
  createdAt: string;
}

const MOCK_CAMPAIGNS: Campaign[] = [
  {
    id: "c1",
    name: "TikTok OJK Beta Awareness Wave 1",
    objective: "OJK beta sign-up",
    channel: "TikTok",
    status: "Active",
    startDate: "2026-05-10",
    budget: 0,
    targetMetric: "500 beta sign-up registrations",
    complianceDependent: true,
    aiIndexed: true,
    createdAt: "2026-05-09",
  },
  {
    id: "c2",
    name: "Ketua Arisan Outreach Wave 1",
    objective: "Ketua Arisan activation",
    channel: "Multi",
    status: "Active",
    startDate: "2026-05-01",
    budget: 0,
    targetMetric: "10 Ketua Arisan activated",
    complianceDependent: false,
    aiIndexed: true,
    createdAt: "2026-04-29",
  },
  {
    id: "c3",
    name: "Reddit Trust Building — r/finansial",
    objective: "Brand awareness",
    channel: "Reddit",
    status: "Active",
    startDate: "2026-05-15",
    budget: 0,
    targetMetric: "50 organic community touchpoints",
    complianceDependent: false,
    aiIndexed: true,
    createdAt: "2026-05-14",
  },
  {
    id: "c4",
    name: "Threads Financial Literacy Series",
    objective: "App download",
    channel: "Threads",
    status: "Draft",
    startDate: "2026-06-01",
    budget: 0,
    targetMetric: "200 app downloads attributed",
    complianceDependent: false,
    aiIndexed: false,
    createdAt: "2026-05-20",
  },
  {
    id: "c5",
    name: "Circle Creation Drive — Phase 1",
    objective: "Circle creation",
    channel: "Multi",
    status: "Paused",
    startDate: "2026-04-15",
    budget: 0,
    targetMetric: "20 new circles created",
    complianceDependent: true,
    aiIndexed: true,
    notes: "Paused pending OJK sandbox full approval before expanding.",
    createdAt: "2026-04-10",
  },
  {
    id: "c6",
    name: "Early Adopter Invite Campaign",
    objective: "App download",
    channel: "Multi",
    status: "Completed",
    startDate: "2026-03-01",
    endDate: "2026-04-30",
    budget: 0,
    targetMetric: "100 app downloads",
    actualMetric: "143 app downloads — exceeded by 43%",
    complianceDependent: false,
    aiIndexed: true,
    notes: "Strong performance from Ketua Arisan referrals. TikTok hook format A performed best.",
    createdAt: "2026-02-28",
  },
];

const STATUS_COLORS: Record<CampaignStatus, { bg: string; text: string; dot: string }> = {
  Draft: { bg: "bg-gray-100", text: "text-gray-600", dot: "bg-gray-400" },
  Active: { bg: "bg-[#dcfce7]", text: "text-[#16a34a]", dot: "bg-[#22c55e]" },
  Paused: { bg: "bg-[#fef9c3]", text: "text-[#b45309]", dot: "bg-[#f59e0b]" },
  Completed: { bg: "bg-[#e0e7ff]", text: "text-[#4f46e5]", dot: "bg-[#6366f1]" },
};

const CHANNEL_COLORS: Record<CampaignChannel, string> = {
  TikTok: "bg-[#010101] text-white",
  Threads: "bg-[#1d1d1d] text-white",
  Reddit: "bg-[#ff4500] text-white",
  Multi: "bg-[#6366f1] text-white",
};

const OBJECTIVE_ICONS: Record<CampaignObjective, string> = {
  "App download": "📲",
  "Circle creation": "⭕",
  "Circle join": "🔗",
  "Ketua Arisan activation": "👥",
  "OJK beta sign-up": "📋",
  "Brand awareness": "🌟",
};

function CampaignCard({ campaign }: { campaign: Campaign }) {
  const [expanded, setExpanded] = useState(false);
  const sc = STATUS_COLORS[campaign.status];

  return (
    <div className={`bg-white rounded-xl border shadow-sm overflow-hidden ${
      campaign.status === "Paused" && campaign.complianceDependent ? "border-[#fecaca]" : "border-gray-100"
    }`}>
      <div className="p-4">
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1.5 flex-wrap">
              <span className={`inline-flex items-center gap-1.5 text-[11px] px-2 py-0.5 rounded-full ${sc.bg} ${sc.text}`} style={{ fontWeight: 500 }}>
                <span className={`w-1.5 h-1.5 rounded-full ${sc.dot}`} />
                {campaign.status}
              </span>
              <span className={`text-[10px] px-1.5 py-0.5 rounded ${CHANNEL_COLORS[campaign.channel]}`}>{campaign.channel}</span>
              {campaign.complianceDependent && (
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#fef2f2] text-[#dc2626] border border-[#fecaca]">OJK-dependent</span>
              )}
              {campaign.aiIndexed && (
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#ede9fe] text-[#7c3aed]">AI indexed</span>
              )}
            </div>
            <h4 className="text-gray-900 text-[14px]">{campaign.name}</h4>
          </div>
          <button className="text-gray-400 hover:text-gray-600 p-1 rounded">
            <MoreHorizontal size={15} />
          </button>
        </div>

        <div className="flex items-center gap-4 text-[12px] text-gray-500 mb-3">
          <span className="flex items-center gap-1">
            <span>{OBJECTIVE_ICONS[campaign.objective]}</span>
            {campaign.objective}
          </span>
          <span className="flex items-center gap-1">
            <Calendar size={11} />
            {campaign.startDate}{campaign.endDate ? ` → ${campaign.endDate}` : ""}
          </span>
        </div>

        <div className="bg-[#f8fafc] rounded-lg p-2.5 mb-3">
          <p className="text-[11px] text-gray-500 mb-0.5">Target</p>
          <p className="text-[12px] text-gray-700">{campaign.targetMetric}</p>
          {campaign.actualMetric && (
            <>
              <div className="mt-1.5 border-t border-gray-200 pt-1.5">
                <p className="text-[11px] text-gray-500 mb-0.5">Result</p>
                <p className="text-[12px] text-[#16a34a]">{campaign.actualMetric}</p>
              </div>
            </>
          )}
        </div>

        {campaign.complianceDependent && campaign.status === "Paused" && (
          <div className="flex items-center gap-2 bg-[#fef2f2] rounded-lg p-2.5 mb-3">
            <AlertTriangle size={13} className="text-[#dc2626] flex-shrink-0" />
            <span className="text-[11px] text-[#dc2626]">Paused — awaiting OJK sandbox active status</span>
          </div>
        )}

        {campaign.notes && (
          <button onClick={() => setExpanded(!expanded)} className="flex items-center gap-1 text-[11px] text-indigo-500 hover:underline">
            <ChevronDown size={12} className={`transition-transform ${expanded ? "rotate-180" : ""}`} />
            {expanded ? "Hide notes" : "Show notes"}
          </button>
        )}
        {expanded && campaign.notes && (
          <p className="mt-2 text-[12px] text-gray-600 bg-gray-50 rounded p-2.5 border border-gray-100">{campaign.notes}</p>
        )}
      </div>
    </div>
  );
}

function CreateCampaignModal({ onClose }: { onClose: () => void }) {
  const [form, setForm] = useState({
    name: "", objective: "App download" as CampaignObjective,
    channel: "TikTok" as CampaignChannel, startDate: "",
    complianceDependent: false, targetMetric: "",
  });

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <h2 className="text-gray-900 text-[16px]">New Campaign</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-xl leading-none">&times;</button>
        </div>
        <div className="p-6 space-y-4">
          <div>
            <label className="block text-[13px] text-gray-600 mb-1.5">Campaign name *</label>
            <input
              value={form.name}
              onChange={e => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. TikTok Arisan Education Series"
              className="w-full px-3 py-2 rounded-lg border border-gray-200 text-[13px] focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[13px] text-gray-600 mb-1.5">Objective *</label>
              <select
                value={form.objective}
                onChange={e => setForm({ ...form, objective: e.target.value as CampaignObjective })}
                className="w-full px-3 py-2 rounded-lg border border-gray-200 text-[13px] focus:outline-none focus:ring-2 focus:ring-indigo-500/30 bg-white"
              >
                {["App download","Circle creation","Circle join","Ketua Arisan activation","OJK beta sign-up","Brand awareness"].map(o => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[13px] text-gray-600 mb-1.5">Channel *</label>
              <select
                value={form.channel}
                onChange={e => setForm({ ...form, channel: e.target.value as CampaignChannel })}
                className="w-full px-3 py-2 rounded-lg border border-gray-200 text-[13px] focus:outline-none focus:ring-2 focus:ring-indigo-500/30 bg-white"
              >
                {["TikTok","Threads","Reddit","Multi"].map(c => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-[13px] text-gray-600 mb-1.5">Start date *</label>
            <input
              type="date"
              value={form.startDate}
              onChange={e => setForm({ ...form, startDate: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-gray-200 text-[13px] focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
            />
          </div>
          <div>
            <label className="block text-[13px] text-gray-600 mb-1.5">Target metric</label>
            <input
              value={form.targetMetric}
              onChange={e => setForm({ ...form, targetMetric: e.target.value })}
              placeholder="e.g. 200 app downloads"
              className="w-full px-3 py-2 rounded-lg border border-gray-200 text-[13px] focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
            />
          </div>
          <label className="flex items-center gap-2.5 cursor-pointer">
            <input
              type="checkbox"
              checked={form.complianceDependent}
              onChange={e => setForm({ ...form, complianceDependent: e.target.checked })}
              className="w-4 h-4 rounded"
            />
            <div>
              <p className="text-[13px] text-gray-700">OJK Compliance dependent</p>
              <p className="text-[11px] text-gray-400">Campaign will be blocked if OJK status is not active</p>
            </div>
          </label>
        </div>
        <div className="px-6 py-4 border-t border-gray-100 flex justify-end gap-3">
          <button onClick={onClose} className="px-4 py-2 text-[13px] text-gray-600 hover:bg-gray-50 rounded-lg border border-gray-200">Cancel</button>
          <button
            onClick={onClose}
            className="px-4 py-2 text-[13px] text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg"
            style={{ fontWeight: 500 }}
          >
            Save as Draft
          </button>
        </div>
      </div>
    </div>
  );
}

export function CampaignManager() {
  const [activeTab, setActiveTab] = useState<CampaignStatus | "All">("All");
  const [showCreate, setShowCreate] = useState(false);
  const [search, setSearch] = useState("");

  const tabs: (CampaignStatus | "All")[] = ["All", "Active", "Draft", "Paused", "Completed"];

  const filtered = MOCK_CAMPAIGNS.filter(c => {
    const matchTab = activeTab === "All" || c.status === activeTab;
    const matchSearch = c.name.toLowerCase().includes(search.toLowerCase());
    return matchTab && matchSearch;
  });

  const counts = tabs.reduce((acc, t) => {
    acc[t] = t === "All" ? MOCK_CAMPAIGNS.length : MOCK_CAMPAIGNS.filter(c => c.status === t).length;
    return acc;
  }, {} as Record<string, number>);

  return (
    <div className="p-6 max-w-[1400px]">
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-gray-900 mb-1">Campaign Manager</h1>
          <p className="text-[13px] text-gray-500">{MOCK_CAMPAIGNS.filter(c => c.status === "Active").length} active campaigns · {MOCK_CAMPAIGNS.length} total</p>
        </div>
        <button
          onClick={() => setShowCreate(true)}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
          style={{ fontWeight: 500 }}
        >
          <Plus size={15} />
          <span className="text-[13px]">New Campaign</span>
        </button>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3 mb-5">
        <div className="relative flex-1 max-w-xs">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search campaigns..."
            className="w-full pl-8 pr-3 py-2 rounded-lg border border-gray-200 text-[13px] bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400"
          />
        </div>
        <button className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-gray-200 bg-white text-[13px] text-gray-600 hover:bg-gray-50">
          <Filter size={13} />
          Filter
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-5 bg-white rounded-xl border border-gray-100 p-1 w-fit">
        {tabs.map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-3 py-1.5 rounded-lg text-[13px] transition-all flex items-center gap-1.5 ${
              activeTab === tab
                ? "bg-indigo-600 text-white shadow-sm"
                : "text-gray-600 hover:bg-gray-50"
            }`}
            style={{ fontWeight: activeTab === tab ? 500 : 400 }}
          >
            {tab}
            <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${
              activeTab === tab ? "bg-white/20 text-white" : "bg-gray-100 text-gray-500"
            }`}>{counts[tab]}</span>
          </button>
        ))}
      </div>

      {/* Campaign Grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map(c => (
          <CampaignCard key={c.id} campaign={c} />
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-16 text-gray-400">
          <Target size={32} className="mx-auto mb-3 opacity-40" />
          <p className="text-[14px]">No campaigns found</p>
        </div>
      )}

      {showCreate && <CreateCampaignModal onClose={() => setShowCreate(false)} />}
    </div>
  );
}
