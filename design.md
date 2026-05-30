# Opo — Design System Reference
**Last updated:** 2026-05-30  
**Product:** Opo Growth Portal (Fleap internal marketing ops tool)  
**Stack:** React + TypeScript + Tailwind CSS v4 + motion/react

---

## 1. Product Context

**Fleap** is an Indonesian digital Arisan (rotating savings group) platform.  
**Opo** is Fleap's internal growth operations portal — a 13-module dashboard used by the growth team to manage content, campaigns, community intelligence, competitor monitoring, referral programs, and compliance tracking.

The portal is **not** a public-facing product. It is a tool for internal operators (growth manager, content lead, founder). Design should feel like Linear / Notion — efficient, calm, professional, with indigo as the brand accent.

---

## 2. Color Palette

### Core Tokens (defined in `/src/styles/theme.css`)

| Token | Hex | Usage |
|---|---|---|
| `--background` | `#f9fafb` | App background (gray-50) |
| `--foreground` | `#111827` | Primary text (gray-900) |
| `--card` | `#ffffff` | Card / panel backgrounds |
| `--primary` | `#4f46e5` | Primary brand color (indigo-600) |
| `--primary-foreground` | `#ffffff` | Text on primary buttons |
| `--accent` | `#eef2ff` | Active nav item bg, light tint (indigo-50) |
| `--accent-foreground` | `#4338ca` | Text on accent bg (indigo-700) |
| `--muted` | `#f3f4f6` | Muted backgrounds (gray-100) |
| `--muted-foreground` | `#6b7280` | Secondary text (gray-500) |
| `--border` | `rgba(0,0,0,0.07)` | Hairline borders on cards |
| `--ring` | `#6366f1` | Focus rings on inputs (indigo-500) |
| `--destructive` | `#ef4444` | Error / delete states (red-500) |

### Indigo Scale (inline Tailwind — most used)

| Class | Hex | Usage |
|---|---|---|
| `bg-indigo-600` | `#4f46e5` | Primary buttons, active tabs |
| `hover:bg-indigo-700` | `#4338ca` | Button hover state |
| `text-indigo-600` | `#4f46e5` | Active labels, links |
| `text-indigo-700` | `#4338ca` | Active nav text |
| `text-indigo-500` | `#6366f1` | Accent links, icon tints |
| `bg-indigo-50` | `#eef2ff` | Tag backgrounds, active nav |
| `bg-[#eef2ff]` | `#eef2ff` | Same as indigo-50 (explicit hex) |
| `border-indigo-200` | `#c7d2fe` | Light border on accent elements |
| `border-indigo-400` | `#818cf8` | Active underline/left-border |
| `ring-indigo-200` | — | Input focus ring |

### Status Color System

Statuses follow a consistent semantic color pattern across all modules:

| Status | Background | Text | Dot | Border |
|---|---|---|---|---|
| Success / Active / Completed | `bg-[#dcfce7]` | `text-[#16a34a]` | `bg-[#22c55e]` | green |
| Warning / Paused / Pending | `bg-[#fef9c3]` | `text-[#b45309]` | `bg-[#f59e0b]` | amber |
| Error / Blocked / Failed | `bg-[#fee2e2]` | `text-[#dc2626]` | `bg-[#ef4444]` | red |
| In Progress / Submitted | `bg-indigo-50` | `text-indigo-600` | `bg-indigo-500` | `border-indigo-200` |
| Draft / Neutral | `bg-gray-100` | `text-gray-600` | `bg-gray-400` | gray |
| Concluded / Archived | `bg-indigo-50` | `text-indigo-700` | `bg-indigo-400` | indigo |

### Chart Colors

All charts use indigo as the primary series color:
- Primary fill / stroke: `#6366f1` (indigo-500)
- Gradient stop (AreaChart): `from #6366f1 opacity-30 → to transparent`
- Secondary series: `#10b981` (emerald-500) for comparison lines
- Tertiary: `#f59e0b` (amber-500) for warning/target lines

### Platform Brand Colors

Used for platform tags and pill badges throughout Content modules:

| Platform | Background | Text | Label |
|---|---|---|---|
| TikTok | `#010101` | white | `TT` |
| Threads | `#1d1d1d` | white | `Th` |
| Reddit | `#ff4500` | white | `Rd` |

---

## 3. Typography

### Font
**Plus Jakarta Sans** — imported via Google Fonts in `/src/styles/fonts.css`  
Weights: 300, 400, 500, 600, 700  
Fallback: `system-ui, -apple-system, sans-serif`

