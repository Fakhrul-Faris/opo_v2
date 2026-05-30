/**
 * MODULE: Notification Center (M12 — Alerts & Delivery Settings)
 *
 * Purpose: Centralizes all system alerts and status updates from across the
 * portal. Lets the team triage important signals (OJK updates, channel drops,
 * campaign end reminders) without missing them in the noise of daily ops.
 *
 * Key features:
 * - Notification feed: chronological list of alerts with priority badges
 *   (critical → red, high → amber, medium → indigo, low → gray)
 * - Unread count badge (synced to the bell icon in the top bar via `unreadCount` prop)
 * - Per-notification actions: mark as read (fades dot), dismiss (removes from list)
 * - Filter tabs: All / Unread — unread tab shows only unread notifications
 * - Notification Settings panel (in-page tab):
 *   - Toggle each notification type on/off
 *   - Delivery channel: "in-app" vs "both" (in-app + Telegram)
 *   - Critical notifications cannot be disabled (canDisable: false)
 *   - Telegram configuration: bot token + chat ID fields with test button
 *
 * Types:
 * - Priority: "critical" | "high" | "medium" | "low"
 * - NotifChannel: "in-app" | "both"
 * - Notification: { id, title, body, priority, read, timestamp, module }
 * - NotifSetting: { id, label, priority, enabled, channel, canDisable }
 *
 * Animation: Uses motion/react AnimatePresence for notification enter/exit.
 * Plain <AnimatePresence> (no mode prop) — NotifCard is a plain function component
 * without forwardRef; mode="popLayout" would require ref forwarding.
 *
 * State:
 * - notifications: Notification[] — mutable; mark-read and dismiss update in place
 * - activeTab: "feed" | "settings"
 * - filterUnread: boolean — filter toggle
 * - settings: NotifSetting[] — notification preference list
 * - telegramToken, telegramChatId: Telegram config inputs
 *
 * Shared state gap: The unread count badge in the top bar (App.tsx) is currently
 * hardcoded to 4. In production, derive it from notifications.filter(n => !n.read).length
 * via a shared state (Context or Zustand) so marking read in this module updates the badge.
 */
import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Bell, AlertTriangle, CheckCircle, Info, Clock, Settings, Toggle, Trash2 } from "lucide-react";

type Priority = "critical" | "high" | "medium" | "low";
type NotifChannel = "in-app" | "both";

interface Notification {
  id: string;
  title: string;
  body: string;
  priority: Priority;
  read: boolean;
  timestamp: string;
  module: string;
}

interface NotifSetting {
  id: string;
  label: string;
  priority: Priority;
  enabled: boolean;
  channel: NotifChannel;
  canDisable: boolean;
}

const MOCK_NOTIFICATIONS: Notification[] = [
  { id: "n1", title: "OJK Sandbox status updated", body: "Your application is now In Review. A case manager has been assigned. Follow up by 28 May 2026.", priority: "critical", read: false, timestamp: "2h ago", module: "Compliance" },
  { id: "n2", title: "TikTok health score dropped", body: "TikTok channel health fell to 64/100 — below your 70 threshold. Posting consistency contributing factor.", priority: "high", read: false, timestamp: "5h ago", module: "Channel Monitor" },
  { id: "n3", title: "Community analysis complete", body: "Run on r/finansial + r/indonesia + TikTok comments. Trust barriers remain the #1 objection. Report ready to view.", priority: "medium", read: false, timestamp: "Yesterday", module: "Community Listening" },
  { id: "n4", title: "AI decision logged", body: "Decision mode session: 'Shift TikTok to 15s hook format'. Experiment entry created automatically.", priority: "low", read: true, timestamp: "2 days ago", module: "AI Agent Hub" },
  { id: "n5", title: "Campaign milestone: Ketua Arisan Wave 1", body: "5 Ketua Arisan now active. Bu Sari Wahyuni flagged as Power Leader (3+ circles).", priority: "high", read: true, timestamp: "3 days ago", module: "Campaign Manager" },
  { id: "n6", title: "Scheduled content due in 24h", body: "TikTok: 'Fleap rank mechanics explainer' scheduled for today 7pm. Confirm publish.", priority: "low", read: true, timestamp: "4 days ago", module: "Content Calendar" },
];

