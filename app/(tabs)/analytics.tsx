import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Dimensions, ActivityIndicator, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChartBar as BarChart3, TrendingUp, Users, Eye, MousePointer, Calendar, Heart, MessageCircle, Share } from 'lucide-react-native';
import { MobileContainer, MobileButton, getScreenDimensions } from '@/components/MobileOptimized';
import { mockAnalyticsData } from '../../services/mockData';

const { width } = Dimensions.get('window');

const getResponsiveStyles = () => ({
  padding: width < 375 ? 16 : 20,
  fontSize: {
    title: width < 375 ? 20 : 24,
    subtitle: width < 375 ? 14 : 16,
    body: width < 375 ? 13 : 14,
    small: width < 375 ? 11 : 12,
  },
  spacing: {
    small: width < 375 ? 8 : 12,
    medium: width < 375 ? 12 : 16,
    large: width < 375 ? 16 : 20,
  },
});

export default function AnalyticsScreen() {
  const [timeRange, setTimeRange] = useState('7d');
  const [analyticsData, setAnalyticsData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  const loadAnalytics = async () => {
    setIsLoading(true);
    try {
      // Simulate loading time
      await new Promise(resolve => setTimeout(resolve, 1000));
      setAnalyticsData(mockAnalyticsData);
    } catch (error) {
      console.error('Error loading analytics:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadAnalytics();
  }, [timeRange]);

  const timeRangeOptions = [
    { key: '7d', label: '7 Days' },
    { key: '30d', label: '30 Days' },
    { key: '90d', label: '3 Months' },
  ];

  if (isLoading) {
    return (
      <View style={[styles.container, styles.centered]}>
        <ActivityIndicator size="large" color="#497552" />
        <Text style={styles.loadingText}>Loading analytics...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <BarChart3 size={width < 375 ? 24 : 28} color="#497552" />
          <Text style={styles.title}>Analytics</Text>
        </View>

        {/* Time Range Selector */}
        <View style={styles.timeRangeContainer}>
          {timeRangeOptions.map((option) => (
            <TouchableOpacity
              key={option.key}
              style={[
                styles.timeRangeButton,
                timeRange === option.key && styles.timeRangeButtonActive,
              ]}
              onPress={() => setTimeRange(option.key)}
            >
              <Text
                style={[
                  styles.timeRangeButtonText,
                  timeRange === option.key && styles.timeRangeButtonTextActive,
                ]}
              >
                {option.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Overview Cards */}
        <View style={styles.overviewContainer}>
          <View style={styles.overviewCard}>
            <TrendingUp size={24} color="#10B981" />
            <Text style={styles.overviewNumber}>+24%</Text>
            <Text style={styles.overviewLabel}>Engagement Rate</Text>
          </View>
          <View style={styles.overviewCard}>
            <Users size={24} color="#3B82F6" />
            <Text style={styles.overviewNumber}>1,247</Text>
            <Text style={styles.overviewLabel}>New Followers</Text>
          </View>
          <View style={styles.overviewCard}>
            <Eye size={24} color="#8B5CF6" />
            <Text style={styles.overviewNumber}>12.4K</Text>
            <Text style={styles.overviewLabel}>Impressions</Text>
          </View>
        </View>

        {/* Analytics Cards */}
        <View style={styles.cardsContainer}>
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <TrendingUp size={20} color="#10B981" />
              <Text style={styles.cardTitle}>Total Posts</Text>
            </View>
            <Text style={styles.cardValue}>{analyticsData?.totalPosts || 0}</Text>
            <Text style={styles.cardChange}>+12% from last period</Text>
          </View>

          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Users size={20} color="#3B82F6" />
              <Text style={styles.cardTitle}>Engagement</Text>
            </View>
            <Text style={styles.cardValue}>{analyticsData?.totalEngagement?.toLocaleString() || 0}</Text>
            <Text style={styles.cardChange}>+8% from last period</Text>
          </View>

          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Eye size={20} color="#8B5CF6" />
              <Text style={styles.cardTitle}>Reach</Text>
            </View>
            <Text style={styles.cardValue}>{analyticsData?.totalReach ? (analyticsData.totalReach / 1000).toFixed(1) + 'K' : '0'}</Text>
            <Text style={styles.cardChange}>+15% from last period</Text>
          </View>

          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <MousePointer size={20} color="#F59E0B" />
              <Text style={styles.cardTitle}>Clicks</Text>
            </View>
            <Text style={styles.cardValue}>{analyticsData?.totalClicks || 0}</Text>
            <Text style={styles.cardChange}>+3% from last period</Text>
          </View>
        </View>

        {/* Platform Breakdown */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Platform Performance</Text>
          {analyticsData?.platforms?.map((platform: any, index: number) => (
            <View key={index} style={styles.platformCard}>
              <Text style={styles.platformName}>
                {platform.platform.charAt(0).toUpperCase() + platform.platform.slice(1)}
              </Text>
              <View style={styles.platformStats}>
                <View style={styles.platformStat}>
                  <Text style={styles.platformStatValue}>{platform.posts}</Text>
                  <Text style={styles.platformStatLabel}>Posts</Text>
                </View>
                <View style={styles.platformStat}>
                  <Text style={styles.platformStatValue}>{platform.engagement}</Text>
                  <Text style={styles.platformStatLabel}>Engagement</Text>
                </View>
                <View style={styles.platformStat}>
                  <Text style={styles.platformStatValue}>{(platform.reach / 1000).toFixed(1)}K</Text>
                  <Text style={styles.platformStatLabel}>Reach</Text>
                </View>
              </View>
            </View>
          ))}
        </View>

        {/* Recent Posts */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recent Posts</Text>
          {analyticsData?.recentPosts?.map((post: any, index: number) => (
            <View key={index} style={styles.postCard}>
              <Text style={styles.postContent} numberOfLines={2}>
                {post.content}
              </Text>
              <View style={styles.postMeta}>
                <Text style={styles.postDate}>
                  {new Date(post.published_at).toLocaleDateString()}
                </Text>
                <View style={styles.postEngagement}>
                  <View style={styles.engagementItem}>
                    <Heart size={12} color="#EF4444" />
                    <Text style={styles.engagementText}>{post.engagement.likes}</Text>
                  </View>
                  <View style={styles.engagementItem}>
                    <MessageCircle size={12} color="#3B82F6" />
                    <Text style={styles.engagementText}>{post.engagement.comments}</Text>
                  </View>
                  <View style={styles.engagementItem}>
                    <Share size={12} color="#10B981" />
                    <Text style={styles.engagementText}>{post.engagement.shares}</Text>
                  </View>
                </View>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  centered: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#6B7280',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'ios' ? 60 : 40, // Adjusted for better header spacing on different platforms
    paddingBottom: 20,
    marginBottom: 8,
  },
  title: {
    fontSize: Platform.OS === 'ios' ? 28 : 24,
    fontWeight: '700',
    color: '#1F2937',
    marginLeft: 12,
  },
  overviewContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginBottom: 24,
    gap: width < 380 ? 8 : 12,
  },
  overviewCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: width < 380 ? 16 : 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
    minHeight: 100,
    justifyContent: 'center',
  },
  overviewNumber: {
    fontSize: width < 380 ? 20 : 24,
    fontWeight: '700',
    color: '#1F2937',
    marginTop: 8,
    marginBottom: 4,
  },
  overviewLabel: {
    fontSize: width < 380 ? 11 : 12,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 16,
  },
  timeRangeContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  timeRangeButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  timeRangeButtonActive: {
    backgroundColor: '#497552',
    borderColor: '#497552',
  },
  timeRangeButtonText: {
    fontSize: 14,
    color: '#6B7280',
  },
  timeRangeButtonTextActive: {
    color: '#FFFFFF',
  },
  cardsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 20,
    justifyContent: 'space-between',
  },
  card: {
    width: (width - 52) / 2,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  cardTitle: {
    fontSize: 14,
    color: '#6B7280',
    marginLeft: 8,
  },
  cardValue: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 4,
  },
  cardChange: {
    fontSize: 12,
    color: '#10B981',
  },
  section: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 16,
  },
  platformCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },
  platformName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 12,
  },
  platformStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  platformStat: {
    alignItems: 'center',
  },
  platformStatValue: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1F2937',
  },
  platformStatLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 4,
  },
  postCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },
  postContent: {
    fontSize: 14,
    color: '#1F2937',
    marginBottom: 12,
    lineHeight: 20,
  },
  postMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  postDate: {
    fontSize: 12,
    color: '#6B7280',
  },
  postEngagement: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  engagementItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 16,
  },
  engagementText: {
    fontSize: 12,
    color: '#6B7280',
    marginLeft: 4,
  },
});