# Opo Backend API Specification
**Status:** Phase 4 (Implementation Guide)  
**Version:** 1.0  
**Date:** 2026-05-30

> This document defines all API endpoints and contracts for the Opo FastAPI backend. Use this as a reference for Phase 4 implementation. Until Phase 4, the frontend uses mock data from `src/data/mockData.ts`.

---

## Architecture Overview

```
React Frontend (localhost:5173)
        ↓ REST API (fetch/axios)
FastAPI Backend (localhost:8000)
        ↓ SQL queries
Supabase PostgreSQL + pgvector
        ↓ API calls
Claude Sonnet API (Anthropic)
        ↓ Dispatch
Telegram Bot API
```

---

## Base Configuration

- **Base URL:** `http://localhost:8000/api` (dev) | `https://api.fleap-opo.com/api` (prod)
- **Auth:** Bearer token in `Authorization` header (Supabase JWT)
- **Content-Type:** `application/json`
- **Response Format:** All responses are JSON with optional pagination

---

## Response Format

### Success Response
```json
{
  "success": true,
  "data": {...},
  "message": "Operation successful"
}
```

### Paginated Response
```json
{
  "success": true,
  "data": [...],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 147,
    "pages": 8
  }
}
```

### Error Response
```json
{
  "success": false,
  "error": "error_code",
  "message": "Human readable error message",
  "details": {}
}
```

---

## Authentication Endpoints

### POST /auth/login
Login with email/password, receive JWT token.

**Request:**
```json
{
  "email": "founder@fleap.id",
  "password": "secure_password"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "token": "eyJhbGc...",
    "user": {
      "id": "user_001",
      "email": "founder@fleap.id",
      "name": "Founder Name"
    }
  }
}
```

### POST /auth/logout
Invalidate current session token.

**Response (200):**
```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

### GET /auth/me
Get current authenticated user profile.

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "user_001",
    "email": "founder@fleap.id",
    "name": "Founder",
    "preferences": {
      "theme": "light",
      "notifications": true
    }
  }
}
```

---

## Campaign Endpoints

### GET /campaigns
List all campaigns with optional filtering/sorting.

**Query Parameters:**
```
?status=active&sort=created_at&limit=20&page=1
```

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "camp_001",
      "name": "Arisan Summer Blast 2026",
      "objective": "Increase circle creation among Gen Z",
      "status": "active",
      "platforms": ["tiktok", "threads"],
      "startDate": "2026-05-16T...",
      "endDate": "2026-06-15T...",
      "budget": 5000000,
      "spent": 3200000,
      "impressions": 2400000,
      "clicks": 186000,
      "conversions": 4320,
      "createdAt": "2026-05-01T..."
    }
  ],
  "pagination": { ... }
}
```

### GET /campaigns/{id}
Get single campaign details.

**Response (200):**
```json
{
  "success": true,
  "data": { ... } // Full campaign object
}
```

### POST /campaigns
Create new campaign.

**Request:**
```json
{
  "name": "Campaign Name",
  "objective": "Goal description",
  "description": "Details",
  "platforms": ["tiktok", "threads"],
  "startDate": "2026-06-01T00:00:00Z",
  "endDate": "2026-06-30T23:59:59Z",
  "budget": 5000000
}
```

**Response (201):**
```json
{
  "success": true,
  "data": { "id": "camp_new", ... }
}
```

### PATCH /campaigns/{id}
Update campaign (partial).

**Request:**
```json
{
  "status": "paused",
  "budget": 6000000
}
```

**Response (200):**
```json
{
  "success": true,
  "data": { ... }
}
```

### DELETE /campaigns/{id}
Delete or archive campaign.

**Response (200):**
```json
{
  "success": true,
  "message": "Campaign deleted"
}
```

---

## Content Endpoints

### GET /content
List all content with filters.

**Query Parameters:**
```
?status=published&platform=tiktok&tags=arisan&limit=20
```

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "content_001",
      "title": "Why Your Arisan Should Be Digital",
      "body": "Video content...",
      "type": "video",
      "status": "published",
      "platforms": ["tiktok", "threads"],
      "tags": ["arisan", "fintech"],
      "publishedAt": "2026-05-25T...",
      "engagement": {
        "likes": 12400,
        "comments": 840,
        "shares": 3200,
        "views": 284000
      }
    }
  ]
}
```

