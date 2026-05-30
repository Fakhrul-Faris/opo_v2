/**
 * MODULE: Command Center (M00 — Overview Dashboard)
 *
 * Purpose: The home screen of the Opo portal. Gives the growth team a real-time
 * snapshot of Fleap's marketing health across all 13 modules in one view.
 *
 * Key sections:
 * - Phase Banner: Shows current growth phase (Phase 1), OJK compliance status,
 *   and a visual progress ring toward Phase 2 unlock criteria.
 * - KPI Cards: 4 primary metrics (App Downloads, Active Circles, Content Output,
 *   Referral Rate) each with delta vs. last week. Clicking navigates to the
 *   corresponding module.
 * - Compliance Status: OJK Sandbox, PSE Asing, eKYC integration readiness —
 *   3 items with green/amber/red status indicators.
 * - AI Quick Launch: 3 shortcut buttons that open AIAgentHub in a preset mode
 *   (Analyst, Decision, Brainstorm).
 * - Alerts: Active warnings surfaced from across all modules.
 * - Upcoming Content: Next 3 scheduled pieces from ContentCalendar.
 *
 * Props:
 * - onNavigate(module, opts?): navigates to any module; opts.aiMode pre-selects
 *   the AI agent conversation mode.
 *
 * Data: All mock — no live data fetching. Replace KPI values with API calls
 * and pass real compliance statuses when backend is connected.
 */
import { Megaphone, Download, Users, Share2, FileText, AlertTriangle, CheckCircle, Clock, Bot, Bell, Calendar, ChevronRight, TrendingUp, TrendingDown } from "lucide-react";
import type { ModuleId } from "../App";

interface Props {
  onNavigate: (module: ModuleId, opts?: { aiMode?: "Analyst" | "Decision" | "Brainstorm" }) => void;
}

function StatusBadge({ status }: { status: "green" | "amber" | "red" }) {
  const cfg = {
    green: { bg: "bg-[#dcfce7]", text: "text-[#16a34a]", dot: "bg-[#22c55e]", label: "Clear" },
    amber: { bg: "bg-[#fef9c3]", text: "text-[#b45309]", dot: "bg-[#f59e0b]", label: "Action needed" },
    red: { bg: "bg-[#fee2e2]", text: "text-[#dc2626]", dot: "bg-[#ef4444]", label: "Blocked" },
  }[status];

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] ${cfg.bg} ${cfg.text}`} style={{ fontWeight: 500 }}>
      <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
      {cfg.label}
    </span>
  );
}

function KpiCard({ label, value, delta, icon: Icon, color, onClick }: {
  label: string; value: string; delta?: string; positive?: boolean;
  icon: React.FC<{ size?: number; className?: string }>; color: string; onClick?: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm hover:shadow-md transition-all text-left w-full group"
    >
      <div className="flex items-start justify-between mb-3">
        <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${color}`}>
          <Icon size={16} className="text-white" />
        </div>
        {delta && (
          <span className={`text-[11px] flex items-center gap-0.5 ${delta.startsWith("+") ? "text-[#16a34a]" : "text-[#dc2626]"}`}>
            {delta.startsWith("+") ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
            {delta}
          </span>
        )}
      </div>
      <div className="text-2xl text-gray-900 mb-0.5" style={{ fontWeight: 700, lineHeight: 1 }}>{value}</div>
      <div className="text-[12px] text-gray-500">{label}</div>
      <div className="mt-2 flex items-center gap-1 text-indigo-500 text-[11px] opacity-0 group-hover:opacity-100 transition-opacity">
        <span>View details</span>
        <ChevronRight size={11} />
      </div>
    </button>
  );
}

