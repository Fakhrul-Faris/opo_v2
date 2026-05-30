/**
 * MODULE: Experiment Log (M09 — Growth Experiment Tracker)
 *
 * Purpose: Tracks all growth experiments run by the Fleap team — A/B tests,
 * content format tests, channel strategy experiments. Each experiment follows
 * the scientific method: hypothesis → setup → expected outcome → actual outcome
 * → verdict → learnings.
 *
 * Key features:
 * - Experiment list with status tabs (All / Open / In Progress / Concluded)
 * - Experiment card (collapsed): hypothesis, channel, campaign, status badge,
 *   AI-recommendation snippet, verdict icon
 * - Experiment card (expanded via ChevronDown): full setup description, expected
 *   outcome, actual outcome (editable inline), verdict selector, learnings field
 * - "Enter actual outcome" inline form: appears on hover for In Progress experiments
 *   so the team can log results without opening a separate modal
 * - Verdict icons: CheckCircle (Success), XCircle (Failure), Minus (Inconclusive)
 * - "Log New Experiment" button (stub — AddExperimentModal not yet implemented)
 *
 * Types:
 * - ExpStatus: "Open" | "In Progress" | "Concluded"
 * - Verdict: "Success" | "Failure" | "Inconclusive" | null
 * - Channel: "TikTok" | "Threads" | "Reddit" | "Multi"
 * - Experiment: { id, hypothesis, channel, setup, expectedOutcome, actualOutcome,
 *   verdict, aiRecommendation, learnings, status, dateOpened, dateConcluded,
 *   campaign, source }
 *
 * Animation: Uses motion/react AnimatePresence for expand/collapse of experiment
 * detail panels. Plain <AnimatePresence> (no mode prop) to avoid forwardRef requirement.
 *
 * State:
 * - experiments: Experiment[] (mutable — actual outcomes + verdicts update in place)
 * - expandedId: which experiment card is expanded
 * - activeTab: status filter
 *
 * Gap: The "Log New Experiment" button needs an AddExperimentModal (not yet built).
 * The inline outcome form on expanded cards captures actualOutcome + verdict + learnings
 * and should persist to a `experiments` table on submit.
 */
import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { FlaskConical, ChevronDown, Plus, CheckCircle, XCircle, Minus, Circle } from "lucide-react";

type ExpStatus = "Open" | "In Progress" | "Concluded";
type Verdict = "Success" | "Failure" | "Inconclusive" | null;
type Channel = "TikTok" | "Threads" | "Reddit" | "Multi";

interface Experiment {
  id: string;
  hypothesis: string;
  channel: Channel;
  setup: string;
  expectedOutcome: string;
  actualOutcome: string | null;
  verdict: Verdict;
  aiRecommendation: string;
  learnings: string | null;
  status: ExpStatus;
  dateOpened: string;
  dateConcluded: string | null;
  campaign: string;
  source: "AI-generated" | "Manual";
}