### POST /content
Create new content.

**Request:**
```json
{
  "title": "Content Title",
  "body": "Content body or caption",
  "type": "video|carousel|post|story|article",
  "platforms": ["tiktok", "threads"],
  "tags": ["tag1", "tag2"],
  "scheduledAt": "2026-06-05T14:00:00Z"
}
```

**Response (201):**
```json
{
  "success": true,
  "data": { "id": "content_new", ... }
}
```

### PATCH /content/{id}
Update content.

**Response (200):**
```json
{
  "success": true,
  "data": { ... }
}
```

### POST /content/{id}/publish
Publish content to platforms.

**Request:**
```json
{
  "platforms": ["tiktok", "threads"]
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Content published to 2 platforms"
}
```

---

## Content Calendar Endpoints

### GET /content-calendar
Get calendar events for date range.

**Query Parameters:**
```
?startDate=2026-06-01&endDate=2026-06-30
```

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "event_001",
      "contentId": "content_001",
      "date": "2026-06-05",
      "platform": "tiktok",
      "status": "scheduled"
    }
  ]
}
```

### POST /content-calendar/reschedule
Reschedule content to different date/time.

**Request:**
```json
{
  "contentId": "content_001",
  "newDate": "2026-06-06T15:00:00Z"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": { ... }
}
```

---

## Channel Metrics Endpoints

### GET /channels
Get metrics for all channels.

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "platform": "tiktok",
      "followers": 45200,
      "engagement": 8.4,
      "impressions": 2840000,
      "clicks": 185600,
      "conversions": 4320,
      "conversionRate": 2.33,
      "avgEngagementRate": 8.4,
      "lastUpdated": "2026-05-29T..."
    }
  ]
}
```

### GET /channels/{platform}
Get specific channel metrics.

**Response (200):**
```json
{
  "success": true,
  "data": { ... }
}
```

### POST /channels/{platform}/sync
Trigger manual sync with platform (TikTok API, Threads API, etc.).

**Response (200):**
```json
{
  "success": true,
  "message": "Synced 23 new posts from TikTok"
}
```

---

## Community Listening Endpoints

### GET /community/mentions
Get mentions and sentiment data.

**Query Parameters:**
```
?platform=all&sentiment=all&limit=50&offset=0
```

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "mention_001",
      "platform": "reddit",
      "author": "u/user",
      "content": "Great app!",
      "sentiment": "positive",
      "engagement": 127,
      "url": "https://...",
      "timestamp": "2026-05-28T..."
    }
  ]
}
```

### GET /community/metrics
Get aggregated community listening metrics.

**Response (200):**
```json
{
  "success": true,
  "data": {
    "totalMentions": 247,
    "positiveMentions": 154,
    "negativeMentions": 43,
    "neutralMentions": 50,
    "topKeywords": ["arisan", "safe", "easy"],
    "engagementTrend": [
      { "date": "2026-05-23", "count": 28 }
    ]
  }
}
```

### POST /community/alerts/subscribe
Set up alert for specific keywords/sentiment.

**Request:**
```json
{
  "keyword": "fleap",
  "sentiment": "negative",
  "threshold": 5
}
```

**Response (201):**
```json
{
  "success": true,
  "data": { "id": "alert_001" }
}
```

---

## Competitor Intelligence Endpoints

### GET /competitors
List all tracked competitors.

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "comp_001",
      "name": "AriFin",
      "website": "https://arifin.id",
      "platforms": [
        { "platform": "tiktok", "handle": "@arifinid" }
      ],
      "description": "Direct competitor"
    }
  ]
}
```

### POST /competitors
Add new competitor to track.

**Request:**
```json
{
  "name": "Competitor Name",
  "website": "https://...",
  "platforms": [
    { "platform": "tiktok", "handle": "@handle" }
  ]
}
```

**Response (201):**
```json
{
  "success": true,
  "data": { "id": "comp_new", ... }
}
```

### GET /competitors/{id}/metrics
Get metrics for specific competitor.

