/**
 * MODULE: Community Listening (M06 — Sentiment Analysis)
 *
 * Purpose: Monitors what the Indonesian fintech and savings communities are
 * saying about Arisan, digital savings, and trust in financial apps. Produces
 * structured analysis reports from Reddit (r/finansial, r/indonesia) and
 * TikTok comments.
 *
 * Key features:
 * - Source selector: toggle which communities to include in the next analysis run
 * - "Run Analysis" button: triggers a simulated 3-step analysis pipeline with
 *   progress bar animation (Fetching → Processing → Generating report)
 * - Report list: past analysis runs with date and source tags
 * - Report viewer: structured breakdown of selected report:
 *   - Overall sentiment score (Positive / Mixed / Neutral / Negative)
 *   - Top themes, trust barriers, Arisan pain points
 *   - Competitor signals, Ketua behavior patterns, opportunity signals
 *   - Recommended action box (indigo highlight)
 *
 * Types:
 * - AnalysisReport: { id, date, sources[], summary: { overallSentiment, sentimentScore,
 *   topThemes, trustBarriers, arisanPainPoints, competitorSignals, ketuaBehavior,
 *   opportunitySignals, recommendedAction } }
 * - sentimentScore: "Positive" | "Neutral" | "Negative" | "Mixed"
 *
 * State:
 * - selectedSources: string[] — which communities to analyze
 * - isRunning: boolean — true during simulated analysis pipeline
 * - analysisStep: 0 | 1 | 2 | 3 — progress stage
 * - reports: AnalysisReport[] — list of past reports
 * - selectedReport: AnalysisReport | null — currently viewed report
 *
 * Integration: In production, the "Run Analysis" action should call a sentiment
 * analysis pipeline (LLM + Reddit API + TikTok comment scraper) and store
 * structured results in an `analysis_reports` table.
 */
import { useState } from "react";
import { Radio, Play, CheckCircle, Clock, Tag, ChevronDown, ChevronRight } from "lucide-react";

interface AnalysisReport {
  id: string;
  date: string;
  sources: string[];
  summary: {
    overallSentiment: string;
    sentimentScore: "Positive" | "Neutral" | "Negative" | "Mixed";
    topThemes: string[];
    trustBarriers: string[];
    arisanPainPoints: string[];
    competitorSignals: string[];
    ketuaBehavior: string[];
    opportunitySignals: string[];
    recommendedAction: string;
  };
}

const MOCK_REPORTS: AnalysisReport[] = [
  {
    id: "r1",
    date: "2026-05-22 14:30",
    sources: ["r/finansial", "r/indonesia", "TikTok comments"],
    summary: {
      overallSentiment: "Cautiously positive toward digital savings tools, with significant distrust barriers rooted in past fraud experiences. Arisan as a concept is strongly valued culturally, but digital platforms face uphill trust battle.",
      sentimentScore: "Mixed",
      topThemes: [
        "Savings discipline — community members actively seeking structured saving tools",
        "Digital fraud anxiety — multiple r/finansial posts about investment scams creating halo effect distrust",
        "Gotong royong values — users express strong desire for community-based financial tools that preserve cultural meaning",
      ],
      trustBarriers: [
        "Historical fintech fraud (OJK-unlicensed platforms) creates industry-wide skepticism",
        "\"Siapa yang pegang uangnya?\" — accountability question is the #1 objection in arisan discussions",
        "Lack of visible regulatory approval signals (OJK badge) reduces credibility for new platforms",
        "Fear of group default — especially in larger circles",
      ],
      arisanPainPoints: [
        "Members disappearing after receiving their payout is the most-cited issue",
        "Manual tracking of who has paid is error-prone and creates disputes",
        "Trust limited to known social circles — hard to scale beyond family/workplace groups",
        "Ketua bears all risk — informal organizers want tools to reduce their personal liability",
      ],
      competitorSignals: [
        "No direct digital arisan competitors mentioned by name in current cycle",
        "GoPay Tabungan mentioned as adjacent trust benchmark — \"at least it's backed by Gojek\"",
        "WhatsApp groups cited as primary current solution — informal but trusted due to familiarity",
      ],
      ketuaBehavior: [
        "Ketua are already digital — using spreadsheets, WhatsApp, and bank transfers",
        "They would adopt a tool that reduces their admin burden and personal risk",
        "Trust in the Ketua is the existing distribution channel — Fleap should leverage, not replace",
        "Primary Ketua concern: what happens if the app fails? Who is responsible?",
      ],
      opportunitySignals: [
        "r/finansial users actively seeking \"arisan app\" alternatives — underserved SEO and community opportunity",
        "Several posts expressing frustration with manual tracking — feature pain point confirmed",
        "Workplace arisan communities (arisan kantor) appear to be an untapped segment",
        "YouTube financial education creators are discussing arisan — potential partnership channel",
      ],
      recommendedAction: "Create a 3-post r/finansial series answering the \"siapa yang pegang uang\" question directly. Use OJK sandbox status as a trust signal and link to an educational thread about escrow protection. This directly addresses the top trust barrier with regulatory credibility.",
    },
  },
  {
    id: "r2",
    date: "2026-05-15 11:00",
    sources: ["r/finansial", "Threads"],
    summary: {
      overallSentiment: "Moderate interest in digital savings, primarily driven by inflation concerns and desire for structured saving habits.",
      sentimentScore: "Neutral",
      topThemes: [
        "Inflation and currency concerns driving savings behavior",
        "Interest in passive income framing of savings tools",
        "Questions about POJK compliance and deposit guarantees",
      ],
      trustBarriers: [
        "LPS (Lembaga Penjamin Simpanan) coverage question — users want deposit guarantees",
        "Lack of transparency in fee structures from existing apps",
      ],
      arisanPainPoints: [
        "Currency devaluation reduces appeal of fixed-amount arisan",
        "Geographic dispersal of members making in-person coordination harder post-COVID",
      ],
      competitorSignals: [
        "Jenius mentioned positively for transparency and UI — benchmark for fintech UX expectations",
      ],
      ketuaBehavior: [
        "Ketua using Google Sheets templates found in online communities",
      ],
      opportunitySignals: [
        "Ramadan saving circles (arisan lebaran) starting to be organized now — seasonal opportunity",
      ],
      recommendedAction: "Launch a Ramadan-specific arisan circle template or campaign to capture seasonal saving behavior. Position Fleap's arisan as preparation for Lebaran savings goals.",
    },
  },
];

