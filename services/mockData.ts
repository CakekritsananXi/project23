
import { SocialAccount, SocialPlatform } from '../types/platform';
import { SocialLinkingResult, AyrshareResponse } from '../types/ayrshare';

export const mockSocialAccounts: SocialAccount[] = [
  {
    platform: 'instagram' as SocialPlatform,
    account_id: 'instagram_123',
    username: 'demo_account',
    display_name: 'Demo Instagram Account',
    avatar_url: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100',
    is_active: true,
    linked_at: new Date().toISOString(),
    last_sync_at: new Date().toISOString(),
  },
  {
    platform: 'twitter' as SocialPlatform,
    account_id: 'twitter_456',
    username: 'demo_twitter',
    display_name: 'Demo Twitter Account',
    avatar_url: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100',
    is_active: true,
    linked_at: new Date().toISOString(),
    last_sync_at: new Date().toISOString(),
  },
  {
    platform: 'facebook' as SocialPlatform,
    account_id: 'facebook_789',
    username: 'demo_facebook',
    display_name: 'Demo Facebook Page',
    avatar_url: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=100',
    is_active: true,
    linked_at: new Date().toISOString(),
    last_sync_at: new Date().toISOString(),
  }
];

export const mockAnalyticsData = {
  totalPosts: 24,
  totalEngagement: 1847,
  totalReach: 12500,
  totalClicks: 342,
  platforms: [
    { platform: 'instagram', posts: 12, engagement: 856, reach: 5400 },
    { platform: 'twitter', posts: 8, engagement: 634, reach: 4200 },
    { platform: 'facebook', posts: 4, engagement: 357, reach: 2900 }
  ],
  recentPosts: [
    {
      id: '1',
      content: 'Check out our latest product update! 🚀',
      platforms: ['instagram', 'twitter'],
      published_at: new Date(Date.now() - 86400000).toISOString(), // 1 day ago
      engagement: { likes: 45, comments: 12, shares: 8 }
    },
    {
      id: '2',
      content: 'Behind the scenes at our team meeting 📸',
      platforms: ['instagram'],
      published_at: new Date(Date.now() - 172800000).toISOString(), // 2 days ago
      engagement: { likes: 67, comments: 23, shares: 5 }
    }
  ]
};

export class MockAyrshareService {
  async getLinkedAccounts(userId: string): Promise<SocialAccount[]> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    return mockSocialAccounts;
  }

  async generateLinkingUrl(profileKey: string, redirectUrl: string): Promise<AyrshareResponse> {
    await new Promise(resolve => setTimeout(resolve, 500));
    return { 
      success: true, 
      url: `https://demo.ayrshare.com/link?profileKey=${profileKey}&redirect=${encodeURIComponent(redirectUrl)}` 
    };
  }

  parseLinkingResult(url: string): SocialLinkingResult {
    return {
      success: true,
      profileKey: 'demo-profile',
      linkedPlatforms: ['instagram', 'twitter'],
    };
  }

  async publishPost(
    profileKey: string,
    content: string,
    mediaUrls: string[],
    platforms: SocialPlatform[]
  ): Promise<{ id: string; status: string }> {
    await new Promise(resolve => setTimeout(resolve, 1500));
    return {
      id: `mock_post_${Date.now()}`,
      status: 'published'
    };
  }

  async getAnalytics(): Promise<any> {
    await new Promise(resolve => setTimeout(resolve, 800));
    return mockAnalyticsData;
  }
}
