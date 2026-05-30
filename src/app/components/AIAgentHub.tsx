/**
 * MODULE: AI Agent Hub (M11 — Conversational AI Analyst)
 *
 * Purpose: An internal AI assistant pre-loaded with Fleap's growth context.
 * The team uses it to query data, get recommendations, and brainstorm ideas
 * without switching tools. Three distinct conversation modes shape the AI's
 * response style and toolset.
 *
 * Agent modes:
 * - Analyst: Data retrieval and metric summaries. Uses tools: search_content_bank,
 *   fetch_channel_metrics, load_experiment_log, query_competitor_data.
 * - Decision: Recommendation generation based on current growth data. Produces
 *   structured recommendations with rationale and confidence score.
 * - Brainstorm: Creative ideation for content angles, campaign concepts, and
 *   community engagement strategies. Output is exploratory, not prescriptive.
 *
 * Key features:
 * - Mode selector tabs: Analyst / Decision / Brainstorm (with color-coded icons)
 * - Chat interface: scrollable message history, user message bubble (right),
 *   assistant bubble (left) with indigo avatar
 * - Tool call display: collapsible "tool used" chips shown inline in assistant
 *   messages when the agent queries internal data sources
 * - Suggested prompts: context-aware starter questions for each mode
 * - Past sessions sidebar: recent conversation titles with mode and message count
 * - Auto-scroll: chat window scrolls to bottom on new message
 * - Export session: downloads the conversation as a text file (stub)
 *
 * Types:
 * - AgentMode: "Analyst" | "Decision" | "Brainstorm"
 * - Message: { id, role: "user"|"assistant", content, toolCalls?, timestamp }
 * - ToolCall: { fn, summary } — visible to the user as "Agent used: X"
 * - Session: past conversation record
 *
 * State:
 * - mode: current agent mode (can be pre-set via onNavigate opts from CommandCenter)
 * - messages: Message[] — current conversation
 * - input: string — controlled textarea value
 * - isThinking: boolean — shows typing indicator while mock response generates
 *
 * Integration: Mock responses simulate a real AI agent. In production, replace
 * the mock generation in handleSend() with a streaming API call to Claude claude-sonnet-4-6
 * with a system prompt containing Fleap's current growth context (phase, OJK status,
 * top content themes, channel health scores).
 */
import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Bot, Send, Database, Search, FileText, Lightbulb, ChevronRight, Clock, Download } from "lucide-react";

type AgentMode = "Analyst" | "Decision" | "Brainstorm";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  toolCalls?: ToolCall[];
  timestamp: string;
}

interface ToolCall {
  fn: string;
  summary: string;
}

interface Session {
  id: string;
  mode: AgentMode;
  title: string;
  preview: string;
  date: string;
  messageCount: number;
}

const PAST_SESSIONS: Session[] = [
  { id: "s1", mode: "Decision", title: "TikTok hook format strategy", preview: "Recommendation: shift to 15s hook-first format based on CTR data", date: "2026-05-22", messageCount: 6 },
  { id: "s2", mode: "Analyst", title: "Channel performance deep-dive", preview: "TikTok ER at 4.8% — above benchmark. Reddit growth anomaly flagged.", date: "2026-05-20", messageCount: 8 },
  { id: "s3", mode: "Brainstorm", title: "Ketua Arisan acquisition ideas", preview: "Top candidate: WhatsApp broadcast to informal network leaders via existing Ketua referrals", date: "2026-05-18", messageCount: 12 },
];

const MODE_CONFIG: Record<AgentMode, { color: string; bg: string; border: string; description: string }> = {
  Analyst:   { color: "text-indigo-600", bg: "bg-indigo-50", border: "border-indigo-200",description: "Interprets data, flags anomalies, ends with an open question" },
  Decision:  { color: "text-violet-600", bg: "bg-violet-50", border: "border-violet-200",description: "States recommendation first, shows reasoning, names the tradeoff" },
  Brainstorm:{ color: "text-amber-600",  bg: "bg-amber-50",  border: "border-amber-200", description: "Restates constraints, generates 5 ideas, defends its top pick" },
};

