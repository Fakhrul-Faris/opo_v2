import { useState } from "react";
import { Sidebar } from "./components/Sidebar";
import { CommandCenter } from "./components/CommandCenter";
import { CampaignManager } from "./components/CampaignManager";
import { ContentBank } from "./components/ContentBank";
import { ContentCalendar } from "./components/ContentCalendar";
import { ContentGenerator } from "./components/ContentGenerator";
import { ChannelMonitor } from "./components/ChannelMonitor";
import { CommunityListening } from "./components/CommunityListening";
import { CompetitorIntelligence } from "./components/CompetitorIntelligence";
import { ReferralTracker } from "./components/ReferralTracker";
import { ExperimentLog } from "./components/ExperimentLog";
import { GrowthPhaseTracker } from "./components/GrowthPhaseTracker";
import { AIAgentHub } from "./components/AIAgentHub";
import { NotificationCenter } from "./components/NotificationCenter";

export type ModuleId =
  | "command-center"
  | "campaign-manager"
  | "content-bank"
  | "content-calendar"
  | "content-generator"
  | "channel-monitor"
  | "community-listening"
  | "competitor-intelligence"
  | "referral-tracker"
  | "experiment-log"
  | "growth-phase"
  | "ai-agent-hub"
  | "notifications";

const MODULE_TITLES: Record<ModuleId, string> = {
  "command-center":         "Command Center",
  "campaign-manager":       "Campaigns",
  "content-bank":           "Content Bank",
  "content-calendar":       "Content Calendar",
  "content-generator":      "Content Generator",
  "channel-monitor":        "Channel Monitor",
  "community-listening":    "Community Listening",
  "competitor-intelligence":"Competitor Intelligence",
  "referral-tracker":       "Referral & Ketua Arisan",
  "experiment-log":         "Experiment Log",
  "growth-phase":           "Growth Phase Tracker",
  "ai-agent-hub":           "AI Agent Hub",
  "notifications":          "Notifications",
};

export default function App() {
  const [activeModule, setActiveModule] = useState<ModuleId>("command-center");
  const [unreadCount] = useState(4);
  const [aiMode, setAiMode] = useState<"Analyst" | "Decision" | "Brainstorm">("Analyst");

  const handleNavigate = (module: ModuleId, opts?: { aiMode?: typeof aiMode }) => {
    setActiveModule(module);
    if (opts?.aiMode) setAiMode(opts.aiMode);
  };

  const renderModule = () => {
    switch (activeModule) {
      case "command-center":          return <CommandCenter onNavigate={handleNavigate} />;
      case "campaign-manager":        return <CampaignManager />;
      case "content-bank":            return <ContentBank />;
      case "content-calendar":        return <ContentCalendar onNavigate={handleNavigate} />;
      case "content-generator":       return <ContentGenerator />;
      case "channel-monitor":         return <ChannelMonitor />;
      case "community-listening":     return <CommunityListening />;
      case "competitor-intelligence": return <CompetitorIntelligence />;
      case "referral-tracker":        return <ReferralTracker />;
      case "experiment-log":          return <ExperimentLog />;
      case "growth-phase":            return <GrowthPhaseTracker />;
      case "ai-agent-hub":            return <AIAgentHub initialMode={aiMode} />;
      case "notifications":           return <NotificationCenter />;
      default:                        return <CommandCenter onNavigate={handleNavigate} />;
    }
  };

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: "#f9fafb", fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif" }}>
      <Sidebar
        activeModule={activeModule}
        onNavigate={(m) => setActiveModule(m)}
        unreadCount={unreadCount}
      />

      {/* Right pane */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top bar */}
        <header
          className="flex-shrink-0 flex items-center justify-between px-6 bg-white"
          style={{
            height: 48,
            borderBottom: "1px solid rgba(0,0,0,0.07)",
          }}
        >
          {/* Breadcrumb */}
          <div className="flex items-center gap-2">
            <span className="text-gray-400 text-[12px]">Opo</span>
            <span className="text-gray-300 text-[12px]">/</span>
            <span className="text-gray-700 text-[12px]" style={{ fontWeight: 500 }}>
              {MODULE_TITLES[activeModule]}
            </span>
          </div>

          {/* Right controls */}
          <div className="flex items-center gap-3">
            {/* Phase badge */}
            <div
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px]"
              style={{ background: "#eef2ff", color: "#4338ca", fontWeight: 500 }}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
              Phase 1 · 47 users
            </div>

            {/* Notification dot */}
            <button
              onClick={() => setActiveModule("notifications")}
              className="relative w-7 h-7 rounded-lg flex items-center justify-center hover:bg-gray-100 transition-colors"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="text-gray-500">
                <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                <path d="M13.73 21a2 2 0 0 1-3.46 0" />
              </svg>
              {unreadCount > 0 && (
                <span
                  className="absolute top-0.5 right-0.5 w-3.5 h-3.5 rounded-full text-white flex items-center justify-center"
                  style={{ fontSize: 8, fontWeight: 700, background: "#ef4444" }}
                >
                  {unreadCount}
                </span>
              )}
            </button>

            {/* Avatar */}
            <div
              className="w-7 h-7 rounded-full flex items-center justify-center text-[11px] text-white cursor-pointer"
              style={{ background: "linear-gradient(135deg, #6366f1, #8b5cf6)", fontWeight: 700 }}
            >
              F
            </div>
          </div>
        </header>

        {/* Module content */}
        <main className="flex-1 overflow-y-auto">
          {renderModule()}
        </main>
      </div>
    </div>
  );
}
