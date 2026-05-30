// Entity types for all Opo modules
// These define the data shapes for campaigns, content, experiments, etc.

export type CampaignStatus = 'draft' | 'scheduled' | 'active' | 'paused' | 'completed' | 'archived';
export type ContentStatus = 'draft' | 'scheduled' | 'published' | 'archived';
export type ExperimentStatus = 'draft' | 'running' | 'completed' | 'paused' | 'failed';
export type GrowthPhase = 'awareness' | 'consideration' | 'activation' | 'retention' | 'advocacy';
export type Platform = 'tiktok' | 'threads' | 'reddit' | 'email' | 'telegram';
export type AIAgentStatus = 'idle' | 'running' | 'error' | 'paused';
export type NotificationType = 'info' | 'success' | 'warning' | 'error';

// ═══════════════════════════════════════════════════════════════
// CAMPAIGNS
// ═══════════════════════════════════════════════════════════════

export interface Campaign {
  id: string;
  name: string;
  objective: string;
  description: string;
  status: CampaignStatus;
  platforms: Platform[];
  startDate: string;
  endDate: string;
  budget: number;
  spent: number;
  impressions: number;
  clicks: number;
  conversions: number;
  createdAt: string;
  updatedAt: string;
}

// ═══════════════════════════════════════════════════════════════
// CONTENT
// ═══════════════════════════════════════════════════════════════

export interface Content {
  id: string;
  title: string;
  body: string;
  type: 'post' | 'carousel' | 'video' | 'story' | 'article';
  status: ContentStatus;
  platforms: Platform[];
  tags: string[];
  scheduledAt?: string;
  publishedAt?: string;
  engagement: {
    likes: number;
    comments: number;
    shares: number;
    views: number;
  };
  createdAt: string;
  updatedAt: string;
}

export interface ContentCalendarEvent {
  id: string;
  contentId: string;
  date: string;
  platform: Platform;
  status: ContentStatus;
}

// ═══════════════════════════════════════════════════════════════
// CHANNELS
// ═══════════════════════════════════════════════════════════════

export interface ChannelMetrics {
  platform: Platform;
  followers: number;
  engagement: number;
  impressions: number;
  clicks: number;
  conversions: number;
  conversionRate: number;
  avgEngagementRate: number;
  lastUpdated: string;
}

export interface ChannelPost {
  id: string;
  platform: Platform;
  postId: string;
  content: string;
  engagement: {
    likes: number;
    comments: number;
    shares: number;
  };
  postedAt: string;
}

// ═══════════════════════════════════════════════════════════════
// COMMUNITY LISTENING
// ═══════════════════════════════════════════════════════════════

export interface Mention {
  id: string;
  platform: Platform;
  author: string;
  content: string;
  sentiment: 'positive' | 'neutral' | 'negative';
  engagement: number;
  url: string;
  timestamp: string;
}

export interface CommunityMetrics {
  totalMentions: number;
  positiveMentions: number;
  negativeMentions: number;
  neutralMentions: number;
  topKeywords: string[];
  engagementTrend: Array<{ date: string; count: number }>;
}

// ═══════════════════════════════════════════════════════════════
// COMPETITOR INTELLIGENCE
// ═══════════════════════════════════════════════════════════════

export interface Competitor {
  id: string;
  name: string;
  website: string;
  platforms: { platform: Platform; handle: string }[];
  description: string;
}

export interface CompetitorMetrics {
  competitorId: string;
  followers: Record<Platform, number>;
  engagement: Record<Platform, number>;
  postFrequency: Record<Platform, number>;
  topPlatform: Platform;
  strengths: string[];
  weaknesses: string[];
  lastAnalyzedAt: string;
}

// ═══════════════════════════════════════════════════════════════
// EXPERIMENTS
// ═══════════════════════════════════════════════════════════════

export interface Experiment {
  id: string;
  name: string;
  hypothesis: string;
  platform: Platform;
  startDate: string;
  endDate: string;
  status: ExperimentStatus;
  control: {
    description: string;
    metrics: Record<string, number>;
  };
  variant: {
    description: string;
    metrics: Record<string, number>;
  };
  result?: 'winner_control' | 'winner_variant' | 'inconclusive';
  confidence?: number;
  createdAt: string;
}

// ═══════════════════════════════════════════════════════════════
// REFERRALS & KETUA ARISAN
// ═══════════════════════════════════════════════════════════════

export interface Referral {
  id: string;
  referrerId: string;
  referrerName: string;
  referreeId: string;
  refereeName: string;
  referralCode: string;
  status: 'pending' | 'confirmed' | 'rewarded';
  rewardAmount: number;
  createdAt: string;
  completedAt?: string;
}

export interface KetuaArisan {
  id: string;
  name: string;
  phone: string;
  circlesLed: number;
  totalMembers: number;
  activeMembers: number;
  totalVolume: number;
  commission: number;
  status: 'active' | 'inactive' | 'suspended';
  joinedAt: string;
  lastActive: string;
}

// ═══════════════════════════════════════════════════════════════
// GROWTH PHASE TRACKER
// ═══════════════════════════════════════════════════════════════

export interface GrowthPhaseMetrics {
  phase: GrowthPhase;
  status: 'not_started' | 'in_progress' | 'completed';
  startDate?: string;
  endDate?: string;
  milestones: Milestone[];
  kpis: {
    downloads: number;
    circlesCreated: number;
    activationRate: number;
    retention30: number;
  };
}

export interface Milestone {
  id: string;
  title: string;
  description: string;
  targetDate: string;
  completed: boolean;
  completedAt?: string;
}

// ═══════════════════════════════════════════════════════════════
// AI AGENT
// ═══════════════════════════════════════════════════════════════

export interface AIAgent {
  id: string;
  name: string;
  description: string;
  status: AIAgentStatus;
  capability: 'analysis' | 'brainstorm' | 'decision' | 'monitoring';
  lastRun?: string;
  nextRun?: string;
  enabled: boolean;
}

export interface AgentLog {
  id: string;
  agentId: string;
  timestamp: string;
  action: string;
  input: Record<string, any>;
  output: Record<string, any>;
  status: 'success' | 'error';
  duration: number; // ms
}

// ═══════════════════════════════════════════════════════════════
// NOTIFICATIONS
// ═══════════════════════════════════════════════════════════════

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  module: string;
  read: boolean;
  actionUrl?: string;
  timestamp: string;
}

// ═══════════════════════════════════════════════════════════════
// COMMAND CENTER (DASHBOARD)
// ═══════════════════════════════════════════════════════════════

export interface DashboardKPI {
  label: string;
  value: number | string;
  unit?: string;
  trend?: number; // percentage
  trendDirection?: 'up' | 'down' | 'neutral';
}

export interface ActivityFeedItem {
  id: string;
  timestamp: string;
  action: string;
  module: string;
  details: string;
}

export interface ComplianceStatus {
  ojkRegistration: 'pending' | 'in_review' | 'approved' | 'rejected';
  pseRegistration: 'pending' | 'in_review' | 'approved' | 'rejected';
  lastUpdated: string;
  nextReview?: string;
}