const TOOL_ICONS: Record<string, typeof Database> = {
  "query_metrics":          Database,
  "retrieve_decisions":     Search,
  "retrieve_experiments":   FileText,
  "get_phase_context":      ChevronRight,
  "retrieve_content":       FileText,
  "get_community_reports":  Search,
  "get_competitor_data":    Search,
  "get_ketua_arisan_summary": Database,
  "log_decision":           FileText,
};

const MOCK_CONTEXT = {
  phase: "Phase 1",
  activeUsers: 47,
  circles: 8,
  ojkStatus: "Sandbox — In Review",
  activeCampaigns: 3,
  tiktokHealth: 72,
  threadsHealth: 55,
  redditHealth: 61,
  lastCommunityReport: "2026-05-22",
};

function getMockResponse(mode: AgentMode, prompt: string): { content: string; toolCalls: ToolCall[] } {
  const lp = prompt.toLowerCase();

  if (mode === "Analyst") {
    return {
      toolCalls: [
        { fn: "get_phase_context", summary: "Phase 1 · 47 users · 8 circles · OJK In Review" },
        { fn: "query_metrics", summary: "TikTok ER: 4.8% · Threads ER: 2.1% · Reddit ER: 8.1%" },
      ],
      content: `**Data retrieved** — Phase 1, 47 active users, 8 circles, OJK Sandbox In Review.

**What this means for Fleap right now:**
At 47/100 beta users, you are 47% toward the Phase 1 threshold. The pace is sustainable but not accelerating. Ketua Arisan referrals are the primary driver — link-based referrals are secondary.

**Anomaly to flag:** Reddit engagement rate (8.1%) is significantly outperforming both TikTok (4.8%) and Threads (2.1%) on a per-post basis, despite the smallest audience. This suggests high-intent, trust-seeking users are discovering you via Reddit community posts — a quality signal worth tracking more carefully.

**Compliance note:** OJK Sandbox is In Review. This state does not block acquisition but does block any compliance-dependent campaign activation.

**Open question:** Are the 47 beta users converting to circle creation at the rate you expected — and if not, is the blocker trust, UX, or social network reach?`,
    };
  }

  if (mode === "Decision") {
    return {
      toolCalls: [
        { fn: "get_phase_context", summary: "Phase 1 · OJK In Review" },
        { fn: "retrieve_experiments", summary: "Found 2 relevant past experiments: TikTok hook test (Success), Ketua LinkedIn outreach (Failure)" },
        { fn: "retrieve_decisions", summary: "No prior decisions on this exact topic" },
      ],
      content: `**Recommendation: Double down on Ketua Arisan outreach via WhatsApp — this is the highest-leverage action in Phase 1.**

**Reasoning chain:**
The experiment log shows Ketua LinkedIn outreach failed (20% response) while WhatsApp achieved 46.7%. Current active Ketua (Bu Sari, Bu Fitri, Pak Dimas) have collectively brought in 6 of your 8 circles. Link-based referrals from TikTok and Reddit are producing downloads but low circle creation rates.

**The data:** Ketua-sourced users have an 89% activation rate vs an estimated 35–40% for link-based users. Each active Ketua is worth approximately 5–10 organic circles over the next 3 months.

**Tradeoff:** This is relationship-intensive and doesn't scale algorithmically. It also creates dependency on individual leaders. If Bu Sari goes inactive, you lose her network.

**Strongest counter-argument:** TikTok is building awareness at scale. Abandoning content momentum to focus on Ketua could leave you without brand recognition when OJK approval comes and you need to scale fast.

**What would change my recommendation:** If TikTok-sourced users start creating circles at >30% rate (current est. <15%), shift balance toward content. Watch that metric weekly.`,
    };
  }

  return {
    toolCalls: [
      { fn: "get_phase_context", summary: "Phase 1 · OJK Sandbox In Review · Organic-first" },
      { fn: "get_community_reports", summary: "Latest report: Trust barriers = #1 objection. Ketua Arisan = high-trust distribution." },
    ],
    content: `**Constraints first:**
- Phase 1: 47 users, validation mode — no paid ads, organic only
- OJK Sandbox In Review — cannot make commercial claims
- Indonesia-specific: gotong royong framing, WhatsApp-native audience
- Budget: near-zero

**5 ideas:**

**1. Ketua Arisan referral chain** *(score: 3/3)* — Each active Ketua invites 2 other Ketua they know personally. Warm intro dramatically increases response rate. Uses existing trust networks.

**2. Arisan kantor (workplace Arisan) pilot** *(score: 2/3)* — Target HR or admin staff at SMEs to run an arisan for employees. B2B2C angle, structured group, high activation likelihood.

**3. Reddit AMA on digital arisan safety** *(score: 2/3)* — Post a transparent AMA in r/finansial explaining how Fleap's escrow works. Generates trust content that persists as SEO and community signal.

**4. Ramadan savings circle campaign** *(score: 2/3)* — Position a circle specifically for Lebaran savings. Seasonally relevant, cultural hook, clear end goal for members.

**5. Ketua Arisan "lite starter kit"** *(score: 3/3)* — Give Ketua a PDF + WhatsApp template explaining Fleap to their group, with a personal referral link. Reduces their effort to zero.

**My top pick: Option 1 — Ketua referral chain.** This costs nothing, leverages existing trust, and each successful referral compounds. The experiment log already proves WhatsApp outreach works. Scaling from 5 to 15 Ketua would put you at 120+ beta users within 3 weeks.

**What's your objection?**`,
  };
}

