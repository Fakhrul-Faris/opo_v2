/**
 * MODULE: Referral Tracker (M08 — Ketua Arisan CRM + Referral Analytics)
 *
 * Purpose: Manages Fleap's key referral relationships with Ketua Arisan (circle
 * leaders) — the primary viral growth lever. Tracks each Ketua's community size,
 * circles created, members referred, and relationship status. Also tracks
 * referral link performance for all acquisition sources.
 *
 * Key features:
 * - Ketua CRM list with relationship status tabs
 *   (All / Prospecting / Contacted / Active / Inactive)
 * - Ketua card: name, location, community size, platform, circles created,
 *   members referred, activation rate, circle completion rate, last contact,
 *   notes, "Power Leader" badge for top performers
 * - "Log touchpoint" link on each Ketua card (stub — opens touchpoint form in future)
 * - Referral links tab: per-source link analytics (clicks, downloads, circles, CVR)
 * - Analytics tab: funnel BarChart (click → download → circle → active),
 *   K-factor LineChart (virality coefficient over time)
 * - Top-level stats: total app downloads, members referred, active circles, K-factor
 *
 * Types:
 * - RelationshipStatus: "Prospecting" | "Contacted" | "Active" | "Inactive"
 * - KetuaArisan: { id, name, location, communitySize, platform, status,
 *   circlesCreated, totalMembersReferred, memberActivationRate, circleCompletionRate,
 *   lastContactDate, notes, isPowerLeader? }
 * - ReferralLink: { id, source, clicks, downloads, circlesCreated, conversionRate, createdDate }
 *
 * Recharts: Uses unique `id` props on BarChart and LineChart to prevent SVG
 * clip-path collisions when both charts render on the analytics tab.
 *
 * State:
 * - activeTab: "ketua" | "links" | "analytics"
 * - statusFilter: which relationship status to show
 *
 * Data: Mock Ketua profiles and referral link data. In production, Ketua records
 * should be stored in a CRM table. Referral link clicks/downloads tracked via
 * UTM parameters and a link analytics service.
 */
import { useState } from "react";
import { Share2, Users, Star, Plus, Clock, MapPin, TrendingUp, TrendingDown } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from "recharts";

type RelationshipStatus = "Prospecting" | "Contacted" | "Active" | "Inactive";

interface KetuaArisan {
  id: string;
  name: string;
  location: string;
  communitySize: number;
  platform: string;
  status: RelationshipStatus;
  circlesCreated: number;
  totalMembersReferred: number;
  memberActivationRate: number;
  circleCompletionRate: number;
  lastContactDate: string;
  notes: string;
  isPowerLeader?: boolean;
}

interface ReferralLink {
  id: string;
  source: string;
  clicks: number;
  downloads: number;
  circlesCreated: number;
  conversionRate: number;
  createdDate: string;
}

const MOCK_KETUA: KetuaArisan[] = [
  {
    id: "k1", name: "Bu Sari Wahyuni", location: "Jakarta Selatan", communitySize: 120,
    platform: "WhatsApp Group", status: "Active", circlesCreated: 3, totalMembersReferred: 28,
    memberActivationRate: 89, circleCompletionRate: 100, lastContactDate: "2026-05-22",
    notes: "Sangat antusias. Sudah bawa 3 kelompok arisan. Minta fitur laporan bulanan otomatis.",
    isPowerLeader: true,
  },
  {
    id: "k2", name: "Pak Dimas Kurniawan", location: "Bandung", communitySize: 60,
    platform: "WhatsApp Group", status: "Active", circlesCreated: 1, totalMembersReferred: 11,
    memberActivationRate: 73, circleCompletionRate: 100, lastContactDate: "2026-05-20",
    notes: "Aktif di komunitas motor. Sedang coba Fleap untuk arisan anggota.",
  },
  {
    id: "k3", name: "Bu Fitri Handayani", location: "Depok", communitySize: 85,
    platform: "Facebook Group + WhatsApp", status: "Active", circlesCreated: 2, totalMembersReferred: 18,
    memberActivationRate: 78, circleCompletionRate: 100, lastContactDate: "2026-05-21",
    notes: "Kelompok ibu-ibu PKK. Sangat percaya pada fitur escrow. Mau recruit 1 lagi.",
  },
  {
    id: "k4", name: "Pak Agus Santoso", location: "Jakarta Timur", communitySize: 45,
    platform: "WhatsApp Group", status: "Contacted", circlesCreated: 0, totalMembersReferred: 0,
    memberActivationRate: 0, circleCompletionRate: 0, lastContactDate: "2026-05-18",
    notes: "Sudah demo produk. Masih ragu soal OJK license. Follow up setelah ada update sandbox.",
  },
  {
    id: "k5", name: "Bu Ratna Dewi", location: "Surabaya", communitySize: 200,
    platform: "TikTok + WhatsApp", status: "Prospecting", circlesCreated: 0, totalMembersReferred: 0,
    memberActivationRate: 0, circleCompletionRate: 0, lastContactDate: "2026-05-10",
    notes: "Ketua komunitas ibu-ibu besar di Surabaya. TikTok 15k followers. Belum dihubungi langsung.",
  },
];