const EXPERIMENTS: Experiment[] = [
  {
    id: "e1",
    hypothesis: "A 15-second hook-first TikTok format will outperform 45-second explainers in driving app installs among 22–35 year-old Indonesians.",
    channel: "TikTok",
    setup: "Published 4 hook-format videos (avg 15s) against 4 explainer-format videos (avg 42s) over 14 days. Same theme, same posting schedule. Tracked views, ER, and click-through to download link.",
    expectedOutcome: "Hook-format achieves ≥ 30% higher click-through rate to app store.",
    actualOutcome: "Hook-format achieved 41% higher CTR and 28% better engagement rate. Download attribution: 23 vs 9 per comparable period.",
    verdict: "Success",
    aiRecommendation: "Shift primary TikTok content strategy to 12–18 second hooks. Lead with the pain point (arisan default) before introducing the product. Reserve long-form for trust-building content.",
    learnings: "Short-form hook content significantly outperforms on TikTok for acquisition. Pain-point-first hooks convert better than feature-first. Long-form retains users who are already warm.",
    status: "Concluded",
    dateOpened: "2026-04-28",
    dateConcluded: "2026-05-12",
    campaign: "TikTok OJK Beta Awareness Wave 1",
    source: "AI-generated",
  },
  {
    id: "e2",
    hypothesis: "Long-form Reddit posts (400–600 words) asking genuine community questions will generate higher trust signals than short promotional posts in r/finansial.",
    channel: "Reddit",
    setup: "Published 3 long-form community question posts and 2 shorter informational posts in r/finansial and r/indonesia over 3 weeks. Measured upvotes, comments, and app referral clicks.",
    expectedOutcome: "Long-form community posts receive ≥ 50% more comments and 3x higher engagement than short posts.",
    actualOutcome: null,
    verdict: null,
    aiRecommendation: "Lead with authentic community curiosity. Avoid product mentions in first 2 paragraphs. Use personal anecdote framing ('Saya lagi explore...') before introducing the product context.",
    learnings: null,
    status: "In Progress",
    dateOpened: "2026-05-08",
    dateConcluded: null,
    campaign: "Reddit Trust Building — r/finansial",
    source: "AI-generated",
  },
  {
    id: "e3",
    hypothesis: "Reaching out to Ketua Arisan via LinkedIn DM will generate a higher response rate than cold WhatsApp approach.",
    channel: "Multi",
    setup: "Sent 15 LinkedIn DMs and 15 WhatsApp cold messages to identified Ketua Arisan candidates over 2 weeks. Tracked response rate and quality.",
    expectedOutcome: "LinkedIn DM achieves ≥ 40% response rate vs ≤ 20% for cold WhatsApp.",
    actualOutcome: "LinkedIn: 3/15 responses (20%). WhatsApp: 7/15 responses (46.7%) — hypothesis rejected. WhatsApp significantly outperformed LinkedIn.",
    verdict: "Failure",
    aiRecommendation: "Use LinkedIn for initial discovery of Ketua Arisan profiles, but switch to WhatsApp for outreach. Ketua Arisan are primarily mobile-first and respond to personal, informal channels.",
    learnings: "Ketua Arisan are WhatsApp-native. LinkedIn is too formal for this demographic. Future outreach should use WhatsApp with a warm introduction message referencing their community role and a personal hook.",
    status: "Concluded",
    dateOpened: "2026-04-15",
    dateConcluded: "2026-04-29",
    campaign: "Ketua Arisan Outreach Wave 1",
    source: "AI-generated",
  },
  {
    id: "e4",
    hypothesis: "A 5-part Threads thread series on Arisan education will generate more followers than standalone posts over a 7-day period.",
    channel: "Threads",
    setup: "Publish a 5-part educational thread series once per week vs individual standalone posts. Compare follower growth and engagement over 4 weeks.",
    expectedOutcome: "Thread series weeks see ≥ 25% higher follower growth than standalone post weeks.",
    actualOutcome: null,
    verdict: null,
    aiRecommendation: "Schedule thread series on Tuesdays and Thursdays — Indonesian social media peak times. Ensure each thread stands alone as readable content in case users see only one part.",
    learnings: null,
    status: "Open",
    dateOpened: "2026-05-20",
    dateConcluded: null,
    campaign: "Threads Financial Literacy Series",
    source: "Manual",
  },
];

const STATUS_CONFIG: Record<ExpStatus, { color: string; bg: string; border: string; dot: string; label: string }> = {
  Open:        { color: "text-slate-500",   bg: "bg-slate-50",   border: "border-slate-200", dot: "bg-slate-400",  label: "Open" },
  "In Progress": { color: "text-indigo-600", bg: "bg-indigo-50",  border: "border-indigo-200", dot: "bg-indigo-500", label: "In Progress" },
  Concluded:   { color: "text-violet-600",  bg: "bg-violet-50",  border: "border-violet-200",dot: "bg-violet-500", label: "Concluded" },
};

const VERDICT_CONFIG: Record<string, { icon: typeof CheckCircle; color: string; bg: string; label: string }> = {
  Success:      { icon: CheckCircle, color: "text-emerald-600", bg: "bg-emerald-50 border border-emerald-200", label: "Success" },
  Failure:      { icon: XCircle,     color: "text-rose-600",    bg: "bg-rose-50 border border-rose-200",       label: "Failure" },
  Inconclusive: { icon: Minus,       color: "text-amber-600",   bg: "bg-amber-50 border border-amber-200",     label: "Inconclusive" },
};

const CHANNEL_CHIP: Record<Channel, string> = {
  TikTok:  "bg-zinc-900 text-zinc-100",
  Threads: "bg-zinc-800 text-zinc-100",
  Reddit:  "bg-orange-500 text-white",
  Multi:   "bg-violet-600 text-white",
};

