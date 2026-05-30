/**
 * MODULE: Growth Phase Tracker (M10 — Phase 1→2→3 Milestone Tracker)
 *
 * Purpose: Tracks Fleap's progress through its three growth phases and the
 * regulatory compliance milestones required to unlock each phase. Acts as the
 * strategic north star for all growth activity in the portal.
 *
 * Key sections:
 * - Phase cards: Phase 1 (OJK Beta), Phase 2 (Soft Launch), Phase 3 (Scale)
 *   each with an unlock criteria list. Active phase has indigo gradient header
 *   and animated pulse indicator. Locked phases are grayed out.
 * - Phase 1 KPI progress: % to Phase 2 unlock across 4 key metrics
 *   (app downloads, active circles, Ketua activations, NPS score)
 * - OJK Compliance tracker: 5 regulatory milestones with individual status badges
 *   (Submitted / In Review / Active / Sandbox / Not started)
 * - Milestone event log: chronological history of phase/compliance events with
 *   "Add Milestone" inline form (textarea + submit button)
 *
 * Types:
 * - RegStatus: union of all possible regulatory status strings
 * - RegMilestone: { id, label, status, updatedDate, notes? }
 * - MilestoneEvent: { id, date, event, phase: 1 | 2 | 3 }
 *
 * Animation: Uses motion/react for phase card entrance animations (staggered
 * translateY fade-in on mount).
 *
 * State:
 * - activePhase: 1 | 2 | 3 — which phase card is "active" (Phase 1 by default)
 * - milestones: RegMilestone[] — mutable compliance status list
 * - eventLog: MilestoneEvent[] — append-only event history
 * - newEvent: string — controlled input for adding a new milestone event
 *
 * Context: OJK status shown here drives the amber compliance warning in the
 * sidebar and the Phase 1 pill in the top bar. When Phase 2 criteria are met,
 * this module should surface a "Unlock Phase 2" CTA to the team.
 */
import { useState } from "react";
import { motion } from "motion/react";
import { TrendingUp, CheckCircle, Clock, AlertTriangle, Plus, Circle } from "lucide-react";

type RegStatus = "Pending" | "Submitted" | "In Review" | "Approved" | "Rejected" | "Active" | "Not started" | "Sandbox" | "Production" | "Not integrated" | "In progress";

interface RegMilestone {
  id: string;
  label: string;
  status: RegStatus;
  updatedDate: string;
  notes?: string;
}

interface MilestoneEvent {
  id: string;
  date: string;
  event: string;
  phase: 1 | 2 | 3;
}

const REG_MILESTONES: RegMilestone[] = [
  { id: "r1", label: "PSE Asing Registration", status: "Submitted", updatedDate: "2026-04-30", notes: "Processing at Kominfo. Est. 3–4 weeks." },
  { id: "r2", label: "OJK Sandbox Application", status: "In Review", updatedDate: "2026-05-14", notes: "Submitted 14 May. Case manager assigned." },
  { id: "r3", label: "OJK Sandbox Beta Launch", status: "Active", updatedDate: "2026-05-01", notes: "47 beta users onboarded." },
  { id: "r4", label: "eKYC Integration (Digisign)", status: "Sandbox", updatedDate: "2026-04-20", notes: "Sandbox active. Prod pending full OJK approval." },
  { id: "r5", label: "OJK Commercial License Path", status: "Not started", updatedDate: "—" },
];

const MILESTONE_LOG: MilestoneEvent[] = [
  { id: "m1", date: "2026-05-21", event: "Active circle count reached 8", phase: 1 },
  { id: "m2", date: "2026-05-18", event: "First TikTok video exceeded 10k views", phase: 1 },
  { id: "m3", date: "2026-05-14", event: "OJK Sandbox application submitted", phase: 1 },
  { id: "m4", date: "2026-05-10", event: "Beta user count reached 40", phase: 1 },
  { id: "m5", date: "2026-05-01", event: "OJK Sandbox beta launch — first 12 users", phase: 1 },
  { id: "m6", date: "2026-04-29", event: "Ketua Arisan program launched — Bu Sari first contact", phase: 1 },
  { id: "m7", date: "2026-04-20", event: "Digisign eKYC sandbox integration complete", phase: 1 },
  { id: "m8", date: "2026-04-01", event: "First Arisan circle completed full cycle", phase: 1 },
];

