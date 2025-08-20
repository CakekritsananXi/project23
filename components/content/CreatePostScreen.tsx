import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  Switch,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Send, Calendar, Hash, Repeat, CircleCheck as CheckCircle, Image as ImageIcon, Sparkles, X } from 'lucide-react-native';
import { useAuth } from '../../hooks/useAuth';
import { useSubscription } from '../../hooks/useSubscription';
import { ayrshareService } from '../../services/ayrshare';
import { geminiService } from '../../services/gemini';
import { SocialPlatform } from '../../types/platform';

const SOCIAL_PLATFORMS: { id: SocialPlatform; name: string; color: string }[] = [
  { id: 'facebook', name: 'Facebook', color: '#1877F2' },
  { id: 'instagram', name: 'Instagram', color: '#E4405F' },
  { id: 'twitter', name: 'Twitter', color: '#1DA1F2' },
  { id: 'linkedin', name: 'LinkedIn', color: '#0A66C2' },
  { id: 'tiktok', name: 'TikTok', color: '#000000' },
  { id: 'youtube', name: 'YouTube', color: '#FF0000' },
];

export default function CreatePostScreen() {
  const { user } = useAuth();
  const { currentPlan, isWithinLimits } = useSubscription();
  
  const [content, setContent] = useState('');
  const [mediaUrls, setMediaUrls] = useState<string[]>([]);
  const [selectedPlatforms, setSelectedPlatforms] = useState<SocialPlatform[]>(['facebook']);
  const [scheduleDate, setScheduleDate] = useState<Date | null>(null);
  const [autoHashtag, setAutoHashtag] = useState(false);
  const [autoRepost, setAutoRepost] = useState(false);
  const [requiresApproval, setRequiresApproval] = useState(false);
  const [isGeneratingAI, setIsGeneratingAI] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [aiPrompt, setAiPrompt] = useState('');
  const [showAIGenerator, setShowAIGenerator] = useState(false);

  const handlePlatformToggle = (platform: SocialPlatform) => {
    setSelectedPlatforms(prev => 
      prev.includes(platform)
        ? prev.filter(p => p !== platform)
        : [...prev, platform]
    );
  };

  const handleGenerateAIContent = async () => {
    if (!aiPrompt.trim()) {
      Alert.alert('Error', 'Please enter a prompt for AI content generation');
      return;
    }

    if (!isWithinLimits('ai_tokens_per_month', 1000)) { // Assuming 1000 tokens per generation
      Alert.alert('Limit Reached', 'You have reached your AI token limit for this month. Please upgrade your plan.');
      return;
    }

    try {
      setIsGeneratingAI(true);
      const generatedContent = await geminiService.generateContent(
        aiPrompt,
        selectedPlatforms,
        {
          tone: 'friendly',
          length: 'medium',
          includeHashtags: autoHashtag,
          includeEmojis: true,
        }
      );
      setContent(generatedContent);
      setShowAIGenerator(false);
      setAiPrompt('');
    } catch (error) {
      Alert.alert('Error', 'Failed to generate AI content. Please try again.');
    } finally {
      setIsGeneratingAI(false);
    }
  };

  const handlePublish = async () => {
    if (!content.trim()) {
      Alert.alert('Error', 'Please enter content for your post');
      return;
    }

    if (selectedPlatforms.length === 0) {
      Alert.alert('Error', 'Please select at least one platform');
      return;
    }

    if (!isWithinLimits('posts_per_month', 1)) {
      Alert.alert('Limit Reached', 'You have reached your monthly post limit. Please upgrade your plan.');
      return;
    }

    try {
      setIsPublishing(true);
      
      // Get user's Ayrshare profile key (this would be stored in your database)
      const profileKey = 'user-profile-key'; // Replace with actual profile key retrieval
      
      const result = await ayrshareService.publishPost(
        profileKey,
        content,
        mediaUrls,
        selectedPlatforms,
        {
          scheduleDate: scheduleDate?.toISOString(),
          autoHashtag,
          autoRepost,
          requiresApproval,
        }
      );

      Alert.alert(
        'Success!',
        scheduleDate 
          ? 'Your post has been scheduled successfully!'
          : 'Your post has been published successfully!',
        [{ text: 'OK', onPress: () => resetForm() }]
      );
    } catch (error) {
      Alert.alert('Error', 'Failed to publish post. Please try again.');
    } finally {
      setIsPublishing(false);
    }
  };

  const resetForm = () => {
    setContent('');
    setMediaUrls([]);
    setSelectedPlatforms(['facebook']);
    setScheduleDate(null);
    setAutoHashtag(false);
    setAutoRepost(false);
    setRequiresApproval(false);
  };

  const addMediaUrl = () => {
    Alert.prompt(
      'Add Media',
      'Enter the URL of your image or video:',
      (url) => {
        if (url && url.trim()) {
          setMediaUrls(prev => [...prev, url.trim()]);
        }
      }
    );
  };

  const removeMediaUrl = (index: number) => {
    setMediaUrls(prev => prev.filter((_, i) => i !== index));
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Create Post</Text>
          <TouchableOpacity
            style={styles.aiButton}
            onPress={() => setShowAIGenerator(!showAIGenerator)}
          >
            <Sparkles size={20} color="#8B5CF6" />
            <Text style={styles.aiButtonText}>AI Generate</Text>
          </TouchableOpacity>
        </View>

        {/* AI Content Generator */}
        {showAIGenerator && (
          <View style={styles.aiGenerator}>
            <Text style={styles.sectionTitle}>AI Content Generator</Text>
            <TextInput
              style={styles.aiPromptInput}
              placeholder="Describe what you want to post about..."
              value={aiPrompt}
              onChangeText={setAiPrompt}
              multiline
            />
            <View style={styles.aiActions}>
              <TouchableOpacity
                style={styles.generateButton}
                onPress={handleGenerateAIContent}
                disabled={isGeneratingAI}
              >
                <Text style={styles.generateButtonText}>
                  {isGeneratingAI ? 'Generating...' : 'Generate Content'}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => setShowAIGenerator(false)}
              >
                <X size={20} color="#6B7280" />
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Content Input */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Content</Text>
          <TextInput
            style={styles.contentInput}
            placeholder="What's on your mind?"
            value={content}
            onChangeText={setContent}
            multiline
            textAlignVertical="top"
          />
          <Text style={styles.characterCount}>{content.length} characters</Text>
        </View>

        {/* Media URLs */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Media</Text>
            <TouchableOpacity style={styles.addButton} onPress={addMediaUrl}>
              <ImageIcon size={16} color="#497552" />
              <Text style={styles.addButtonText}>Add Media</Text>
            </TouchableOpacity>
          </View>
          {mediaUrls.map((url, index) => (
            <View key={index} style={styles.mediaItem}>
              <Text style={styles.mediaUrl} numberOfLines={1}>{url}</Text>
              <TouchableOpacity onPress={() => removeMediaUrl(index)}>
                <X size={16} color="#EF4444" />
              </TouchableOpacity>
            </View>
          ))}
        </View>

        {/* Platform Selection */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Platforms</Text>
          <View style={styles.platformGrid}>
            {SOCIAL_PLATFORMS.map((platform) => (
              <TouchableOpacity
                key={platform.id}
                style={[
                  styles.platformButton,
                  selectedPlatforms.includes(platform.id) && styles.platformButtonSelected,
                  { borderColor: platform.color }
                ]}
                onPress={() => handlePlatformToggle(platform.id)}
              >
                <View
                  style={[
                    styles.platformIndicator,
                    { backgroundColor: platform.color }
                  ]}
                />
                <Text
                  style={[
                    styles.platformText,
                    selectedPlatforms.includes(platform.id) && styles.platformTextSelected
                  ]}
                >
                  {platform.name}
                </Text>
                {selectedPlatforms.includes(platform.id) && (
                  <CheckCircle size={16} color={platform.color} />
                )}
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Options */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Options</Text>
          
          <View style={styles.optionItem}>
            <View style={styles.optionInfo}>
              <Hash size={20} color="#6B7280" />
              <View style={styles.optionText}>
                <Text style={styles.optionTitle}>Auto Hashtags</Text>
                <Text style={styles.optionDescription}>
                  Automatically add relevant hashtags
                </Text>
              </View>
            </View>
            <Switch
              value={autoHashtag}
              onValueChange={setAutoHashtag}
              trackColor={{ false: '#E5E7EB', true: '#497552' }}
              thumbColor="#FFFFFF"
            />
          </View>

          <View style={styles.optionItem}>
            <View style={styles.optionInfo}>
              <Repeat size={20} color="#6B7280" />
              <View style={styles.optionText}>
                <Text style={styles.optionTitle}>Auto Repost</Text>
                <Text style={styles.optionDescription}>
                  Automatically repost after 7 days
                </Text>
              </View>
            </View>
            <Switch
              value={autoRepost}
              onValueChange={setAutoRepost}
              trackColor={{ false: '#E5E7EB', true: '#497552' }}
              thumbColor="#FFFFFF"
            />
          </View>

          <View style={styles.optionItem}>
            <View style={styles.optionInfo}>
              <CheckCircle size={20} color="#6B7280" />
              <View style={styles.optionText}>
                <Text style={styles.optionTitle}>Requires Approval</Text>
                <Text style={styles.optionDescription}>
                  Hold post for approval before publishing
                </Text>
              </View>
            </View>
            <Switch
              value={requiresApproval}
              onValueChange={setRequiresApproval}
              trackColor={{ false: '#E5E7EB', true: '#497552' }}
              thumbColor="#FFFFFF"
            />
          </View>
        </View>

        {/* Schedule Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Schedule</Text>
            <TouchableOpacity
              style={styles.scheduleButton}
              onPress={() => {
                // In a real app, you'd open a date/time picker
                Alert.alert('Schedule Post', 'Date/time picker would open here');
              }}
            >
              <Calendar size={16} color="#497552" />
              <Text style={styles.scheduleButtonText}>
                {scheduleDate ? scheduleDate.toLocaleDateString() : 'Schedule'}
              </Text>
            </TouchableOpacity>
          </View>
          {scheduleDate && (
            <Text style={styles.scheduleInfo}>
              Scheduled for: {scheduleDate.toLocaleString()}
            </Text>
          )}
        </View>

        {/* Publish Button */}
        <TouchableOpacity
          style={[styles.publishButton, isPublishing && styles.publishButtonDisabled]}
          onPress={handlePublish}
          disabled={isPublishing}
        >
          <Send size={20} color="#FFFFFF" />
          <Text style={styles.publishButtonText}>
            {isPublishing 
              ? 'Publishing...' 
              : scheduleDate 
                ? 'Schedule Post' 
                : 'Publish Now'
            }
          </Text>
        </TouchableOpacity>
      </ScrollView>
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
  aiButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  aiButtonText: {
    marginLeft: 4,
    fontSize: 14,
    fontWeight: '500',
    color: '#8B5CF6',
  },
  aiGenerator: {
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
  aiPromptInput: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 8,
    padding: 12,
    minHeight: 80,
    textAlignVertical: 'top',
    marginBottom: 12,
  },
  aiActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  generateButton: {
    flex: 1,
    backgroundColor: '#8B5CF6',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginRight: 8,
  },
  generateButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  cancelButton: {
    padding: 8,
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
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 12,
  },
  contentInput: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 8,
    padding: 12,
    minHeight: 120,
    textAlignVertical: 'top',
    fontSize: 16,
  },
  characterCount: {
    textAlign: 'right',
    color: '#6B7280',
    fontSize: 12,
    marginTop: 4,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  addButtonText: {
    marginLeft: 4,
    fontSize: 14,
    fontWeight: '500',
    color: '#497552',
  },
  mediaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F9FAFB',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  mediaUrl: {
    flex: 1,
    fontSize: 14,
    color: '#374151',
  },
  platformGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  platformButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    backgroundColor: '#F9FAFB',
    minWidth: '48%',
  },
  platformButtonSelected: {
    backgroundColor: '#F0F9FF',
  },
  platformIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 8,
  },
  platformText: {
    flex: 1,
    fontSize: 14,
    color: '#374151',
  },
  platformTextSelected: {
    color: '#1F2937',
    fontWeight: '500',
  },
  optionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  optionInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  optionText: {
    marginLeft: 12,
    flex: 1,
  },
  optionTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#1F2937',
  },
  optionDescription: {
    fontSize: 14,
    color: '#6B7280',
  },
  scheduleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  scheduleButtonText: {
    marginLeft: 4,
    fontSize: 14,
    fontWeight: '500',
    color: '#497552',
  },
  scheduleInfo: {
    fontSize: 14,
    color: '#6B7280',
    fontStyle: 'italic',
  },
  publishButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#497552',
    marginHorizontal: 20,
    marginTop: 20,
    marginBottom: 32,
    paddingVertical: 16,
    borderRadius: 12,
  },
  publishButtonDisabled: {
    backgroundColor: '#9CA3AF',
  },
  publishButtonText: {
    marginLeft: 8,
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});