
import { SubscriptionTier, SocialPlatform } from '../types/platform';

export interface BusinessRule {
  id: string;
  name: string;
  description: string;
  requiredPlan: SubscriptionTier[];
  check: (context: any) => Promise<{ allowed: boolean; reason?: string }>;
}

export interface RuleContext {
  userPlan: SubscriptionTier;
  userUsage: {
    postsThisMonth: number;
    socialAccountsLinked: number;
    teamMembers: number;
    aiTokensUsed: number;
  };
  requestedAction: {
    type: 'post' | 'schedule' | 'link_account' | 'invite_member' | 'ai_generation';
    platforms?: SocialPlatform[];
    teamMemberRole?: string;
  };
}

class BusinessRulesService {
  private rules: BusinessRule[] = [
    {
      id: 'social_account_linking',
      name: 'Social Account Linking',
      description: 'Only Business and Enterprise plans can link social media accounts',
      requiredPlan: ['business', 'enterprise'],
      check: async (context: RuleContext) => {
        if (context.requestedAction.type === 'link_account') {
          if (!['business', 'enterprise'].includes(context.userPlan)) {
            return {
              allowed: false,
              reason: 'Social account linking requires Business or Enterprise plan'
            };
          }
        }
        return { allowed: true };
      }
    },
    {
      id: 'post_scheduling',
      name: 'Post Scheduling',
      description: 'Post scheduling follows platform API restrictions',
      requiredPlan: ['basic', 'premium', 'business', 'enterprise'],
      check: async (context: RuleContext) => {
        if (context.requestedAction.type === 'schedule') {
          // Check if user has exceeded their monthly post limit
          const planLimits = this.getPlanLimits(context.userPlan);
          if (context.userUsage.postsThisMonth >= planLimits.postsPerMonth) {
            return {
              allowed: false,
              reason: `Monthly post limit of ${planLimits.postsPerMonth} reached`
            };
          }
          
          // Check platform-specific restrictions
          const platformRestrictions = await this.checkPlatformRestrictions(
            context.requestedAction.platforms || []
          );
          
          if (!platformRestrictions.allowed) {
            return platformRestrictions;
          }
        }
        return { allowed: true };
      }
    },
    {
      id: 'team_collaboration',
      name: 'Team Collaboration',
      description: 'Role-based access control for team collaboration',
      requiredPlan: ['business', 'enterprise'],
      check: async (context: RuleContext) => {
        if (context.requestedAction.type === 'invite_member') {
          if (!['business', 'enterprise'].includes(context.userPlan)) {
            return {
              allowed: false,
              reason: 'Team collaboration requires Business or Enterprise plan'
            };
          }
          
          const planLimits = this.getPlanLimits(context.userPlan);
          if (context.userUsage.teamMembers >= planLimits.teamMembers) {
            return {
              allowed: false,
              reason: `Team member limit of ${planLimits.teamMembers} reached`
            };
          }
        }
        return { allowed: true };
      }
    },
    {
      id: 'ai_content_generation',
      name: 'AI Content Generation',
      description: 'AI suggestions based on engagement data and plan limits',
      requiredPlan: ['premium', 'business', 'enterprise'],
      check: async (context: RuleContext) => {
        if (context.requestedAction.type === 'ai_generation') {
          if (!['premium', 'business', 'enterprise'].includes(context.userPlan)) {
            return {
              allowed: false,
              reason: 'AI content generation requires Premium, Business, or Enterprise plan'
            };
          }
          
          const planLimits = this.getPlanLimits(context.userPlan);
          if (context.userUsage.aiTokensUsed >= planLimits.aiTokensPerMonth) {
            return {
              allowed: false,
              reason: `AI token limit of ${planLimits.aiTokensPerMonth} reached`
            };
          }
        }
        return { allowed: true };
      }
    }
  ];

  async checkRule(ruleId: string, context: RuleContext): Promise<{ allowed: boolean; reason?: string }> {
    const rule = this.rules.find(r => r.id === ruleId);
    if (!rule) {
      return { allowed: false, reason: 'Rule not found' };
    }
    
    return await rule.check(context);
  }

  async checkAllRules(context: RuleContext): Promise<{ allowed: boolean; violations: string[] }> {
    const violations: string[] = [];
    
    for (const rule of this.rules) {
      const result = await rule.check(context);
      if (!result.allowed && result.reason) {
        violations.push(result.reason);
      }
    }
    
    return {
      allowed: violations.length === 0,
      violations
    };
  }

  private async checkPlatformRestrictions(platforms: SocialPlatform[]): Promise<{ allowed: boolean; reason?: string }> {
    // Platform-specific API restrictions
    const platformRules = {
      instagram: {
        maxScheduleAhead: 30, // days
        minScheduleAhead: 10, // minutes
      },
      facebook: {
        maxScheduleAhead: 75, // days
        minScheduleAhead: 10, // minutes
      },
      linkedin: {
        maxScheduleAhead: 90, // days
        minScheduleAhead: 5, // minutes
      },
      twitter: {
        maxScheduleAhead: 365, // days
        minScheduleAhead: 0, // minutes
      },
      tiktok: {
        maxScheduleAhead: 10, // days
        minScheduleAhead: 60, // minutes
      },
    };

    // Check each platform's restrictions
    for (const platform of platforms) {
      const rules = platformRules[platform as keyof typeof platformRules];
      if (rules) {
        // Additional platform-specific validation would go here
        // For now, we'll just return allowed
        continue;
      }
    }

    return { allowed: true };
  }

