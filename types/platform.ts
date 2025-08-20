// Core Platform Types
export interface User {
  id: string;
  email: string;
  full_name?: string;
  avatar_url?: string;
  subscription_tier: SubscriptionTier;
  subscription_status: 'active' | 'inactive' | 'cancelled' | 'past_due';
  trial_ends_at?: string;
  created_at: string;
  updated_at: string;
}

export interface UserProfile {
  id: string;
  user_id: string;
  ayrshare_profile_key?: string;
  linked_accounts: SocialAccount[];
  settings: ProfileSettings;
  created_at: string;
  updated_at: string;
}

export interface SocialAccount {
  platform: SocialPlatform;
  account_id: string;
  username: string;
  display_name: string;
  avatar_url?: string;
  is_active: boolean;
  linked_at: string;
  last_sync_at?: string;
}

export type SocialPlatform = 
  | 'facebook' 
  | 'instagram' 
  | 'twitter' 
  | 'linkedin' 
  | 'tiktok' 
  | 'youtube' 
  | 'pinterest'
  | 'snapchat'
  | 'reddit'
  | 'telegram';

export interface ProfileSettings {
  auto_hashtag: boolean;
  auto_repost: boolean;
  default_platforms: SocialPlatform[];
  content_approval_required: boolean;
  ai_content_generation: boolean;
}

export interface ContentPost {
  id: string;
  user_id: string;
  profile_id: string;
  content: string;
  media_urls: string[];
  platforms: SocialPlatform[];
  status: PostStatus;
  scheduled_at?: string;
  published_at?: string;
  ayrshare_post_id?: string;
  ai_generated: boolean;
  hashtags: string[];
  engagement_stats?: EngagementStats;
  created_at: string;
  updated_at: string;
}

export type PostStatus = 
  | 'draft' 
  | 'scheduled' 
  | 'publishing' 
  | 'published' 
  | 'failed' 
  | 'awaiting_approval';

export interface EngagementStats {
  likes: number;
  comments: number;
  shares: number;
  views: number;
  clicks: number;
  reach: number;
  impressions: number;
}

export interface AIContentRequest {
  id: string;
  user_id: string;
  prompt: string;
  content_type: 'text' | 'image_alt' | 'hashtags' | 'rewrite';
  generated_content?: string;
  status: 'pending' | 'completed' | 'failed';
  tokens_used: number;
  created_at: string;
}

export interface Subscription {
  id: string;
  user_id: string;
  stripe_subscription_id: string;
  tier: SubscriptionTier;
  status: 'active' | 'inactive' | 'cancelled' | 'past_due';
  current_period_start: string;
  current_period_end: string;
  cancel_at_period_end: boolean;
  created_at: string;
  updated_at: string;
}

export type SubscriptionTier = 'free' | 'basic' | 'premium' | 'business' | 'enterprise';

export interface SubscriptionPlan {
  id: SubscriptionTier;
  name: string;
  description: string;
  price_monthly: number;
  price_yearly: number;
  features: PlanFeature[];
  limits: PlanLimits;
  stripe_price_id_monthly: string;
  stripe_price_id_yearly: string;
}

export interface PlanFeature {
  name: string;
  description: string;
  included: boolean;
}

export interface PlanLimits {
  posts_per_month: number;
  social_accounts: number;
  ai_tokens_per_month: number;
  scheduled_posts: number;
  team_members: number;
  analytics_retention_days: number;
}

export interface WorkflowAutomation {
  id: string;
  user_id: string;
  name: string;
  description: string;
  trigger_type: 'schedule' | 'webhook' | 'manual';
  trigger_config: Record<string, any>;
  actions: WorkflowAction[];
  is_active: boolean;
  n8n_workflow_id?: string;
  created_at: string;
  updated_at: string;
}

export interface WorkflowAction {
  type: 'post_content' | 'generate_ai_content' | 'send_notification' | 'update_profile';
  config: Record<string, any>;
  order: number;
}

export interface Analytics {
  user_id: string;
  profile_id: string;
  platform: SocialPlatform;
  date: string;
  metrics: {
    posts_published: number;
    total_engagement: number;
    reach: number;
    impressions: number;
    clicks: number;
    followers_gained: number;
    followers_lost: number;
  };
}

// API Response Types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Form Types
export interface CreatePostForm {
  content: string;
  mediaUrls: string[];
  platforms: SocialPlatform[];
  scheduledAt?: Date;
  autoHashtag: boolean;
  autoRepost: boolean;
  requiresApproval: boolean;
}

export interface ProfileSettingsForm {
  autoHashtag: boolean;
  autoRepost: boolean;
  defaultPlatforms: SocialPlatform[];
  contentApprovalRequired: boolean;
  aiContentGeneration: boolean;
}

export interface AIContentForm {
  prompt: string;
  contentType: 'text' | 'image_alt' | 'hashtags' | 'rewrite';
  targetPlatforms: SocialPlatform[];
  tone?: 'professional' | 'casual' | 'friendly' | 'formal';
  length?: 'short' | 'medium' | 'long';
}