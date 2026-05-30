/**
 * COMPONENT: Sidebar — Global Navigation
 *
 * Purpose: The persistent left navigation for the entire Opo portal. Renders
 * all 13 module links organized into 5 logical groups, with live search
 * filtering, active state highlighting, compliance status, and user profile.
 *
 * Nav groups and their modules:
 * - Overview: Command Center
 * - Content: Campaign Manager, Content Bank, Content Calendar, Content Generator
 * - Intelligence: Channel Monitor, Community Listening, Competitor Intelligence
 * - Growth: Referral Tracker, Experiment Log, Growth Phase Tracker
 * - Tools: AI Agent Hub, Notifications (with unread badge)
 *
 * Active state (indigo):
 * - Background: bg-[#eef2ff] (indigo-50)
 * - Text: text-indigo-700, fontWeight 600
 * - Icon: text-indigo-600, strokeWidth 2
 *
 * Inactive state:
 * - Background: transparent
 * - Text: text-gray-600
 * - Icon: text-gray-400, strokeWidth 1.6
 *
 * Bottom elements:
 * - OJK status pill: amber pill with "OJK: Sandbox" label — compliance reminder
 * - User profile: avatar initials + name + Settings icon
 * - Live search bar: filters all nav items across all groups in real time
 *
 * Props:
 * - activeModule: ModuleId — currently active module (from App.tsx state)
 * - onNavigate(module): called when any nav item is clicked
 * - unreadCount: number — shown as a red badge on the Notifications item
 *
 * Note: Sidebar width is fixed at w-[220px]. It does not collapse on mobile
 * (the portal is designed for desktop / internal operator use).
 */
import { useState } from "react";
import {
  LayoutDashboard, Megaphone, Archive, Calendar, Wand2,
  Activity, Radio, Eye, Share2, FlaskConical, TrendingUp,
  Bot, Bell, Search, Settings, ChevronDown,
} from "lucide-react";
import type { ModuleId } from "../App";

interface SidebarProps {
  activeModule: ModuleId;
  onNavigate: (module: ModuleId) => void;
  unreadCount: number;
}

interface NavItem {
  id: ModuleId;
  label: string;
  icon: React.FC<{ size?: number; className?: string; strokeWidth?: number }>;
}

interface NavGroup {
  label: string;
  items: NavItem[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    label: "Overview",
    items: [
      { id: "command-center", label: "Command Center", icon: LayoutDashboard },
    ],
  },
  {
    label: "Content",
    items: [
      { id: "campaign-manager",   label: "Campaigns",         icon: Megaphone },
      { id: "content-bank",       label: "Content Bank",      icon: Archive },
      { id: "content-calendar",   label: "Calendar",          icon: Calendar },
      { id: "content-generator",  label: "Generator",         icon: Wand2 },
    ],
  },
  {
    label: "Intelligence",
    items: [
      { id: "channel-monitor",        label: "Channel Monitor",   icon: Activity },
      { id: "community-listening",    label: "Community Feed",    icon: Radio },
      { id: "competitor-intelligence",label: "Competitor Intel",  icon: Eye },
    ],
  },
  {
    label: "Growth",
    items: [
      { id: "referral-tracker",   label: "Referral & Ketua",  icon: Share2 },
      { id: "experiment-log",     label: "Experiments",       icon: FlaskConical },
      { id: "growth-phase",       label: "Growth Phases",     icon: TrendingUp },
    ],
  },
  {
    label: "Tools",
    items: [
      { id: "ai-agent-hub",  label: "AI Agent Hub",      icon: Bot },
      { id: "notifications", label: "Notifications",      icon: Bell },
    ],
  },
];