const MOCK_LINKS: ReferralLink[] = [
  { id: "l1", source: "TikTok bio link", clicks: 342, downloads: 89, circlesCreated: 8, conversionRate: 26, createdDate: "2026-05-01" },
  { id: "l2", source: "Ketua Arisan shared link", clicks: 187, downloads: 67, circlesCreated: 6, conversionRate: 35.8, createdDate: "2026-05-05" },
  { id: "l3", source: "Reddit post links", clicks: 94, downloads: 18, circlesCreated: 1, conversionRate: 19.1, createdDate: "2026-05-15" },
  { id: "l4", source: "Threads bio link", clicks: 56, downloads: 9, circlesCreated: 0, conversionRate: 16, createdDate: "2026-05-10" },
];

const FUNNEL_DATA = [
  { stage: "Invited", count: 412 },
  { stage: "App installed", count: 183 },
  { stage: "Account created", count: 143 },
  { stage: "Joined/created circle", count: 67 },
  { stage: "Completed first cycle", count: 14 },
];

const KFACTOR_DATA = [
  { week: "W1 Apr", k: 0.62 },
  { week: "W2 Apr", k: 0.71 },
  { week: "W3 Apr", k: 0.68 },
  { week: "W4 Apr", k: 0.84 },
  { week: "W1 May", k: 0.91 },
  { week: "W2 May", k: 0.88 },
  { week: "W3 May", k: 0.97 },
];

const STATUS_COLORS: Record<RelationshipStatus, { bg: string; text: string; dot: string }> = {
  Prospecting: { bg: "bg-gray-100", text: "text-gray-600", dot: "bg-gray-400" },
  Contacted: { bg: "bg-[#e0e7ff]", text: "text-[#4338ca]", dot: "bg-[#6366f1]" },
  Active: { bg: "bg-[#dcfce7]", text: "text-[#16a34a]", dot: "bg-[#22c55e]" },
  Inactive: { bg: "bg-[#fef9c3]", text: "text-[#b45309]", dot: "bg-[#f59e0b]" },
};

function KetuaCard({ ketua }: { ketua: KetuaArisan }) {
  const sc = STATUS_COLORS[ketua.status];
  return (
    <div className={`bg-white rounded-xl border shadow-sm p-4 ${ketua.isPowerLeader ? "border-[#f59e0b]" : "border-gray-100"}`}>
      <div className="flex items-start justify-between gap-2 mb-3">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className={`inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full ${sc.bg} ${sc.text}`} style={{ fontWeight: 500 }}>
              <span className={`w-1.5 h-1.5 rounded-full ${sc.dot}`} />{ketua.status}
            </span>
            {ketua.isPowerLeader && (
              <span className="inline-flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded-full bg-[#fef9c3] text-[#b45309]" style={{ fontWeight: 600 }}>
                <Star size={9} /> Power Leader
              </span>
            )}
          </div>
          <h4 className="text-[14px] text-gray-900">{ketua.name}</h4>
          <div className="flex items-center gap-1 text-[11px] text-gray-400 mt-0.5">
            <MapPin size={10} />{ketua.location} · {ketua.platform}
          </div>
        </div>
        <div className="text-right">
          <div className="text-[13px] text-gray-700" style={{ fontWeight: 600 }}>{ketua.communitySize}</div>
          <div className="text-[10px] text-gray-400">community</div>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-2 mb-3">
        {[
          { label: "Circles", value: ketua.circlesCreated },
          { label: "Members", value: ketua.totalMembersReferred },
          { label: "Activation", value: ketua.memberActivationRate > 0 ? `${ketua.memberActivationRate}%` : "—" },
          { label: "Completion", value: ketua.circleCompletionRate > 0 ? `${ketua.circleCompletionRate}%` : "—" },
        ].map(m => (
          <div key={m.label} className="bg-[#f8fafc] rounded-lg p-2 text-center border border-gray-100">
            <div className="text-[13px] text-gray-800" style={{ fontWeight: 600 }}>{m.value}</div>
            <div className="text-[9px] text-gray-400">{m.label}</div>
          </div>
        ))}
      </div>

      {ketua.notes && (
        <p className="text-[11px] text-gray-500 italic border-l-2 border-gray-200 pl-2">{ketua.notes}</p>
      )}

      <div className="flex items-center justify-between mt-3">
        <div className="flex items-center gap-1 text-[10px] text-gray-400">
          <Clock size={9} />Last contact: {ketua.lastContactDate}
        </div>
        <button className="text-[11px] text-indigo-500 hover:underline">Log touchpoint</button>
      </div>
    </div>
  );
}