```css
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700&display=swap');
```

### Type Scale (defined in `theme.css @layer base`)

| Element | Size Token | Weight | Notes |
|---|---|---|---|
| `h1` | `--text-2xl` | 500 | Page titles |
| `h2` | `--text-xl` | 500 | Section headers |
| `h3` | `--text-lg` | 500 | Card headers |
| `h4` | `--text-base` | 500 | Sub-section labels |
| `label` | `--text-base` | 500 | Form labels |
| `button` | `--text-base` | 500 | Button text |
| `input` | `--text-base` | 400 | Input values |
| Body / `p` | 14px (root `--font-size`) | 400 | Default reading size |

### Common Inline Overrides

```tsx
// Section eyebrow label
<p className="text-[10px] uppercase tracking-widest text-gray-400 font-semibold">

// Metric value (KPI card)
<p className="text-2xl" style={{ fontWeight: 600 }}>

// Subtext / meta
<p className="text-[11px] text-gray-400">

// Card header
<h3 style={{ fontWeight: 600 }}>
```

---

## 4. Spacing & Layout

### App Shell

```
┌─────────────────────────────────────────────────┐
│  Top Bar (h-12 / 48px)  — white, border-bottom  │
├──────────┬──────────────────────────────────────┤
│ Sidebar  │  Main Content Area                   │
│ w-[220px]│  flex-1, overflow-y-auto             │
│ white    │  bg-[#f9fafb]                        │
│ border-r │  p-6 (default padding)               │
└──────────┴──────────────────────────────────────┘
```

### Sidebar Anatomy

- Width: `w-[220px]` (fixed)
- Background: `bg-white`
- Border: `borderRight: "1px solid rgba(0,0,0,0.07)"`
- Padding: `px-3 py-4`
- Nav sections: 5 groups (Overview, Content, Intelligence, Growth, Tools)
- Section label: `text-[10px] uppercase tracking-widest text-gray-400 font-semibold`
- Item height: `h-8` with `rounded-lg`

### Card Patterns

```tsx
// Standard white card
<div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">

// Compact stat card
<div className="bg-white rounded-lg p-3 border border-gray-100">

// Elevated / featured card
<div className="bg-white rounded-xl p-5 border border-gray-100 shadow-md">
```

### Content Area Spacing

- Module top-level padding: `p-6`
- Between section blocks: `mb-6` or `space-y-6`
- Card grid gaps: `gap-4`
- Inline stat grids: `grid grid-cols-2 gap-3` or `grid-cols-4 gap-4`

---

## 5. Component Patterns

### 5.1 Primary Button

```tsx
<button className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm transition-colors flex items-center gap-2">
  <Plus size={14} />
  Add Item
</button>
```

### 5.2 Secondary / Outline Button

```tsx
<button className="border border-gray-200 text-gray-600 hover:bg-gray-50 px-3 py-1.5 rounded-lg text-sm flex items-center gap-1.5">
  <Filter size={13} />
  Filter
</button>
```

### 5.3 Text / Link Button

```tsx
<button className="text-indigo-500 hover:text-indigo-700 text-xs">
  View details
</button>
```

### 5.4 Tab Bar (active state)

```tsx
// Active tab
<button className="bg-indigo-600 text-white px-3 py-1.5 rounded-lg text-xs">

// Inactive tab
<button className="text-gray-500 hover:text-gray-700 px-3 py-1.5 rounded-lg text-xs hover:bg-gray-100">
```

### 5.5 Status Badge / Pill

```tsx
// Pattern used across all modules
<span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] bg-indigo-50 text-indigo-600 border border-indigo-200" style={{ fontWeight: 500 }}>
  <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
  In Progress
</span>
```

### 5.6 Platform Tag

```tsx
// Compact platform label (2-letter code)
<span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] bg-[#010101] text-white" style={{ fontWeight: 600 }}>
  TT
</span>

// Full platform pill
<span className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-[#ff4500] text-white">
  Reddit
</span>
```

### 5.7 Form Inputs

```tsx
// Text input
<input className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400" />

// Textarea
<textarea className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400" />

// Select
<select className="border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30">
```

### 5.8 Search Bar

```tsx
<div className="relative">
  <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
  <input className="pl-8 pr-3 py-1.5 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 w-48" placeholder="Search..." />
</div>
```

### 5.9 Modal / Overlay

