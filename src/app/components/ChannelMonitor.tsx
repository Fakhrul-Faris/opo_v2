/**
 * MODULE: Channel Monitor (M05 — Social Channel Health)
 *
 * Purpose: Tracks the health and performance of Fleap's three growth channels
 * (TikTok, Threads, Reddit) with per-channel metrics, trend charts, and a
 * composite health score.
 *
 * Key features:
 * - Channel tabs: switch between TikTok / Threads / Reddit
 * - Health score (0–100) with color-coded bar and component breakdown:
 *   posting consistency, engagement quality, follower growth velocity
 * - Follower growth AreaChart (weekly data, last 7 weeks)
 * - Engagement rate LineChart (weekly trend)
 * - Top performing post snippet for the active channel
 * - "Refresh" button (simulates data sync — no real API call)
 *
 * Recharts usage:
 * - Each chart has a unique `id` prop (e.g., `area-TikTok`) to prevent SVG
 *   clip-path key collisions when multiple charts share the same page.
 * - ResponsiveContainer uses `key` tied to activeChannel to force remount
 *   when switching channels (avoids stale animation state).
 * - No explicit `key` props on <Area> or <Line> children — recharts manages these.
 *
 * State:
 * - activeChannel: "TikTok" | "Threads" | "Reddit"
 *
 * Data: Mock per-channel data with 7-week history arrays. In production, pull
 * from platform APIs (TikTok Analytics, Meta Threads API, Reddit API) and store
 * in a `channel_snapshots` table with daily granularity.
 */
import { useState } from "react";
import { RefreshCw, TrendingUp, TrendingDown, Clock } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from "recharts";

type Channel = "TikTok" | "Threads" | "Reddit";

const CHANNEL_DATA = {
  TikTok: {
    followers: 1240,
    followerGrowth: "+8.2%",
    engagementRate: 4.8,
    engagementVsBenchmark: "+1.3%",
    healthScore: 72,
    postingConsistency: 78,
    lastUpdated: "2026-05-24 09:15",
    topPost: {
      title: "Arisan digital — kenapa lebih aman?",
      views: 12400,
      engagement: "6.8%",
    },
    followerHistory: [
      { week: "W1 Apr", followers: 940 },
      { week: "W2 Apr", followers: 1020 },
      { week: "W3 Apr", followers: 1080 },
      { week: "W4 Apr", followers: 1120 },
      { week: "W1 May", followers: 1160 },
      { week: "W2 May", followers: 1195 },
      { week: "W3 May", followers: 1240 },
    ],
    engagementHistory: [
      { date: "May 1", rate: 3.2 },
      { date: "May 5", rate: 4.1 },
      { date: "May 8", rate: 3.9 },
      { date: "May 12", rate: 5.2 },
      { date: "May 15", rate: 4.6 },
      { date: "May 18", rate: 6.8 },
      { date: "May 21", rate: 5.4 },
      { date: "May 24", rate: 4.8 },
    ],
    benchmark: 3.5,
    color: "#010101",
    lightColor: "#f8f8f8",
  },
  Threads: {
    followers: 320,
    followerGrowth: "+3.4%",
    engagementRate: 2.1,
    engagementVsBenchmark: "-0.4%",
    healthScore: 55,
    postingConsistency: 60,
    lastUpdated: "2026-05-24 09:15",
    topPost: {
      title: "5 alasan arisan digital lebih aman — Thread series",
      views: 3200,
      engagement: "4.2%",
    },
    followerHistory: [
      { week: "W1 Apr", followers: 210 },
      { week: "W2 Apr", followers: 240 },
      { week: "W3 Apr", followers: 265 },
      { week: "W4 Apr", followers: 285 },
      { week: "W1 May", followers: 295 },
      { week: "W2 May", followers: 308 },
      { week: "W3 May", followers: 320 },
    ],
    engagementHistory: [
      { date: "May 1", rate: 1.8 },
      { date: "May 5", rate: 2.4 },
      { date: "May 8", rate: 1.9 },
      { date: "May 12", rate: 2.8 },
      { date: "May 15", rate: 2.2 },
      { date: "May 18", rate: 4.2 },
      { date: "May 21", rate: 2.1 },
      { date: "May 24", rate: 2.1 },
    ],
    benchmark: 2.5,
    color: "#1d1d1d",
    lightColor: "#f5f5f5",
  },
  Reddit: {
    followers: 89,
    followerGrowth: "+12.1%",
    engagementRate: 8.1,
    engagementVsBenchmark: "+2.6%",
    healthScore: 61,
    postingConsistency: 45,
    lastUpdated: "2026-05-24 09:15",
    topPost: {
      title: "r/finansial: Gimana kalian manage arisan?",
      views: 1840,
      engagement: "8.1%",
    },
    followerHistory: [
      { week: "W1 Apr", followers: 42 },
      { week: "W2 Apr", followers: 52 },
      { week: "W3 Apr", followers: 61 },
      { week: "W4 Apr", followers: 68 },
      { week: "W1 May", followers: 72 },
      { week: "W2 May", followers: 80 },
      { week: "W3 May", followers: 89 },
    ],
    engagementHistory: [
      { date: "May 1", rate: 5.2 },
      { date: "May 5", rate: 6.1 },
      { date: "May 8", rate: 7.2 },
      { date: "May 12", rate: 5.8 },
      { date: "May 15", rate: 9.1 },
      { date: "May 18", rate: 6.4 },
      { date: "May 21", rate: 8.1 },
      { date: "May 24", rate: 8.1 },
    ],
    benchmark: 5.5,
    color: "#ff4500",
    lightColor: "#fff5f0",
  },
};

