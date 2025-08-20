
// Mock data service for development and testing
export interface AnalyticsData {
  totalFollowers: number;
  totalReach: number;
  totalEngagement: number;
  totalPosts: number;
  growthRate: number;
  engagementRate: number;
}

export interface PostPerformance {
  id: string;
  platform: string;
  content: string;
  date: string;
  likes: number;
  comments: number;
  shares: number;
  reach: number;
  engagement: number;
}

export interface PlatformStats {
  platform: string;
  followers: number;
  posts: number;
  engagement: number;
  reach: number;
  growth: number;
}

export const mockAnalyticsData: AnalyticsData = {
  totalFollowers: 12500,
  totalReach: 89500,
  totalEngagement: 4250,
  totalPosts: 156,
  growthRate: 12.5,
  engagementRate: 4.7,
};

export const mockPostPerformance: PostPerformance[] = [
  {
    id: '1',
    platform: 'instagram',
    content: 'Behind the scenes of our latest project! 📸✨',
    date: '2024-01-15',
    likes: 524,
    comments: 89,
    shares: 34,
    reach: 2340,
    engagement: 647,
  },
  {
    id: '2',
    platform: 'linkedin',
    content: 'Exciting industry insights from our latest research 📊',
    date: '2024-01-14',
    likes: 234,
    comments: 45,
    shares: 67,
    reach: 1890,
    engagement: 346,
  },
  {
    id: '3',
    platform: 'facebook',
    content: 'Customer success story: How we helped increase ROI by 150%',
    date: '2024-01-13',
    likes: 156,
    comments: 23,
    shares: 45,
    reach: 1456,
    engagement: 224,
  },
];

export const mockPlatformStats: PlatformStats[] = [
  {
    platform: 'instagram',
    followers: 5400,
    posts: 67,
    engagement: 1890,
    reach: 34500,
    growth: 15.2,
  },
  {
    platform: 'linkedin',
    followers: 3200,
    posts: 45,
    engagement: 1234,
    reach: 28900,
    growth: 8.7,
  },
  {
    platform: 'facebook',
    followers: 2800,
    posts: 34,
    engagement: 890,
    reach: 19800,
    growth: 5.3,
  },
  {
    platform: 'twitter',
    followers: 1100,
    posts: 10,
    engagement: 236,
    reach: 6300,
    growth: 18.9,
  },
];

export const mockScheduledPosts = [
  {
    id: '1',
    content: 'Monday Motivation: Start your week with purpose! 💪',
    platforms: ['instagram', 'linkedin', 'facebook'],
    scheduledDate: new Date(Date.now() + 86400000).toISOString(),
    status: 'scheduled',
  },
  {
    id: '2',
    content: 'Behind the scenes: Our team working on exciting new features',
    platforms: ['instagram', 'twitter'],
    scheduledDate: new Date(Date.now() + 2 * 86400000).toISOString(),
    status: 'scheduled',
  },
  {
    id: '3',
    content: 'Feature Friday: Discover how our AI calendar saves you 10 hours per week',
    platforms: ['linkedin', 'facebook'],
    scheduledDate: new Date(Date.now() + 4 * 86400000).toISOString(),
    status: 'scheduled',
  },
];

export const mockContentTrends = [
  {
    keyword: 'AI productivity',
    volume: 12500,
    growth: 45.2,
    difficulty: 'medium',
  },
  {
    keyword: 'social media automation',
    volume: 8900,
    growth: 32.1,
    difficulty: 'low',
  },
  {
    keyword: 'content marketing',
    volume: 23400,
    growth: 15.7,
    difficulty: 'high',
  },
];
