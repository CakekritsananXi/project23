
import { supabase } from '../lib/supabase';
import { ayrshareService } from './ayrshare';
import { SocialPlatform } from '../types/platform';

export interface LinkedAccount {
  id: string;
  platform: SocialPlatform;
  username: string;
  avatar_url?: string;
  is_active: boolean;
  connected_at: string;
  last_sync: string;
}

class SocialAccountsService {
  async getLinkedAccounts(userId: string): Promise<LinkedAccount[]> {
    try {
      // First try to get from local database
      const { data: localAccounts, error: localError } = await supabase
        .from('linked_accounts')
        .select('*')
        .eq('user_id', userId);

      if (!localError && localAccounts && localAccounts.length > 0) {
        return localAccounts;
      }

      // Fallback to Ayrshare API if local data not available
      try {
        const ayrshareAccounts = await ayrshareService.getLinkedAccounts();
        return this.transformAyrshareAccounts(ayrshareAccounts);
      } catch (ayrshareError) {
        console.warn('Ayrshare accounts not available, using mock data');
        return this.getMockLinkedAccounts();
      }
    } catch (error) {
      console.error('Error loading linked accounts:', error);
      return this.getMockLinkedAccounts();
    }
  }

  async linkAccount(platform: SocialPlatform, userId: string): Promise<{ success: boolean; url?: string }> {
    try {
      const linkingUrl = await ayrshareService.getLinkingUrl(platform);
      return { success: true, url: linkingUrl };
    } catch (error) {
      console.error('Error linking account:', error);
      return { success: false };
    }
  }

  async unlinkAccount(accountId: string, userId: string): Promise<{ success: boolean }> {
    try {
      // Remove from local database
      await supabase
        .from('linked_accounts')
        .delete()
        .eq('id', accountId)
        .eq('user_id', userId);

      // Also remove from Ayrshare if possible
      await ayrshareService.unlinkAccount(accountId);
      return { success: true };
    } catch (error) {
      console.error('Error unlinking account:', error);
      return { success: false };
    }
  }

  private transformAyrshareAccounts(ayrshareAccounts: any[]): LinkedAccount[] {
    return ayrshareAccounts.map(account => ({
      id: account.id,
      platform: account.platform as SocialPlatform,
      username: account.username || account.name,
      avatar_url: account.profilePicUrl,
      is_active: account.status === 'active',
      connected_at: account.createdAt,
      last_sync: new Date().toISOString(),
    }));
  }

  private getMockLinkedAccounts(): LinkedAccount[] {
    return [
      {
        id: 'mock_instagram',
        platform: 'instagram',
        username: '@yourcompany',
        avatar_url: undefined,
        is_active: true,
        connected_at: new Date().toISOString(),
        last_sync: new Date().toISOString(),
      },
      {
        id: 'mock_linkedin',
        platform: 'linkedin',
        username: 'Your Company Page',
        avatar_url: undefined,
        is_active: true,
        connected_at: new Date().toISOString(),
        last_sync: new Date().toISOString(),
      },
    ];
  }

  async syncAccountMetrics(accountId: string): Promise<void> {
    try {
      const metrics = await ayrshareService.getAccountMetrics(accountId);
      
      await supabase
        .from('account_metrics')
        .upsert({
          account_id: accountId,
          followers: metrics.followers,
          following: metrics.following,
          posts: metrics.posts,
          engagement_rate: metrics.engagementRate,
          synced_at: new Date().toISOString(),
        });
    } catch (error) {
      console.error('Error syncing account metrics:', error);
    }
  }
}

export const socialAccountsService = new SocialAccountsService();
