import { loadStripe } from '@stripe/stripe-js';
import { SubscriptionTier, SubscriptionPlan } from '../types/platform';

const publishableKey = process.env.EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY;
const stripePromise = publishableKey ? loadStripe(publishableKey) : null;

export const subscriptionPlans: SubscriptionPlan[] = [
  {
    id: 'free',
    name: 'Free',
    description: 'Perfect for getting started',
    price_monthly: 0,
    price_yearly: 0,
    stripe_price_id_monthly: '',
    stripe_price_id_yearly: '',
    features: [
      { name: 'Basic social media posting', description: 'Post to 2 social accounts', included: true },
      { name: 'AI content suggestions', description: 'Limited AI-powered content', included: true },
      { name: 'Basic analytics', description: '30-day analytics retention', included: true },
      { name: 'Email support', description: 'Standard email support', included: true },
    ],
    limits: {
      posts_per_month: 10,
      social_accounts: 2,
      ai_tokens_per_month: 1000,
      scheduled_posts: 5,
      team_members: 1,
      analytics_retention_days: 30,
    },
  },
  {
    id: 'basic',
    name: 'Basic',
    description: 'Great for individuals and small businesses',
    price_monthly: 19,
    price_yearly: 190,
    stripe_price_id_monthly: 'price_basic_monthly',
    stripe_price_id_yearly: 'price_basic_yearly',
    features: [
      { name: 'Multi-platform posting', description: 'Post to 5 social accounts', included: true },
      { name: 'Advanced AI content', description: 'Enhanced AI content generation', included: true },
      { name: 'Post scheduling', description: 'Schedule unlimited posts', included: true },
      { name: 'Basic automation', description: 'Simple workflow automation', included: true },
      { name: 'Priority support', description: 'Priority email support', included: true },
    ],
    limits: {
      posts_per_month: 100,
      social_accounts: 5,
      ai_tokens_per_month: 10000,
      scheduled_posts: 50,
      team_members: 2,
      analytics_retention_days: 90,
    },
  },
  {
    id: 'premium',
    name: 'Premium',
    description: 'Perfect for growing businesses',
    price_monthly: 49,
    price_yearly: 490,
    stripe_price_id_monthly: 'price_premium_monthly',
    stripe_price_id_yearly: 'price_premium_yearly',
    features: [
      { name: 'Unlimited social accounts', description: 'Connect unlimited accounts', included: true },
      { name: 'Advanced AI features', description: 'Full AI content suite', included: true },
      { name: 'Advanced automation', description: 'Complex workflow automation', included: true },
      { name: 'Team collaboration', description: 'Up to 5 team members', included: true },
      { name: 'Advanced analytics', description: '1-year analytics retention', included: true },
      { name: 'Priority support', description: 'Phone and email support', included: true },
    ],
    limits: {
      posts_per_month: 500,
      social_accounts: -1, // unlimited
      ai_tokens_per_month: 50000,
      scheduled_posts: 200,
      team_members: 5,
      analytics_retention_days: 365,
    },
  },
  {
    id: 'business',
    name: 'Business',
    description: 'For agencies and large teams',
    price_monthly: 99,
    price_yearly: 990,
    stripe_price_id_monthly: 'price_business_monthly',
    stripe_price_id_yearly: 'price_business_yearly',
    features: [
      { name: 'Everything in Premium', description: 'All Premium features included', included: true },
      { name: 'White-label solution', description: 'Custom branding options', included: true },
      { name: 'API access', description: 'Full API integration', included: true },
      { name: 'Custom integrations', description: 'Custom workflow integrations', included: true },
      { name: 'Dedicated support', description: 'Dedicated account manager', included: true },
    ],
    limits: {
      posts_per_month: 2000,
      social_accounts: -1, // unlimited
      ai_tokens_per_month: 300000,
      scheduled_posts: 1000,
      team_members: 20,
      analytics_retention_days: 730,
    },
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    description: 'Custom solutions for large organizations',
    price_monthly: 299,
    price_yearly: 2990,
    stripe_price_id_monthly: 'price_enterprise_monthly',
    stripe_price_id_yearly: 'price_enterprise_yearly',
    features: [
      { name: 'Everything in Business', description: 'All Business features included', included: true },
      { name: 'Custom deployment', description: 'On-premise or private cloud', included: true },
      { name: 'Advanced security', description: 'Enterprise-grade security', included: true },
      { name: 'Custom SLA', description: 'Custom service level agreement', included: true },
      { name: '24/7 support', description: 'Round-the-clock support', included: true },
    ],
    limits: {
      posts_per_month: -1, // unlimited
      social_accounts: -1, // unlimited
      ai_tokens_per_month: -1, // unlimited
      scheduled_posts: -1, // unlimited
      team_members: -1, // unlimited
      analytics_retention_days: -1, // unlimited
    },
  },
];

class StripeService {
  async createCheckoutSession(
    priceId: string,
    userId: string,
    successUrl: string,
    cancelUrl: string
  ): Promise<string> {
    try {
      const response = await fetch('/api/stripe/create-checkout-session', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          priceId,
          userId,
          successUrl,
          cancelUrl,
        }),
      });

      const { sessionId } = await response.json();
      
      const stripe = await stripePromise;
      if (!stripe) throw new Error('Stripe not loaded');

      const { error } = await stripe.redirectToCheckout({ sessionId });
      if (error) throw error;

      return sessionId;
    } catch (error) {
      console.error('Error creating checkout session:', error);
      throw new Error('Failed to create checkout session');
    }
  }

  async createPortalSession(customerId: string, returnUrl: string): Promise<string> {
    try {
      const response = await fetch('/api/stripe/create-portal-session', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          customerId,
          returnUrl,
        }),
      });

      const { url } = await response.json();
      return url;
    } catch (error) {
      console.error('Error creating portal session:', error);
      throw new Error('Failed to create billing portal session');
    }
  }

  getPlanByTier(tier: SubscriptionTier): SubscriptionPlan | undefined {
    return subscriptionPlans.find(plan => plan.id === tier);
  }

  getAvailablePlans(): SubscriptionPlan[] {
    return subscriptionPlans;
  }
}

export const stripeService = new StripeService();