```tsx
// Backdrop
<div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
  // Panel
  <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
    // Header
    <div className="flex items-center justify-between p-5 border-b border-gray-100">
      <h3 className="text-sm" style={{ fontWeight: 600 }}>Modal Title</h3>
      <button onClick={onClose}><X size={16} className="text-gray-400" /></button>
    </div>
    // Body
    <div className="p-5 space-y-4">
      ...
    </div>
    // Footer
    <div className="flex justify-end gap-2 p-5 border-t border-gray-100">
      <button className="border border-gray-200 ...">Cancel</button>
      <button className="bg-indigo-600 ...">Confirm</button>
    </div>
  </div>
</div>
```

### 5.10 Recharts Usage Rules

- Use `recharts` for all charts. Do not use canvas-based libraries.
- Give each chart a unique `id` prop to prevent SVG clip-path key collisions when multiple charts render on the same page.
- Do NOT add `key` props to `<Area>`, `<Line>`, `<Bar>` children — recharts manages these internally.
- Wrap each `<ResponsiveContainer>` with a unique `key` prop tied to the active state (e.g., `key={\`chart-${activeTab}\`}`).
- Use `height={200}` or `height={180}` for compact charts inside cards.

```tsx
// Correct pattern
<ResponsiveContainer key={`chart-${activeChannel}`} width="100%" height={200}>
  <AreaChart id={`area-${activeChannel}`} data={data}>
    <defs>
      <linearGradient id={`grad-${activeChannel}`} ...>
    </defs>
    <Area dataKey="value" stroke="#6366f1" fill={`url(#grad-${activeChannel})`} />
  </AreaChart>
</ResponsiveContainer>
```

### 5.11 Motion / Animation

- Library: `motion/react` (from the `motion` package — NOT `framer-motion`)
- Import: `import { motion, AnimatePresence } from "motion/react"`
- Do NOT use `<AnimatePresence mode="popLayout">` on plain function components (no forwardRef). Use plain `<AnimatePresence>` instead.

```tsx
// List item enter/exit
<motion.div
  initial={{ opacity: 0, y: 8 }}
  animate={{ opacity: 1, y: 0 }}
  exit={{ opacity: 0, y: -4 }}
  transition={{ duration: 0.2 }}
>

// Expand/collapse panel
<motion.div
  initial={{ height: 0, opacity: 0 }}
  animate={{ height: "auto", opacity: 1 }}
  exit={{ height: 0, opacity: 0 }}
  transition={{ duration: 0.2, ease: "easeInOut" }}
  style={{ overflow: "hidden" }}
>
```

---

## 6. Navigation & Routing

Routing is pure state — no react-router. A single `useState<ModuleId>` in `App.tsx` controls which module renders.

### ModuleId Union

```ts
type ModuleId =
  | "command-center"       // M00 — Dashboard overview
  | "campaign-manager"     // M01 — Campaign CRUD
  | "content-bank"         // M02 — Content asset library
  | "content-calendar"     // M03 — Publishing schedule
  | "content-generator"    // M04 — AI content generation
  | "channel-monitor"      // M05 — TikTok/Threads/Reddit health
  | "community-listening"  // M06 — Sentiment analysis
  | "competitor-intelligence" // M07 — Competitor tracking
  | "referral-tracker"     // M08 — Ketua Arisan referral program
  | "experiment-log"       // M09 — Growth experiment tracking
  | "growth-phase"         // M10 — Phase 1→2→3 milestone tracker
  | "ai-agent-hub"         // M11 — AI analyst chat interface
  | "notifications";       // M12 — Notification center
```

### Sidebar Groups

| Group | Modules |
|---|---|
| Overview | Command Center |
| Content | Campaign Manager, Content Bank, Content Calendar, Content Generator |
| Intelligence | Channel Monitor, Community Listening, Competitor Intelligence |
| Growth | Referral Tracker, Experiment Log, Growth Phase Tracker |
| Tools | AI Agent Hub, Notifications |

### Cross-Module Navigation

KPI cards and action links in some modules navigate to related modules via `onNavigate(moduleId)`. The AI Agent Hub also accepts an optional `{ aiMode }` prop to pre-select a conversation mode (Analyst / Decision / Brainstorm).

---

## 7. Module Map

| ID | Component File | Purpose |
|---|---|---|
| `command-center` | `CommandCenter.tsx` | Real-time KPI dashboard, compliance status, AI quick-launch, alerts |
| `campaign-manager` | `CampaignManager.tsx` | Campaign lifecycle management (Draft → Active → Paused → Completed) |
| `content-bank` | `ContentBank.tsx` | Asset library for all platform content (hooks, scripts, threads, posts) |
| `content-calendar` | `ContentCalendar.tsx` | Month-view publishing schedule with gap detection |
| `content-generator` | `ContentGenerator.tsx` | AI content generation by platform/theme/type |
| `channel-monitor` | `ChannelMonitor.tsx` | Per-channel health scores, follower growth, engagement charts |
| `community-listening` | `CommunityListening.tsx` | Community sentiment analysis with structured reports |
| `competitor-intelligence` | `CompetitorIntelligence.tsx` | Competitor profiles with periodic scan simulation |
| `referral-tracker` | `ReferralTracker.tsx` | Ketua Arisan relationship CRM + referral link analytics |
| `experiment-log` | `ExperimentLog.tsx` | A/B experiment hypothesis → outcome tracking |
| `growth-phase` | `GrowthPhaseTracker.tsx` | Phase 1/2/3 milestone tracker + OJK compliance progress |
| `ai-agent-hub` | `AIAgentHub.tsx` | Conversational AI analyst (Analyst / Decision / Brainstorm modes) |
| `notifications` | `NotificationCenter.tsx` | Notification feed + delivery preference settings |

---

## 8. Data Patterns

All data is currently **mock / in-memory**. No backend is connected.

### Conventions

- Mock constants: `MOCK_*` or `const NAME: Type[] = [...]` defined at module level
- Mutable lists: use `useState<Type[]>(MOCK_DATA)` so Add/Edit modals can update state
- IDs: string IDs prefixed by entity type (`c1`, `camp1`, `comp1`, `e1`, `n1`, etc.)
- Dates: ISO strings (`"2026-05-24"`) or human-readable (`"2026-05-24 09:15"`)

### Adding Persistence (future)

When connecting a backend (Supabase recommended):
1. Replace `useState` initial values with `useEffect` data fetches
2. Keep the same TypeScript interfaces — they match the expected schema shape
3. Modal submit handlers (`handleSubmit`) should call `supabase.from(...).insert()`

---

## 9. Icon Usage

Library: `lucide-react`  
Stroke width: `1.6` (inactive/default), `2` (active/emphasis)  
Size: `14–16px` in most UI; `20px` for nav icons; `24px` for empty states

```tsx
// Inactive nav icon
<Icon size={16} strokeWidth={1.6} className="text-gray-400" />

// Active nav icon
<Icon size={16} strokeWidth={2} className="text-indigo-600" />
```

---

## 10. Compliance & OJK Context

Fleap operates under Indonesian financial regulation. Several modules reference regulatory status:

- **OJK** = Otoritas Jasa Keuangan (Financial Services Authority)
- **PSE Asing** = Foreign Electronic System Registration (Kominfo)
- **eKYC** = Electronic Know Your Customer (via Digisign integration)
- **Beta users** = OJK Sandbox period users (limited to approved testers)

Compliance-related UI elements (OJK badge in sidebar, Phase 1 pill in top bar, Growth Phase compliance milestones) should remain visible and prominent. They signal regulatory awareness to the team.

---

## 11. Indonesian Language Notes

Content throughout the portal mixes English (UI chrome) with Bahasa Indonesia (sample content data):
- Campaign names, content titles, community quotes → Bahasa Indonesia
- UI labels, button text, status labels → English
- When generating new content assets via AI (ContentGenerator), output is in Bahasa Indonesia

Key domain vocabulary:
- **Arisan** = Rotating savings group (core product concept)
- **Ketua Arisan** = Circle leader / group organizer (key referral persona)
- **OJK Beta** = Regulatory sandbox users
- **Rank** = Fleap's trust/reputation score for Ketua Arisan leaders

---

## 12. AI Agent Context (AIAgentHub)

The AI Agent Hub simulates a conversational AI analyst. When implementing with a real LLM:

- **Analyst mode**: Data retrieval and summary queries (read-only)
- **Decision mode**: Recommendation generation based on current metrics
- **Brainstorm mode**: Creative ideation (content angles, campaign concepts)

Tool calls visible in chat (simulated): `search_content_bank`, `fetch_channel_metrics`, `load_experiment_log`, `query_competitor_data`

System prompt should include: current growth phase, active OJK status, channel health scores, and top-performing content themes from the Content Bank.