  private getPlanLimits(plan: SubscriptionTier) {
    const limits = {
      free: {
        postsPerMonth: 5,
        socialAccounts: 1,
        aiTokensPerMonth: 0,
        teamMembers: 1,
        scheduledPosts: 3,
        analyticsRetentionDays: 7,
      },
      basic: {
        postsPerMonth: 50,
        socialAccounts: 3,
        aiTokensPerMonth: 1000,
        teamMembers: 1,
        scheduledPosts: 25,
        analyticsRetentionDays: 30,
      },
      premium: {
        postsPerMonth: 200,
        socialAccounts: 8,
        aiTokensPerMonth: 5000,
        teamMembers: 3,
        scheduledPosts: 100,
        analyticsRetentionDays: 90,
      },
      business: {
        postsPerMonth: 1000,
        socialAccounts: 20,
        aiTokensPerMonth: 25000,
        teamMembers: 15,
        scheduledPosts: 500,
        analyticsRetentionDays: 365,
      },
      enterprise: {
        postsPerMonth: -1, // unlimited
        socialAccounts: -1, // unlimited
        aiTokensPerMonth: 100000,
        teamMembers: -1, // unlimited
        scheduledPosts: -1, // unlimited
        analyticsRetentionDays: 365,
      },
    };

    return limits[plan] || limits.free;
  }

  // Role-based permissions
  getRolePermissions(role: string) {
    const permissions = {
      admin: {
        canCreatePosts: true,
        canSchedulePosts: true,
        canDeletePosts: true,
        canManageTeam: true,
        canViewAnalytics: true,
        canManageSettings: true,
        canApprovePosts: true,
        canManageBilling: true,
      },
      editor: {
        canCreatePosts: true,
        canSchedulePosts: true,
        canDeletePosts: true,
        canManageTeam: false,
        canViewAnalytics: true,
        canManageSettings: false,
        canApprovePosts: true,
        canManageBilling: false,
      },
      contributor: {
        canCreatePosts: true,
        canSchedulePosts: false,
        canDeletePosts: false,
        canManageTeam: false,
        canViewAnalytics: true,
        canManageSettings: false,
        canApprovePosts: false,
        canManageBilling: false,
      },
      viewer: {
        canCreatePosts: false,
        canSchedulePosts: false,
        canDeletePosts: false,
        canManageTeam: false,
        canViewAnalytics: true,
        canManageSettings: false,
        canApprovePosts: false,
        canManageBilling: false,
      },
    };

    return permissions[role as keyof typeof permissions] || permissions.viewer;
  }

  async checkUserPermission(
    userRole: string, 
    action: string, 
    context?: any
  ): Promise<{ allowed: boolean; reason?: string }> {
    const permissions = this.getRolePermissions(userRole);
    const permissionKey = `can${action.charAt(0).toUpperCase() + action.slice(1)}` as keyof typeof permissions;
    
    if (permissions[permissionKey]) {
      return { allowed: true };
    }
    
    return {
      allowed: false,
      reason: `Your role (${userRole}) does not have permission to ${action.toLowerCase()}`
    };
  }

  // Auto-retry logic for failed posts
  async shouldRetryFailedPost(
    failureReason: string,
    attemptCount: number,
    lastAttempt: Date
  ): Promise<{ shouldRetry: boolean; retryAt?: Date; reason?: string }> {
    const maxRetries = 3;
    const retryDelays = [300000, 900000, 3600000]; // 5min, 15min, 1hour
    
    if (attemptCount >= maxRetries) {
      return {
        shouldRetry: false,
        reason: 'Maximum retry attempts reached'
      };
    }
    
    // Check if enough time has passed since last attempt
    const timeSinceLastAttempt = Date.now() - lastAttempt.getTime();
    const requiredDelay = retryDelays[attemptCount - 1] || retryDelays[retryDelays.length - 1];
    
    if (timeSinceLastAttempt < requiredDelay) {
      const retryAt = new Date(lastAttempt.getTime() + requiredDelay);
      return {
        shouldRetry: false,
        retryAt,
        reason: `Retry scheduled for ${retryAt.toLocaleString()}`
      };
    }
    
    // Check if failure reason is retryable
    const retryableReasons = [
      'network_error',
      'rate_limit',
      'temporary_auth_failure',
      'platform_maintenance'
    ];
    
    const isRetryable = retryableReasons.some(reason => 
      failureReason.toLowerCase().includes(reason)
    );
    
    if (!isRetryable) {
      return {
        shouldRetry: false,
        reason: 'Failure reason is not retryable'
      };
    }
    
    return {
      shouldRetry: true,
      retryAt: new Date(Date.now() + 60000) // Retry in 1 minute
    };
  }
}

export const businessRulesService = new BusinessRulesService();
