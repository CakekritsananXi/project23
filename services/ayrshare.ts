import axios from 'axios';
import { SocialPlatform, ContentPost, SocialAccount } from '../types/platform';
import { AyrshareResponse, SocialLinkingResult } from '../types/ayrshare'; // Import AyrshareResponse

import { MockAyrshareService, mockSocialAccounts } from './mockData';

const AYRSHARE_API_KEY = process.env.EXPO_PUBLIC_AYRSHARE_API_KEY!;
const AYRSHARE_BASE_URL = process.env.EXPO_PUBLIC_AYRSHARE_BASE_URL!;
const IS_DEV_MODE = process.env.EXPO_PUBLIC_DEV_MODE === 'true';
const USE_MOCK_DATA = process.env.EXPO_PUBLIC_MOCK_DATA === 'true';

class AyrshareService {
  private api = axios.create({
    baseURL: AYRSHARE_BASE_URL,
    headers: {
      'Authorization': `Bearer ${AYRSHARE_API_KEY}`,
      'Content-Type': 'application/json',
    },
  });

  // Profile Management
  async createProfile(userId: string, email: string): Promise<{ profileKey: string }> {
    try {
      const response = await this.api.post('/profiles/profile', {
        title: `Profile for ${email}`,
        userId: userId,
      });
      return { profileKey: response.data.profileKey };
    } catch (error) {
      console.error('Error creating Ayrshare profile:', error);
      throw new Error('Failed to create social media profile');
    }
  }

  async deleteProfile(profileKey: string): Promise<void> {
    try {
      await this.api.delete('/profiles/profile', {
        headers: { 'Profile-Key': profileKey },
      });
    } catch (error) {
      console.error('Error deleting Ayrshare profile:', error);
      throw new Error('Failed to delete social media profile');
    }
  }

  // Social Account Linking
  async generateLinkingUrl(profileKey: string, redirectUrl: string): Promise<AyrshareResponse> {
    try {
      const response = await this.api.post('/profiles/generateJWT', {
        profileKey,
        redirectUrl,
      });
      return { success: true, url: response.data.url };
    } catch (error: any) {
      console.error('Error generating linking URL:', error);
      return { success: false, error: error.message || 'Failed to generate social account linking URL' };
    }
  }

  parseLinkingResult(url: string): SocialLinkingResult {
    const urlParams = new URLSearchParams(url.split('?')[1]);
    const success = urlParams.get('success') === 'true';
    const profileKey = urlParams.get('profileKey') || undefined;
    const linkedPlatforms = urlParams.get('linkedPlatforms')?.split(',') || undefined;
    const error = urlParams.get('error') || undefined;

    return {
      success,
      profileKey,
      linkedPlatforms,
      error,
    };
  }

  async getLinkedAccounts(profileKey?: string): Promise<SocialAccount[]> {
    if (IS_DEV_MODE && USE_MOCK_DATA) {
      const mockService = new MockAyrshareService();
      return mockService.getLinkedAccounts(profileKey || 'demo');
    }

    try {
      if (!profileKey) {
        // Return mock data if no profile key available
        const mockService = new MockAyrshareService();
        return mockService.getLinkedAccounts('demo');
      }

      const response = await this.api.get('/user', {
        headers: { 'Profile-Key': profileKey },
      });
      
      const accounts: SocialAccount[] = [];
      const platforms = response.data.platforms || {};
      
      Object.entries(platforms).forEach(([platform, data]: [string, any]) => {
        if (data && data.username) {
          accounts.push({
            platform: platform as SocialPlatform,
            account_id: data.id || '',
            username: data.username,
            display_name: data.displayName || data.username,
            avatar_url: data.profilePicture,
            is_active: true,
            linked_at: new Date().toISOString(),
            last_sync_at: new Date().toISOString(),
          });
        }
      });
      
      return accounts;
    } catch (error) {
      console.error('Error fetching linked accounts:', error);
      if (IS_DEV_MODE) {
        // Fallback to mock data in development
        const mockService = new MockAyrshareService();
        return mockService.getLinkedAccounts('demo');
      }
      return [];
    }
  }