**Response (200):**
```json
{
  "success": true,
  "data": {
    "competitorId": "comp_001",
    "followers": {
      "tiktok": 128000,
      "threads": 24000
    },
    "engagement": {
      "tiktok": 12.3,
      "threads": 4.8
    },
    "strengths": ["High follower count"],
    "weaknesses": ["Low engagement on Threads"]
  }
}
```

---

## Experiment Endpoints

### GET /experiments
List all experiments.

**Query Parameters:**
```
?status=all&sort=created_at
```

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "exp_001",
      "name": "Short-form vs Long-form on Threads",
      "hypothesis": "Long-form will convert better",
      "platform": "threads",
      "startDate": "2026-05-16T...",
      "endDate": "2026-05-29T...",
      "status": "completed",
      "control": { "description": "...", "metrics": { ... } },
      "variant": { "description": "...", "metrics": { ... } },
      "result": "winner_variant",
      "confidence": 0.92
    }
  ]
}
```

### POST /experiments
Create new A/B test.

**Request:**
```json
{
  "name": "Experiment Name",
  "hypothesis": "What you expect to find",
  "platform": "tiktok",
  "control": {
    "description": "Control variant"
  },
  "variant": {
    "description": "Test variant"
  },
  "startDate": "2026-06-01T00:00:00Z",
  "endDate": "2026-06-14T23:59:59Z"
}
```

**Response (201):**
```json
{
  "success": true,
  "data": { "id": "exp_new", ... }
}
```

### POST /experiments/{id}/conclude
End experiment and declare winner.

**Request:**
```json
{
  "result": "winner_variant",
  "notes": "Variant showed 14% conversion vs 12% control"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": { ... }
}
```

---

## Referral & Ketua Arisan Endpoints

### GET /referrals
List all referrals.

**Query Parameters:**
```
?status=all&limit=50
```

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "ref_001",
      "referrerId": "user_001",
      "referrerName": "Budi Santoso",
      "referreeId": "user_234",
      "refereeName": "Siti Nurhaliza",
      "status": "rewarded",
      "rewardAmount": 50000,
      "createdAt": "2026-05-01T..."
    }
  ]
}
```

### GET /ketua-arisan
List all Ketua Arisan leaders.

**Query Parameters:**
```
?status=active
```

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "ketua_001",
      "name": "Budi Santoso",
      "phone": "+62 812 3456 7890",
      "circlesLed": 12,
      "totalMembers": 84,
      "activeMembers": 78,
      "totalVolume": 2400000000,
      "commission": 12000000,
      "status": "active",
      "joinedAt": "2026-02-01T...",
      "lastActive": "2026-05-29T..."
    }
  ]
}
```

### POST /ketua-arisan
Onboard new Ketua leader.

**Request:**
```json
{
  "name": "Ketua Name",
  "phone": "+62 ...",
  "email": "ketua@example.com"
}
```

**Response (201):**
```json
{
  "success": true,
  "data": { "id": "ketua_new", ... }
}
```

---

## Growth Phase Tracker Endpoints

### GET /growth-phases
Get growth phase metrics and milestones.

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "phase": "awareness",
      "status": "completed",
      "startDate": "2026-02-10T...",
      "endDate": "2026-04-10T...",
      "milestones": [
        {
          "id": "ms_001",
          "title": "Product launch on TikTok",
          "targetDate": "2026-04-01T...",
          "completed": true,
          "completedAt": "2026-03-27T..."
        }
      ],
      "kpis": {
        "downloads": 0,
        "circlesCreated": 0
      }
    }
  ]
}
```

### PATCH /growth-phases/{phase}
Update phase status or add milestone.

**Request:**
```json
{
  "status": "completed",
  "milestone": {
    "title": "New milestone",
    "targetDate": "2026-06-30T00:00:00Z"
  }
}
```

**Response (200):**
```json
{
  "success": true,
  "data": { ... }
}
```

---

## AI Agent Endpoints