const NOTIF_SETTINGS: NotifSetting[] = [
  { id: "ns1", label: "OJK sandbox status changes", priority: "critical", enabled: true, channel: "both", canDisable: false },
  { id: "ns2", label: "Compliance action item overdue", priority: "high", enabled: true, channel: "both", canDisable: true },
  { id: "ns3", label: "Campaign goes live", priority: "medium", enabled: true, channel: "in-app", canDisable: true },
  { id: "ns4", label: "Campaign milestone reached", priority: "high", enabled: true, channel: "both", canDisable: true },
  { id: "ns5", label: "Channel health score drops below 40", priority: "high", enabled: true, channel: "both", canDisable: true },
  { id: "ns6", label: "Community analysis complete", priority: "medium", enabled: true, channel: "both", canDisable: true },
  { id: "ns7", label: "Competitor scan complete", priority: "medium", enabled: true, channel: "in-app", canDisable: true },
  { id: "ns8", label: "Scheduled content due in 24h", priority: "low", enabled: true, channel: "in-app", canDisable: true },
  { id: "ns9", label: "Content missed schedule", priority: "high", enabled: true, channel: "both", canDisable: true },
  { id: "ns10", label: "Phase threshold crossed", priority: "high", enabled: true, channel: "both", canDisable: true },
  { id: "ns11", label: "Ketua Arisan goes inactive (30+ days)", priority: "medium", enabled: true, channel: "both", canDisable: true },
  { id: "ns12", label: "K-factor drops below 0.5", priority: "high", enabled: true, channel: "both", canDisable: true },
  { id: "ns13", label: "AI decision logged", priority: "low", enabled: true, channel: "in-app", canDisable: true },
];

const PRIORITY_CONFIG: Record<Priority, { color: string; bg: string; border: string; icon: typeof Bell; dot: string; label: string }> = {
  critical: { color: "text-rose-600",   bg: "bg-rose-50",   border: "border-rose-200",   icon: AlertTriangle, dot: "bg-rose-500",   label: "Critical" },
  high:     { color: "text-amber-600",  bg: "bg-amber-50",  border: "border-amber-200",  icon: Bell,          dot: "bg-amber-500",  label: "High" },
  medium:   { color: "text-indigo-600", bg: "bg-indigo-50", border: "border-indigo-200", icon: Info,          dot: "bg-indigo-500", label: "Medium" },
  low:      { color: "text-slate-500",  bg: "bg-slate-50",  border: "border-slate-200",  icon: CheckCircle,   dot: "bg-slate-400",  label: "Low" },
};

function NotifCard({ notif, onMarkRead }: { notif: Notification; onMarkRead: (id: string) => void }) {
  const pc = PRIORITY_CONFIG[notif.priority];
  const Icon = pc.icon;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 8, height: 0 }}
      transition={{ type: "spring", stiffness: 200, damping: 28 }}
      className={`flex gap-3.5 px-4 py-3.5 border-b border-slate-50 last:border-0 transition-colors ${
        !notif.read ? "bg-white" : "bg-slate-50/30"
      }`}
    >
      {/* Priority icon */}
      <div className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 ${pc.bg} border ${pc.border}`}>
        <Icon size={14} className={pc.color} />
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2 mb-0.5">
          <div className="flex items-center gap-2 flex-wrap">
            {!notif.read && <span className={`w-2 h-2 rounded-full flex-shrink-0 ${pc.dot}`} />}
            <p className={`text-[13px] ${!notif.read ? "text-slate-900 font-medium" : "text-slate-600"}`}>
              {notif.title}
            </p>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            <span className="text-[10px] text-slate-400 whitespace-nowrap">{notif.timestamp}</span>
            {!notif.read && (
              <button
                onClick={() => onMarkRead(notif.id)}
                className="text-[10px] text-indigo-500 hover:text-indigo-700 hover:underline whitespace-nowrap"
              >
                Mark read
              </button>
            )}
          </div>
        </div>
        <p className="text-[12px] text-slate-500 leading-relaxed">{notif.body}</p>
        <div className="flex items-center gap-2 mt-1.5">
          <span className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${pc.bg} ${pc.color} border ${pc.border}`}>
            {pc.label}
          </span>
          <span className="text-[10px] text-slate-400">{notif.module}</span>
        </div>
      </div>
    </motion.div>
  );
}

