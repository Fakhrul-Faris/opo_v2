# Opo FSD (Feature-Sliced Design) Architecture
**Version:** 1.0  
**Date:** 2026-05-30  
**Pattern:** Feature-Sliced Design (FSD)

---

## Overview

This project follows **Feature-Sliced Design (FSD)** principles for scalability, maintainability, and clear separation of concerns. Each feature (module) is self-contained with its own logic, components, and data.

---

## Folder Structure

```
src/
├── shared/                 # Reusable utilities, hooks, UI components
│   ├── ui/                 # Shadcn UI components (pre-built, imported from app/components/ui)
│   ├── utils/              # Helper functions (formatting, validation, API)
│   └── hooks/              # Custom React hooks (useApi, useLocalStorage, etc.)
│
├── entities/               # Core data models and types
│   └── index.ts            # All entity types (Campaign, Content, Experiment, etc.)
│
├── features/               # Feature modules (one per Opo module)
│   ├── command-center/
│   │   ├── ui/             # Module-specific components
│   │   ├── hooks/          # Module-specific hooks
│   │   ├── lib/            # Module-specific utilities
│   │   └── index.ts        # Export barrel (only public API)
│   │
│   ├── campaign-manager/
│   │   ├── ui/
│   │   │   ├── CampaignList.tsx
│   │   │   ├── CampaignForm.tsx
│   │   │   ├── CampaignDetailView.tsx
│   │   │   └── CampaignCard.tsx
│   │   ├── hooks/
│   │   │   ├── useCampaigns.ts
│   │   │   └── useCampaignForm.ts
│   │   ├── lib/
│   │   │   └── campaignUtils.ts
│   │   └── index.ts
│   │
│   ├── content-bank/
│   │   ├── ui/
│   │   ├── hooks/
│   │   ├── lib/
│   │   └── index.ts
│   │
│   ├── content-calendar/       # ... (same structure)
│   ├── content-generator/      # ... (same structure)
│   ├── channel-monitor/        # ... (same structure)
│   ├── community-listening/    # ... (same structure)
│   ├── competitor-intelligence/ # ... (same structure)
│   ├── referral-tracker/       # ... (same structure)
│   ├── experiment-log/         # ... (same structure)
│   ├── growth-phase-tracker/   # ... (same structure)
│   ├── ai-agent-hub/           # ... (same structure)
│   └── notifications/          # ... (same structure)
│
├── widgets/                # Page-level compound components
│   ├── Sidebar.tsx         # Navigation widget
│   ├── PageHeader.tsx      # Common header component
│   └── LayoutShell.tsx     # Wrapper for all pages
│
├── pages/                  # Route pages (minimal, mostly containers)
│   ├── App.tsx             # Root component with routing logic
│   └── AppLayout.tsx       # Layout wrapper
│
├── data/                   # Data layer (mock data for Phase 1-3)
│   └── mockData.ts         # All mock data (replace with API calls in Phase 4)
│
├── main.tsx                # Vite entry point
├── index.css               # Global styles
└── styles/                 # Style files
    ├── globals.css
    ├── theme.css
    ├── tailwind.css
    ├── fonts.css
    └── index.css
```

---

## Naming Conventions

### Files
- **Components:** `PascalCase.tsx` (e.g., `CampaignList.tsx`)
- **Hooks:** `camelCase.ts` (e.g., `useCampaigns.ts`)
- **Utils:** `camelCase.ts` (e.g., `campaignUtils.ts`)
- **Types:** Exported from `entities/index.ts` (e.g., `Campaign`, `Content`)

### Imports
Always use **explicit imports**, never wildcard imports:
```typescript
// ✅ Good
import { Campaign, Content } from '@/entities';
import { CampaignList } from '@/features/campaign-manager';

// ❌ Avoid
import * as types from '@/entities';
import * as campaignManager from '@/features/campaign-manager';
```

### Path Aliases
Use `@/` prefix for absolute imports:
- `@/shared` → `src/shared`
- `@/entities` → `src/entities`
- `@/features` → `src/features`
- `@/widgets` → `src/widgets`
- `@/pages` → `src/pages`
- `@/data` → `src/data`

(Already configured in `vite.config.ts`)

---

## Module Structure (Feature Template)

Each feature (e.g., `campaign-manager`) follows this pattern:

### `features/campaign-manager/ui/`
Contains all React components for this feature:
```typescript
// CampaignList.tsx
import { useCampaigns } from '../hooks/useCampaigns';
import { CampaignCard } from './CampaignCard';

export const CampaignList = () => {
  const { campaigns, loading } = useCampaigns();
  
  return (
    <div>
      {campaigns.map(c => <CampaignCard key={c.id} campaign={c} />)}
    </div>
  );
};
```