const SENTIMENT_COLORS = {
  Positive: { bg: "bg-[#dcfce7]", text: "text-[#16a34a]" },
  Neutral: { bg: "bg-gray-100", text: "text-gray-600" },
  Negative: { bg: "bg-[#fee2e2]", text: "text-[#dc2626]" },
  Mixed: { bg: "bg-[#fef9c3]", text: "text-[#b45309]" },
};

function ReportSection({ title, items, color = "blue" }: { title: string; items: string[]; color?: string }) {
  const [open, setOpen] = useState(true);
  return (
    <div className="border border-gray-100 rounded-lg overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-3 py-2.5 bg-gray-50 text-left hover:bg-gray-100 transition-colors"
      >
        <span className="text-[12px] text-gray-700" style={{ fontWeight: 500 }}>{title}</span>
        <ChevronDown size={13} className={`text-gray-400 transition-transform ${open ? "" : "-rotate-90"}`} />
      </button>
      {open && (
        <div className="px-3 py-2.5 space-y-1.5">
          {items.map((item, i) => (
            <div key={i} className="flex items-start gap-2">
              <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-indigo-500 flex-shrink-0" />
              <p className="text-[12px] text-gray-700">{item}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function CommunityListening() {
  const [sources, setSources] = useState<string[]>(["r/finansial", "r/indonesia", "TikTok comments"]);
  const [isRunning, setIsRunning] = useState(false);
  const [runProgress, setRunProgress] = useState(0);
  const [selectedReport, setSelectedReport] = useState<AnalysisReport>(MOCK_REPORTS[0]);
  const [taggedInsights, setTaggedInsights] = useState<Set<string>>(new Set(["Ketua bears all risk"]));

  const allSources = ["r/finansial", "r/indonesia", "r/investasi", "TikTok comments", "Threads"];

  const toggleSource = (src: string) => {
    setSources(prev => prev.includes(src) ? prev.filter(s => s !== src) : [...prev, src]);
  };

  const runAnalysis = async () => {
    setIsRunning(true);
    setRunProgress(0);
    for (let i = 0; i <= 100; i += 10) {
      await new Promise(r => setTimeout(r, 200));
      setRunProgress(i);
    }
    setIsRunning(false);
  };

  const sentiment = SENTIMENT_COLORS[selectedReport.summary.sentimentScore];

  return (
    <div className="p-6 max-w-[1400px]">
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-gray-900 mb-1">Community Listening Feed</h1>
          <p className="text-[13px] text-gray-500">On-demand signal aggregation from Indonesian online communities</p>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-5">
        {/* ── Left: Run panel + history ── */}
        <div className="col-span-1 space-y-4">
          {/* Run Analysis */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
            <h3 className="text-[14px] text-gray-900 mb-3">Run Analysis</h3>
            <p className="text-[12px] text-gray-500 mb-3">Select sources to include</p>
            <div className="space-y-2 mb-4">
              {allSources.map(src => (
                <label key={src} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={sources.includes(src)}
                    onChange={() => toggleSource(src)}
                    className="w-3.5 h-3.5 rounded"
                  />
                  <span className="text-[12px] text-gray-700">{src}</span>
                </label>
              ))}
            </div>

            {isRunning ? (
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[12px] text-gray-600">
                    {runProgress < 30 ? "Scraping sources..." :
                     runProgress < 70 ? "Processing with Claude..." :
                     "Generating report..."}
                  </span>
                  <span className="text-[12px] text-indigo-600">{runProgress}%</span>
                </div>
                <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-indigo-500 rounded-full transition-all duration-200"
                    style={{ width: `${runProgress}%` }}
                  />
                </div>
              </div>
            ) : (
              <button
                onClick={runAnalysis}
                disabled={sources.length === 0}
                className="w-full flex items-center justify-center gap-2 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-40 transition-all"
                style={{ fontWeight: 500 }}
              >
                <Play size={13} />
                <span className="text-[13px]">Run Analysis</span>
              </button>
            )}
          </div>

          {/* History */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="px-4 py-3 border-b border-gray-100">
              <h3 className="text-[14px] text-gray-900">Analysis Archive</h3>
            </div>
            <div className="divide-y divide-gray-50">
              {MOCK_REPORTS.map(report => (
                <button
                  key={report.id}
                  onClick={() => setSelectedReport(report)}
                  className={`w-full px-3 py-3 text-left hover:bg-gray-50 transition-colors ${
                    selectedReport.id === report.id ? "bg-[#eef2ff] border-l-2 border-indigo-400" : ""
                  }`}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <CheckCircle size={11} className="text-[#16a34a]" />
                    <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${SENTIMENT_COLORS[report.summary.sentimentScore].bg} ${SENTIMENT_COLORS[report.summary.sentimentScore].text}`}>
                      {report.summary.sentimentScore}
                    </span>
                  </div>
                  <p className="text-[12px] text-gray-700">{report.sources.join(", ")}</p>
                  <p className="text-[10px] text-gray-400 mt-0.5 flex items-center gap-1">
                    <Clock size={9} />{report.date}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* ── Right: Report view ── */}
        <div className="col-span-3 bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100 flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Radio size={14} className="text-indigo-500" />
                <h3 className="text-gray-900 text-[15px]">Community Analysis Report</h3>
                <span className={`text-[11px] px-2 py-0.5 rounded-full ${sentiment.bg} ${sentiment.text}`} style={{ fontWeight: 500 }}>
                  {selectedReport.summary.sentimentScore}
                </span>
              </div>
              <div className="flex items-center gap-3 text-[12px] text-gray-400">
                <span className="flex items-center gap-1"><Clock size={11} />{selectedReport.date}</span>
                <span>Sources: {selectedReport.sources.join(", ")}</span>
              </div>
            </div>
          </div>

          <div className="p-5 space-y-4 max-h-[calc(100vh-220px)] overflow-y-auto">
            {/* Overall sentiment */}
            <div className="bg-[#f8fafc] rounded-xl p-4 border border-gray-100">
              <p className="text-[12px] text-gray-500 mb-1" style={{ fontWeight: 500 }}>Overall Sentiment Assessment</p>
              <p className="text-[13px] text-gray-800 leading-relaxed">{selectedReport.summary.overallSentiment}</p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <ReportSection title="Top 3 Community Themes" items={selectedReport.summary.topThemes} />
              <ReportSection title="Trust Barriers" items={selectedReport.summary.trustBarriers} />
              <ReportSection title="Arisan Pain Points" items={selectedReport.summary.arisanPainPoints} />
              <ReportSection title="Competitor Signals" items={selectedReport.summary.competitorSignals} />
              <ReportSection title="Ketua Arisan Behavior" items={selectedReport.summary.ketuaBehavior} />
              <ReportSection title="Opportunity Signals" items={selectedReport.summary.opportunitySignals} />
            </div>

            {/* Recommended action */}
            <div className="bg-indigo-50 rounded-xl p-4 border border-indigo-200">
              <div className="flex items-center gap-2 mb-2">
                <ChevronRight size={14} className="text-indigo-600" />
                <p className="text-[12px] text-indigo-700" style={{ fontWeight: 600 }}>Recommended Action</p>
              </div>
              <p className="text-[13px] text-gray-800 leading-relaxed">{selectedReport.summary.recommendedAction}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
