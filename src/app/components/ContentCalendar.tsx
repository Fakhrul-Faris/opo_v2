/**
 * MODULE: Content Calendar (M03 — Publishing Schedule)
 *
 * Purpose: Month-view calendar showing when content is scheduled, published,
 * or missed across all three channels. Helps the growth team maintain posting
 * consistency and catch gaps in the campaign period.
 *
 * Key features:
 * - Month navigation (prev/next) with today highlighting
 * - Per-day content items with platform tag and status colour coding:
 *   Published (green), Scheduled (indigo), Draft (gray), Missed (red)
 * - Gap detection: amber highlight on days within an active campaign period
 *   that have no content scheduled — visual cue to fill the gap
 * - Week view toggle (UI stub — layout switches but same data)
 * - "+ Schedule" button per day to open a scheduling flow (future)
 * - Sidebar legend + upcoming scheduled list
 *
 * Types:
 * - CalendarItem: { id, title, platform, theme, status, date }
 * - Status: "Draft" | "Scheduled" | "Published" | "Missed"
 *
 * State:
 * - currentMonth: Date — controls which month is displayed
 * - view: "month" | "week" — toggle (week layout is a stub)
 * - selectedDay: string | null — selected date for drill-down
 *
 * Data: Mock calendar items. In production, pull scheduled items from
 * ContentBank (M02) where status is "Scheduled", plus published history.
 * Campaign period for gap detection should come from CampaignManager (M01).
 */
import { useState } from "react";
import { ChevronLeft, ChevronRight, Plus, AlertCircle } from "lucide-react";
import type { ModuleId } from "../App";

interface CalendarItem {
  id: string;
  title: string;
  platform: "TikTok" | "Threads" | "Reddit";
  theme: string;
  status: "Draft" | "Scheduled" | "Published" | "Missed";
  date: string;
}

const MOCK_ITEMS: CalendarItem[] = [
  { id: "ci1", title: "Arisan digital — kenapa lebih aman?", platform: "TikTok", theme: "Trust building", status: "Published", date: "2026-05-18" },
  { id: "ci2", title: "r/finansial: Gimana manage arisan?", platform: "Reddit", theme: "Cultural", status: "Published", date: "2026-05-19" },
  { id: "ci3", title: "5 alasan arisan digital lebih aman", platform: "Threads", theme: "Arisan education", status: "Published", date: "2026-05-20" },
  { id: "ci4", title: "Pengalaman Bu Sari — success story", platform: "TikTok", theme: "Success story", status: "Published", date: "2026-05-21" },
  { id: "ci5", title: "TikTok script — Ketua Arisan recruitment", platform: "TikTok", theme: "Cultural", status: "Published", date: "2026-05-16" },
  { id: "ci6", title: "Fleap rank mechanics explainer", platform: "TikTok", theme: "Feature explainer", status: "Scheduled", date: "2026-05-24" },
  { id: "ci7", title: "Gotong royong di era digital", platform: "Threads", theme: "Founder story", status: "Scheduled", date: "2026-05-26" },
  { id: "ci8", title: "r/investasi: Digital savings tools", platform: "Reddit", theme: "Arisan education", status: "Scheduled", date: "2026-05-28" },
  { id: "ci9", title: "Arisan circle launch announcement", platform: "TikTok", theme: "Feature explainer", status: "Missed", date: "2026-05-17" },
];

const PLATFORM_COLORS = {
  TikTok: { bg: "bg-[#010101]", text: "text-white", label: "TT" },
  Threads: { bg: "bg-[#1d1d1d]", text: "text-white", label: "Th" },
  Reddit: { bg: "bg-[#ff4500]", text: "text-white", label: "Rd" },
};

const STATUS_COLORS = {
  Published: "border-l-[3px] border-[#22c55e] bg-[#f0fdf4]",
  Scheduled: "border-l-[3px] border-indigo-400 bg-[#eef2ff]",
  Draft: "border-l-[3px] border-gray-300 bg-gray-50",
  Missed: "border-l-[3px] border-[#ef4444] bg-[#fef2f2]",
};

interface Props {
  onNavigate: (module: ModuleId) => void;
}