function ToggleSwitch({ enabled, disabled: isDisabled, onChange }: { enabled: boolean; disabled?: boolean; onChange: () => void }) {
  return (
    <button
      onClick={onChange}
      disabled={isDisabled}
      className={`relative w-9 h-5 rounded-full transition-colors flex-shrink-0 ${
        enabled ? "bg-zinc-900" : "bg-slate-200"
      } ${isDisabled ? "opacity-40 cursor-not-allowed" : "cursor-pointer"}`}
    >
      <motion.span
        animate={{ x: enabled ? 16 : 2 }}
        transition={{ type: "spring", stiffness: 300, damping: 28 }}
        className="absolute top-0.5 w-4 h-4 rounded-full bg-white shadow-sm"
      />
    </button>
  );
}

export function NotificationCenter() {
  const [notifications, setNotifications] = useState<Notification[]>(MOCK_NOTIFICATIONS);
  const [settings, setSettings] = useState<NotifSetting[]>(NOTIF_SETTINGS);
  const [view, setView] = useState<"feed" | "settings">("feed");
  const [filterPriority, setFilterPriority] = useState<Priority | "All">("All");
  const [telegramConfigured] = useState(false);

  const unread = notifications.filter(n => !n.read).length;

  const markRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const markAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const toggleSetting = (id: string) => {
    setSettings(prev => prev.map(s => s.id === id ? { ...s, enabled: !s.enabled } : s));
  };

  const filtered = notifications.filter(n =>
    filterPriority === "All" || n.priority === filterPriority
  );

  return (
    <div className="p-6 max-w-[1400px]">
      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="relative">
            <h1 className="text-slate-900">Notification Center</h1>
            {unread > 0 && (
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
                className="absolute -top-1 -right-8 bg-rose-500 text-white text-[10px] font-bold rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1"
              >
                {unread}
              </motion.span>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2">
          {unread > 0 && (
            <button onClick={markAllRead} className="text-[12px] text-slate-500 hover:text-slate-700 px-3 py-1.5 rounded-lg hover:bg-slate-100 transition-colors">
              Mark all read
            </button>
          )}
          <div className="flex bg-white rounded-xl border border-slate-200 overflow-hidden">
            <button
              onClick={() => setView("feed")}
              className={`px-4 py-2 text-[13px] flex items-center gap-1.5 transition-colors ${view === "feed" ? "bg-zinc-900 text-white" : "text-slate-600 hover:bg-slate-50"}`}
            >
              <Bell size={13} />
              Feed
            </button>
            <button
              onClick={() => setView("settings")}
              className={`px-4 py-2 text-[13px] flex items-center gap-1.5 transition-colors ${view === "settings" ? "bg-zinc-900 text-white" : "text-slate-600 hover:bg-slate-50"}`}
            >
              <Settings size={13} />
              Configure
            </button>
          </div>
        </div>
      </div>

      {view === "feed" ? (
        <div className="grid grid-cols-[1fr_300px] gap-5">
          {/* ── Notification feed ── */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-[0_2px_16px_-4px_rgba(0,0,0,0.07)] overflow-hidden">
            {/* Priority filter */}
            <div className="flex items-center gap-1 px-4 py-3 border-b border-slate-100 overflow-x-auto">
              {(["All", "critical", "high", "medium", "low"] as const).map(p => {
                const count = p === "All" ? notifications.length : notifications.filter(n => n.priority === p).length;
                const pc = p !== "All" ? PRIORITY_CONFIG[p] : null;
                return (
                  <button
                    key={p}
                    onClick={() => setFilterPriority(p)}
                    className={`flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[12px] font-medium transition-all ${
                      filterPriority === p
                        ? p === "All" ? "bg-zinc-900 text-white" : `${pc!.bg} ${pc!.color} border ${pc!.border}`
                        : "text-slate-500 hover:bg-slate-50"
                    }`}
                  >
                    {p !== "All" && pc && <span className={`w-1.5 h-1.5 rounded-full ${pc.dot}`} />}
                    {p === "All" ? "All" : PRIORITY_CONFIG[p].label}
                    <span className={`text-[10px] px-1 rounded ${filterPriority === p ? "bg-white/20" : "bg-slate-100 text-slate-400"}`}>
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="divide-y divide-slate-50">
              <AnimatePresence>
                {filtered.map(n => (
                  <NotifCard key={n.id} notif={n} onMarkRead={markRead} />
                ))}
              </AnimatePresence>
              {filtered.length === 0 && (
                <div className="flex flex-col items-center justify-center py-16 text-slate-400">
                  <CheckCircle size={28} className="mb-2 opacity-40" />
                  <p className="text-[13px]">No notifications</p>
                </div>
              )}
            </div>
          </div>

          {/* ── Right sidebar ── */}
          <div className="space-y-4">
            {/* Unread summary */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-[0_2px_16px_-4px_rgba(0,0,0,0.07)] p-4">
              <p className="text-[10px] font-semibold tracking-widest text-slate-400 uppercase mb-3">Unread summary</p>
              <div className="space-y-2">
                {(["critical", "high", "medium", "low"] as Priority[]).map(p => {
                  const pc = PRIORITY_CONFIG[p];
                  const n = notifications.filter(notif => notif.priority === p && !notif.read).length;
                  return (
                    <div key={p} className="flex items-center justify-between text-[12px]">
                      <span className="flex items-center gap-2 text-slate-500">
                        <span className={`w-2 h-2 rounded-full ${pc.dot}`} />
                        {pc.label}
                      </span>
                      <span className={`font-semibold ${n > 0 ? pc.color : "text-slate-300"}`}>{n}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Telegram integration */}
            <div className={`rounded-2xl border p-4 ${telegramConfigured ? "bg-emerald-50 border-emerald-200" : "bg-white border-slate-100 shadow-[0_2px_16px_-4px_rgba(0,0,0,0.07)]"}`}>
              <div className="flex items-center gap-2 mb-2">
                <div className="w-6 h-6 rounded-lg bg-[#229ED9] flex items-center justify-center">
                  <span className="text-white text-[10px] font-bold">TG</span>
                </div>
                <p className="text-[13px] font-medium text-slate-800">Telegram</p>
                {telegramConfigured
                  ? <span className="text-[10px] text-emerald-600 bg-emerald-100 px-1.5 py-0.5 rounded font-medium">Connected</span>
                  : <span className="text-[10px] text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded">Not configured</span>
                }
              </div>
              {!telegramConfigured ? (
                <>
                  <p className="text-[11px] text-slate-500 mb-3">Connect your Telegram bot to receive critical alerts outside of the portal.</p>
                  <div className="space-y-2">
                    <input placeholder="Bot Token" className="w-full px-2.5 py-1.5 text-[11px] border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-indigo-300" />
                    <input placeholder="Chat ID" className="w-full px-2.5 py-1.5 text-[11px] border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-indigo-300" />
                    <button className="w-full py-2 bg-[#229ED9] text-white text-[12px] font-medium rounded-lg hover:bg-[#1a8bc4] transition-colors active:scale-[0.98]">
                      Connect Telegram
                    </button>
                  </div>
                </>
              ) : (
                <p className="text-[11px] text-emerald-600">Critical and high-priority alerts are being sent to your configured chat.</p>
              )}
            </div>

            {/* Retention notice */}
            <div className="bg-slate-50 rounded-2xl border border-slate-100 p-4">
              <div className="flex items-center gap-2">
                <Clock size={12} className="text-slate-400" />
                <p className="text-[11px] text-slate-500">History retained for 90 days</p>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* ── Settings view ── */
        <div className="bg-white rounded-2xl border border-slate-100 shadow-[0_2px_16px_-4px_rgba(0,0,0,0.07)] overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100">
            <p className="text-[13px] text-slate-800 font-medium">Notification triggers</p>
            <p className="text-[12px] text-slate-400 mt-0.5">Critical notifications cannot be disabled</p>
          </div>

          <div className="divide-y divide-slate-50">
            {settings.map((s, i) => {
              const pc = PRIORITY_CONFIG[s.priority];
              return (
                <motion.div
                  key={s.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: i * 0.03 }}
                  className="flex items-center justify-between px-5 py-3.5 hover:bg-slate-50/50 transition-colors"
                >
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <span className={`w-2 h-2 rounded-full flex-shrink-0 ${pc.dot}`} />
                    <div className="flex-1 min-w-0">
                      <p className="text-[13px] text-slate-700">{s.label}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className={`text-[9px] px-1.5 py-0.5 rounded font-medium ${pc.bg} ${pc.color} border ${pc.border}`}>
                          {pc.label}
                        </span>
                        <span className="text-[10px] text-slate-400">
                          {s.channel === "both" ? "In-app + Telegram" : "In-app only"}
                        </span>
                        {!s.canDisable && (
                          <span className="text-[9px] text-rose-500 font-medium">Cannot disable</span>
                        )}
                      </div>
                    </div>
                  </div>
                  <ToggleSwitch
                    enabled={s.enabled}
                    disabled={!s.canDisable}
                    onChange={() => toggleSetting(s.id)}
                  />
                </motion.div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