const REG_STATUS_CONFIG: Record<string, { color: string; bg: string; border: string; dot: string }> = {
  Pending:      { color: "text-slate-500",  bg: "bg-slate-50",    border: "border-slate-200",  dot: "bg-slate-400" },
  Submitted:    { color: "text-indigo-600", bg: "bg-indigo-50",   border: "border-indigo-200", dot: "bg-indigo-500" },
  "In Review":  { color: "text-amber-600",  bg: "bg-amber-50",    border: "border-amber-200",  dot: "bg-amber-500 animate-pulse" },
  Approved:     { color: "text-emerald-600",bg: "bg-emerald-50",  border: "border-emerald-200",dot: "bg-emerald-500" },
  Rejected:     { color: "text-rose-600",   bg: "bg-rose-50",     border: "border-rose-200",   dot: "bg-rose-500" },
  Active:       { color: "text-emerald-600",bg: "bg-emerald-50",  border: "border-emerald-200",dot: "bg-emerald-500" },
  "Not started":{ color: "text-slate-400",  bg: "bg-slate-50",    border: "border-slate-100",  dot: "bg-slate-300" },
  Sandbox:      { color: "text-violet-600", bg: "bg-violet-50",   border: "border-violet-200", dot: "bg-violet-500" },
  Production:   { color: "text-emerald-600",bg: "bg-emerald-50",  border: "border-emerald-200",dot: "bg-emerald-500" },
  "Not integrated":{ color: "text-slate-400",bg:"bg-slate-50",    border: "border-slate-100",  dot: "bg-slate-300" },
  "In progress":{ color: "text-indigo-600", bg: "bg-indigo-50",   border: "border-indigo-200", dot: "bg-indigo-500" },
};

interface PhaseData {
  phase: 1 | 2 | 3;
  label: string;
  milestone: string;
  focus: string;
  userTarget: number;
  circleTarget: number;
  currentUsers: number;
  currentCircles: number;
  isActive: boolean;
  dependency: string;
}

const PHASES: PhaseData[] = [
  {
    phase: 1, label: "Phase 1", milestone: "OJK Sandbox + 100 beta users",
    focus: "ICP validation · First circles · Ketua Arisan seeding · Messaging refinement",
    userTarget: 100, circleTarget: 20, currentUsers: 47, currentCircles: 8,
    isActive: true, dependency: "OJK Sandbox active",
  },
  {
    phase: 2, label: "Phase 2", milestone: "1,000 active users · 50+ circles",
    focus: "Referral loops · Ketua Arisan program · SEO · Trust signal content",
    userTarget: 1000, circleTarget: 50, currentUsers: 47, currentCircles: 8,
    isActive: false, dependency: "OJK Sandbox active",
  },
  {
    phase: 3, label: "Phase 3", milestone: "10,000 active users · OJK full license",
    focus: "Retention · Advocacy scaling · Community-led growth · Vertical expansion",
    userTarget: 10000, circleTarget: 500, currentUsers: 47, currentCircles: 8,
    isActive: false, dependency: "OJK commercial license in progress",
  },
];

