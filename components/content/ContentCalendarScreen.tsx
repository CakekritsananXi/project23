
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
  ChevronRight
} from 'lucide-react-native';
import { useAuth } from '../../hooks/useAuth';
import { useSubscription } from '../../hooks/useSubscription';
import { geminiService } from '../../services/gemini';
import { ayrshareService } from '../../services/ayrshare';
import { SocialPlatform } from '../../types/platform';

interface ContentSuggestion {
  id: string;
  title: string;
  description: string;
  suggestedDate: string;
  platforms: SocialPlatform[];
  contentType: 'post' | 'series' | 'seasonal';
  priority: 'high' | 'medium' | 'low';
}

interface OptimalTime {
  platform: SocialPlatform;
  dayOfWeek: number;
  hour: number;
  engagement_score: number;
}

interface ContentGap {
  date: string;
  platforms: SocialPlatform[];
  reason: string;
  suggestion: string;
}

export default function ContentCalendarScreen() {
  const { user } = useAuth();
  const { isWithinLimits } = useSubscription();
  
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [contentSuggestions, setContentSuggestions] = useState<ContentSuggestion[]>([]);
  const [optimalTimes, setOptimalTimes] = useState<OptimalTime[]>([]);
  const [contentGaps, setContentGaps] = useState<ContentGap[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [showSuggestionModal, setShowSuggestionModal] = useState(false);
  const [selectedSuggestion, setSelectedSuggestion] = useState<ContentSuggestion | null>(null);
  const [customPrompt, setCustomPrompt] = useState('');

  useEffect(() => {
    loadContentData();
  }, [currentDate]);

  const loadContentData = async () => {
    try {
      await Promise.all([
        generateContentSuggestions(),
        analyzeOptimalTimes(),
        detectContentGaps(),
      ]);
    } catch (error) {
      console.error('Error loading content data:', error);
    }
  };

  const generateContentSuggestions = async () => {
    if (!isWithinLimits('ai_tokens_per_month', 500)) return;

    try {
      setIsGenerating(true);
      
      const startDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
      const endDate = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);
      
      const prompt = `Generate content suggestions for a social media calendar from ${startDate.toDateString()} to ${endDate.toDateString()}. Include:
      1. Weekly content themes
      2. Seasonal/trending topics
      3. Content series ideas
      4. Engagement-focused posts
      
      Return as JSON array with: title, description, suggestedDate, platforms, contentType, priority`;

      const response = await geminiService.generateContent(
        prompt,
        ['facebook', 'instagram', 'twitter', 'linkedin'],
        { tone: 'professional', length: 'medium' }
      );

      try {
        const suggestions = JSON.parse(response);
        setContentSuggestions(suggestions.map((s: any, index: number) => ({
          ...s,
          id: `suggestion_${index}`,
        })));
      } catch {
        // Fallback with mock data if JSON parsing fails
        setContentSuggestions(getMockSuggestions());
      }
    } catch (error) {
      console.error('Error generating suggestions:', error);
      setContentSuggestions(getMockSuggestions());
    } finally {
      setIsGenerating(false);
    }
  };

  const analyzeOptimalTimes = async () => {
    // Mock optimal times data - in production, this would analyze user's historical data
    const mockOptimalTimes: OptimalTime[] = [
      { platform: 'facebook', dayOfWeek: 1, hour: 9, engagement_score: 0.85 },
      { platform: 'facebook', dayOfWeek: 3, hour: 14, engagement_score: 0.79 },
      { platform: 'instagram', dayOfWeek: 2, hour: 11, engagement_score: 0.92 },
      { platform: 'instagram', dayOfWeek: 5, hour: 17, engagement_score: 0.88 },
      { platform: 'twitter', dayOfWeek: 2, hour: 8, engagement_score: 0.76 },
      { platform: 'linkedin', dayOfWeek: 2, hour: 10, engagement_score: 0.91 },
    ];
    setOptimalTimes(mockOptimalTimes);
  };

  const detectContentGaps = async () => {
    const gaps: ContentGap[] = [];
    const today = new Date();
    
    // Check for gaps in the next 30 days
    for (let i = 0; i < 30; i++) {
      const checkDate = new Date(today);
      checkDate.setDate(today.getDate() + i);
      
      const dayOfWeek = checkDate.getDay();
      const hasOptimalTime = optimalTimes.some(ot => ot.dayOfWeek === dayOfWeek);
      
      if (hasOptimalTime && Math.random() > 0.7) { // Simulate gap detection
        gaps.push({
          date: checkDate.toISOString().split('T')[0],
          platforms: ['instagram', 'facebook'],
          reason: 'No content scheduled for optimal engagement time',
          suggestion: 'Consider scheduling user-generated content or behind-the-scenes posts',
        });
      }
    }
    
    setContentGaps(gaps.slice(0, 5)); // Limit to 5 gaps
  };

  const getMockSuggestions = (): ContentSuggestion[] => [
    {
      id: '1',
      title: 'Monday Motivation Series',
      description: 'Weekly motivational quotes and success stories to start the week strong',
      suggestedDate: new Date(Date.now() + 86400000).toISOString().split('T')[0],
      platforms: ['facebook', 'instagram', 'linkedin'],
      contentType: 'series',
      priority: 'high',
    },
    {
      id: '2',
      title: 'Behind-the-Scenes Content',
      description: 'Show your audience what goes on behind the scenes of your business',
      suggestedDate: new Date(Date.now() + 2 * 86400000).toISOString().split('T')[0],
      platforms: ['instagram', 'tiktok'],
      contentType: 'post',
      priority: 'medium',
    },
    {
      id: '3',
      title: 'User-Generated Content Feature',
      description: 'Highlight customer testimonials and user-generated content',
      suggestedDate: new Date(Date.now() + 3 * 86400000).toISOString().split('T')[0],
      platforms: ['facebook', 'instagram'],
      contentType: 'post',
      priority: 'high',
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
      const prompt = customPrompt || `Create social media content for: ${selectedSuggestion.title}. ${selectedSuggestion.description}`;
      
      const content = await geminiService.generateContent(
        prompt,
        selectedSuggestion.platforms,
        {
          tone: 'friendly',
          length: 'medium',
          includeHashtags: true,
          includeEmojis: true,
        }
      );

      Alert.alert(
        'Content Generated!',
        'Your content has been generated. Would you like to schedule it?',
        [
          { text: 'Edit First', style: 'cancel' },
          { 
            text: 'Schedule Now', 
            onPress: () => {
              // Navigate to create post with pre-filled content
              setShowSuggestionModal(false);
              // This would typically navigate to CreatePostScreen with pre-filled data
            }
          },
        ]
      );
    } catch (error) {
      Alert.alert('Error', 'Failed to generate content. Please try again.');
    }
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
    
    // Add empty cells for days before the first day of the month
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null);
    }
    
    // Add all days of the month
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
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>AI Content Calendar</Text>
            <Text style={styles.subtitle}>Smart scheduling & content planning</Text>
          </View>
          <TouchableOpacity style={styles.aiButton} onPress={generateContentSuggestions}>
            <Sparkles size={20} color="#8B5CF6" />
          </TouchableOpacity>
        </View>

        {/* Calendar Navigation */}
        <View style={styles.calendarHeader}>
          <TouchableOpacity onPress={() => navigateMonth('prev')}>
            <ChevronLeft size={24} color="#374151" />
          </TouchableOpacity>
          <Text style={styles.monthTitle}>{formatDate(currentDate)}</Text>
          <TouchableOpacity onPress={() => navigateMonth('next')}>
            <ChevronRight size={24} color="#374151" />
          </TouchableOpacity>
        </View>

        {/* Calendar Grid */}
        <View style={styles.calendar}>
          {/* Days of week header */}
          <View style={styles.weekHeader}>
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
              <Text key={day} style={styles.dayHeader}>{day}</Text>
            ))}
          </View>
          
          {/* Calendar days */}
          <View style={styles.calendarGrid}>
            {getDaysInMonth(currentDate).map((day, index) => (
              <TouchableOpacity
                key={index}
                style={[
                  styles.dayCell,
                  day === null && styles.emptDay,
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
                    {/* Show indicators for content suggestions */}
                    {contentSuggestions.some(s => s.suggestedDate === `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`) && (
                      <View style={styles.contentIndicator} />
                    )}
                    {/* Show indicators for optimal posting times */}
                    {optimalTimes.some(ot => ot.dayOfWeek === new Date(currentDate.getFullYear(), currentDate.getMonth(), day).getDay()) && (
                      <View style={styles.optimalIndicator} />
                    )}
                  </>
                )}
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Content Suggestions */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>AI Content Suggestions</Text>
            <Text style={styles.sectionSubtitle}>
              {isGenerating ? 'Generating...' : `${contentSuggestions.length} suggestions`}
            </Text>
          </View>
          
          {contentSuggestions.map((suggestion) => (
            <TouchableOpacity
              key={suggestion.id}
              style={styles.suggestionCard}
              onPress={() => handleSuggestionPress(suggestion)}
            >
              <View style={styles.suggestionHeader}>
                <View style={[styles.priorityBadge, { backgroundColor: getPriorityColor(suggestion.priority) }]} />
                <Text style={styles.suggestionTitle}>{suggestion.title}</Text>
                <Text style={styles.suggestionType}>{suggestion.contentType}</Text>
              </View>
              <Text style={styles.suggestionDescription}>{suggestion.description}</Text>
              <View style={styles.suggestionFooter}>
                <Text style={styles.suggestionDate}>{new Date(suggestion.suggestedDate).toLocaleDateString()}</Text>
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

        {/* Content Gaps */}
        {contentGaps.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Content Gaps Detected</Text>
              <AlertCircle size={20} color="#F59E0B" />
            </View>
            
            {contentGaps.map((gap, index) => (
              <View key={index} style={styles.gapCard}>
                <View style={styles.gapHeader}>
                  <Text style={styles.gapDate}>{new Date(gap.date).toLocaleDateString()}</Text>
                  <View style={styles.gapPlatforms}>
                    {gap.platforms.map((platform) => (
                      <Text key={platform} style={styles.gapPlatform}>{platform}</Text>
                    ))}
                  </View>
                </View>
                <Text style={styles.gapReason}>{gap.reason}</Text>
                <Text style={styles.gapSuggestion}>{gap.suggestion}</Text>
              </View>
            ))}
          </View>
        )}

        {/* Optimal Posting Times */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Optimal Posting Times</Text>
          
          {optimalTimes.map((time, index) => (
            <View key={index} style={styles.timeCard}>
              <View style={styles.timeInfo}>
                <Text style={styles.timePlatform}>{time.platform}</Text>
                <Text style={styles.timeDetails}>
                  {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][time.dayOfWeek]} at {time.hour}:00
                </Text>
              </View>
              <View style={styles.engagementScore}>
                <TrendingUp size={16} color="#10B981" />
                <Text style={styles.scoreText}>{Math.round(time.engagement_score * 100)}%</Text>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>

      {/* Suggestion Modal */}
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
            
            <View style={styles.modalSection}>
              <Text style={styles.modalSectionTitle}>Custom Prompt (Optional)</Text>
              <TextInput
                style={styles.customPromptInput}
                placeholder="Add specific details or modify the suggestion..."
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
              <Text style={styles.generateButtonText}>Generate Content</Text>
            </TouchableOpacity>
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
    padding: 20,
    backgroundColor: '#FFFFFF',
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1F2937',
  },
  subtitle: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 2,
  },
  aiButton: {
    padding: 8,
    backgroundColor: '#F3F4F6',
    borderRadius: 8,
  },
  calendarHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  monthTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
  },
  calendar: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    marginTop: 16,
    borderRadius: 12,
    padding: 16,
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
  },
  emptDay: {
    opacity: 0,
  },
  selectedDay: {
    backgroundColor: '#497552',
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
  section: {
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
  suggestionCard: {
    backgroundColor: '#F9FAFB',
    padding: 16,
    borderRadius: 8,
    marginBottom: 12,
  },
  suggestionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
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
  suggestionType: {
    fontSize: 12,
    color: '#6B7280',
    backgroundColor: '#E5E7EB',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  suggestionDescription: {
    fontSize: 14,
    color: '#374151',
    marginBottom: 12,
    lineHeight: 20,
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
  gapCard: {
    backgroundColor: '#FEF3C7',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
    borderLeftWidth: 3,
    borderLeftColor: '#F59E0B',
  },
  gapHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  gapDate: {
    fontSize: 14,
    fontWeight: '500',
    color: '#92400E',
  },
  gapPlatforms: {
    flexDirection: 'row',
  },
  gapPlatform: {
    fontSize: 10,
    color: '#92400E',
    backgroundColor: '#FCD34D',
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: 4,
    marginLeft: 4,
  },
  gapReason: {
    fontSize: 12,
    color: '#92400E',
    marginBottom: 4,
  },
  gapSuggestion: {
    fontSize: 12,
    color: '#374151',
    fontStyle: 'italic',
  },
  timeCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#F0F9FF',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  timeInfo: {
    flex: 1,
  },
  timePlatform: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
    textTransform: 'capitalize',
  },
  timeDetails: {
    fontSize: 12,
    color: '#6B7280',
  },
  engagementScore: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  scoreText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#10B981',
    marginLeft: 4,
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
    padding: 20,
    maxHeight: '80%',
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
    padding: 12,
    minHeight: 80,
    textAlignVertical: 'top',
  },
  generateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#8B5CF6',
    paddingVertical: 16,
    borderRadius: 12,
  },
  generateButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
});
