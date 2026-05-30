# Opo v2 — Growth Operations Portal for Fleap

Opo is an internal growth and marketing operations dashboard for Fleap, a digital Arisan (rotating savings) platform. Built with React, TypeScript, Tailwind CSS, and organized with Feature-Sliced Design (FSD) architecture.

**Original Design:** https://www.figma.com/design/vKPWYswgg5bhjufsTPoqgn/Design-Project-Based-on-FSD

---

## 📋 Project Structure

```
src/
├── shared/           # Reusable hooks, utilities, UI components
├── entities/         # Core data types and models
├── features/         # 13 growth operation modules (CampaignManager, ContentBank, etc.)
├── widgets/          # Page-level components (Sidebar, PageHeader, etc.)
├── pages/            # Route containers
├── data/             # Mock data for development
├── app/              # Legacy components (being migrated to FSD)
└── styles/           # Global styles and theme
```

---

## 🚀 Quick Start

### Installation
```bash
pnpm install
```

### Development Server
```bash
pnpm dev
```

Server runs on `http://localhost:5173`

### Build for Production
```bash
pnpm build
```

---

## 🏗️ Architecture

This project uses **Feature-Sliced Design (FSD)** for scalability and maintainability:

- **Shared:** Reusable utilities, custom hooks, UI components
- **Entities:** Core data types and business models
- **Features:** Self-contained feature modules (each is independently testable)
- **Widgets:** Compound components used across pages
- **Pages:** Route-level containers

**See:** [FSD_ARCHITECTURE.md](FSD_ARCHITECTURE.md) for complete patterns and guidelines.

---

## 📊 Build Progress

**Status:** Phase 0 (Setup) ✅ Complete → Ready for Phase 1 (Foundation)

- [x] FSD folder structure created
- [x] Entity types defined (11 data models)
- [x] Mock data generated for all 13 modules
- [x] API specification documented (Phase 7 reference)
- [x] Progress tracker setup (84 tasks total)

**Timeline:** 20-30 hours for complete build (2-3 business days)

See [PROGRESS.md](PROGRESS.md) for detailed task tracking.

---

## 📚 Documentation

| Document | Purpose |
|----------|---------|
| [PROGRESS.md](PROGRESS.md) | Task tracker & burndown chart (84 tasks) |
| [FSD_ARCHITECTURE.md](FSD_ARCHITECTURE.md) | Coding patterns & folder structure |
| [API_SPECIFICATION.md](API_SPECIFICATION.md) | Backend contract for Phase 7 (FastAPI) |
| [design.md](design.md) | Design system reference (colors, typography) |

---

## 🎯 Core Modules (13 Total)

### Priority 1-5 (Core)
1. **Command Center** — Dashboard, KPIs, compliance status
2. **Campaign Manager** — Campaign CRUD, tracking, ROI
3. **Content Calendar** — Date-based content scheduling
4. **Channel Monitor** — Platform performance metrics
5. **Experiment Log** — A/B testing & results tracking

### Priority 6-10 (Secondary)
6. **Content Bank** — Content library & organization
7. **Content Generator** — AI-powered content creation
8. **Community Listening** — Sentiment & mention tracking
9. **Competitor Intelligence** — Competitive analysis
10. **Growth Phase Tracker** — Phase progress & milestones

### Priority 11-13 (Tertiary)
11. **Referral Tracker** — Referral program + Ketua Arisan management
12. **AI Agent Hub** — Agent configuration & monitoring
13. **Notifications** — Full notification center

---

## 🔧 Tech Stack

- **Frontend:** React 18.3 + TypeScript
- **Styling:** Tailwind CSS v4 + motion/react
- **Components:** Radix UI primitives + shadcn-style components
- **Build:** Vite 6.3
- **Form Handling:** React Hook Form
- **Charts:** Recharts
- **Drag & Drop:** React DnD
- **Notifications:** Sonner
- **Routing:** React Router v7

**Phase 7 Backend (Future):**
- **Server:** FastAPI (Python)
- **Database:** Supabase PostgreSQL
- **Auth:** Supabase Auth
- **AI:** Claude Sonnet API (Anthropic)

---

## 🎨 Design System

- **Color:** Indigo-based palette (#4f46e5 primary)
- **Typography:** Plus Jakarta Sans (Google Fonts)
- **Tokens:** Semantic color system with status badges
- **Components:** 40+ Radix UI-based components

See [design.md](design.md) for complete design token reference.

---

## 📝 Version Control

This project uses Git with GitHub for version control. Each phase has a corresponding commit:

```bash
git log --oneline
# View commit history for Phase tracking
```

---

## 🤝 Contributing

Each feature module is self-contained. When building:

1. Follow FSD patterns (see [FSD_ARCHITECTURE.md](FSD_ARCHITECTURE.md))
2. Use mock data from `src/data/mockData.ts`
3. Components in `features/{module}/ui/`
4. Logic in `features/{module}/hooks/`
5. Utilities in `features/{module}/lib/`
6. Export public API from `features/{module}/index.ts`

---

## 📅 Phased Delivery

| Phase | Name | Duration | Status |
|-------|------|----------|--------|
| 0 | Setup & Infrastructure | 1h | ✅ Complete |
| 1 | Foundation | 1-2h | ⏳ Next |
| 2 | Navigation Shell | 2-3h | ⏳ Planned |
| 3-5 | 13 Modules | 13-18h | ⏳ Planned |
| 6 | Polish & Optimization | 4-6h | ⏳ Planned |
| 7 | Backend Integration | Parallel | ⏳ Reference Ready |

---

## 🔐 Environment Setup

Create a `.env.local` file for development:

```
VITE_API_BASE_URL=http://localhost:8000/api
VITE_ENVIRONMENT=development
```

(Phase 7 backend integration will use these variables)

---

## 📞 Support

For questions or issues:
1. Check [FSD_ARCHITECTURE.md](FSD_ARCHITECTURE.md) for coding patterns
2. Review [PROGRESS.md](PROGRESS.md) for current task status
3. See [API_SPECIFICATION.md](API_SPECIFICATION.md) for endpoint references

---

**Last Updated:** 2026-05-30  
**Maintainer:** Fakhrul Faris  
**License:** Proprietary (Fleap Internal)