function ToolCallBadge({ call }: { call: ToolCall }) {
  const Icon = TOOL_ICONS[call.fn] ?? Database;
  return (
    <div className="flex items-center gap-2 px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-[11px] text-slate-500">
      <Icon size={11} className="text-slate-400 flex-shrink-0" />
      <span className="font-mono text-[10px] text-slate-500">{call.fn}()</span>
      <span className="text-slate-400">→</span>
      <span className="text-slate-600 truncate">{call.summary}</span>
    </div>
  );
}

function MessageBubble({ msg }: { msg: Message }) {
  const isUser = msg.role === "user";
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 200, damping: 26 }}
      className={`flex gap-3 ${isUser ? "flex-row-reverse" : "flex-row"}`}
    >
      {/* Avatar */}
      <div className={`w-7 h-7 rounded-xl flex items-center justify-center flex-shrink-0 ${
        isUser ? "bg-zinc-900" : "bg-gradient-to-br from-indigo-500 to-violet-600"
      }`}>
        {isUser
          ? <span className="text-white text-[10px] font-bold">F</span>
          : <Bot size={13} className="text-white" />
        }
      </div>

      <div className={`flex-1 max-w-[85%] space-y-2 ${isUser ? "items-end" : "items-start"} flex flex-col`}>
        {/* Tool calls */}
        {msg.toolCalls && msg.toolCalls.length > 0 && (
          <div className="space-y-1.5 w-full">
            {msg.toolCalls.map((tc, i) => <ToolCallBadge key={i} call={tc} />)}
          </div>
        )}

        {/* Message content */}
        <div className={`px-4 py-3 rounded-2xl text-[13px] leading-relaxed ${
          isUser
            ? "bg-zinc-900 text-white rounded-tr-sm"
            : "bg-white border border-slate-100 shadow-sm text-slate-800 rounded-tl-sm"
        }`}>
          {msg.content.split("\n").map((line, i) => {
            if (line.startsWith("**") && line.endsWith("**")) {
              return <p key={i} className={`font-semibold mb-1 ${isUser ? "text-white" : "text-slate-900"}`}>{line.replace(/\*\*/g, "")}</p>;
            }
            if (line.startsWith("**") && line.includes("**")) {
              const parts = line.split(/\*\*(.*?)\*\*/g);
              return (
                <p key={i} className="mb-1">
                  {parts.map((p, j) => j % 2 === 1 ? <strong key={j}>{p}</strong> : p)}
                </p>
              );
            }
            if (line === "") return <div key={i} className="h-2" />;
            return <p key={i} className="mb-0.5">{line}</p>;
          })}
        </div>
        <p className={`text-[10px] text-slate-400 ${isUser ? "text-right" : ""}`}>{msg.timestamp}</p>
      </div>
    </motion.div>
  );
}

interface Props {
  initialMode?: AgentMode;
}

