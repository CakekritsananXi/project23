import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  Modal,
  FlatList,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { 
  BarChart3, 
  TrendingUp, 
  Users, 
  Eye, 
  Heart, 
  MessageCircle,
  Share,
  Calendar,
  Filter,
  Download,
  Target,
  Clock,
  Zap,
  AlertTriangle,
  CheckCircle,
  ArrowUp,
  ArrowDown,
  Minus,
  MousePointer,
} from 'lucide-react-native';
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
  const [selectedPeriod, setSelectedPeriod] = useState('7days');
  const [selectedMetric, setSelectedMetric] = useState('engagement');
  const [showInsights, setShowInsights] = useState(false);
  const [showRecommendations, setShowRecommendations] = useState(false);

  const periods = [
    { id: '7days', label: '7 Days' },
    { id: '30days', label: '30 Days' },
    { id: '90days', label: '90 Days' },
    { id: '1year', label: '1 Year' },
  ];

  const aiInsights = [
    {
      type: 'opportunity',
      title: 'Peak Engagement Window',
      description: 'Your LinkedIn posts perform 47% better when published between 2-4 PM on weekdays.',
      impact: 'high',
      action: 'Schedule more content during this window',
    },
    {
      type: 'warning',
      title: 'Instagram Engagement Drop',
      description: 'Instagram engagement decreased by 23% this week. Consider using more video content.',
      impact: 'medium',
      action: 'Create more video content for Instagram',
    },
    {
      type: 'success',
      title: 'Twitter Growth Trending',
      description: 'Your Twitter follower growth increased by 156% after implementing hashtag strategy.',
      impact: 'high',
      action: 'Continue current hashtag strategy',
    },
  ];

  const recommendations = [
    {
      title: 'Optimize Posting Schedule',
      description: 'AI analysis suggests posting 3 hours earlier on Instagram for 25% more engagement.',
      priority: 'high',
      estimatedImpact: '+25% engagement',
    },
    {
      title: 'Content Type Optimization',
      description: 'Video content generates 3x more engagement. Consider increasing video posts by 40%.',
      priority: 'medium',
      estimatedImpact: '+40% reach',
    },
    {
      title: 'Cross-Platform Strategy',
      description: 'Your LinkedIn content performs well. Adapt similar themes for other platforms.',
      priority: 'medium',
      estimatedImpact: '+15% overall engagement',
    },
  ];

  const mockData = {
    totalPosts: 150,
    totalEngagement: 15000,
    totalReach: 120000,
    totalClicks: 3500,
    platforms: [
      { platform: 'facebook', posts: 50, engagement: 6000, reach: 50000 },
      { platform: 'instagram', posts: 70, engagement: 7000, reach: 45000 },
      { platform: 'linkedin', posts: 20, engagement: 1500, reach: 15000 },
      { platform: 'tiktok', posts: 10, engagement: 500, reach: 10000 },
    ],
    recentPosts: [
      { content: 'Excited to share our new feature!', published_at: '2023-10-26T10:00:00Z', engagement: { likes: 150, comments: 20, shares: 15 } },
      { content: 'Check out our latest blog post on social media trends.', published_at: '2023-10-25T14:30:00Z', engagement: { likes: 200, comments: 35, shares: 25 } },
      { content: 'Behind the scenes: team working hard!', published_at: '2023-10-24T09:15:00Z', engagement: { likes: 120, comments: 15, shares: 10 } },
    ],
  };

  const loadAnalytics = async () => {
    setIsLoading(true);
    try {
      // Simulate loading time
      await new Promise(resolve => setTimeout(resolve, 1000));
      setAnalyticsData(mockData);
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

  const renderInsightItem = ({ item }) => {
    const getImpactStyle = () => {
      switch (item.impact) {
        case 'high': return styles.impactHigh;
        case 'medium': return styles.impactMedium;
        case 'low': return styles.impactLow;
        default: return styles.impactLow;
      }
    };
    return (
      <View style={styles.insightCard}>
        <View style={styles.insightHeader}>
          {item.type === 'opportunity' && <Target size={20} color="#F59E0B" />}
          {item.type === 'warning' && <AlertTriangle size={20} color="#F59E0B" />}
          {item.type === 'success' && <CheckCircle size={20} color="#10B981" />}
          <Text style={styles.insightTitle}>{item.title}</Text>
          <View style={[styles.impactBadge, getImpactStyle()]}>
            <Text style={styles.impactText}>{item.impact.toUpperCase()}</Text>
          </View>
        </View>
        <Text style={styles.insightDescription}>{item.description}</Text>
        <Text style={styles.insightAction}>Action: {item.action}</Text>
      </View>
    );
  };

  const renderRecommendationItem = ({ item }) => {
    const getPriorityStyle = () => {
      switch (item.priority) {
        case 'high': return styles.priorityHigh;
        case 'medium': return styles.priorityMedium;
        case 'low': return styles.priorityLow;
        default: return styles.priorityLow;
      }
    };
    return (
      <View style={styles.recommendationItem}>
        <View style={styles.recommendationItemHeader}>
          <Text style={styles.recommendationItemTitle}>{item.title}</Text>
          <View style={[styles.priorityBadge, getPriorityStyle()]}>
            <Text style={styles.priorityText}>{item.priority.toUpperCase()}</Text>
          </View>
        </View>
        <Text style={styles.recommendationItemDescription}>{item.description}</Text>
        <Text style={styles.estimatedImpact}>Estimated Impact: {item.estimatedImpact}</Text>
        <TouchableOpacity style={styles.applyButton}>
          <Text style={styles.applyButtonText}>Apply</Text>
        </TouchableOpacity>
      </View>
    );
  };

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

        {/* Action Buttons */}
        <View style={styles.actionButtons}>
          <TouchableOpacity style={styles.actionButton}>
            <Filter size={16} color="#6B7280" />
            <Text style={styles.actionButtonText}>Filter</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton}>
            <Download size={16} color="#6B7280" />
            <Text style={styles.actionButtonText}>Export</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.actionButton, styles.aiButton]}
            onPress={() => setShowInsights(true)}
          >
            <Zap size={16} color="#8B5CF6" />
            <Text style={[styles.actionButtonText, styles.aiButtonText]}>AI Insights</Text>
          </TouchableOpacity>
        </View>

        {/* AI Recommendations Card */}
        <TouchableOpacity 
          style={styles.recommendationsCard}
          onPress={() => setShowRecommendations(true)}
        >
          <View style={styles.recommendationHeader}>
            <Target size={20} color="#F59E0B" />
            <Text style={styles.recommendationTitle}>AI Recommendations</Text>
            <Text style={styles.recommendationBadge}>3 New</Text>
          </View>
          <Text style={styles.recommendationPreview}>
            Optimize posting schedule for 25% more engagement...
          </Text>
        </TouchableOpacity>

        {/* AI Insights Modal */}
        <Modal
          animationType="slide"
          transparent={true}
          visible={showInsights}
          onRequestClose={() => setShowInsights(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>AI Insights</Text>
                <TouchableOpacity onPress={() => setShowInsights(false)}>
                  <Text style={styles.modalClose}>X</Text>
                </TouchableOpacity>
              </View>
              <FlatList
                data={aiInsights}
                renderItem={renderInsightItem}
                keyExtractor={(item, index) => index.toString()}
                showsVerticalScrollIndicator={false}
              />
            </View>
          </View>
        </Modal>

        {/* AI Recommendations Modal */}
        <Modal
          animationType="slide"
          transparent={true}
          visible={showRecommendations}
          onRequestClose={() => setShowRecommendations(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>AI Recommendations</Text>
                <TouchableOpacity onPress={() => setShowRecommendations(false)}>
                  <Text style={styles.modalClose}>X</Text>
                </TouchableOpacity>
              </View>
              <FlatList
                data={recommendations}
                renderItem={renderRecommendationItem}
                keyExtractor={(item, index) => index.toString()}
                showsVerticalScrollIndicator={false}
              />
            </View>
          </View>
        </Modal>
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
    ...(Platform.OS === 'web' ? {
      boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)',
    } : {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.05,
      shadowRadius: 3,
      elevation: 1,
    }),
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
    ...(Platform.OS === 'web' ? {
      boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)',
    } : {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.05,
      shadowRadius: 3,
      elevation: 1,
    }),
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
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginTop: 10,
    marginBottom: 20,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    backgroundColor: '#FFFFFF',
    marginHorizontal: 8,
  },
  actionButtonText: {
    marginLeft: 4,
    fontSize: 14,
    color: '#6B7280',
  },
  aiButton: {
    borderColor: '#8B5CF6',
  },
  aiButtonText: {
    color: '#8B5CF6',
  },
  recommendationsCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    marginTop: 16,
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    borderLeftWidth: 4,
    borderLeftColor: '#F59E0B',
  },
  recommendationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  recommendationTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginLeft: 8,
    flex: 1,
  },
  recommendationBadge: {
    backgroundColor: '#F59E0B',
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '500',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  recommendationPreview: {
    fontSize: 14,
    color: '#6B7280',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '80%',
    padding: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
    paddingBottom: 16,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1F2937',
  },
  modalClose: {
    fontSize: 18,
    color: '#6B7280',
    padding: 4,
  },
  insightCard: {
    backgroundColor: '#F9FAFB',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderLeftWidth: 4,
  },
  insightHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  insightTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginLeft: 8,
    flex: 1,
  },
  impactBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  impactText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '500',
  },
  insightDescription: {
    fontSize: 14,
    color: '#374151',
    marginBottom: 8,
  },
  insightAction: {
    fontSize: 14,
    color: '#6B7280',
    fontStyle: 'italic',
  },
  recommendationItem: {
    backgroundColor: '#F9FAFB',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  recommendationItemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  recommendationItemTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    flex: 1,
  },
  priorityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  priorityText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '500',
  },
  recommendationItemDescription: {
    fontSize: 14,
    color: '#374151',
    marginBottom: 8,
  },
  estimatedImpact: {
    fontSize: 14,
    color: '#10B981',
    fontWeight: '500',
    marginBottom: 12,
  },
  applyButton: {
    backgroundColor: '#497552',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 6,
    alignSelf: 'flex-start',
  },
  applyButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '500',
  },
  // Impact badge styles for insights
  impactHigh: { backgroundColor: '#F59E0B' },
  impactMedium: { backgroundColor: '#3B82F6' },
  impactLow: { backgroundColor: '#9CA3AF' },
  // Priority badge styles for recommendations
  priorityHigh: { backgroundColor: '#EF4444' },
  priorityMedium: { backgroundColor: '#F59E0B' },
  priorityLow: { backgroundColor: '#9CA3AF' },
});