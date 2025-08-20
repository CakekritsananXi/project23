import { useState, useEffect } from 'react';
import { useAuth } from './useAuth';
import { supabase } from '../lib/supabase';
import { stripeService } from '../services/stripe';
import { SubscriptionTier, Subscription, SubscriptionPlan } from '../types/platform';

export const useSubscription = () => {
  const { user } = useAuth();
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      fetchSubscription();
    } else {
      setSubscription(null);
      setLoading(false);
    }
  }, [user]);

  const fetchSubscription = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('subscriptions')
        .select('*')
        .eq('user_id', user!.id)
        .single();

      if (error && error.code !== 'PGRST116') { // PGRST116 = no rows returned
        throw error;
      }

      setSubscription(data);
    } catch (error) {
      console.error('Error fetching subscription:', error);
      setError('Failed to fetch subscription');
    } finally {
      setLoading(false);
    }
  };

  const getCurrentPlan = (): SubscriptionPlan => {
    const tier = subscription?.tier || 'free';
    return stripeService.getPlanByTier(tier) || stripeService.getPlanByTier('free')!;
  };

  const canAccessFeature = (feature: string): boolean => {
    const plan = getCurrentPlan();
    return plan.features.some(f => f.name.toLowerCase().includes(feature.toLowerCase()) && f.included);
  };

  const isWithinLimits = (limitType: keyof SubscriptionPlan['limits'], currentUsage: number): boolean => {
    const plan = getCurrentPlan();
    const limit = plan.limits[limitType];
    return limit === -1 || currentUsage < limit; // -1 means unlimited
  };

  const getRemainingUsage = (limitType: keyof SubscriptionPlan['limits'], currentUsage: number): number => {
    const plan = getCurrentPlan();
    const limit = plan.limits[limitType];
    if (limit === -1) return -1; // unlimited
    return Math.max(0, limit - currentUsage);
  };

  const upgradeSubscription = async (
    tier: SubscriptionTier,
    billingCycle: 'monthly' | 'yearly' = 'monthly'
  ) => {
    try {
      setLoading(true);
      setError(null);

      const plan = stripeService.getPlanByTier(tier);
      if (!plan) throw new Error('Invalid subscription tier');

      const priceId = billingCycle === 'yearly' 
        ? plan.stripe_price_id_yearly 
        : plan.stripe_price_id_monthly;

      const successUrl = `${window.location.origin}/subscription/success`;
      const cancelUrl = `${window.location.origin}/subscription/cancel`;

      await stripeService.createCheckoutSession(
        priceId,
        user!.id,
        successUrl,
        cancelUrl
      );
    } catch (error) {
      console.error('Error upgrading subscription:', error);
      setError('Failed to upgrade subscription');
    } finally {
      setLoading(false);
    }
  };

  const cancelSubscription = async () => {
    try {
      setLoading(true);
      setError(null);

      if (!subscription?.stripe_subscription_id) {
        throw new Error('No active subscription found');
      }

      const response = await fetch('/api/stripe/cancel-subscription', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          subscriptionId: subscription.stripe_subscription_id,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to cancel subscription');
      }

      await fetchSubscription(); // Refresh subscription data
    } catch (error) {
      console.error('Error canceling subscription:', error);
      setError('Failed to cancel subscription');
    } finally {
      setLoading(false);
    }
  };

  const openBillingPortal = async () => {
    try {
      if (!subscription?.stripe_subscription_id) {
        throw new Error('No active subscription found');
      }

      // Get customer ID from subscription
      const response = await fetch('/api/stripe/get-customer', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          subscriptionId: subscription.stripe_subscription_id,
        }),
      });

      const { customerId } = await response.json();
      const returnUrl = window.location.origin;

      const portalUrl = await stripeService.createPortalSession(customerId, returnUrl);
      window.location.href = portalUrl;
    } catch (error) {
      console.error('Error opening billing portal:', error);
      setError('Failed to open billing portal');
    }
  };

  return {
    subscription,
    loading,
    error,
    currentPlan: getCurrentPlan(),
    canAccessFeature,
    isWithinLimits,
    getRemainingUsage,
    upgradeSubscription,
    cancelSubscription,
    openBillingPortal,
    refetch: fetchSubscription,
  };
};