export function AIAgentHub({ initialMode = "Analyst" }: Props) {
  const [mode, setMode] = useState<AgentMode>(initialMode);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isThinking, setIsThinking] = useState(false);
  const [sessionStarted, setSessionStarted] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isThinking]);

  const startSession = () => {
    const welcome: Message = {
      id: "w1",
      role: "assistant",
      content: `${mode} mode active. Fleap context loaded — Phase 1, 47 users, 8 circles, OJK Sandbox In Review.\n\n${
        mode === "Analyst"
          ? "Ask me anything about Fleap's current performance. I'll pull live data before interpreting it."
          : mode === "Decision"
          ? "Give me a decision to make. I'll state my recommendation in the first sentence — no hedging."
          : "What should we brainstorm? I'll restate constraints first, then generate 5 ideas and defend my top pick."
      }`,
      toolCalls: [{ fn: "get_phase_context", summary: "Phase 1 · 47 users · 8 circles · OJK In Review · 3 active campaigns" }],
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };
    setMessages([welcome]);
    setSessionStarted(true);
  };

  const sendMessage = async () => {
    if (!input.trim() || isThinking) return;
    const userMsg: Message = {
      id: `u${Date.now()}`,
      role: "user",
      content: input,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };
    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setIsThinking(true);

    await new Promise(r => setTimeout(r, 1600 + Math.random() * 800));

    const { content, toolCalls } = getMockResponse(mode, input);
    const assistantMsg: Message = {
      id: `a${Date.now()}`,
      role: "assistant",
      content,
      toolCalls,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };
    setMessages(prev => [...prev, assistantMsg]);
    setIsThinking(false);
  };

  const mc = MODE_CONFIG[mode];

  return (
    <div className="flex h-[calc(100vh-0px)] max-w-[1400px] p-6 gap-5">
      {/* ── Left: Session history + context ── */}
      <div className="w-[260px] flex-shrink-0 flex flex-col gap-4">
        {/* Context panel */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-[0_2px_16px_-4px_rgba(0,0,0,0.07)] p-4">
          <p className="text-[10px] font-semibold tracking-widest text-slate-400 uppercase mb-3">Agent context</p>
          <div className="space-y-2">
            {[
              ["Phase", "Phase 1 — active"],
              ["Active users", "47 / 100"],
              ["OJK status", "Sandbox In Review"],
              ["Active campaigns", "3"],
              ["TikTok health", "72 / 100"],
              ["Threads health", "55 / 100"],
              ["Reddit health", "61 / 100"],
              ["Last community report", "2026-05-22"],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between text-[11px]">
                <span className="text-slate-400">{k}</span>
                <span className="text-slate-700 font-medium">{v}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Past sessions */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-[0_2px_16px_-4px_rgba(0,0,0,0.07)] overflow-hidden flex-1">
          <div className="px-4 py-3 border-b border-slate-100">
            <p className="text-[13px] text-slate-800 font-medium">Session history</p>
          </div>
          <div className="divide-y divide-slate-50">
            {PAST_SESSIONS.map(s => {
              const smc = MODE_CONFIG[s.mode];
              return (
                <button key={s.id} className="w-full px-3 py-3 text-left hover:bg-slate-50 transition-colors">
                  <div className="flex items-center gap-1.5 mb-1">
                    <span className={`text-[9px] px-1.5 py-0.5 rounded-full font-semibold ${smc.bg} ${smc.color} border ${smc.border}`}>
                      {s.mode}
                    </span>
                    <span className="text-[10px] text-slate-400">{s.date}</span>
                  </div>
                  <p className="text-[12px] text-slate-700 font-medium leading-snug">{s.title}</p>
                  <p className="text-[10px] text-slate-400 mt-0.5 line-clamp-2">{s.preview}</p>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* ── Right: Chat area ── */}
      <div className="flex-1 flex flex-col bg-white rounded-2xl border border-slate-100 shadow-[0_2px_16px_-4px_rgba(0,0,0,0.07)] overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center">
              <Bot size={15} className="text-white" />
            </div>
            <div>
              <p className="text-[14px] text-slate-900 font-medium">Opo Agent</p>
              <p className="text-[11px] text-slate-400">claude-sonnet-4-6 · Fleap context injected</p>
            </div>
          </div>

          {/* Mode selector */}
          <div className="flex gap-1 bg-slate-50 rounded-xl border border-slate-200 p-1">
            {(["Analyst", "Decision", "Brainstorm"] as AgentMode[]).map(m => {
              const mc2 = MODE_CONFIG[m];
              return (
                <button
                  key={m}
                  onClick={() => { setMode(m); setMessages([]); setSessionStarted(false); }}
                  className={`px-3 py-1.5 rounded-lg text-[12px] font-medium transition-all ${
                    mode === m
                      ? `${mc2.bg} ${mc2.color} border ${mc2.border} shadow-sm`
                      : "text-slate-500 hover:text-slate-700"
                  }`}
                >
                  {m}
                </button>
              );
            })}
          </div>

          <button className="flex items-center gap-1.5 text-[12px] text-slate-400 hover:text-slate-600 transition-colors">
            <Download size={13} />
            Export
          </button>
        </div>

        {/* Mode description */}
        <div className={`px-5 py-2.5 border-b flex items-center gap-2 text-[11px] flex-shrink-0 ${mc.bg} ${mc.border} border-b`}>
          <Lightbulb size={11} className={mc.color} />
          <span className={mc.color}>{mc.description}</span>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5">
          {!sessionStarted ? (
            <div className="flex flex-col items-center justify-center h-full gap-5 text-center">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-lg">
                <Bot size={28} className="text-white" />
              </div>
              <div>
                <p className="text-slate-800 font-medium text-[16px] mb-1">{mode} mode</p>
                <p className="text-slate-400 text-[13px] max-w-[340px]">{mc.description}.</p>
              </div>
              <motion.button
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.97 }}
                onClick={startSession}
                className={`px-6 py-2.5 rounded-xl font-medium text-[13px] border shadow-sm ${mc.bg} ${mc.color} ${mc.border}`}
              >
                Start {mode} session
              </motion.button>
            </div>
          ) : (
            <>
              <AnimatePresence>
                {messages.map(msg => <MessageBubble key={msg.id} msg={msg} />)}
              </AnimatePresence>

              {isThinking && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex gap-3"
                >
                  <div className="w-7 h-7 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center flex-shrink-0">
                    <Bot size={13} className="text-white" />
                  </div>
                  <div className="bg-white border border-slate-100 shadow-sm rounded-2xl rounded-tl-sm px-4 py-3 flex items-center gap-2">
                    <span className="text-[12px] text-slate-400">Pulling context</span>
                    <div className="flex gap-1">
                      {[0, 1, 2].map(i => (
                        <motion.span
                          key={i}
                          animate={{ opacity: [0.3, 1, 0.3] }}
                          transition={{ repeat: Infinity, duration: 1, delay: i * 0.2 }}
                          className="w-1.5 h-1.5 rounded-full bg-slate-400 inline-block"
                        />
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}
              <div ref={bottomRef} />
            </>
          )}
        </div>

        {/* Input */}
        {sessionStarted && (
          <div className="px-4 py-3 border-t border-slate-100 flex-shrink-0">
            <div className="flex gap-2 items-end">
              <textarea
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
                placeholder={
                  mode === "Analyst" ? "Ask about channel performance, campaign results, user growth..."
                  : mode === "Decision" ? "What should I decide? e.g. 'Should I focus on TikTok or Reddit next week?'"
                  : "What should we brainstorm? e.g. 'New Ketua Arisan acquisition tactics'"
                }
                rows={2}
                disabled={isThinking}
                className="flex-1 px-4 py-2.5 border border-slate-200 rounded-xl text-[13px] resize-none focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:border-indigo-400 disabled:opacity-50 placeholder:text-slate-400"
              />
              <motion.button
                onClick={sendMessage}
                disabled={!input.trim() || isThinking}
                whileTap={{ scale: 0.94 }}
                className="h-10 w-10 rounded-xl bg-zinc-900 text-white flex items-center justify-center disabled:opacity-40 hover:bg-zinc-800 transition-colors flex-shrink-0"
              >
                <Send size={15} />
              </motion.button>
            </div>
            <p className="text-[10px] text-slate-400 mt-1.5 ml-1">Enter to send · Shift+Enter for newline · Responses are mocked</p>
          </div>
        )}
      </div>
    </div>
  );
}