export function CommandCenter({ onNavigate }: Props) {
  const notifications = [
    { text: "OJK Sandbox application status updated", time: "2h ago", priority: "high" },
    { text: "TikTok health score dropped to 64", time: "5h ago", priority: "medium" },
    { text: "Community analysis run complete", time: "Yesterday", priority: "low" },
  ];

  const upcomingContent = [
    { title: "Arisan pake teknologi — aman & terpercaya", platform: "TikTok", date: "Today 7pm", theme: "Trust building" },
    { title: "Thread: 5 alasan arisan digital lebih aman", platform: "Threads", date: "Tomorrow 10am", theme: "Arisan education" },
    { title: "r/finansial: pengalaman arisan digital?", platform: "Reddit", date: "25 May 9am", theme: "Community" },
  ];

  const platformColors: Record<string, string> = {
    TikTok: "bg-[#010101] text-white",
    Threads: "bg-[#000] text-white",
    Reddit: "bg-[#ff4500] text-white",
  };

  return (
    <div className="p-6 max-w-[1400px]">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-gray-900 mb-1">Command Center</h1>
        <p className="text-[13px] text-gray-500">Sunday, 24 May 2026 — Phase 1 active · 47 users · 8 circles</p>
      </div>

      {/* Phase Banner — light indigo card */}
      <div className="bg-white rounded-xl border mb-6 flex items-center justify-between px-5 py-4" style={{ borderColor: "rgba(0,0,0,0.07)" }}>
        <div className="flex items-center gap-4">
          <div className="bg-indigo-50 rounded-lg px-3 py-1.5">
            <span className="text-indigo-600 text-[13px]" style={{ fontWeight: 600 }}>Phase 1</span>
          </div>
          <div>
            <p className="text-gray-800 text-[14px]" style={{ fontWeight: 500 }}>OJK Sandbox Beta — ICP Validation</p>
            <p className="text-gray-400 text-[12px]">47 / 100 beta users · 8 circles active · Ketua Arisan seeding</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-right">
            <div className="text-indigo-600 text-xl" style={{ fontWeight: 700 }}>47%</div>
            <div className="text-gray-400 text-[11px]">to Phase 2</div>
          </div>
          <div className="w-12 h-12 relative">
            <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
              <circle cx="18" cy="18" r="15.9" fill="none" stroke="#e0e7ff" strokeWidth="3" />
              <circle cx="18" cy="18" r="15.9" fill="none" stroke="#6366f1" strokeWidth="3"
                strokeDasharray={`${47} ${100 - 47}`} strokeLinecap="round" />
            </svg>
          </div>
        </div>
      </div>

      {/* Main 3-col grid */}
      <div className="grid grid-cols-3 gap-5">
        {/* ── KPI Widget ── */}
        <div className="col-span-1 bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
            <h3 className="text-gray-900 text-[14px]">Growth KPIs</h3>
            <span className="text-[11px] text-gray-400">Live</span>
          </div>
          <div className="p-4 grid grid-cols-1 gap-3">
            <KpiCard
              label="Active campaigns"
              value="3"
              delta="+1"
              icon={Megaphone}
              color="bg-[#6366f1]"
              onClick={() => onNavigate("campaign-manager")}
            />
            <KpiCard
              label="App downloads this week"
              value="23"
              delta="+8"
              icon={Download}
              color="bg-[#6366f1]"
              onClick={() => onNavigate("referral-tracker")}
            />
            <KpiCard
              label="Active Arisan circles"
              value="8"
              delta="+2"
              icon={Users}
              color="bg-[#8b5cf6]"
              onClick={() => onNavigate("growth-phase")}
            />
            <KpiCard
              label="Ketua Arisan active"
              value="5"
              icon={Share2}
              color="bg-[#f59e0b]"
              onClick={() => onNavigate("referral-tracker")}
            />
            <KpiCard
              label="Content published this week"
              value="7"
              delta="+3"
              icon={FileText}
              color="bg-[#22c55e]"
              onClick={() => onNavigate("content-bank")}
            />
          </div>
        </div>

        {/* ── Compliance Widget ── */}
        <div className="col-span-1 bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
            <h3 className="text-gray-900 text-[14px]">Compliance Status</h3>
            <span className="text-[11px] text-[#f59e0b] bg-[#fef9c3] px-2 py-0.5 rounded-full" style={{ fontWeight: 500 }}>Action needed</span>
          </div>
          <div className="p-4 space-y-3">
            {/* OJK */}
            <div className="rounded-lg border border-[#fde68a] bg-[#fffbeb] p-3">
              <div className="flex items-start justify-between mb-1.5">
                <span className="text-[13px] text-gray-700" style={{ fontWeight: 500 }}>OJK Regulatory Sandbox</span>
                <StatusBadge status="amber" />
              </div>
              <p className="text-[12px] text-gray-500">Application submitted 14 May 2026 · Under review by OJK</p>
            </div>
            {/* PSE */}
            <div className="rounded-lg border border-[#fde68a] bg-[#fffbeb] p-3">
              <div className="flex items-start justify-between mb-1.5">
                <span className="text-[13px] text-gray-700" style={{ fontWeight: 500 }}>PSE Asing Registration</span>
                <StatusBadge status="amber" />
              </div>
              <p className="text-[12px] text-gray-500">Submitted 30 Apr 2026 · Processing at Kominfo</p>
            </div>
            {/* eKYC */}
            <div className="rounded-lg border border-[#d1fae5] bg-[#f0fdf4] p-3">
              <div className="flex items-start justify-between mb-1.5">
                <span className="text-[13px] text-gray-700" style={{ fontWeight: 500 }}>eKYC Integration (Digisign)</span>
                <StatusBadge status="green" />
              </div>
              <p className="text-[12px] text-gray-500">Sandbox environment active · Production pending OJK approval</p>
            </div>

            {/* Next action */}
            <div className="bg-[#f8fafc] rounded-lg p-3 border border-gray-200">
              <div className="flex items-center gap-2 mb-1.5">
                <Clock size={13} className="text-[#f59e0b]" />
                <span className="text-[12px] text-gray-600" style={{ fontWeight: 500 }}>Next compliance action</span>
              </div>
              <p className="text-[13px] text-gray-800">Follow up with OJK sandbox case manager</p>
              <p className="text-[11px] text-gray-400 mt-0.5">Due: 28 May 2026 · 4 days remaining</p>
            </div>

            <div className="bg-[#fef2f2] rounded-lg p-3 border border-[#fecaca]">
              <div className="flex items-center gap-2">
                <AlertTriangle size={13} className="text-[#dc2626]" />
                <span className="text-[12px] text-[#dc2626]" style={{ fontWeight: 500 }}>
                  Compliance-dependent campaigns are paused until OJK approval
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* ── Operations Widget ── */}
        <div className="col-span-1 flex flex-col gap-4">
          {/* AI Quick Launch */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="px-4 py-3 border-b border-gray-100">
              <h3 className="text-gray-900 text-[14px]">AI Quick Launch</h3>
            </div>
            <div className="p-4">
              <p className="text-[12px] text-gray-500 mb-3">Last session: Decision mode — TikTok hook strategy · 2h ago</p>
              <div className="grid grid-cols-3 gap-2 mb-3">
                {(["Analyst", "Decision", "Brainstorm"] as const).map((mode) => (
                  <button
                    key={mode}
                    onClick={() => onNavigate("ai-agent-hub", { aiMode: mode })}
                    className="flex flex-col items-center gap-1.5 p-2.5 rounded-lg border border-gray-100 hover:border-indigo-200 hover:bg-indigo-50 transition-all group"
                  >
                    <Bot size={15} className="text-gray-400 group-hover:text-indigo-500" />
                    <span className="text-[11px] text-gray-600 group-hover:text-indigo-600" style={{ fontWeight: 500 }}>{mode}</span>
                  </button>
                ))}
              </div>
              <div className="bg-[#f8fafc] rounded-lg p-3 border border-gray-100">
                <p className="text-[11px] text-gray-500 mb-0.5">Last AI decision</p>
                <p className="text-[12px] text-gray-700">"Shift TikTok content to 15s hook format — engagement data supports it"</p>
                <p className="text-[10px] text-gray-400 mt-1">Decision mode · 22 May 2026</p>
              </div>
            </div>
          </div>

          {/* Notifications Preview */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
              <h3 className="text-gray-900 text-[14px]">Alerts</h3>
              <button onClick={() => onNavigate("notifications")} className="text-[11px] text-indigo-500 hover:underline">View all</button>
            </div>
            <div className="divide-y divide-gray-50">
              {notifications.map((n, i) => (
                <div key={i} className="px-4 py-2.5 flex items-start gap-2.5">
                  <div className={`mt-0.5 w-1.5 h-1.5 rounded-full flex-shrink-0 ${
                    n.priority === "high" ? "bg-[#ef4444]" : n.priority === "medium" ? "bg-[#f59e0b]" : "bg-[#94a3b8]"
                  }`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-[12px] text-gray-700">{n.text}</p>
                    <p className="text-[10px] text-gray-400">{n.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Upcoming Content */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
              <h3 className="text-gray-900 text-[14px]">Upcoming Content</h3>
              <button onClick={() => onNavigate("content-calendar")} className="text-[11px] text-indigo-500 hover:underline">Calendar</button>
            </div>
            <div className="divide-y divide-gray-50">
              {upcomingContent.map((c, i) => (
                <div key={i} className="px-4 py-2.5">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className={`text-[10px] px-1.5 py-0.5 rounded ${platformColors[c.platform]}`}>{c.platform}</span>
                    <span className="text-[11px] text-gray-400">{c.date}</span>
                  </div>
                  <p className="text-[12px] text-gray-700 truncate">{c.title}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