### `features/campaign-manager/hooks/`
Contains custom hooks for data fetching and state:
```typescript
// useCampaigns.ts
import { useState, useEffect } from 'react';
import { Campaign } from '@/entities';
import { mockCampaigns } from '@/data/mockData';

export const useCampaigns = () => {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(false);
  
  useEffect(() => {
    // Phase 1-3: Use mock data
    setCampaigns(mockCampaigns);
    
    // Phase 4: Replace with API call
    // const response = await fetch('/api/campaigns');
    // const data = await response.json();
    // setCampaigns(data);
  }, []);
  
  return { campaigns, loading };
};
```

### `features/campaign-manager/lib/`
Contains utility functions:
```typescript
// campaignUtils.ts
import { Campaign } from '@/entities';

export const calculateBudgetUtilization = (campaign: Campaign): number => {
  return (campaign.spent / campaign.budget) * 100;
};

export const getStatusColor = (status: Campaign['status']): string => {
  // ... status to color mapping
};
```

### `features/campaign-manager/index.ts`
Barrel export — only export public API:
```typescript
// Only re-export components that should be visible outside this feature
export { CampaignList } from './ui/CampaignList';
export { CampaignForm } from './ui/CampaignForm';
export { useCampaigns } from './hooks/useCampaigns';
```

---

## Data Flow

### Phase 1-3 (Mock Data)
```
React Component
    ↓
    └→ Custom Hook (useCampaigns)
        ↓
        └→ Import mockCampaigns from src/data/mockData.ts
            ↓
            └→ Return data to component
                ↓
                └→ Render UI
```

**Example:**
```typescript
// In component
const { campaigns } = useCampaigns();
// Hook fetches from mockData.ts
// Component renders campaigns
```

### Phase 4 (Real API)
```
React Component
    ↓
    └→ Custom Hook (useCampaigns)
        ↓
        └→ Call API endpoint /api/campaigns
            ↓
            └→ Parse response JSON
                ↓
                └→ Update React state
                    ↓
                    └→ Render UI
```

**Transition:** Just replace the `useEffect` in hooks — no component changes needed!

---

## Import Paths by Layer

### From Components (React code)
```typescript
// ✅ Import from shared utilities
import { formatDate, calculateROI } from '@/shared/utils';
import { useApi } from '@/shared/hooks';

// ✅ Import from entities
import { Campaign, Content } from '@/entities';

// ✅ Import within same feature
import { CampaignCard } from './CampaignCard';
import { useCampaigns } from '../hooks/useCampaigns';

// ✅ Import from other features (only index.ts)
import { CampaignList } from '@/features/campaign-manager';

// ❌ Never import internals from other features
import { useCampaigns } from '@/features/campaign-manager/hooks/useCampaigns'; // NO!
```

---

## Module Responsibility Matrix

| Module | Primary Concern | Key Components |
|--------|-----------------|-----------------|
| `command-center` | Dashboard, KPIs, overview | KPICard, ActivityFeed, ComplianceStatus |
| `campaign-manager` | Campaign CRUD & tracking | CampaignList, CampaignForm, CampaignDetailView |
| `content-bank` | Content library & organization | ContentGrid, ContentCard, ContentSearch |
| `content-calendar` | Date-based content planning | CalendarView, ContentEventCard, DatePicker |
| `content-generator` | AI-powered content creation | GeneratorForm, PreviewPanel, ToneSelector |
| `channel-monitor` | Platform performance tracking | ChannelMetricsCards, PerformanceChart |
| `community-listening` | Sentiment & mention tracking | MentionFeed, SentimentGauge, KeywordCloud |
| `competitor-intelligence` | Competitive analysis | CompetitorComparison, MetricsBench |
| `referral-tracker` | Referral program & Ketua leads | ReferralList, KetuaCard, CommissionTracker |
| `experiment-log` | A/B testing & results tracking | ExperimentTable, ResultsView, WinnerBadge |
| `growth-phase-tracker` | Phase progress & milestones | PhaseTimeline, MilestoneChecklist |
| `ai-agent-hub` | Agent management & execution | AgentList, AgentLogViewer, ExecuteButton |
| `notifications` | Full notification center view | NotificationList, NotificationDetail |

---

## Best Practices

### 1. Keep Features Independent
- Each feature can be developed/tested in isolation
- Avoid cross-feature dependencies (use `shared/` for common logic)
- One feature should not directly import from another feature's internals

### 2. Use Barrel Exports
```typescript
// features/campaign-manager/index.ts
export { CampaignList } from './ui/CampaignList';
export { useCampaigns } from './hooks/useCampaigns';
```

This creates a single entry point and hides internal structure.