export function Sidebar({ activeModule, onNavigate, unreadCount }: SidebarProps) {
  const [searchQuery, setSearchQuery] = useState("");

  const allItems = NAV_GROUPS.flatMap(g => g.items);
  const filteredGroups = searchQuery
    ? [{ label: "Results", items: allItems.filter(i => i.label.toLowerCase().includes(searchQuery.toLowerCase())) }]
    : NAV_GROUPS;

  return (
    <aside
      className="w-[220px] min-w-[220px] bg-white flex flex-col h-full"
      style={{ borderRight: "1px solid rgba(0,0,0,0.07)" }}
    >
      {/* Logo */}
      <div className="px-4 pt-5 pb-4">
        <div className="flex items-center gap-2.5">
          <div
            className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
            style={{ background: "linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)" }}
          >
            <span className="text-white text-[11px]" style={{ fontWeight: 700 }}>O</span>
          </div>
          <div>
            <div className="text-gray-900 text-[13px]" style={{ fontWeight: 600, lineHeight: 1.2 }}>Opo</div>
            <div className="text-gray-400 text-[10px]" style={{ lineHeight: 1 }}>Fleap</div>
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="px-3 pb-3">
        <div className="relative">
          <Search size={12} strokeWidth={1.8} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
          <input
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search..."
            className="w-full pl-7 pr-3 py-1.5 bg-gray-50 rounded-lg text-[12px] text-gray-700 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:bg-white transition-all"
            style={{ border: "1px solid rgba(0,0,0,0.08)" }}
          />
        </div>
      </div>

      {/* OJK status pill */}
      <div className="px-3 pb-3">
        <div
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg"
          style={{ background: "#fefce8", border: "1px solid #fde68a" }}
        >
          <span className="w-1.5 h-1.5 rounded-full bg-amber-400 flex-shrink-0" style={{ animation: "pulse 2s infinite" }} />
          <span className="text-[10px] text-amber-700" style={{ fontWeight: 500 }}>OJK Sandbox — In Review</span>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto px-2 pb-2">
        {filteredGroups.map((group) => (
          <div key={group.label} className="mb-1">
            {/* Section label */}
            <div className="px-2 pt-3 pb-1">
              <span
                className="text-gray-400 uppercase"
                style={{ fontSize: 10, fontWeight: 600, letterSpacing: "0.08em" }}
              >
                {group.label}
              </span>
            </div>

            {/* Items */}
            {group.items.map((item) => {
              const Icon = item.icon;
              const isActive = activeModule === item.id;
              const hasNotif = item.id === "notifications" && unreadCount > 0;

              return (
                <button
                  key={item.id}
                  onClick={() => onNavigate(item.id)}
                  className="w-full flex items-center gap-2.5 px-2.5 py-[7px] rounded-lg mb-px text-left transition-all"
                  style={{
                    background: isActive ? "#eef2ff" : "transparent",
                    transition: "background 0.15s cubic-bezier(0.32,0.72,0,1)",
                  }}
                  onMouseEnter={e => {
                    if (!isActive) (e.currentTarget as HTMLElement).style.background = "#f9fafb";
                  }}
                  onMouseLeave={e => {
                    if (!isActive) (e.currentTarget as HTMLElement).style.background = "transparent";
                  }}
                >
                  <Icon
                    size={14}
                    strokeWidth={isActive ? 2 : 1.6}
                    className={isActive ? "text-indigo-600" : "text-gray-400"}
                  />
                  <span
                    className={`text-[13px] flex-1 ${isActive ? "text-indigo-700" : "text-gray-600"}`}
                    style={{ fontWeight: isActive ? 500 : 400 }}
                  >
                    {item.label}
                  </span>
                  {hasNotif && (
                    <span
                      className="text-[10px] text-white rounded-full min-w-[16px] h-4 flex items-center justify-center px-1"
                      style={{ background: "#ef4444", fontWeight: 600 }}
                    >
                      {unreadCount}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        ))}

        {filteredGroups[0]?.items.length === 0 && (
          <div className="px-3 py-6 text-center">
            <p className="text-[12px] text-gray-400">No results</p>
          </div>
        )}
      </nav>

      {/* User profile */}
      <div
        className="px-3 py-3 mt-auto"
        style={{ borderTop: "1px solid rgba(0,0,0,0.07)" }}
      >
        <button className="w-full flex items-center gap-2.5 px-2 py-2 rounded-lg hover:bg-gray-50 transition-all text-left">
          <div
            className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 text-[10px] text-white"
            style={{ background: "linear-gradient(135deg, #6366f1, #8b5cf6)", fontWeight: 700 }}
          >
            F
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[12px] text-gray-800 truncate" style={{ fontWeight: 500 }}>Fakhrul</p>
            <p className="text-[10px] text-gray-400 truncate">Founder, Fleap</p>
          </div>
          <Settings size={13} strokeWidth={1.6} className="text-gray-400 flex-shrink-0" />
        </button>
      </div>
    </aside>
  );
}
