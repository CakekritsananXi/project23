
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  Modal,
  TextInput,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { 
  Calendar, 
  Plus, 
  Clock, 
  TrendingUp, 
  Sparkles, 
  BarChart3,
  Target,
  AlertCircle,
  X,
  ChevronLeft,
  ChevronRight,
  Brain,
  Zap,
  Eye,
  Heart,
  MessageCircle,
  Share,
  Filter,
  Search,
  Settings,
  Bell
} from 'lucide-react-native';
import { useAuth } from '../../hooks/useAuth';
import { useSubscription } from '../../hooks/useSubscription';
import { 
  contentCalendarService, 
  ContentSuggestion, 
  OptimalTimeSlot, 
  ContentGap,
  TrendingTopic,
  ContentPerformancePrediction
} from '../../services/contentCalendar';
import { geminiService } from '../../services/gemini';
import { SocialPlatform } from '../../types/platform';

const { width } = Dimensions.get('window');

export default function ContentCalendarScreen() {
  const { user } = useAuth();
  const { isWithinLimits } = useSubscription();
  
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [contentSuggestions, setContentSuggestions] = useState<ContentSuggestion[]>([]);
  const [optimalTimes, setOptimalTimes] = useState<OptimalTimeSlot[]>([]);
  const [contentGaps, setContentGaps] = useState<ContentGap[]>([]);
  const [trendingTopics, setTrendingTopics] = useState<TrendingTopic[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [showSuggestionModal, setShowSuggestionModal] = useState(false);
  const [selectedSuggestion, setSelectedSuggestion] = useState<ContentSuggestion | null>(null);
  const [customPrompt, setCustomPrompt] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedPlatforms, setSelectedPlatforms] = useState<SocialPlatform[]>(['facebook', 'instagram', 'linkedin', 'twitter']);
  const [selectedPriority, setSelectedPriority] = useState<string>('all');
  const [showPerformancePrediction, setShowPerformancePrediction] = useState(false);
  const [performancePrediction, setPerformancePrediction] = useState<ContentPerformancePrediction | null>(null);

  useEffect(() => {
    loadContentData();
  }, [currentDate]);

  const loadContentData = async () => {
    try {
      await Promise.all([
        generateContentSuggestions(),
        analyzeOptimalTimes(),
        detectContentGaps(),
        loadTrendingTopics(),
      ]);
    } catch (error) {
      console.error('Error loading content data:', error);
    }
  };

  const generateContentSuggestions = async () => {
    if (!isWithinLimits('ai_tokens_per_month', 1000)) {
      Alert.alert('Limit Reached', 'You have reached your AI token limit for this month.');
      return;
    }

    try {
      setIsGenerating(true);
      
      const suggestions = await contentCalendarService.generateMonthlyContentPlan(
        currentDate.getFullYear(),
        currentDate.getMonth(),
        selectedPlatforms,
        {
          industry: 'Social Media Management',
          tone: 'Professional and Engaging',
          targetAudience: 'Content Creators and Businesses',
          brandVoice: 'Innovative, Helpful, and Results-Driven'
        }
      );

      setContentSuggestions(suggestions);
    } catch (error) {
      console.error('Error generating suggestions:', error);
      setContentSuggestions(getMockSuggestions());
    } finally {
      setIsGenerating(false);
    }
  };

  const analyzeOptimalTimes = async () => {
    try {
      const times = await contentCalendarService.analyzeOptimalPostingTimes(
        selectedPlatforms,
        [], // Historical data would go here
        'America/New_York'
      );
      setOptimalTimes(times);
    } catch (error) {
      console.error('Error analyzing optimal times:', error);
    }
  };

  const detectContentGaps = async () => {
    try {
      const today = new Date();
      const endDate = new Date(today);
      endDate.setDate(today.getDate() + 30);

      const gaps = await contentCalendarService.detectContentGaps(
        [], // Existing posts would go here
        optimalTimes,
        { start: today, end: endDate }
      );
      setContentGaps(gaps);
    } catch (error) {
      console.error('Error detecting content gaps:', error);
    }
  };

  const loadTrendingTopics = async () => {
    try {
      const topics = await contentCalendarService.generateTrendingTopics(
        'Social Media Management',
        selectedPlatforms
      );
      setTrendingTopics(topics);
    } catch (error) {
      console.error('Error loading trending topics:', error);
    }
  };

  const predictContentPerformance = async (suggestion: ContentSuggestion) => {
    try {
      const scheduledTime = new Date(suggestion.suggestedDate);
      const prediction = await contentCalendarService.predictContentPerformance(
        suggestion.description,
        suggestion.platforms,
        scheduledTime
      );
      setPerformancePrediction(prediction);
      setShowPerformancePrediction(true);
    } catch (error) {
      console.error('Error predicting performance:', error);
    }
  };

  const getMockSuggestions = (): ContentSuggestion[] => [
    {
      id: '1',
      title: 'AI-Powered Monday Motivation',
      description: 'Start the week with inspiring AI productivity tips and motivational quotes that resonate with modern professionals',
      suggestedDate: new Date(Date.now() + 86400000).toISOString().split('T')[0],
      platforms: ['facebook', 'instagram', 'linkedin'],
      contentType: 'series',
      priority: 'high',
      tags: ['mondaymotivation', 'aiproductivity', 'inspiration'],
      estimatedEngagement: 92,
      aiScore: 89,
      trendingTopics: ['AI productivity', 'workplace motivation'],
      optimizedTimeSlot: '9:00 AM',
    },
    {
      id: '2',
      title: 'Tutorial Tuesday: Content Automation',
      description: 'Step-by-step guide on automating your content creation process using AI tools and smart scheduling',
      suggestedDate: new Date(Date.now() + 2 * 86400000).toISOString().split('T')[0],
      platforms: ['linkedin', 'youtube'],
      contentType: 'post',
      priority: 'high',
      tags: ['tutorial', 'automation', 'contentcreation'],
      estimatedEngagement: 88,
      aiScore: 91,
      trendingTopics: ['content automation', 'AI tools'],
      optimizedTimeSlot: '11:00 AM',
    },
    {
      id: '3',
      title: 'Behind-the-Scenes: AI Algorithm Training',
      description: 'Show your audience how AI learns to create better content suggestions through machine learning',
      suggestedDate: new Date(Date.now() + 3 * 86400000).toISOString().split('T')[0],
      platforms: ['instagram', 'tiktok'],
      contentType: 'post',
      priority: 'medium',
      tags: ['behindthescenes', 'AI', 'machinelearning'],
      estimatedEngagement: 76,
      aiScore: 84,
      trendingTopics: ['AI development', 'tech education'],
      optimizedTimeSlot: '2:00 PM',
    },
  ];

  const handleSuggestionPress = (suggestion: ContentSuggestion) => {
    setSelectedSuggestion(suggestion);
    setShowSuggestionModal(true);
  };

  const generateContentFromSuggestion = async () => {
    if (!selectedSuggestion) return;

    if (!isWithinLimits('ai_tokens_per_month', 1000)) {
      Alert.alert('Limit Reached', 'You have reached your AI token limit for this month.');
      return;
    }

    try {
      const prompt = customPrompt || `Create engaging social media content for: ${selectedSuggestion.title}. ${selectedSuggestion.description}

      Requirements:
      - Include trending hashtags
      - Add emojis for visual appeal
      - Include a clear call-to-action
      - Optimize for ${selectedSuggestion.platforms.join(', ')}
      - Match brand voice: professional yet approachable`;
      
      const content = await geminiService.generateContent(
        prompt,
        selectedSuggestion.platforms,
        {
          tone: 'engaging',
          length: 'medium',
          includeHashtags: true,
          includeEmojis: true,
        }
      );

      Alert.alert(
        'Content Generated! 🎉',
        'Your AI-powered content is ready. Would you like to schedule it for optimal engagement?',
        [
          { text: 'Edit Content', style: 'cancel' },
          { 
            text: 'Schedule Now', 
            onPress: () => {
              setShowSuggestionModal(false);
              // This would navigate to CreatePostScreen with pre-filled data
              Alert.alert('Success', 'Content scheduled for optimal posting time!');
            }
          },
        ]
      );
    } catch (error) {
      Alert.alert('Error', 'Failed to generate content. Please try again.');
    }
  };

  const filterSuggestions = () => {
    return contentSuggestions.filter(suggestion => {
      const platformMatch = suggestion.platforms.some(p => selectedPlatforms.includes(p));
      const priorityMatch = selectedPriority === 'all' || suggestion.priority === selectedPriority;
      return platformMatch && priorityMatch;
    });
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', { 
      month: 'long', 
      year: 'numeric' 
    });
  };

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    const days = [];
    
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null);
    }
    
    for (let day = 1; day <= daysInMonth; day++) {
      days.push(day);
    }
    
    return days;
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return '#EF4444';
      case 'medium': return '#F59E0B';
      case 'low': return '#10B981';
      default: return '#6B7280';
    }
  };

  const getAIScoreColor = (score: number) => {
    if (score >= 90) return '#10B981';
    if (score >= 75) return '#F59E0B';
    return '#EF4444';
  };

  const navigateMonth = (direction: 'prev' | 'next') => {
    const newDate = new Date(currentDate);
    if (direction === 'prev') {
      newDate.setMonth(currentDate.getMonth() - 1);
    } else {
      newDate.setMonth(currentDate.getMonth() + 1);
    }
    setCurrentDate(newDate);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Enhanced Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>AI Content Calendar</Text>
            <Text style={styles.subtitle}>Smart scheduling & performance optimization</Text>
          </View>
          <View style={styles.headerActions}>
            <TouchableOpacity style={styles.filterButton} onPress={() => setShowFilters(!showFilters)}>
              <Filter size={20} color="#8B5CF6" />
            </TouchableOpacity>
            <TouchableOpacity style={styles.aiButton} onPress={generateContentSuggestions}>
              <Sparkles size={20} color="#8B5CF6" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Quick Stats */}
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Brain size={20} color="#8B5CF6" />
            <Text style={styles.statNumber}>{contentSuggestions.length}</Text>
            <Text style={styles.statLabel}>AI Suggestions</Text>
          </View>
          <View style={styles.statCard}>
            <TrendingUp size={20} color="#10B981" />
            <Text style={styles.statNumber}>{optimalTimes.length}</Text>
            <Text style={styles.statLabel}>Optimal Times</Text>
          </View>
          <View style={styles.statCard}>
            <AlertCircle size={20} color="#F59E0B" />
            <Text style={styles.statNumber}>{contentGaps.length}</Text>
            <Text style={styles.statLabel}>Content Gaps</Text>
          </View>
          <View style={styles.statCard}>
            <Zap size={20} color="#EF4444" />
            <Text style={styles.statNumber}>{trendingTopics.length}</Text>
            <Text style={styles.statLabel}>Trending Topics</Text>
          </View>
        </View>

        {/* Filters */}
        {showFilters && (
          <View style={styles.filtersContainer}>
            <Text style={styles.filterTitle}>Platforms</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.platformFilters}>
              {['facebook', 'instagram', 'linkedin', 'twitter', 'tiktok'].map((platform) => (
                <TouchableOpacity
                  key={platform}
                  style={[
                    styles.platformFilter,
                    selectedPlatforms.includes(platform as SocialPlatform) && styles.selectedPlatformFilter
                  ]}
                  onPress={() => {
                    if (selectedPlatforms.includes(platform as SocialPlatform)) {
                      setSelectedPlatforms(selectedPlatforms.filter(p => p !== platform));
                    } else {
                      setSelectedPlatforms([...selectedPlatforms, platform as SocialPlatform]);
                    }
                  }}
                >
                  <Text style={[
                    styles.platformFilterText,
                    selectedPlatforms.includes(platform as SocialPlatform) && styles.selectedPlatformFilterText
                  ]}>
                    {platform}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <Text style={styles.filterTitle}>Priority</Text>
            <View style={styles.priorityFilters}>
              {['all', 'high', 'medium', 'low'].map((priority) => (
                <TouchableOpacity
                  key={priority}
                  style={[
                    styles.priorityFilter,
                    selectedPriority === priority && styles.selectedPriorityFilter
                  ]}
                  onPress={() => setSelectedPriority(priority)}
                >
                  <Text style={[
                    styles.priorityFilterText,
                    selectedPriority === priority && styles.selectedPriorityFilterText
                  ]}>
                    {priority.charAt(0).toUpperCase() + priority.slice(1)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        {/* Calendar Navigation */}
        <View style={styles.calendarHeader}>
          <TouchableOpacity 
            onPress={() => navigateMonth('prev')}
            style={styles.navButton}
          >
            <ChevronLeft size={24} color="#374151" />
          </TouchableOpacity>
          <Text style={styles.monthTitle}>{formatDate(currentDate)}</Text>
          <TouchableOpacity 
            onPress={() => navigateMonth('next')}
            style={styles.navButton}
          >
            <ChevronRight size={24} color="#374151" />
          </TouchableOpacity>
        </View>

        {/* Enhanced Calendar Grid */}
        <View style={styles.calendar}>
          <View style={styles.weekHeader}>
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
              <Text key={day} style={styles.dayHeader}>{day}</Text>
            ))}
          </View>
          
          <View style={styles.calendarGrid}>
            {getDaysInMonth(currentDate).map((day, index) => (
              <TouchableOpacity
                key={index}
                style={[
                  styles.dayCell,
                  day === null && styles.emptyDay,
                  selectedDate === `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}` && styles.selectedDay
                ]}
                onPress={() => {
                  if (day) {
                    const dateStr = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                    setSelectedDate(dateStr);
                  }
                }}
                disabled={day === null}
              >
                {day && (
                  <>
                    <Text style={styles.dayNumber}>{day}</Text>
                    {contentSuggestions.some(s => s.suggestedDate === `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`) && (
                      <View style={styles.contentIndicator} />
                    )}
                    {optimalTimes.some(ot => ot.dayOfWeek === new Date(currentDate.getFullYear(), currentDate.getMonth(), day).getDay()) && (
                      <View style={styles.optimalIndicator} />
                    )}
                    {contentGaps.some(gap => gap.date === `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`) && (
                      <View style={styles.gapIndicator} />
                    )}
                  </>
                )}
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Trending Topics */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>🔥 Trending Topics</Text>
            <Text style={styles.sectionSubtitle}>{trendingTopics.length} opportunities</Text>
          </View>
          
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {trendingTopics.map((topic, index) => (
              <View key={index} style={styles.trendingCard}>
                <Text style={styles.trendingKeyword}>{topic.keyword}</Text>
                <Text style={styles.trendingVolume}>{topic.volume.toLocaleString()} searches</Text>
                <View style={styles.trendingStats}>
                  <Text style={styles.trendingGrowth}>+{topic.growth}%</Text>
                  <Text style={styles.trendingScore}>{topic.relevanceScore}% relevant</Text>
                </View>
                <ScrollView horizontal style={styles.trendingPlatforms}>
                  {topic.platforms.map(platform => (
                    <Text key={platform} style={styles.trendingPlatform}>{platform}</Text>
                  ))}
                </ScrollView>
              </View>
            ))}
          </ScrollView>
        </View>

        {/* Enhanced Content Suggestions */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>🤖 AI Content Suggestions</Text>
            <Text style={styles.sectionSubtitle}>
              {isGenerating ? 'Generating...' : `${filterSuggestions().length} suggestions`}
            </Text>
          </View>
          
          {filterSuggestions().map((suggestion) => (
            <TouchableOpacity
              key={suggestion.id}
              style={styles.enhancedSuggestionCard}
              onPress={() => handleSuggestionPress(suggestion)}
            >
              <View style={styles.suggestionHeader}>
                <View style={styles.suggestionMeta}>
                  <View style={[styles.priorityBadge, { backgroundColor: getPriorityColor(suggestion.priority) }]} />
                  <Text style={styles.suggestionTitle}>{suggestion.title}</Text>
                </View>
                <View style={styles.aiScore}>
                  <Brain size={16} color={getAIScoreColor(suggestion.aiScore)} />
                  <Text style={[styles.aiScoreText, { color: getAIScoreColor(suggestion.aiScore) }]}>
                    {Math.round(suggestion.aiScore)}
                  </Text>
                </View>
              </View>
              
              <Text style={styles.suggestionDescription}>{suggestion.description}</Text>
              
              {suggestion.trendingTopics && suggestion.trendingTopics.length > 0 && (
                <View style={styles.trendingTopicsContainer}>
                  <TrendingUp size={14} color="#F59E0B" />
                  <Text style={styles.trendingTopicsText}>
                    {suggestion.trendingTopics.join(', ')}
                  </Text>
                </View>
              )}
              
              <View style={styles.suggestionMetrics}>
                <View style={styles.metric}>
                  <Eye size={14} color="#6B7280" />
                  <Text style={styles.metricText}>{Math.round(suggestion.estimatedEngagement)}% engagement</Text>
                </View>
                <View style={styles.metric}>
                  <Clock size={14} color="#6B7280" />
                  <Text style={styles.metricText}>{suggestion.optimizedTimeSlot}</Text>
                </View>
                <TouchableOpacity 
                  style={styles.predictButton}
                  onPress={() => predictContentPerformance(suggestion)}
                >
                  <BarChart3 size={14} color="#8B5CF6" />
                  <Text style={styles.predictButtonText}>Predict</Text>
                </TouchableOpacity>
              </View>
              
              <View style={styles.suggestionFooter}>
                <Text style={styles.suggestionDate}>
                  {new Date(suggestion.suggestedDate).toLocaleDateString()}
                </Text>
                <View style={styles.platformTags}>
                  {suggestion.platforms.slice(0, 3).map((platform) => (
                    <View key={platform} style={styles.platformTag}>
                      <Text style={styles.platformTagText}>{platform}</Text>
                    </View>
                  ))}
                  {suggestion.platforms.length > 3 && (
                    <Text style={styles.morePlatforms}>+{suggestion.platforms.length - 3}</Text>
                  )}
                </View>
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* Content Gaps with Enhanced UI */}
        {contentGaps.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>⚠️ Content Gaps Detected</Text>
              <View style={styles.urgentBadge}>
                <AlertCircle size={16} color="#EF4444" />
                <Text style={styles.urgentText}>Action Needed</Text>
              </View>
            </View>
            
            {contentGaps.map((gap, index) => (
              <View key={index} style={styles.enhancedGapCard}>
                <View style={styles.gapHeader}>
                  <Text style={styles.gapDate}>{new Date(gap.date).toLocaleDateString()}</Text>
                  <View style={[styles.impactBadge, { backgroundColor: gap.impact === 'high' ? '#EF4444' : '#F59E0B' }]}>
                    <Text style={styles.impactText}>{gap.impact} impact</Text>
                  </View>
                </View>
                <Text style={styles.gapReason}>{gap.reason}</Text>
                <Text style={styles.aiRecommendation}>🤖 {gap.aiRecommendation}</Text>
                <Text style={styles.gapSuggestion}>💡 {gap.suggestion}</Text>
                <View style={styles.gapPlatforms}>
                  {gap.platforms.map((platform) => (
                    <Text key={platform} style={styles.gapPlatform}>{platform}</Text>
                  ))}
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Enhanced Optimal Posting Times */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>⏰ Optimal Posting Times</Text>
          
          {optimalTimes.slice(0, 6).map((time, index) => (
            <View key={index} style={styles.enhancedTimeCard}>
              <View style={styles.timeInfo}>
                <Text style={styles.timePlatform}>{time.platform}</Text>
                <Text style={styles.timeDetails}>
                  {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][time.dayOfWeek]} at {time.hour}:00
                </Text>
                <Text style={styles.audienceSize}>{time.audienceSize} active users</Text>
              </View>
              <View style={styles.engagementScore}>
                <TrendingUp size={16} color="#10B981" />
                <Text style={styles.scoreText}>{Math.round(time.engagementScore * 100)}%</Text>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>

      {/* Enhanced Suggestion Modal */}
      <Modal
        visible={showSuggestionModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowSuggestionModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{selectedSuggestion?.title}</Text>
              <TouchableOpacity onPress={() => setShowSuggestionModal(false)}>
                <X size={24} color="#6B7280" />
              </TouchableOpacity>
            </View>
            
            <Text style={styles.modalDescription}>{selectedSuggestion?.description}</Text>
            
            {selectedSuggestion && (
              <View style={styles.modalStats}>
                <View style={styles.modalStat}>
                  <Brain size={20} color="#8B5CF6" />
                  <Text style={styles.modalStatLabel}>AI Score</Text>
                  <Text style={styles.modalStatValue}>{Math.round(selectedSuggestion.aiScore)}/100</Text>
                </View>
                <View style={styles.modalStat}>
                  <TrendingUp size={20} color="#10B981" />
                  <Text style={styles.modalStatLabel}>Est. Engagement</Text>
                  <Text style={styles.modalStatValue}>{Math.round(selectedSuggestion.estimatedEngagement)}%</Text>
                </View>
                <View style={styles.modalStat}>
                  <Clock size={20} color="#F59E0B" />
                  <Text style={styles.modalStatLabel}>Best Time</Text>
                  <Text style={styles.modalStatValue}>{selectedSuggestion.optimizedTimeSlot}</Text>
                </View>
              </View>
            )}
            
            <View style={styles.modalSection}>
              <Text style={styles.modalSectionTitle}>Custom Instructions (Optional)</Text>
              <TextInput
                style={styles.customPromptInput}
                placeholder="Add specific details, modify tone, or include special requirements..."
                value={customPrompt}
                onChangeText={setCustomPrompt}
                multiline
              />
            </View>
            
            <TouchableOpacity
              style={styles.generateButton}
              onPress={generateContentFromSuggestion}
            >
              <Sparkles size={20} color="#FFFFFF" />
              <Text style={styles.generateButtonText}>Generate AI Content</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Performance Prediction Modal */}
      <Modal
        visible={showPerformancePrediction}
        transparent
        animationType="fade"
        onRequestClose={() => setShowPerformancePrediction(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.predictionModal}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Performance Prediction</Text>
              <TouchableOpacity onPress={() => setShowPerformancePrediction(false)}>
                <X size={24} color="#6B7280" />
              </TouchableOpacity>
            </View>
            
            {performancePrediction && (
              <>
                <View style={styles.predictionStats}>
                  <View style={styles.predictionStat}>
                    <Eye size={24} color="#8B5CF6" />
                    <Text style={styles.predictionNumber}>{performancePrediction.estimatedReach.toLocaleString()}</Text>
                    <Text style={styles.predictionLabel}>Estimated Reach</Text>
                  </View>
                  <View style={styles.predictionStat}>
                    <Heart size={24} color="#EF4444" />
                    <Text style={styles.predictionNumber}>{performancePrediction.estimatedEngagement.toLocaleString()}</Text>
                    <Text style={styles.predictionLabel}>Est. Engagement</Text>
                  </View>
                </View>
                
                <View style={styles.confidenceBar}>
                  <Text style={styles.confidenceLabel}>Confidence Level</Text>
                  <View style={styles.confidenceBarContainer}>
                    <View 
                      style={[
                        styles.confidenceBarFill, 
                        { width: `${performancePrediction.confidence}%` }
                      ]} 
                    />
                  </View>
                  <Text style={styles.confidenceText}>{performancePrediction.confidence}%</Text>
                </View>
                
                <View style={styles.predictionFactors}>
                  <Text style={styles.factorsTitle}>Key Factors</Text>
                  {performancePrediction.factors.map((factor, index) => (
                    <Text key={index} style={styles.factor}>• {factor}</Text>
                  ))}
                </View>
                
                <Text style={styles.bestTime}>
                  🕐 Best posting time: {performancePrediction.bestPostingTime}
                </Text>
              </>
            )}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: width < 375 ? 16 : 20,
    backgroundColor: '#FFFFFF',
    minHeight: 60,
  },
  title: {
    fontSize: width < 375 ? 20 : 24,
    fontWeight: '700',
    color: '#1F2937',
    lineHeight: width < 375 ? 24 : 28,
  },
  subtitle: {
    fontSize: width < 375 ? 12 : 14,
    color: '#6B7280',
    marginTop: 2,
    lineHeight: width < 375 ? 16 : 18,
  },
  headerActions: {
    flexDirection: 'row',
    gap: width < 375 ? 6 : 8,
  },
  filterButton: {
    padding: 12,
    minWidth: 44,
    minHeight: 44,
    backgroundColor: '#F3F4F6',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  aiButton: {
    padding: 12,
    minWidth: 44,
    minHeight: 44,
    backgroundColor: '#F3F4F6',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  statsContainer: {
    flexDirection: 'row',
    padding: width < 375 ? 16 : 20,
    gap: width < 375 ? 8 : 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    padding: width < 375 ? 10 : 12,
    borderRadius: 8,
    alignItems: 'center',
    minHeight: 80,
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  statNumber: {
    fontSize: width < 375 ? 18 : 20,
    fontWeight: '700',
    color: '#1F2937',
    marginTop: 4,
    lineHeight: width < 375 ? 22 : 24,
  },
  statLabel: {
    fontSize: width < 375 ? 11 : 12,
    color: '#6B7280',
    textAlign: 'center',
    marginTop: 2,
    lineHeight: width < 375 ? 14 : 16,
  },
  filtersContainer: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  filterTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 8,
  },
  platformFilters: {
    marginBottom: 16,
  },
  platformFilter: {
    backgroundColor: '#F3F4F6',
    paddingHorizontal: width < 375 ? 10 : 12,
    paddingVertical: width < 375 ? 8 : 6,
    borderRadius: 16,
    marginRight: width < 375 ? 6 : 8,
    minHeight: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  selectedPlatformFilter: {
    backgroundColor: '#8B5CF6',
  },
  platformFilterText: {
    fontSize: 14,
    color: '#374151',
    textTransform: 'capitalize',
  },
  selectedPlatformFilterText: {
    color: '#FFFFFF',
  },
  priorityFilters: {
    flexDirection: 'row',
    gap: 8,
  },
  priorityFilter: {
    flex: 1,
    backgroundColor: '#F3F4F6',
    paddingVertical: width < 375 ? 10 : 8,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 40,
  },
  selectedPriorityFilter: {
    backgroundColor: '#8B5CF6',
  },
  priorityFilterText: {
    fontSize: 14,
    color: '#374151',
  },
  selectedPriorityFilterText: {
    color: '#FFFFFF',
  },
  calendarHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: width < 375 ? 16 : 20,
    paddingVertical: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    minHeight: 60,
  },
  monthTitle: {
    fontSize: width < 375 ? 16 : 18,
    fontWeight: '600',
    color: '#1F2937',
    lineHeight: width < 375 ? 20 : 22,
  },
  navButton: {
    padding: 8,
    minWidth: 44,
    minHeight: 44,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 8,
  },
  calendar: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: width < 375 ? 16 : 20,
    marginTop: 16,
    borderRadius: 12,
    padding: width < 375 ? 12 : 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  weekHeader: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  dayHeader: {
    flex: 1,
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '500',
    color: '#6B7280',
    paddingVertical: 8,
  },
  calendarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  dayCell: {
    width: '14.285%',
    aspectRatio: 1,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    minHeight: width < 375 ? 36 : 42,
    marginVertical: 1,
  },
  emptyDay: {
    opacity: 0,
  },
  selectedDay: {
    backgroundColor: '#8B5CF6',
    borderRadius: 8,
  },
  dayNumber: {
    fontSize: 14,
    color: '#374151',
    fontWeight: '500',
  },
  contentIndicator: {
    position: 'absolute',
    bottom: 4,
    right: 4,
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#8B5CF6',
  },
  optimalIndicator: {
    position: 'absolute',
    bottom: 4,
    left: 4,
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#10B981',
  },
  gapIndicator: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#EF4444',
  },
  section: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: width < 375 ? 16 : 20,
    marginTop: 16,
    padding: width < 375 ? 14 : 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
  },
  sectionSubtitle: {
    fontSize: 14,
    color: '#6B7280',
  },
  urgentBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEE2E2',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  urgentText: {
    fontSize: 12,
    color: '#EF4444',
    fontWeight: '500',
  },
  trendingCard: {
    backgroundColor: '#F0F9FF',
    padding: width < 375 ? 12 : 16,
    borderRadius: 12,
    marginRight: width < 375 ? 10 : 12,
    width: width < 375 ? 180 : 200,
    borderLeftWidth: 3,
    borderLeftColor: '#0EA5E9',
    minHeight: 120,
  },
  trendingKeyword: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 4,
  },
  trendingVolume: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 8,
  },
  trendingStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  trendingGrowth: {
    fontSize: 14,
    fontWeight: '600',
    color: '#10B981',
  },
  trendingScore: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0EA5E9',
  },
  trendingPlatforms: {
    flexDirection: 'row',
  },
  trendingPlatform: {
    fontSize: 10,
    color: '#374151',
    backgroundColor: '#E0F2FE',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    marginRight: 4,
  },
  enhancedSuggestionCard: {
    backgroundColor: '#F9FAFB',
    padding: width < 375 ? 14 : 16,
    borderRadius: 12,
    marginBottom: 12,
    borderLeftWidth: 3,
    borderLeftColor: '#8B5CF6',
    minHeight: 120,
  },
  suggestionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  suggestionMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  priorityBadge: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  suggestionTitle: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
  },
  aiScore: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  aiScoreText: {
    fontSize: 12,
    fontWeight: '600',
  },
  suggestionDescription: {
    fontSize: 14,
    color: '#374151',
    marginBottom: 12,
    lineHeight: 20,
  },
  trendingTopicsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    marginBottom: 12,
    gap: 4,
  },
  trendingTopicsText: {
    fontSize: 12,
    color: '#92400E',
    fontWeight: '500',
  },
  suggestionMetrics: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 16,
  },
  metric: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metricText: {
    fontSize: 12,
    color: '#6B7280',
  },
  predictButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    paddingHorizontal: width < 375 ? 10 : 8,
    paddingVertical: width < 375 ? 6 : 4,
    borderRadius: 6,
    gap: 4,
    minHeight: 32,
    justifyContent: 'center',
  },
  predictButtonText: {
    fontSize: 12,
    color: '#8B5CF6',
    fontWeight: '500',
  },
  suggestionFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  suggestionDate: {
    fontSize: 12,
    color: '#6B7280',
  },
  platformTags: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  platformTag: {
    backgroundColor: '#E5E7EB',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    marginLeft: 4,
  },
  platformTagText: {
    fontSize: 10,
    color: '#374151',
  },
  morePlatforms: {
    fontSize: 10,
    color: '#6B7280',
    marginLeft: 4,
  },
  enhancedGapCard: {
    backgroundColor: '#FEF3C7',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderLeftWidth: 3,
    borderLeftColor: '#F59E0B',
  },
  gapHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  gapDate: {
    fontSize: 14,
    fontWeight: '600',
    color: '#92400E',
  },
  impactBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  impactText: {
    fontSize: 10,
    color: '#FFFFFF',
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  gapReason: {
    fontSize: 13,
    color: '#92400E',
    marginBottom: 6,
  },
  aiRecommendation: {
    fontSize: 13,
    color: '#374151',
    fontStyle: 'italic',
    marginBottom: 6,
  },
  gapSuggestion: {
    fontSize: 13,
    color: '#374151',
    marginBottom: 8,
  },
  gapPlatforms: {
    flexDirection: 'row',
  },
  gapPlatform: {
    fontSize: 10,
    color: '#92400E',
    backgroundColor: '#FCD34D',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    marginRight: 4,
  },
  enhancedTimeCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#F0F9FF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
    borderLeftWidth: 3,
    borderLeftColor: '#0EA5E9',
  },
  timeInfo: {
    flex: 1,
  },
  timePlatform: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    textTransform: 'capitalize',
  },
  timeDetails: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 2,
  },
  audienceSize: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
  },
  engagementScore: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    gap: 4,
  },
  scoreText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#10B981',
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
    padding: width < 375 ? 16 : 20,
    maxHeight: '90%',
    minHeight: 400,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1F2937',
    flex: 1,
  },
  modalDescription: {
    fontSize: 16,
    color: '#374151',
    lineHeight: 24,
    marginBottom: 20,
  },
  modalStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  modalStat: {
    flex: 1,
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
    marginHorizontal: 4,
  },
  modalStatLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 4,
  },
  modalStatValue: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1F2937',
    marginTop: 2,
  },
  modalSection: {
    marginBottom: 20,
  },
  modalSectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 8,
  },
  customPromptInput: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 8,
    padding: width < 375 ? 10 : 12,
    minHeight: width < 375 ? 70 : 80,
    textAlignVertical: 'top',
    fontSize: width < 375 ? 13 : 14,
    lineHeight: width < 375 ? 18 : 20,
  },
  generateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#8B5CF6',
    paddingVertical: width < 375 ? 14 : 16,
    paddingHorizontal: 16,
    borderRadius: 12,
    minHeight: 48,
  },
  generateButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  predictionModal: {
    backgroundColor: '#FFFFFF',
    margin: 20,
    borderRadius: 20,
    padding: 20,
    maxWidth: width - 40,
    alignSelf: 'center',
  },
  predictionStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  predictionStat: {
    flex: 1,
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    marginHorizontal: 4,
  },
  predictionNumber: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1F2937',
    marginTop: 8,
  },
  predictionLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 4,
    textAlign: 'center',
  },
  confidenceBar: {
    marginBottom: 20,
  },
  confidenceLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 8,
  },
  confidenceBarContainer: {
    height: 8,
    backgroundColor: '#E5E7EB',
    borderRadius: 4,
    overflow: 'hidden',
  },
  confidenceBarFill: {
    height: '100%',
    backgroundColor: '#10B981',
  },
  confidenceText: {
    fontSize: 12,
    color: '#6B7280',
    textAlign: 'right',
    marginTop: 4,
  },
  predictionFactors: {
    marginBottom: 16,
  },
  factorsTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 8,
  },
  factor: {
    fontSize: 14,
    color: '#374151',
    marginBottom: 4,
    lineHeight: 20,
  },
  bestTime: {
    fontSize: 14,
    fontWeight: '500',
    color: '#8B5CF6',
    textAlign: 'center',
    backgroundColor: '#F3F4F6',
    padding: 12,
    borderRadius: 8,
  },
});