### GET /agents
List all AI agents and their status.

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "agent_001",
      "name": "Content Analyzer",
      "description": "Analyzes content performance",
      "status": "idle",
      "capability": "analysis",
      "lastRun": "2026-05-29T...",
      "nextRun": "2026-05-30T...",
      "enabled": true
    }
  ]
}
```

### POST /agents/{id}/run
Trigger agent execution.

**Request:**
```json
{
  "params": {
    "campaignId": "camp_001"
  }
}
```

**Response (202 - Accepted):**
```json
{
  "success": true,
  "data": {
    "taskId": "task_abc123",
    "status": "running"
  }
}
```

### GET /agents/{id}/logs
Get execution logs for specific agent.

**Query Parameters:**
```
?limit=50&offset=0
```

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "log_001",
      "timestamp": "2026-05-29T...",
      "action": "analyze_campaign",
      "status": "success",
      "duration": 2340,
      "output": { ... }
    }
  ]
}
```

### PATCH /agents/{id}
Enable/disable agent or update settings.

**Request:**
```json
{
  "enabled": false
}
```

**Response (200):**
```json
{
  "success": true,
  "data": { ... }
}
```

---

## Notification Endpoints

### GET /notifications
Get notifications for current user.

**Query Parameters:**
```
?read=false&limit=50&offset=0
```

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "notif_001",
      "type": "success",
      "title": "Campaign Posted",
      "message": "Your campaign was published",
      "module": "campaign-manager",
      "read": false,
      "timestamp": "2026-05-29T..."
    }
  ]
}
```

### PATCH /notifications/{id}
Mark notification as read.

**Request:**
```json
{
  "read": true
}
```

**Response (200):**
```json
{
  "success": true,
  "data": { ... }
}
```

### DELETE /notifications/{id}
Delete/archive notification.

**Response (200):**
```json
{
  "success": true,
  "message": "Notification deleted"
}
```

---

## Command Center Endpoints

### GET /dashboard
Get dashboard overview data (KPIs, activity feed, compliance).

**Response (200):**
```json
{
  "success": true,
  "data": {
    "kpis": [
      {
        "label": "Total Downloads",
        "value": "28.4k",
        "trend": 24,
        "trendDirection": "up"
      }
    ],
    "activityFeed": [
      {
        "id": "activity_001",
        "timestamp": "2026-05-29T...",
        "action": "Campaign created",
        "module": "campaign-manager",
        "details": "..."
      }
    ],
    "complianceStatus": {
      "ojkRegistration": "in_review",
      "pseRegistration": "pending",
      "nextReview": "2026-06-20T..."
    }
  }
}
```

### POST /dashboard/chart-data
Get time-series chart data for dashboards.

**Request:**
```json
{
  "metric": "conversions|downloads|engagement|roi",
  "period": "7d|30d|90d",
  "groupBy": "day|week|month"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": [
    { "date": "2026-05-23", "value": 284 },
    { "date": "2026-05-24", "value": 312 }
  ]
}
```

---

## Error Codes

| Code | Meaning |
|------|---------|
| `UNAUTHORIZED` | Missing/invalid auth token |
| `FORBIDDEN` | User lacks permissions |
| `NOT_FOUND` | Resource not found |
| `VALIDATION_ERROR` | Invalid request data |
| `DUPLICATE_ERROR` | Resource already exists |
| `RATE_LIMIT_EXCEEDED` | Too many requests |
| `INTERNAL_ERROR` | Server error |

---

## Implementation Notes for Phase 4

1. **Database Schema** — Create tables for campaigns, content, experiments, etc. using Supabase Migrations
2. **Auth Flow** — Use Supabase Auth with JWT tokens
3. **Caching** — Cache frequently accessed data (channels, competitors) for 1 hour
4. **Real-time Updates** — Use Supabase Realtime for notifications and live data
5. **AI Integration** — Claude Sonnet API for agent tasks (async with message queue)
6. **Platform Integrations** — TikTok API, Threads API, Reddit API for syncing posts/metrics
7. **Error Handling** — All endpoints should return structured error responses
8. **Logging** — Log all agent runs and API calls for debugging
9. **Rate Limiting** — 100 requests/min per user
10. **Pagination** — Default 20 items/page, max 100

---

## Testing Strategy

- **Unit Tests:** Test all data models and validators
- **Integration Tests:** Test API endpoints with mock Supabase
- **E2E Tests:** Test full flows (create campaign → publish → track metrics)
- **Load Testing:** Simulate 100+ concurrent users
- **Security Tests:** SQL injection, XSS, CSRF prevention