### 3. Keep Components Presentational
- Components should receive data as props
- Logic lives in hooks, not components
- Easy to test and reuse

```typescript
// ✅ Good: Component receives data
interface CampaignCardProps {
  campaign: Campaign;
  onEdit: (id: string) => void;
}

export const CampaignCard = ({ campaign, onEdit }: CampaignCardProps) => {
  return <div onClick={() => onEdit(campaign.id)}>...</div>;
};
```

### 4. Keep Hooks Focused
- One hook = one responsibility
- Use custom hooks for data fetching, form state, etc.
- Compose hooks when needed

```typescript
// ✅ Good: Focused hook
export const useCampaigns = () => {
  const [campaigns, setCampaigns] = useState([]);
  // ... fetch logic only
  return { campaigns, loading };
};
```

### 5. Mock Data to API Transition
The mock data layer allows Phase 1-3 to be completely independent of backend development:

```typescript
// useCampaigns.ts (Phase 1-3)
import { mockCampaigns } from '@/data/mockData';

// Phase 4: Just swap the data source
// import { api } from '@/shared/utils/api';
// const data = await api.campaigns.list();
```

---

## Phase-by-Phase Implementation

### Phase 1-2: Foundation & Navigation
- Create folder structure ✓
- Create entities/index.ts ✓
- Create src/data/mockData.ts ✓
- Implement Sidebar (widget)
- Implement CommandCenter (feature)

### Phase 3: Core Modules
For each of the 5 core modules:
1. Create feature folder with `ui/`, `hooks/`, `lib/`, `index.ts`
2. Build components in `ui/`
3. Create hooks in `hooks/` (use mock data initially)
4. Export public API from `index.ts`
5. Test navigation from Sidebar

### Phase 4: API Integration
- Create `@/shared/utils/api.ts` with API client
- Update all hooks to call API instead of mock data
- No component changes needed — just swap data source!

---

## Code Example: Campaign Manager Feature

### `features/campaign-manager/hooks/useCampaigns.ts`
```typescript
import { useState, useEffect } from 'react';
import { Campaign } from '@/entities';
import { mockCampaigns } from '@/data/mockData';

export const useCampaigns = (filters?: { status?: Campaign['status'] }) => {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    try {
      // Phase 1-3: Mock data
      let result = mockCampaigns;
      if (filters?.status) {
        result = result.filter(c => c.status === filters.status);
      }
      setCampaigns(result);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }, [filters?.status]);

  return { campaigns, loading, error };
};
```

### `features/campaign-manager/ui/CampaignList.tsx`
```typescript
import { CampaignStatus } from '@/entities';
import { useCampaigns } from '../hooks/useCampaigns';
import { CampaignCard } from './CampaignCard';
import { useState } from 'react';

export const CampaignList = () => {
  const [statusFilter, setStatusFilter] = useState<CampaignStatus>('active');
  const { campaigns, loading } = useCampaigns({ status: statusFilter });

  if (loading) return <div>Loading campaigns...</div>;

  return (
    <div>
      <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as CampaignStatus)}>
        <option value="active">Active</option>
        <option value="draft">Draft</option>
        <option value="completed">Completed</option>
      </select>
      
      <div className="grid gap-4">
        {campaigns.map(campaign => (
          <CampaignCard key={campaign.id} campaign={campaign} />
        ))}
      </div>
    </div>
  );
};
```

### `features/campaign-manager/index.ts`
```typescript
// Public API exports only
export { CampaignList } from './ui/CampaignList';
export { CampaignForm } from './ui/CampaignForm';
export { useCampaigns } from './hooks/useCampaigns';

// Don't export internals:
// export { CampaignCard }; // No! This is internal
// export { campaignUtils }; // No! Keep internal
```

---

## Testing Strategy (Phase 6)

```typescript
// features/campaign-manager/__tests__/useCampaigns.test.ts
import { renderHook } from '@testing-library/react';
import { useCampaigns } from '../hooks/useCampaigns';

test('fetches campaigns', () => {
  const { result } = renderHook(() => useCampaigns());
  expect(result.current.campaigns.length).toBeGreaterThan(0);
});

test('filters by status', () => {
  const { result } = renderHook(() => useCampaigns({ status: 'active' }));
  expect(result.current.campaigns.every(c => c.status === 'active')).toBe(true);
});
```

---

## Migration Checklist (Phase 4)

- [ ] Create `src/shared/utils/api.ts` with fetch wrapper
- [ ] Create `src/shared/hooks/useApi.ts` generic hook
- [ ] Update each module's hooks to use API instead of mock data
- [ ] Setup error boundaries for API failures
- [ ] Add loading skeletons
- [ ] Test each module with real API responses

---

**Last Updated:** 2026-05-30