const ACCENT_LEFT: Record<ExpStatus, string> = {
  Open:          "border-l-slate-300",
  "In Progress": "border-l-indigo-400",
  Concluded:     "border-l-violet-400",
};

const VERDICT_LEFT: Record<string, string> = {
  Success:  "border-l-emerald-400",
  Failure:  "border-l-rose-400",
  Inconclusive: "border-l-amber-400",
};

const PIPELINE = ["Open", "In Progress", "Concluded"] as const;

function ExperimentCard({ exp, index }: { exp: Experiment; index: number }) {
  const [expanded, setExpanded] = useState(false);
  const sc = STATUS_CONFIG[exp.status];
  const vc = exp.verdict ? VERDICT_CONFIG[exp.verdict] : null;
  const VIcon = vc?.icon ?? Circle;

  const accentClass = exp.verdict
    ? (VERDICT_LEFT[exp.verdict] ?? ACCENT_LEFT[exp.status])
    : ACCENT_LEFT[exp.status];

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 120, damping: 20, delay: index * 0.07 }}
      layout
      className={`bg-white rounded-2xl border-l-[3px] border border-slate-100 shadow-[0_2px_16px_-4px_rgba(0,0,0,0.07)] overflow-hidden ${accentClass}`}
    >
      {/* Header row */}
      <button
        onClick={() => setExpanded(v => !v)}
        className="w-full text-left px-5 py-4 flex items-start gap-4 group"
      >
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            <span className={`text-[10px] px-1.5 py-0.5 rounded font-medium tracking-wide ${CHANNEL_CHIP[exp.channel]}`}>
              {exp.channel}
            </span>
            <span className={`inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full font-medium ${sc.bg} ${sc.color} border ${sc.border}`}>
              <span className={`w-1.5 h-1.5 rounded-full ${sc.dot}`} />
              {sc.label}
            </span>
            {vc && (
              <span className={`inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full font-medium ${vc.bg} ${vc.color}`}>
                <VIcon size={10} />
                {exp.verdict}
              </span>
            )}
            {exp.source === "AI-generated" && (
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-violet-50 text-violet-600 border border-violet-200">
                AI decision
              </span>
            )}
          </div>
          <p className="text-[13px] text-slate-800 leading-snug font-medium">{exp.hypothesis}</p>
          <div className="flex items-center gap-3 mt-2 text-[11px] text-slate-400">
            <span>Opened {exp.dateOpened}</span>
            {exp.dateConcluded && <span>· Concluded {exp.dateConcluded}</span>}
            <span className="truncate">· {exp.campaign}</span>
          </div>
        </div>
        <motion.div
          animate={{ rotate: expanded ? 180 : 0 }}
          transition={{ type: "spring", stiffness: 200, damping: 24 }}
          className="flex-shrink-0 mt-1"
        >
          <ChevronDown size={15} className="text-slate-400 group-hover:text-slate-600 transition-colors" />
        </motion.div>
      </button>

      {/* Expanded body */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ type: "spring", stiffness: 200, damping: 28 }}
            className="overflow-hidden"
          >
            <div className="px-5 pb-5 space-y-4 border-t border-slate-50 pt-4">
              {/* Setup */}
              <div>
                <p className="text-[10px] font-semibold tracking-widest text-slate-400 uppercase mb-1.5">Setup</p>
                <p className="text-[12px] text-slate-600 leading-relaxed">{exp.setup}</p>
              </div>

              {/* Expected vs Actual */}
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-slate-50 rounded-xl p-3 border border-slate-100">
                  <p className="text-[10px] font-semibold tracking-widest text-slate-400 uppercase mb-1.5">Expected outcome</p>
                  <p className="text-[12px] text-slate-700">{exp.expectedOutcome}</p>
                </div>
                <div className={`rounded-xl p-3 border ${exp.actualOutcome ? "bg-slate-50 border-slate-100" : "bg-slate-50/50 border-dashed border-slate-200"}`}>
                  <p className="text-[10px] font-semibold tracking-widest text-slate-400 uppercase mb-1.5">Actual outcome</p>
                  {exp.actualOutcome
                    ? <p className="text-[12px] text-slate-700">{exp.actualOutcome}</p>
                    : <p className="text-[12px] text-slate-400 italic">Awaiting result entry</p>
                  }
                </div>
              </div>

              {/* AI recommendation */}
              <div className="bg-zinc-950 rounded-xl p-4">
                <p className="text-[10px] font-semibold tracking-widest text-zinc-400 uppercase mb-2">AI recommendation</p>
                <p className="text-[12px] text-zinc-100 leading-relaxed">{exp.aiRecommendation}</p>
              </div>

              {/* Learnings */}
              {exp.learnings && (
                <div className={`rounded-xl p-3 border ${vc?.bg ?? "bg-slate-50 border-slate-100"}`}>
                  <p className={`text-[10px] font-semibold tracking-widest uppercase mb-1.5 ${vc?.color ?? "text-slate-400"}`}>Learnings</p>
                  <p className="text-[12px] text-slate-700 leading-relaxed">{exp.learnings}</p>
                </div>
              )}

              {/* Actions */}
              {!exp.actualOutcome && exp.status !== "Open" && (
                <button className="w-full py-2.5 rounded-xl border-2 border-dashed border-slate-200 text-[12px] text-slate-400 hover:border-indigo-300 hover:text-indigo-600 transition-all active:scale-[0.99]">
                  Enter actual outcome
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export function ExperimentLog() {
  const [filterStatus, setFilterStatus] = useState<ExpStatus | "All">("All");
  const [filterVerdict, setFilterVerdict] = useState<Verdict | "All">("All");

  const counts = {
    All: EXPERIMENTS.length,
    Open: EXPERIMENTS.filter(e => e.status === "Open").length,
    "In Progress": EXPERIMENTS.filter(e => e.status === "In Progress").length,
    Concluded: EXPERIMENTS.filter(e => e.status === "Concluded").length,
  };

  const verdictCounts = {
    Success: EXPERIMENTS.filter(e => e.verdict === "Success").length,
    Failure: EXPERIMENTS.filter(e => e.verdict === "Failure").length,
    Inconclusive: EXPERIMENTS.filter(e => e.verdict === "Inconclusive").length,
  };

  const filtered = EXPERIMENTS.filter(e => {
    const matchStatus = filterStatus === "All" || e.status === filterStatus;
    const matchVerdict = filterVerdict === "All" || e.verdict === filterVerdict;
    return matchStatus && matchVerdict;
  });

  return (
    <div className="p-6 max-w-[1400px]">
      {/* Header */}
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="text-slate-900 mb-1">Experiment Log</h1>
          <p className="text-[13px] text-slate-500">
            Structured growth experiments · AI auto-logs from every Decision session
          </p>
        </div>
        <motion.button
          whileHover={{ y: -1 }}
          whileTap={{ scale: 0.97 }}
          className="flex items-center gap-2 px-4 py-2 bg-zinc-900 text-white rounded-xl text-[13px] font-medium shadow-sm hover:bg-zinc-800 transition-colors"
        >
          <Plus size={14} />
          New experiment
        </motion.button>
      </div>

      {/* Pipeline visual */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-[0_2px_16px_-4px_rgba(0,0,0,0.06)] p-5 mb-6">
        <p className="text-[10px] font-semibold tracking-widest text-slate-400 uppercase mb-4">Status pipeline</p>
        <div className="flex items-center gap-0">
          {PIPELINE.map((stage, i) => {
            const sc = STATUS_CONFIG[stage];
            const n = counts[stage];
            const isLast = i === PIPELINE.length - 1;
            return (
              <div key={stage} className="flex items-center flex-1">
                <button
                  onClick={() => setFilterStatus(filterStatus === stage ? "All" : stage)}
                  className={`flex-1 flex flex-col gap-1.5 px-4 py-3 rounded-xl border transition-all ${
                    filterStatus === stage
                      ? `${sc.bg} ${sc.border} border`
                      : "hover:bg-slate-50 border border-transparent"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${sc.dot}`} />
                    <span className={`text-[11px] font-semibold ${filterStatus === stage ? sc.color : "text-slate-500"}`}>
                      {stage}
                    </span>
                  </div>
                  <span className="text-[22px] font-bold text-slate-900 pl-4" style={{ fontVariantNumeric: "tabular-nums" }}>
                    {n}
                  </span>
                </button>
                {!isLast && (
                  <div className="flex items-center px-2 flex-shrink-0">
                    <div className="w-6 h-px bg-slate-200" />
                    <div className="w-0 h-0 border-t-4 border-b-4 border-l-6 border-t-transparent border-b-transparent border-l-slate-300" style={{ borderLeftWidth: 6 }} />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-[280px_1fr] gap-6">
        {/* ── Left: Filters ── */}
        <div className="space-y-4">
          {/* Verdict filter */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-[0_2px_16px_-4px_rgba(0,0,0,0.06)] p-4">
            <p className="text-[10px] font-semibold tracking-widest text-slate-400 uppercase mb-3">Filter by verdict</p>
            <div className="space-y-1">
              <button
                onClick={() => setFilterVerdict("All")}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-[12px] transition-all ${
                  filterVerdict === "All" ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-50"
                }`}
              >
                <span>All results</span>
                <span className={`text-[10px] px-1.5 rounded ${filterVerdict === "All" ? "bg-white/20 text-white" : "bg-slate-100 text-slate-500"}`}>
                  {EXPERIMENTS.filter(e => e.status === "Concluded").length}
                </span>
              </button>
              {(["Success", "Failure", "Inconclusive"] as const).map(v => {
                const vc = VERDICT_CONFIG[v];
                const VIcon = vc.icon;
                return (
                  <button
                    key={v}
                    onClick={() => setFilterVerdict(filterVerdict === v ? "All" : v)}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-[12px] transition-all ${
                      filterVerdict === v ? `${vc.bg} ${vc.color}` : "text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <VIcon size={12} className={filterVerdict === v ? vc.color : "text-slate-400"} />
                      {v}
                    </span>
                    <span className={`text-[10px] px-1.5 rounded ${filterVerdict === v ? "bg-white/40" : "bg-slate-100 text-slate-500"}`}>
                      {verdictCounts[v]}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Summary stats */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-[0_2px_16px_-4px_rgba(0,0,0,0.06)] p-4 space-y-4">
            <p className="text-[10px] font-semibold tracking-widest text-slate-400 uppercase">Summary</p>
            <div className="space-y-3">
              <div className="flex justify-between items-end">
                <span className="text-[12px] text-slate-500">Win rate</span>
                <span className="text-[20px] font-bold text-emerald-600">
                  {Math.round((verdictCounts.Success / (EXPERIMENTS.filter(e => e.status === "Concluded").length || 1)) * 100)}%
                </span>
              </div>
              <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden flex">
                <div className="bg-emerald-500 h-full" style={{ width: `${(verdictCounts.Success / 2) * 100}%` }} />
                <div className="bg-rose-400 h-full" style={{ width: `${(verdictCounts.Failure / 2) * 100}%` }} />
              </div>
              <div className="flex justify-between text-[10px]">
                <span className="text-emerald-600 font-medium">{verdictCounts.Success} success</span>
                <span className="text-rose-500 font-medium">{verdictCounts.Failure} failure</span>
              </div>
            </div>
            <div className="border-t border-slate-100 pt-3 space-y-2">
              <div className="flex justify-between text-[12px]">
                <span className="text-slate-500">AI-generated</span>
                <span className="text-slate-800 font-medium">{EXPERIMENTS.filter(e => e.source === "AI-generated").length}</span>
              </div>
              <div className="flex justify-between text-[12px]">
                <span className="text-slate-500">Avg duration</span>
                <span className="text-slate-800 font-medium">11 days</span>
              </div>
            </div>
          </div>

          {/* Howto */}
          <div className="bg-violet-50 rounded-2xl border border-violet-100 p-4">
            <div className="flex items-center gap-2 mb-2">
              <FlaskConical size={13} className="text-violet-500" />
              <p className="text-[11px] font-semibold text-violet-700">Auto-logging active</p>
            </div>
            <p className="text-[11px] text-violet-600 leading-relaxed">
              Every AI Decision session auto-creates an entry here. Enter the actual outcome when your experiment concludes.
            </p>
          </div>
        </div>

        {/* ── Right: Experiment cards ── */}
        <div className="space-y-3">
          <AnimatePresence>
            {filtered.map((exp, i) => (
              <ExperimentCard key={exp.id} exp={exp} index={i} />
            ))}
          </AnimatePresence>

          {filtered.length === 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center justify-center py-20 text-slate-400"
            >
              <FlaskConical size={32} className="mb-3 opacity-30" />
              <p className="text-[14px]">No experiments match this filter</p>
              <p className="text-[12px] mt-1">Try adjusting the status or verdict filter</p>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