export function ContentCalendar({ onNavigate }: Props) {
  const [view, setView] = useState<"month" | "week">("month");
  const [currentDate, setCurrentDate] = useState(new Date(2026, 4, 1));

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const monthName = currentDate.toLocaleString("default", { month: "long", year: "numeric" });

  const itemsByDate: Record<string, CalendarItem[]> = {};
  MOCK_ITEMS.forEach(item => {
    if (!itemsByDate[item.date]) itemsByDate[item.date] = [];
    itemsByDate[item.date].push(item);
  });

  const days: (number | null)[] = Array(firstDayOfMonth).fill(null);
  for (let i = 1; i <= daysInMonth; i++) days.push(i);

  const getDateStr = (day: number) => {
    const m = String(month + 1).padStart(2, "0");
    const d = String(day).padStart(2, "0");
    return `${year}-${m}-${d}`;
  };

  const isToday = (day: number) => {
    const today = new Date(2026, 4, 24);
    return year === today.getFullYear() && month === today.getMonth() && day === today.getDate();
  };

  const isActiveCampaignPeriod = (day: number) => day >= 10 && day <= 31;

  const WEEK_DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  return (
    <div className="p-6 max-w-[1400px]">
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-gray-900 mb-1">Content Calendar</h1>
          <p className="text-[13px] text-gray-500">
            {MOCK_ITEMS.filter(i => i.status === "Scheduled").length} scheduled ·{" "}
            {MOCK_ITEMS.filter(i => i.status === "Missed").length} missed this month
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex bg-white rounded-lg border border-gray-200 overflow-hidden">
            <button
              onClick={() => setView("month")}
              className={`px-3 py-1.5 text-[13px] ${view === "month" ? "bg-indigo-600 text-white" : "text-gray-600 hover:bg-gray-50"}`}
            >
              Month
            </button>
            <button
              onClick={() => setView("week")}
              className={`px-3 py-1.5 text-[13px] ${view === "week" ? "bg-indigo-600 text-white" : "text-gray-600 hover:bg-gray-50"}`}
            >
              Week
            </button>
          </div>
          <button onClick={() => onNavigate("content-generator")} className="flex items-center gap-2 px-3 py-2 bg-indigo-500 text-white rounded-lg hover:bg-indigo-700 text-[13px]" style={{ fontWeight: 500 }}>
            <Plus size={14} />
            Schedule
          </button>
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-4 mb-4 text-[12px] text-gray-500">
        {["Published", "Scheduled", "Missed", "Draft"].map(s => (
          <span key={s} className="flex items-center gap-1.5">
            <span className={`w-3 h-3 rounded-sm ${
              s === "Published" ? "bg-[#22c55e]" : s === "Scheduled" ? "bg-indigo-500" : s === "Missed" ? "bg-[#ef4444]" : "bg-gray-300"
            }`} />
            {s}
          </span>
        ))}
        <span className="flex items-center gap-1.5 ml-2">
          <span className="w-3 h-3 rounded-sm bg-[#fef9c3] border border-[#f59e0b]/50" />
          Active campaign period
        </span>
      </div>

      {/* Nav */}
      <div className="flex items-center gap-3 mb-4">
        <button
          onClick={() => setCurrentDate(new Date(year, month - 1, 1))}
          className="p-2 rounded-lg hover:bg-gray-100 text-gray-600"
        >
          <ChevronLeft size={16} />
        </button>
        <h2 className="text-gray-900 text-[16px] min-w-[180px] text-center">{monthName}</h2>
        <button
          onClick={() => setCurrentDate(new Date(year, month + 1, 1))}
          className="p-2 rounded-lg hover:bg-gray-100 text-gray-600"
        >
          <ChevronRight size={16} />
        </button>
        <button
          onClick={() => setCurrentDate(new Date(2026, 4, 1))}
          className="px-3 py-1.5 text-[12px] text-gray-600 hover:bg-gray-100 rounded-lg border border-gray-200"
        >
          Today
        </button>
      </div>

      {/* Calendar Grid */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        {/* Headers */}
        <div className="grid grid-cols-7 border-b border-gray-100">
          {WEEK_DAYS.map(d => (
            <div key={d} className="px-3 py-2.5 text-[12px] text-gray-500 text-center" style={{ fontWeight: 500 }}>
              {d}
            </div>
          ))}
        </div>

        {/* Days */}
        <div className="grid grid-cols-7">
          {days.map((day, idx) => {
            const dateStr = day ? getDateStr(day) : null;
            const items = dateStr ? (itemsByDate[dateStr] || []) : [];
            const isGap = day && isActiveCampaignPeriod(day) && items.length === 0;

            return (
              <div
                key={idx}
                className={`min-h-[100px] border-b border-r border-gray-50 p-1.5 ${
                  !day ? "bg-gray-50/50" : isGap ? "bg-[#fffbeb]" : "bg-white"
                } ${isToday(day!) ? "ring-inset ring-1 ring-indigo-400" : ""}`}
              >
                {day && (
                  <>
                    <div className="flex items-center justify-between mb-1">
                      <span className={`text-[12px] w-6 h-6 flex items-center justify-center rounded-full ${
                        isToday(day) ? "bg-indigo-500 text-white" : "text-gray-600"
                      }`} style={{ fontWeight: isToday(day) ? 600 : 400 }}>
                        {day}
                      </span>
                      {isGap && (
                        <AlertCircle size={11} className="text-[#f59e0b]" title="Gap in active campaign period" />
                      )}
                    </div>
                    <div className="space-y-0.5">
                      {items.slice(0, 3).map(item => {
                        const pc = PLATFORM_COLORS[item.platform];
                        return (
                          <div key={item.id} className={`rounded px-1 py-0.5 ${STATUS_COLORS[item.status]} flex items-center gap-1`}>
                            <span className={`${pc.bg} ${pc.text} text-[8px] px-1 rounded flex-shrink-0`}>{pc.label}</span>
                            <span className="text-[10px] text-gray-700 truncate">{item.title}</span>
                          </div>
                        );
                      })}
                      {items.length > 3 && (
                        <div className="text-[10px] text-gray-400 pl-1">+{items.length - 3} more</div>
                      )}
                      {isGap && items.length === 0 && (
                        <button
                          onClick={() => onNavigate("content-generator")}
                          className="w-full text-[10px] text-[#f59e0b] hover:underline text-left pl-1"
                        >
                          + Add content
                        </button>
                      )}
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Upcoming list */}
      <div className="mt-5 bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-100">
          <h3 className="text-gray-900 text-[14px]">Upcoming scheduled</h3>
        </div>
        <div className="divide-y divide-gray-50">
          {MOCK_ITEMS.filter(i => i.status === "Scheduled").map(item => {
            const pc = PLATFORM_COLORS[item.platform];
            return (
              <div key={item.id} className="px-4 py-3 flex items-center gap-3">
                <span className={`${pc.bg} ${pc.text} text-[10px] px-1.5 py-0.5 rounded`}>{item.platform}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-[13px] text-gray-800 truncate">{item.title}</p>
                  <p className="text-[11px] text-gray-400">{item.theme}</p>
                </div>
                <p className="text-[12px] text-gray-500">{item.date}</p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