export function ReferralTracker() {
  const [tab, setTab] = useState<"referral" | "ketua">("ketua");

  const totalClicks = MOCK_LINKS.reduce((s, l) => s + l.clicks, 0);
  const totalDownloads = MOCK_LINKS.reduce((s, l) => s + l.downloads, 0);
  const totalCircles = MOCK_LINKS.reduce((s, l) => s + l.circlesCreated, 0);
  const overallConversion = ((totalDownloads / totalClicks) * 100).toFixed(1);
  const currentKfactor = KFACTOR_DATA[KFACTOR_DATA.length - 1].k;

  return (
    <div className="p-6 max-w-[1400px]">
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-gray-900 mb-1">Referral & Ketua Arisan Tracker</h1>
          <p className="text-[13px] text-gray-500">Referral link metrics · Ketua Arisan micro-CRM</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 text-[13px]" style={{ fontWeight: 500 }}>
          <Plus size={14} /> Add Ketua Arisan
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-5 bg-white rounded-xl border border-gray-100 p-1 w-fit">
        {([["ketua", "Ketua Arisan Program"], ["referral", "Referral Links"]] as const).map(([id, label]) => (
          <button key={id} onClick={() => setTab(id)}
            className={`px-4 py-1.5 rounded-lg text-[13px] transition-all ${tab === id ? "bg-indigo-600 text-white" : "text-gray-600 hover:bg-gray-50"}`}
            style={{ fontWeight: tab === id ? 500 : 400 }}>
            {label}
          </button>
        ))}
      </div>

      {tab === "referral" && (
        <div className="space-y-5">
          {/* Summary row */}
          <div className="grid grid-cols-4 gap-4">
            {[
              { label: "Total clicks", value: totalClicks.toLocaleString(), color: "bg-[#6366f1]" },
              { label: "App downloads", value: totalDownloads.toLocaleString(), color: "bg-[#6366f1]" },
              { label: "Circles created", value: totalCircles, color: "bg-[#8b5cf6]" },
              { label: "Overall conversion", value: `${overallConversion}%`, color: "bg-[#22c55e]" },
            ].map(m => (
              <div key={m.label} className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
                <div className={`w-8 h-8 rounded-lg ${m.color} flex items-center justify-center mb-3`}>
                  <Share2 size={14} className="text-white" />
                </div>
                <div className="text-2xl text-gray-900 mb-0.5" style={{ fontWeight: 700 }}>{m.value}</div>
                <div className="text-[12px] text-gray-500">{m.label}</div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-5">
            {/* K-factor */}
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-[14px] text-gray-900">K-Factor Trend</h3>
                <div className="flex items-center gap-1.5">
                  <span className="text-[18px] text-gray-900" style={{ fontWeight: 700 }}>{currentKfactor}</span>
                  {currentKfactor >= 1
                    ? <span className="text-[11px] text-[#16a34a] flex items-center gap-0.5"><TrendingUp size={12} /> Viral</span>
                    : <span className="text-[11px] text-[#f59e0b] flex items-center gap-0.5"><TrendingDown size={12} /> Sub-viral</span>}
                </div>
              </div>
              <div className="bg-[#fef9c3]/50 rounded-lg p-2 mb-3 text-[11px] text-[#b45309]">
                K &lt; 1 — referrals supplement but don't drive growth yet. Target: K &gt; 1
              </div>
              <ResponsiveContainer width="100%" height={140}>
                <LineChart id="kfactor-chart" data={KFACTOR_DATA}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="week" tick={{ fontSize: 10, fill: "#9ca3af" }} />
                  <YAxis domain={[0, 1.5]} tick={{ fontSize: 10, fill: "#9ca3af" }} />
                  <Tooltip contentStyle={{ fontSize: 12, border: "1px solid #e5e7eb", borderRadius: 8 }} />
                  <Line type="monotone" dataKey="k" stroke="#6366f1" strokeWidth={2} dot={{ r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>

            {/* Conversion funnel */}
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
              <h3 className="text-[14px] text-gray-900 mb-3">Conversion Funnel</h3>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart id="funnel-chart" data={FUNNEL_DATA} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis type="number" tick={{ fontSize: 10, fill: "#9ca3af" }} />
                  <YAxis dataKey="stage" type="category" tick={{ fontSize: 10, fill: "#9ca3af" }} width={110} />
                  <Tooltip contentStyle={{ fontSize: 12, border: "1px solid #e5e7eb", borderRadius: 8 }} />
                  <Bar dataKey="count" fill="#6366f1" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Links table */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="px-4 py-3 border-b border-gray-100">
              <h3 className="text-[14px] text-gray-900">Active Referral Links</h3>
            </div>
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-50 bg-gray-50/50">
                  {["Source", "Clicks", "Downloads", "Circles", "Conv. rate", "Created"].map(h => (
                    <th key={h} className="px-4 py-2.5 text-left text-[11px] text-gray-500" style={{ fontWeight: 500 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {MOCK_LINKS.map(link => (
                  <tr key={link.id} className="hover:bg-gray-50/50">
                    <td className="px-4 py-3 text-[13px] text-gray-800">{link.source}</td>
                    <td className="px-4 py-3 text-[13px] text-gray-700">{link.clicks}</td>
                    <td className="px-4 py-3 text-[13px] text-gray-700">{link.downloads}</td>
                    <td className="px-4 py-3 text-[13px] text-gray-700">{link.circlesCreated}</td>
                    <td className="px-4 py-3">
                      <span className={`text-[12px] px-2 py-0.5 rounded-full ${
                        link.conversionRate >= 30 ? "bg-[#dcfce7] text-[#16a34a]" :
                        link.conversionRate >= 20 ? "bg-[#fef9c3] text-[#b45309]" :
                        "bg-gray-100 text-gray-600"
                      }`} style={{ fontWeight: 500 }}>{link.conversionRate}%</span>
                    </td>
                    <td className="px-4 py-3 text-[12px] text-gray-400">{link.createdDate}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "ketua" && (
        <div>
          {/* Summary stats */}
          <div className="grid grid-cols-4 gap-4 mb-5">
            {[
              { label: "Active Ketua", value: MOCK_KETUA.filter(k => k.status === "Active").length, color: "bg-[#22c55e]" },
              { label: "Power Leaders", value: MOCK_KETUA.filter(k => k.isPowerLeader).length, color: "bg-[#f59e0b]" },
              { label: "Total circles via Ketua", value: MOCK_KETUA.reduce((s, k) => s + k.circlesCreated, 0), color: "bg-[#8b5cf6]" },
              { label: "Members referred", value: MOCK_KETUA.reduce((s, k) => s + k.totalMembersReferred, 0), color: "bg-[#6366f1]" },
            ].map(m => (
              <div key={m.label} className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
                <div className={`w-8 h-8 rounded-lg ${m.color} flex items-center justify-center mb-3`}>
                  <Users size={14} className="text-white" />
                </div>
                <div className="text-2xl text-gray-900 mb-0.5" style={{ fontWeight: 700 }}>{m.value}</div>
                <div className="text-[12px] text-gray-500">{m.label}</div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {MOCK_KETUA.map(k => <KetuaCard key={k.id} ketua={k} />)}
          </div>
        </div>
      )}
    </div>
  );
}
