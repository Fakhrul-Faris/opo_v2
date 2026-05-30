// Comprehensive mock data for all Opo modules
// Replace with real API calls in Phase 4 backend integration

import * as Types from '../entities';

// ═══════════════════════════════════════════════════════════════
// HELPERS
// ═══════════════════════════════════════════════════════════════

const generateId = () => `id_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
const daysAgo = (days: number) => new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
const daysFromNow = (days: number) => new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();

// ═══════════════════════════════════════════════════════════════
// CAMPAIGNS
// ═══════════════════════════════════════════════════════════════

export const mockCampaigns: Types.Campaign[] = [
  {
    id: generateId(),
    name: 'Arisan Summer Blast 2026',
    objective: 'Increase circle creation among Gen Z',
    description: 'TikTok-first campaign targeting users aged 18-25 with short-form educational content about Arisan benefits',
    status: 'active',
    platforms: ['tiktok', 'threads'],
    startDate: daysAgo(14),
    endDate: daysFromNow(16),
    budget: 5000000, // IDR
    spent: 3200000,
    impressions: 2400000,
    clicks: 186000,
    conversions: 4320,
    createdAt: daysAgo(30),
    updatedAt: daysAgo(2),
  },
  {
    id: generateId(),
    name: 'Referral Incentive Program',
    objective: 'Growth through network effects',
    description: 'Push existing users to refer friends with tiered rewards',
    status: 'active',
    platforms: ['email', 'telegram'],
    startDate: daysAgo(45),
    endDate: daysFromNow(45),
    budget: 2000000,
    spent: 1200000,
    impressions: 580000,
    clicks: 94000,
    conversions: 2350,
    createdAt: daysAgo(60),
    updatedAt: daysAgo(1),
  },
  {
    id: generateId(),
    name: 'Ketua Arisan Recruitment Wave 1',
    objective: 'Onboard 500 Ketua leaders',
    description: 'LinkedIn and Reddit campaign targeting potential circle leaders',
    status: 'completed',
    platforms: ['reddit'],
    startDate: daysAgo(90),
    endDate: daysAgo(10),
    budget: 3000000,
    spent: 3000000,
    impressions: 950000,
    clicks: 142000,
    conversions: 523,
    createdAt: daysAgo(120),
    updatedAt: daysAgo(10),
  },
  {
    id: generateId(),
    name: 'Community Trust Building',
    objective: 'Establish credibility and reduce churn',
    description: 'Long-form content series on Threads about financial literacy and Arisan mechanics',
    status: 'draft',
    platforms: ['threads'],
    startDate: daysFromNow(7),
    endDate: daysFromNow(37),
    budget: 1500000,
    spent: 0,
    impressions: 0,
    clicks: 0,
    conversions: 0,
    createdAt: daysAgo(2),
    updatedAt: daysAgo(2),
  },
];

// ═══════════════════════════════════════════════════════════════
// CONTENT
// ═══════════════════════════════════════════════════════════════

export const mockContent: Types.Content[] = [
  {
    id: generateId(),
    title: 'Why Your Arisan Should Be Digital',
    body: 'Video showing how Fleap makes managing Arisan groups seamless, safe, and transparent. Features: instant wallet transfers, built-in trust mechanics, compliance with Indonesian fintech standards.',
    type: 'video',
    status: 'published',
    platforms: ['tiktok', 'threads'],
    tags: ['arisan', 'fintech', 'digital-transformation', 'trust'],
    publishedAt: daysAgo(5),
    engagement: {
      likes: 12400,
      comments: 840,
      shares: 3200,
      views: 284000,
    },
    createdAt: daysAgo(8),
    updatedAt: daysAgo(5),
  },
  {
    id: generateId(),
    title: 'How to Create Your First Circle',
    body: 'Step-by-step guide. Carousel post showing: 1) Download app 2) Create circle 3) Invite friends 4) Set schedule 5) Start saving. Includes icons and animations.',
    type: 'carousel',
    status: 'published',
    platforms: ['tiktok', 'threads'],
    tags: ['how-to', 'onboarding', 'circles'],
    publishedAt: daysAgo(12),
    engagement: {
      likes: 8900,
      comments: 420,
      shares: 1200,
      views: 156000,
    },
    createdAt: daysAgo(14),
    updatedAt: daysAgo(12),
  },
  {
    id: generateId(),
    title: 'Community Spotlight: Budi\'s Circle Success',
    body: 'User testimonial: "My Arisan circle saved 10 million in 8 months. The transparent ledger feature helped everyone trust the system." - Budi, Jakarta. Real story, real impact.',
    type: 'post',
    status: 'scheduled',
    platforms: ['threads', 'reddit'],
    tags: ['testimonial', 'success-story', 'community'],
    scheduledAt: daysFromNow(3),
    engagement: {
      likes: 0,
      comments: 0,
      shares: 0,
      views: 0,
    },
    createdAt: daysAgo(1),
    updatedAt: daysAgo(1),
  },
  {
    id: generateId(),
    title: 'Safety First: Your Funds Are Protected',
    body: 'Thread explaining Fleap\'s escrow security features, regulatory compliance (OJK Sandbox), and fraud prevention mechanisms. Build confidence in the platform.',
    type: 'article',
    status: 'draft',
    platforms: ['threads'],
    tags: ['security', 'compliance', 'trust'],
    engagement: {
      likes: 0,
      comments: 0,
      shares: 0,
      views: 0,
    },
    createdAt: daysAgo(3),
    updatedAt: daysAgo(3),
  },
];

export const mockContentCalendarEvents: Types.ContentCalendarEvent[] = mockContent.map((c) => ({
  id: generateId(),
  contentId: c.id,
  date: c.scheduledAt || c.publishedAt || new Date().toISOString().split('T')[0],
  platform: (c.platforms[0] as Types.Platform) || 'tiktok',
  status: c.status,
}));

// ═══════════════════════════════════════════════════════════════
// CHANNEL METRICS
// ═══════════════════════════════════════════════════════════════

export const mockChannelMetrics: Types.ChannelMetrics[] = [
  {
    platform: 'tiktok',
    followers: 45200,
    engagement: 8.4,
    impressions: 2840000,
    clicks: 185600,
    conversions: 4320,
    conversionRate: 2.33,
    avgEngagementRate: 8.4,
    lastUpdated: daysAgo(1),
  },
  {
    platform: 'threads',
    followers: 12800,
    engagement: 5.2,
    impressions: 640000,
    clicks: 48000,
    conversions: 950,
    conversionRate: 1.98,
    avgEngagementRate: 5.2,
    lastUpdated: daysAgo(1),
  },
  {
    platform: 'reddit',
    followers: 0,
    engagement: 3.8,
    impressions: 340000,
    clicks: 28900,
    conversions: 580,
    conversionRate: 2.0,
    avgEngagementRate: 3.8,
    lastUpdated: daysAgo(1),
  },
  {
    platform: 'email',
    followers: 23400,
    engagement: 6.5,
    impressions: 234000,
    clicks: 15210,
    conversions: 1220,
    conversionRate: 8.02,
    avgEngagementRate: 6.5,
    lastUpdated: daysAgo(1),
  },
  {
    platform: 'telegram',
    followers: 8900,
    engagement: 12.1,
    impressions: 134000,
    clicks: 16214,
    conversions: 1842,
    conversionRate: 11.36,
    avgEngagementRate: 12.1,
    lastUpdated: daysAgo(1),
  },
];

// ═══════════════════════════════════════════════════════════════
// COMMUNITY LISTENING
// ═══════════════════════════════════════════════════════════════

export const mockMentions: Types.Mention[] = [
  {
    id: generateId(),
    platform: 'reddit',
    author: 'u/savings_enthusiast',
    content: 'Just started my first Arisan on Fleap. The interface is so intuitive and the fees are transparent. Highly recommend!',
    sentiment: 'positive',
    engagement: 127,
    url: 'https://reddit.com/r/Indonesia/comments/...',
    timestamp: daysAgo(2),
  },
  {
    id: generateId(),
    platform: 'tiktok',
    author: '@rinibanget',
    content: 'Why hasn\'t the Fleap app loaded in 30 minutes?? Very frustrating UI issues',
    sentiment: 'negative',
    engagement: 45,
    url: 'https://tiktok.com/@rinibanget/video/...',
    timestamp: daysAgo(1),
  },
  {
    id: generateId(),
    platform: 'threads',
    author: 'John Fintech',
    content: 'Fleap is an interesting approach to Arisan in the Web3 age. Looking forward to their OJK approval.',
    sentiment: 'neutral',
    engagement: 23,
    url: 'https://threads.net/@johnfintech/...',
    timestamp: daysAgo(3),
  },
];

export const mockCommunityMetrics: Types.CommunityMetrics = {
  totalMentions: 247,
  positiveMentions: 154,
  negativeMentions: 43,
  neutralMentions: 50,
  topKeywords: ['arisan', 'transparent', 'safe', 'easy', 'savings', 'trust', 'community'],
  engagementTrend: [
    { date: daysAgo(7).split('T')[0], count: 28 },
    { date: daysAgo(6).split('T')[0], count: 35 },
    { date: daysAgo(5).split('T')[0], count: 42 },
    { date: daysAgo(4).split('T')[0], count: 38 },
    { date: daysAgo(3).split('T')[0], count: 51 },
    { date: daysAgo(2).split('T')[0], count: 45 },
    { date: daysAgo(1).split('T')[0], count: 58 },
  ],
};

// ═══════════════════════════════════════════════════════════════
// COMPETITOR INTELLIGENCE
// ═══════════════════════════════════════════════════════════════

export const mockCompetitors: Types.Competitor[] = [
  {
    id: generateId(),
    name: 'AriFin',
    website: 'https://arifin.id',
    platforms: [
      { platform: 'tiktok', handle: '@arifinid' },
      { platform: 'threads', handle: '@arifinid' },
    ],
    description: 'Direct Arisan competitor with more aggressive marketing spend',
  },
  {
    id: generateId(),
    name: 'Kumpul',
    website: 'https://kumpulapp.id',
    platforms: [
      { platform: 'tiktok', handle: '@kumpulapps' },
      { platform: 'reddit', handle: 'r/kumpulapp' },
    ],
    description: 'Traditional Arisan app, less fintech-focused',
  },
];

export const mockCompetitorMetrics: Types.CompetitorMetrics[] = [
  {
    competitorId: mockCompetitors[0].id,
    followers: {
      tiktok: 128000,
      threads: 24000,
      reddit: 0,
      email: 0,
      telegram: 0,
    },
    engagement: {
      tiktok: 12.3,
      threads: 4.8,
      reddit: 0,
      email: 0,
      telegram: 0,
    },
    postFrequency: {
      tiktok: 3.2, // per day
      threads: 1.4,
      reddit: 0,
      email: 0,
      telegram: 0,
    },
    topPlatform: 'tiktok',
    strengths: ['High follower count', 'Consistent posting', 'Professional content'],
    weaknesses: ['Lower engagement on Threads', 'No email strategy', 'Limited community presence on Reddit'],
    lastAnalyzedAt: daysAgo(1),
  },
];

// ═══════════════════════════════════════════════════════════════
// EXPERIMENTS
// ═══════════════════════════════════════════════════════════════

export const mockExperiments: Types.Experiment[] = [
  {
    id: generateId(),
    name: 'Short-form vs Long-form on Threads',
    hypothesis: 'Long-form educational threads will have higher conversion rates than short promotional posts',
    platform: 'threads',
    startDate: daysAgo(14),
    endDate: daysAgo(1),
    status: 'completed',
    control: {
      description: 'Short promotional posts (280 characters, 1 image)',
      metrics: {
        impressions: 28000,
        clicks: 1680,
        conversions: 210,
        conversionRate: 12.5,
      },
    },
    variant: {
      description: 'Long-form educational threads (3-5 posts, story arc)',
      metrics: {
        impressions: 42000,
        clicks: 3360,
        conversions: 470,
        conversionRate: 14.0,
      },
    },
    result: 'winner_variant',
    confidence: 0.92,
    createdAt: daysAgo(21),
  },
  {
    id: generateId(),
    name: 'TikTok Call-to-Action: Install vs Sign-up',
    hypothesis: 'Direct "Sign up in app" CTA will outperform "Download Fleap" link CTAs',
    platform: 'tiktok',
    startDate: daysAgo(7),
    endDate: daysFromNow(7),
    status: 'running',
    control: {
      description: 'Download link to app store',
      metrics: {
        impressions: 284000,
        clicks: 85200,
        conversions: 2840,
        conversionRate: 3.33,
      },
    },
    variant: {
      description: 'In-video sign-up call (no external link)',
      metrics: {
        impressions: 269000,
        clicks: 94000,
        conversions: 3290,
        conversionRate: 3.5,
      },
    },
    createdAt: daysAgo(14),
  },
];

// ═══════════════════════════════════════════════════════════════
// REFERRALS & KETUA ARISAN
// ═══════════════════════════════════════════════════════════════

export const mockReferrals: Types.Referral[] = [
  {
    id: generateId(),
    referrerId: 'user_001',
    referrerName: 'Budi Santoso',
    referreeId: 'user_234',
    refereeName: 'Siti Nurhaliza',
    referralCode: 'BUDI_REF_001',
    status: 'rewarded',
    rewardAmount: 50000,
    createdAt: daysAgo(30),
    completedAt: daysAgo(25),
  },
  {
    id: generateId(),
    referrerId: 'user_001',
    referrerName: 'Budi Santoso',
    referreeId: 'user_456',
    refereeName: 'Ahmad Wijaya',
    referralCode: 'BUDI_REF_002',
    status: 'confirmed',
    rewardAmount: 50000,
    createdAt: daysAgo(15),
    completedAt: daysAgo(10),
  },
  {
    id: generateId(),
    referrerId: 'user_245',
    referrerName: 'Dewi Lestari',
    referreeId: 'user_789',
    refereeName: 'Roni Prabowo',
    referralCode: 'DEWI_REF_001',
    status: 'pending',
    rewardAmount: 50000,
    createdAt: daysAgo(3),
  },
];

export const mockKetuaArisan: Types.KetuaArisan[] = [
  {
    id: generateId(),
    name: 'Budi Santoso',
    phone: '+62 812 3456 7890',
    circlesLed: 12,
    totalMembers: 84,
    activeMembers: 78,
    totalVolume: 2400000000, // IDR
    commission: 12000000,
    status: 'active',
    joinedAt: daysAgo(120),
    lastActive: daysAgo(1),
  },
  {
    id: generateId(),
    name: 'Siti Nurhaliza',
    phone: '+62 813 9876 5432',
    circlesLed: 8,
    totalMembers: 56,
    activeMembers: 52,
    totalVolume: 1680000000,
    commission: 8400000,
    status: 'active',
    joinedAt: daysAgo(90),
    lastActive: daysAgo(2),
  },
  {
    id: generateId(),
    name: 'Rini Handoko',
    phone: '+62 821 1122 3344',
    circlesLed: 5,
    totalMembers: 28,
    activeMembers: 18,
    totalVolume: 560000000,
    commission: 2800000,
    status: 'inactive',
    joinedAt: daysAgo(60),
    lastActive: daysAgo(45),
  },
];

// ═══════════════════════════════════════════════════════════════
// GROWTH PHASE TRACKER
// ═══════════════════════════════════════════════════════════════

export const mockGrowthPhaseMetrics: Types.GrowthPhaseMetrics[] = [
  {
    phase: 'awareness',
    status: 'completed',
    startDate: daysAgo(180),
    endDate: daysAgo(90),
    milestones: [
      {
        id: generateId(),
        title: 'Product launch on TikTok',
        description: 'First 10k followers',
        targetDate: daysAgo(150),
        completed: true,
        completedAt: daysAgo(145),
      },
      {
        id: generateId(),
        title: 'Content calendar established',
        description: '3x weekly posting schedule',
        targetDate: daysAgo(130),
        completed: true,
        completedAt: daysAgo(128),
      },
    ],
    kpis: {
      downloads: 0,
      circlesCreated: 0,
      activationRate: 0,
      retention30: 0,
    },
  },
  {
    phase: 'consideration',
    status: 'in_progress',
    startDate: daysAgo(90),
    milestones: [
      {
        id: generateId(),
        title: 'First viral content piece',
        description: '100k+ views on single post',
        targetDate: daysFromNow(10),
        completed: false,
      },
      {
        id: generateId(),
        title: 'Competitor analysis complete',
        description: 'Document top 3 competitors',
        targetDate: daysFromNow(5),
        completed: false,
      },
    ],
    kpis: {
      downloads: 28400,
      circlesCreated: 0,
      activationRate: 0,
      retention30: 0,
    },
  },
  {
    phase: 'activation',
    status: 'not_started',
    milestones: [
      {
        id: generateId(),
        title: 'First 100 active circles',
        description: 'Real users, 1+ transaction',
        targetDate: daysFromNow(60),
        completed: false,
      },
    ],
    kpis: {
      downloads: 0,
      circlesCreated: 0,
      activationRate: 0,
      retention30: 0,
    },
  },
];

// ═══════════════════════════════════════════════════════════════
// AI AGENT
// ═══════════════════════════════════════════════════════════════

export const mockAIAgents: Types.AIAgent[] = [
  {
    id: generateId(),
    name: 'Content Analyzer',
    description: 'Analyzes content performance and recommends optimizations',
    status: 'idle',
    capability: 'analysis',
    lastRun: daysAgo(1),
    nextRun: daysFromNow(1),
    enabled: true,
  },
  {
    id: generateId(),
    name: 'Campaign Brainstormer',
    description: 'Generates campaign ideas based on market trends and competitor analysis',
    status: 'idle',
    capability: 'brainstorm',
    lastRun: daysAgo(3),
    nextRun: daysFromNow(2),
    enabled: true,
  },
  {
    id: generateId(),
    name: 'Budget Optimizer',
    description: 'Recommends budget allocation across channels based on historical performance',
    status: 'idle',
    capability: 'decision',
    lastRun: daysAgo(7),
    enabled: false,
  },
];

export const mockAgentLogs: Types.AgentLog[] = [
  {
    id: generateId(),
    agentId: mockAIAgents[0].id,
    timestamp: daysAgo(1),
    action: 'analyze_campaign_performance',
    input: { campaignId: mockCampaigns[0].id },
    output: {
      recommendation: 'Increase TikTok spend by 30% based on 8.4% engagement rate',
      confidence: 0.87,
    },
    status: 'success',
    duration: 2340,
  },
];

// ═══════════════════════════════════════════════════════════════
// NOTIFICATIONS
// ═══════════════════════════════════════════════════════════════

export const mockNotifications: Types.Notification[] = [
  {
    id: generateId(),
    type: 'success',
    title: 'Campaign Posted',
    message: 'Your "Arisan Summer Blast 2026" campaign has been published on TikTok and Threads',
    module: 'campaign-manager',
    read: false,
    timestamp: daysAgo(1),
  },
  {
    id: generateId(),
    type: 'warning',
    title: 'Low Budget Alert',
    message: 'Campaign "Referral Incentive Program" has 40% budget remaining. Consider extending or increasing budget.',
    module: 'campaign-manager',
    read: false,
    timestamp: daysAgo(2),
  },
  {
    id: generateId(),
    type: 'info',
    title: 'Experiment Completed',
    message: 'The "Short-form vs Long-form on Threads" experiment finished. Long-form variant won with 14.0% conversion rate.',
    module: 'experiment-log',
    read: true,
    timestamp: daysAgo(1),
  },
  {
    id: generateId(),
    type: 'success',
    title: 'New Mention',
    message: 'Positive mention from @rinibanget: "Why hasn\'t the Fleap app loaded..."',
    module: 'community-listening',
    read: true,
    timestamp: daysAgo(1),
  },
];

// ═══════════════════════════════════════════════════════════════
// COMMAND CENTER (DASHBOARD)
// ═══════════════════════════════════════════════════════════════

export const mockDashboardKPIs: Types.DashboardKPI[] = [
  {
    label: 'Total Downloads',
    value: '28.4k',
    unit: 'this month',
    trend: 24,
    trendDirection: 'up',
  },
  {
    label: 'Active Circles',
    value: '84',
    unit: 'live now',
    trend: 12,
    trendDirection: 'up',
  },
  {
    label: 'Avg Campaign ROI',
    value: '3.8x',
    unit: 'across all',
    trend: -5,
    trendDirection: 'down',
  },
  {
    label: 'Ketua Arisan Active',
    value: '23',
    unit: 'leaders',
    trend: 8,
    trendDirection: 'up',
  },
  {
    label: 'Engagement Rate',
    value: '7.2%',
    unit: 'avg',
    trend: 3,
    trendDirection: 'up',
  },
  {
    label: 'Conversion Rate',
    value: '2.8%',
    unit: 'avg',
    trend: 1,
    trendDirection: 'neutral',
  },
];

export const mockActivityFeed: Types.ActivityFeedItem[] = [
  {
    id: generateId(),
    timestamp: daysAgo(1),
    action: 'Campaign created',
    module: 'campaign-manager',
    details: '"Community Trust Building" campaign created and scheduled',
  },
  {
    id: generateId(),
    timestamp: daysAgo(2),
    action: 'Content published',
    module: 'content-calendar',
    details: '"How to Create Your First Circle" carousel posted to TikTok and Threads',
  },
  {
    id: generateId(),
    timestamp: daysAgo(3),
    action: 'Experiment started',
    module: 'experiment-log',
    details: 'TikTok CTA experiment launched with 2 variants',
  },
  {
    id: generateId(),
    timestamp: daysAgo(5),
    action: 'New Ketua joined',
    module: 'referral-tracker',
    details: 'Budi Santoso onboarded as Ketua Arisan, now leading 12 circles',
  },
];

export const mockComplianceStatus: Types.ComplianceStatus = {
  ojkRegistration: 'in_review',
  pseRegistration: 'pending',
  lastUpdated: daysAgo(5),
  nextReview: daysFromNow(21),
};

// ═══════════════════════════════════════════════════════════════
// EXPORT ALL MOCK DATA
// ═══════════════════════════════════════════════════════════════

export const mockData = {
  campaigns: mockCampaigns,
  content: mockContent,
  contentCalendarEvents: mockContentCalendarEvents,
  channelMetrics: mockChannelMetrics,
  mentions: mockMentions,
  communityMetrics: mockCommunityMetrics,
  competitors: mockCompetitors,
  competitorMetrics: mockCompetitorMetrics,
  experiments: mockExperiments,
  referrals: mockReferrals,
  ketuaArisan: mockKetuaArisan,
  growthPhaseMetrics: mockGrowthPhaseMetrics,
  aiAgents: mockAIAgents,
  agentLogs: mockAgentLogs,
  notifications: mockNotifications,
  dashboardKPIs: mockDashboardKPIs,
  activityFeed: mockActivityFeed,
  complianceStatus: mockComplianceStatus,
};