function HealthScoreGauge({ score }: { score: number }) {
  const color = score >= 70 ? "#22c55e" : score >= 40 ? "#f59e0b" : "#ef4444";
  const circumference = 2 * Math.PI * 40;
  const strokeDasharray = `${(score / 100) * circumference} ${circumference}`;

  return (
    <div className="relative w-24 h-24 mx-auto">
      <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
        <circle cx="50" cy="50" r="40" fill="none" stroke="#e5e7eb" strokeWidth="8" />
        <circle
          cx="50" cy="50" r="40" fill="none"
          stroke={color} strokeWidth="8"
          strokeDasharray={strokeDasharray}
          strokeLinecap="round"
          style={{ transition: "stroke-dasharray 0.5s ease" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-xl text-gray-900" style={{ fontWeight: 700, lineHeight: 1 }}>{score}</span>
        <span className="text-[9px] text-gray-500 mt-0.5">/ 100</span>
      </div>
    </div>
  );
}

function HealthBar({ label, value, max = 100, color }: { label: string; value: number; max?: number; color: string }) {
  return (
    <div>
      <div className="flex justify-between mb-1">
        <span className="text-[11px] text-gray-500">{label}</span>
        <span className="text-[11px] text-gray-700" style={{ fontWeight: 500 }}>{value}%</span>
      </div>
      <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all"
          style={{ width: `${(value / max) * 100}%`, backgroundColor: color }}
        />
      </div>
    </div>
  );
}

export function ChannelMonitor() {
  const [activeChannel, setActiveChannel] = useState<Channel>("TikTok");
  const [syncing, setSyncing] = useState(false);

  const data = CHANNEL_DATA[activeChannel];

  const handleSync = async () => {
    setSyncing(true);
    await new Promise(r => setTimeout(r, 1500));
    setSyncing(false);
  };

  const scoreColor = data.healthScore >= 70 ? "#22c55e" : data.healthScore >= 40 ? "#f59e0b" : "#ef4444";
  const scoreLabel = data.healthScore >= 70 ? "Healthy" : data.healthScore >= 40 ? "Needs attention" : "At risk";

  const channelBg: Record<Channel, string> = {
    TikTok: "bg-[#010101] text-white",
    Threads: "bg-[#1d1d1d] text-white",
    Reddit: "bg-[#ff4500] text-white",
  };

  return (
    <div className="p-6 max-w-[1400px]">
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-gray-900 mb-1">Channel Monitor</h1>
          <p className="text-[13px] text-gray-500">TikTok · Threads · Reddit — performance health</p>
        </div>
        <button
          onClick={handleSync}
          disabled={syncing}
          className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-50 transition-all"
          style={{ fontWeight: 500 }}
        >
          <RefreshCw size={14} className={syncing ? "animate-spin" : ""} />
          <span className="text-[13px]">{syncing ? "Syncing..." : "Sync Now"}</span>
        </button>
      </div>

      {/* Channel tabs */}
      <div className="flex gap-3 mb-5">
        {(["TikTok", "Threads", "Reddit"] as Channel[]).map(ch => {
          const d = CHANNEL_DATA[ch];
          const scoreC = d.healthScore >= 70 ? "#22c55e" : d.healthScore >= 40 ? "#f59e0b" : "#ef4444";
          return (
            <button
              key={ch}
              onClick={() => setActiveChannel(ch)}
              className={`flex-1 bg-white rounded-xl border p-3 text-left transition-all ${
                activeChannel === ch ? "border-indigo-400 shadow-md" : "border-gray-100 shadow-sm hover:shadow-md"
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className={`text-[10px] px-1.5 py-0.5 rounded ${channelBg[ch]}`}>{ch}</span>
                <span className="text-[12px]" style={{ color: scoreC, fontWeight: 600 }}>{d.healthScore}</span>
              </div>
              <p className="text-[14px] text-gray-900" style={{ fontWeight: 600 }}>
                {ch === "Reddit" ? d.followers + " karma" : d.followers.toLocaleString()}
              </p>
              <p className="text-[11px] text-gray-400">{ch === "Reddit" ? "community members" : "followers"}</p>
            </button>
          );
        })}
      </div>

      {/* Main channel view */}
      <div className="grid grid-cols-3 gap-5">
        {/* Health Score + breakdown */}
        <div className="col-span-1 bg-white rounded-xl border border-gray-100 shadow-sm p-4">
          <h3 className="text-[14px] text-gray-900 mb-4">Channel Health Score</h3>
          <HealthScoreGauge score={data.healthScore} />
          <div className="text-center mb-4">
            <span className="text-[12px] px-2 py-0.5 rounded-full" style={{ backgroundColor: `${scoreColor}20`, color: scoreColor, fontWeight: 500 }}>
              {scoreLabel}
            </span>
          </div>
          <div className="space-y-3">
            <HealthBar label="Engagement vs benchmark (×40)" value={Math.round(data.engagementRate / 10 * 40)} color="#6366f1" />
            <HealthBar label="Follower growth rate (×30)" value={Math.round(parseFloat(data.followerGrowth) * 30 / 15)} color="#8b5cf6" />
            <HealthBar label="Posting consistency (×30)" value={data.postingConsistency} color="#f59e0b" />
          </div>

          <div className="mt-4 border-t border-gray-100 pt-3 space-y-2">
            <div className="flex justify-between text-[12px]">
              <span className="text-gray-500">Engagement rate</span>
              <span className="text-gray-800" style={{ fontWeight: 500 }}>{data.engagementRate}%</span>
            </div>
            <div className="flex justify-between text-[12px]">
              <span className="text-gray-500">vs benchmark ({data.benchmark}%)</span>
              <span className={data.engagementVsBenchmark.startsWith("+") ? "text-[#16a34a]" : "text-[#dc2626]"} style={{ fontWeight: 500 }}>
                {data.engagementVsBenchmark}
              </span>
            </div>
            <div className="flex justify-between text-[12px]">
              <span className="text-gray-500">Follower growth (WoW)</span>
              <span className="text-[#16a34a]" style={{ fontWeight: 500 }}>{data.followerGrowth}</span>
            </div>
          </div>

          <div className="mt-3 flex items-center gap-1 text-[10px] text-gray-400">
            <Clock size={10} />
            Last synced: {data.lastUpdated}
          </div>
        </div>

        {/* Charts */}
        <div className="col-span-2 space-y-4">
          {/* Follower growth chart */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-[14px] text-gray-900">Follower Growth</h3>
              <div className="flex items-center gap-1 text-[12px] text-[#16a34a]">
                <TrendingUp size={13} />
                {data.followerGrowth} this week
              </div>
            </div>
            <ResponsiveContainer key={`foll-${activeChannel}`} width="100%" height={160}>
              <AreaChart id={`area-${activeChannel}`} data={data.followerHistory}>
                <defs>
                  <linearGradient id={`follGrad-${activeChannel}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="week" tick={{ fontSize: 10, fill: "#9ca3af" }} />
                <YAxis tick={{ fontSize: 10, fill: "#9ca3af" }} />
                <Tooltip
                  contentStyle={{ fontSize: 12, border: "1px solid #e5e7eb", borderRadius: 8 }}
                  formatter={(v: any) => [v.toLocaleString(), "Followers"]}
                />
                <Area type="monotone" dataKey="followers" stroke="#6366f1" fill={`url(#follGrad-${activeChannel})`} strokeWidth={2} dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Engagement trend */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-[14px] text-gray-900">Engagement Rate — Last 30 Days</h3>
              <div className="flex items-center gap-3 text-[11px]">
                <span className="flex items-center gap-1 text-indigo-500"><span className="w-3 h-0.5 bg-indigo-500 inline-block" /> Actual</span>
                <span className="flex items-center gap-1 text-[#f59e0b]"><span className="w-3 h-0.5 bg-[#f59e0b] inline-block border-dashed" /> Benchmark</span>
              </div>
            </div>
            <ResponsiveContainer key={`eng-${activeChannel}`} width="100%" height={140}>
              <LineChart id={`line-${activeChannel}`} data={data.engagementHistory.map(d => ({ ...d, benchmark: data.benchmark }))}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: "#9ca3af" }} />
                <YAxis tick={{ fontSize: 10, fill: "#9ca3af" }} domain={[0, "dataMax + 2"]} unit="%" />
                <Tooltip
                  contentStyle={{ fontSize: 12, border: "1px solid #e5e7eb", borderRadius: 8 }}
                  formatter={(v: any, name: string) => [`${v}%`, name === "rate" ? "Engagement" : "Benchmark"]}
                />
                <Line type="monotone" dataKey="rate" stroke="#6366f1" strokeWidth={2} dot={{ r: 3, fill: "#6366f1" }} name="rate" />
                <Line type="monotone" dataKey="benchmark" stroke="#f59e0b" strokeWidth={1.5} strokeDasharray="4 4" dot={false} name="benchmark" />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Top post */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
            <h3 className="text-[14px] text-gray-900 mb-3">Top Performing Post This Period</h3>
            <div className="flex items-start justify-between gap-4 bg-[#f8fafc] rounded-lg p-3">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1.5">
                  <span className={`text-[10px] px-1.5 py-0.5 rounded ${channelBg[activeChannel]}`}>{activeChannel}</span>
                  <TrendingUp size={12} className="text-[#16a34a]" />
                </div>
                <p className="text-[13px] text-gray-800">{data.topPost.title}</p>
              </div>
              <div className="text-right flex-shrink-0">
                <div className="text-[14px] text-gray-900" style={{ fontWeight: 600 }}>{data.topPost.engagement}</div>
                <div className="text-[11px] text-gray-400">engagement</div>
                <div className="text-[14px] text-gray-700 mt-1" style={{ fontWeight: 600 }}>
                  {Number(data.topPost.views).toLocaleString()}
                </div>
                <div className="text-[11px] text-gray-400">views</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