  // Content Publishing
  async publishPost(
    profileKey: string,
    content: string,
    mediaUrls: string[],
    platforms: SocialPlatform[],
    options: {
      scheduleDate?: string;
      autoHashtag?: boolean;
      autoRepost?: boolean;
      requiresApproval?: boolean;
    } = {}
  ): Promise<{ id: string; status: string }> {
    try {
      const payload: any = {
        post: content,
        platforms,
      };

      if (mediaUrls.length > 0) {
        payload.mediaUrls = mediaUrls;
      }

      if (options.scheduleDate) {
        payload.scheduleDate = options.scheduleDate;
      }

      if (options.autoHashtag) {
        payload.autoHashtag = true;
      }

      if (options.autoRepost) {
        payload.autoRepost = {
          repeat: 2,
          days: 7,
        };
      }

      if (options.requiresApproval) {
        payload.requiresApproval = true;
      }

      const response = await this.api.post('/post', payload, {
        headers: { 'Profile-Key': profileKey },
      });

      return {
        id: response.data.id,
        status: response.data.status,
      };
    } catch (error) {
      console.error('Error publishing post:', error);
      throw new Error('Failed to publish post to social media');
    }
  }

  async getPostStatus(profileKey: string, postId: string): Promise<any> {
    try {
      const response = await this.api.get(`/post/${postId}`, {
        headers: { 'Profile-Key': profileKey },
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching post status:', error);
      throw new Error('Failed to fetch post status');
    }
  }

  async deletePost(profileKey: string, postId: string): Promise<void> {
    try {
      await this.api.delete('/delete', {
        headers: { 'Profile-Key': profileKey },
        data: { id: postId },
      });
    } catch (error) {
      console.error('Error deleting post:', error);
      throw new Error('Failed to delete post');
    }
  }

  // AI Content Generation
  async generateContent(
    prompt: string,
    type: 'text' | 'hashtags' | 'rewrite' = 'text'
  ): Promise<string> {
    try {
      let endpoint = '/generate/post';
      
      switch (type) {
        case 'hashtags':
          endpoint = '/generate/hashtags';
          break;
        case 'rewrite':
          endpoint = '/generate/rewrite';
          break;
      }

      const response = await this.api.post(endpoint, { prompt });
      return response.data.text || response.data.content;
    } catch (error) {
      console.error('Error generating AI content:', error);
      throw new Error('Failed to generate AI content');
    }
  }

  async generateImageAltText(imageUrl: string): Promise<string> {
    try {
      const response = await this.api.post('/generate/alt-text', {
        mediaUrl: imageUrl,
      });
      return response.data.altText;
    } catch (error) {
      console.error('Error generating alt text:', error);
      throw new Error('Failed to generate image alt text');
    }
  }

  async analyzeSentiment(text: string): Promise<{
    sentiment: 'positive' | 'negative' | 'neutral';
    confidence: number;
  }> {
    try {
      const response = await this.api.post('/generate/sentiment', { text });
      return {
        sentiment: response.data.sentiment,
        confidence: response.data.confidence,
      };
    } catch (error) {
      console.error('Error analyzing sentiment:', error);
      throw new Error('Failed to analyze sentiment');
    }
  }

  // Analytics
  async getAnalytics(
    profileKey: string,
    platforms: SocialPlatform[],
    startDate: string,
    endDate: string
  ): Promise<any> {
    try {
      const response = await this.api.get('/analytics/post', {
        headers: { 'Profile-Key': profileKey },
        params: {
          platforms: platforms.join(','),
          startDate,
          endDate,
        },
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching analytics:', error);
      throw new Error('Failed to fetch analytics data');
    }
  }
}

export const ayrshareService = new AyrshareService();