function PhaseCard({ phase, index }: { phase: PhaseData; index: number }) {
  const userPct = Math.min((phase.currentUsers / phase.userTarget) * 100, 100);
  const circlePct = Math.min((phase.currentCircles / phase.circleTarget) * 100, 100);
  const isLocked = !phase.isActive && phase.phase > 1;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 120, damping: 22, delay: index * 0.1 }}
      className={`bg-white rounded-2xl border shadow-[0_2px_16px_-4px_rgba(0,0,0,0.07)] overflow-hidden ${
        phase.isActive ? "border-indigo-200 ring-1 ring-indigo-200" : "border-slate-100"
      }`}
    >
      {/* Top band */}
      <div className={`px-5 py-4 border-b ${phase.isActive ? "bg-gradient-to-r from-[#312e81] to-[#1e1b4b] border-indigo-900/30" : "bg-slate-50 border-slate-100"}`}>
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center gap-2">
            <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
              phase.isActive ? "bg-indigo-400/20 text-indigo-300" : "bg-slate-200 text-slate-500"
            }`}>
              {phase.label}
            </span>
            {phase.isActive && (
              <span className="flex items-center gap-1 text-[10px] text-indigo-400 font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse" />
                Active
              </span>
            )}
            {isLocked && (
              <span className="text-[10px] text-slate-400 font-medium">Locked</span>
            )}
          </div>
          {phase.isActive && (
            <span className="text-[11px] text-indigo-300 font-semibold">
              {Math.round(userPct)}% to Phase 2
            </span>
          )}
        </div>
        <p className={`text-[13px] font-medium ${phase.isActive ? "text-white" : "text-slate-600"}`}>
          {phase.milestone}
        </p>
        <p className={`text-[11px] mt-0.5 ${phase.isActive ? "text-indigo-300/70" : "text-slate-400"}`}>
          {phase.dependency}
        </p>
      </div>

      <div className={`p-5 ${isLocked ? "opacity-50" : ""}`}>
        {/* Focus areas */}
        <p className="text-[10px] font-semibold tracking-widest text-slate-400 uppercase mb-2">Focus areas</p>
        <div className="flex flex-wrap gap-1.5 mb-5">
          {phase.focus.split(" · ").map(f => (
            <span key={f} className="text-[11px] px-2 py-0.5 bg-slate-50 text-slate-600 border border-slate-200 rounded-lg">
              {f}
            </span>
          ))}
        </div>

        {/* Progress bars */}
        <div className="space-y-3.5">
          <div>
            <div className="flex justify-between mb-1.5">
              <span className="text-[11px] text-slate-500">Active users</span>
              <span className="text-[11px] font-semibold text-slate-800 tabular-nums">
                {phase.currentUsers.toLocaleString()} / {phase.userTarget.toLocaleString()}
              </span>
            </div>
            <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${userPct}%` }}
                transition={{ type: "spring", stiffness: 60, damping: 20, delay: index * 0.1 + 0.3 }}
                className={`h-full rounded-full ${phase.isActive ? "bg-indigo-500" : "bg-slate-300"}`}
              />
            </div>
          </div>
          <div>
            <div className="flex justify-between mb-1.5">
              <span className="text-[11px] text-slate-500">Active circles</span>
              <span className="text-[11px] font-semibold text-slate-800 tabular-nums">
                {phase.currentCircles} / {phase.circleTarget}
              </span>
            </div>
            <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${circlePct}%` }}
                transition={{ type: "spring", stiffness: 60, damping: 20, delay: index * 0.1 + 0.4 }}
                className={`h-full rounded-full ${phase.isActive ? "bg-violet-500" : "bg-slate-300"}`}
              />
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export function GrowthPhaseTracker() {
  const [showAddMilestone, setShowAddMilestone] = useState(false);

  return (
    <div className="p-6 max-w-[1400px]">
      {/* Header */}
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="text-slate-900 mb-1">Growth Phase Tracker</h1>
          <p className="text-[13px] text-slate-500">
            User milestones · Regulatory track · AI context source
          </p>
        </div>
        <button
          onClick={() => setShowAddMilestone(v => !v)}
          className="flex items-center gap-2 px-4 py-2 bg-zinc-900 text-white rounded-xl text-[13px] font-medium hover:bg-zinc-800 transition-colors active:scale-[0.98]"
        >
          <Plus size={14} />
          Log milestone
        </button>
      </div>

      {/* Phase cards — asymmetric grid */}
      <div className="grid grid-cols-[1fr_1fr_1fr] gap-4 mb-8">
        {PHASES.map((p, i) => <PhaseCard key={p.phase} phase={p} index={i} />)}
      </div>

      <div className="grid grid-cols-[1fr_360px] gap-6">
        {/* ── Regulatory milestone track ── */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-[0_2px_16px_-4px_rgba(0,0,0,0.07)] overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h3 className="text-slate-900 text-[15px] font-medium">Regulatory Milestone Track</h3>
              <p className="text-[11px] text-slate-400 mt-0.5">Manually updated · Compliance blocks campaign activation</p>
            </div>
            <AlertTriangle size={14} className="text-amber-500" />
          </div>

          <div className="p-5 space-y-3">
            {REG_MILESTONES.map((m, i) => {
              const sc = REG_STATUS_CONFIG[m.status] ?? REG_STATUS_CONFIG["Not started"];
              return (
                <motion.div
                  key={m.id}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ type: "spring", stiffness: 130, damping: 22, delay: i * 0.06 }}
                  className={`flex items-start gap-4 p-3.5 rounded-xl border ${sc.bg} ${sc.border}`}
                >
                  {/* Timeline dot */}
                  <div className="flex flex-col items-center flex-shrink-0 mt-0.5">
                    <span className={`w-2.5 h-2.5 rounded-full ${sc.dot}`} />
                    {i < REG_MILESTONES.length - 1 && (
                      <div className="w-px flex-1 bg-slate-200 mt-1.5 min-h-[16px]" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <p className="text-[13px] text-slate-800 font-medium">{m.label}</p>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium flex-shrink-0 ${sc.bg} ${sc.color} border ${sc.border}`}>
                        {m.status}
                      </span>
                    </div>
                    {m.notes && (
                      <p className="text-[11px] text-slate-500">{m.notes}</p>
                    )}
                    <p className="text-[10px] text-slate-400 mt-1">Updated {m.updatedDate}</p>
                  </div>

                  <button className="flex-shrink-0 text-[10px] text-slate-400 hover:text-slate-600 border border-slate-200 px-2 py-1 rounded-lg hover:bg-white transition-all">
                    Edit
                  </button>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* ── Milestone log ── */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-[0_2px_16px_-4px_rgba(0,0,0,0.07)] overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100">
            <h3 className="text-slate-900 text-[15px] font-medium">Milestone Log</h3>
            <p className="text-[11px] text-slate-400 mt-0.5">Key events with dates</p>
          </div>

          {/* Add milestone form */}
          {showAddMilestone && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="px-4 py-3 border-b border-slate-100 bg-slate-50 space-y-2"
            >
              <input
                placeholder="Milestone description"
                className="w-full px-3 py-2 text-[12px] border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:border-indigo-400"
              />
              <div className="flex gap-2">
                <input
                  type="date"
                  defaultValue="2026-05-24"
                  className="flex-1 px-3 py-2 text-[12px] border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-indigo-200"
                />
                <button
                  onClick={() => setShowAddMilestone(false)}
                  className="px-3 py-2 bg-zinc-900 text-white text-[12px] rounded-lg font-medium hover:bg-zinc-800 active:scale-[0.98]"
                >
                  Add
                </button>
              </div>
            </motion.div>
          )}

          <div className="overflow-y-auto max-h-[480px]">
            {MILESTONE_LOG.map((m, i) => (
              <motion.div
                key={m.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: i * 0.05 }}
                className="flex items-start gap-3 px-4 py-3 border-b border-slate-50 last:border-0 hover:bg-slate-50/50 transition-colors"
              >
                <div className="flex flex-col items-center flex-shrink-0 mt-1">
                  <CheckCircle size={13} className="text-emerald-500" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[12px] text-slate-700 leading-snug">{m.event}</p>
                  <p className="text-[10px] text-slate-400 mt-0.5 flex items-center gap-1">
                    <Clock size={9} />
                    {m.date}
                  </p>
                </div>
                <span className="text-[9px] px-1.5 py-0.5 bg-indigo-50 text-indigo-600 border border-indigo-100 rounded font-medium flex-shrink-0">
                  P{m.phase}
                </span>
              </motion.div>
            ))}
          </div>

          {/* AI context note */}
          <div className="px-4 py-3 border-t border-slate-100 bg-slate-50">
            <div className="flex items-center gap-2">
              <TrendingUp size={11} className="text-violet-500" />
              <p className="text-[11px] text-slate-500">
                Current phase &amp; regulatory status injected into every AI session
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
