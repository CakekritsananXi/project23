import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  FlatList,
  Alert,
  TextInput,
  Modal,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { 
  History, 
  Filter, 
  Search, 
  Calendar,
  Clock,
  CheckCircle,
  XCircle,
  RefreshCw,
  Eye,
  Edit3,
  Trash2,
  MoreVertical,
  TrendingUp,
  Share2
} from 'lucide-react-native';
import { useAuth } from '../../hooks/useAuth';
import { ayrshareService } from '../../services/ayrshare';
import { SocialPlatform, ContentPost } from '../../types/platform';

interface PostHistoryItem {
  id: string;
  content: string;
  platforms: SocialPlatform[];
  status: 'scheduled' | 'published' | 'failed' | 'draft' | 'pending';
  scheduledAt?: string;
  publishedAt?: string;
  engagement?: {
    likes: number;
    comments: number;
    shares: number;
    views: number;
  };
  mediaUrls: string[];
  aiGenerated: boolean;
  failureReason?: string;
}

const PLATFORM_COLORS: Record<SocialPlatform, string> = {
  facebook: '#1877F2',
  instagram: '#E4405F',
  twitter: '#1DA1F2',
  linkedin: '#0A66C2',
  tiktok: '#000000',
  youtube: '#FF0000',
  pinterest: '#BD081C',
  snapchat: '#FFFC00',
  reddit: '#FF4500',
  telegram: '#0088CC',
};

type FilterType = 'all' | 'scheduled' | 'published' | 'failed' | 'draft';
type SortType = 'newest' | 'oldest' | 'engagement' | 'platform';

export default function PostHistoryScreen() {
  const { user } = useAuth();
  const [posts, setPosts] = useState<PostHistoryItem[]>([]);
  const [filteredPosts, setFilteredPosts] = useState<PostHistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<FilterType>('all');
  const [selectedSort, setSelectedSort] = useState<SortType>('newest');
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [selectedPost, setSelectedPost] = useState<PostHistoryItem | null>(null);
  const [showPostDetails, setShowPostDetails] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadPostHistory();
  }, []);

  useEffect(() => {
    applyFiltersAndSort();
  }, [posts, searchQuery, selectedFilter, selectedSort]);

  const loadPostHistory = async () => {
    try {
      setLoading(true);
      // Mock data for demonstration - replace with actual API call
      const mockPosts: PostHistoryItem[] = [
        {
          id: '1',
          content: 'Excited to share our latest AI-powered features! 🚀 #AI #Innovation #SocialMedia',
          platforms: ['linkedin', 'twitter', 'facebook'],
          status: 'published',
          publishedAt: '2024-01-15T10:30:00Z',
          engagement: { likes: 245, comments: 23, shares: 34, views: 1200 },
          mediaUrls: ['https://example.com/image1.jpg'],
          aiGenerated: true,
        },
        {
          id: '2',
          content: 'Monday Motivation: Every expert was once a beginner 💪',
          platforms: ['instagram', 'facebook'],
          status: 'scheduled',
          scheduledAt: '2024-01-22T09:00:00Z',
          mediaUrls: [],
          aiGenerated: false,
        },
        {
          id: '3',
          content: 'Behind the scenes of our development process',
          platforms: ['linkedin', 'instagram'],
          status: 'failed',
          failureReason: 'Authentication failed for Instagram',
          mediaUrls: ['https://example.com/video1.mp4'],
          aiGenerated: false,
        },
        {
          id: '4',
          content: 'Tutorial Tuesday: How to optimize your social media strategy',
          platforms: ['youtube', 'linkedin'],
          status: 'draft',
          mediaUrls: [],
          aiGenerated: true,
        },
      ];

      setPosts(mockPosts);
    } catch (error) {
      Alert.alert('Error', 'Failed to load post history');
    } finally {
      setLoading(false);
    }
  };

  const applyFiltersAndSort = () => {
    let filtered = [...posts];

    // Apply search filter
    if (searchQuery) {
      filtered = filtered.filter(post =>
        post.content.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Apply status filter
    if (selectedFilter !== 'all') {
      filtered = filtered.filter(post => post.status === selectedFilter);
    }

    // Apply sorting
    filtered.sort((a, b) => {
      switch (selectedSort) {
        case 'newest':
          return new Date(b.publishedAt || b.scheduledAt || 0).getTime() - 
                 new Date(a.publishedAt || a.scheduledAt || 0).getTime();
        case 'oldest':
          return new Date(a.publishedAt || a.scheduledAt || 0).getTime() - 
                 new Date(b.publishedAt || b.scheduledAt || 0).getTime();
        case 'engagement':
          const aEngagement = (a.engagement?.likes || 0) + (a.engagement?.comments || 0);
          const bEngagement = (b.engagement?.likes || 0) + (b.engagement?.comments || 0);
          return bEngagement - aEngagement;
        default:
          return 0;
      }
    });

    setFilteredPosts(filtered);
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadPostHistory();
    setRefreshing(false);
  };

  const handleRetryFailedPost = async (post: PostHistoryItem) => {
    Alert.alert(
      'Retry Post',
      'Do you want to retry publishing this failed post?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Retry',
          onPress: async () => {
            try {
              // Implement retry logic here
              Alert.alert('Success', 'Post has been scheduled for retry');
            } catch (error) {
              Alert.alert('Error', 'Failed to retry post');
            }
          },
        },
      ]
    );
  };

  const handleDeletePost = async (postId: string) => {
    Alert.alert(
      'Delete Post',
      'Are you sure you want to delete this post?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            setPosts(prev => prev.filter(p => p.id !== postId));
          },
        },
      ]
    );
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'published':
        return <CheckCircle size={16} color="#10B981" />;
      case 'failed':
        return <XCircle size={16} color="#EF4444" />;
      case 'scheduled':
        return <Clock size={16} color="#F59E0B" />;
      case 'draft':
        return <Edit3 size={16} color="#6B7280" />;
      default:
        return <Clock size={16} color="#6B7280" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'published':
        return '#10B981';
      case 'failed':
        return '#EF4444';
      case 'scheduled':
        return '#F59E0B';
      case 'draft':
        return '#6B7280';
      default:
        return '#6B7280';
    }
  };

  const renderPostItem = ({ item }: { item: PostHistoryItem }) => (
    <TouchableOpacity
      style={styles.postItem}
      onPress={() => {
        setSelectedPost(item);
        setShowPostDetails(true);
      }}
    >
      <View style={styles.postHeader}>
        <View style={styles.statusContainer}>
          {getStatusIcon(item.status)}
          <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>
            {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
          </Text>
        </View>
        <TouchableOpacity style={styles.moreButton}>
          <MoreVertical size={16} color="#6B7280" />
        </TouchableOpacity>
      </View>

      <Text style={styles.postContent} numberOfLines={3}>
        {item.content}
      </Text>

      <View style={styles.platformsContainer}>
        {item.platforms.map(platform => (
          <View
            key={platform}
            style={[
              styles.platformBadge,
              { backgroundColor: PLATFORM_COLORS[platform] + '20' }
            ]}
          >
            <Text style={[styles.platformText, { color: PLATFORM_COLORS[platform] }]}>
              {platform}
            </Text>
          </View>
        ))}
      </View>

      {item.engagement && (
        <View style={styles.engagementContainer}>
          <View style={styles.engagementItem}>
            <TrendingUp size={12} color="#6B7280" />
            <Text style={styles.engagementText}>
              {item.engagement.likes + item.engagement.comments + item.engagement.shares}
            </Text>
          </View>
          <View style={styles.engagementItem}>
            <Eye size={12} color="#6B7280" />
            <Text style={styles.engagementText}>{item.engagement.views}</Text>
          </View>
        </View>
      )}

      <View style={styles.postFooter}>
        <Text style={styles.dateText}>
          {item.publishedAt
            ? `Published ${new Date(item.publishedAt).toLocaleDateString()}`
            : item.scheduledAt
            ? `Scheduled for ${new Date(item.scheduledAt).toLocaleDateString()}`
            : 'Draft'
          }
        </Text>
        {item.status === 'failed' && (
          <TouchableOpacity
            style={styles.retryButton}
            onPress={() => handleRetryFailedPost(item)}
          >
            <RefreshCw size={14} color="#EF4444" />
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        )}
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#497552" />
          <Text style={styles.loadingText}>Loading post history...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <History size={24} color="#1F2937" />
          <Text style={styles.title}>Post History</Text>
        </View>
        <TouchableOpacity
          style={styles.filterButton}
          onPress={() => setShowFilterModal(true)}
        >
          <Filter size={20} color="#6B7280" />
        </TouchableOpacity>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Search size={20} color="#6B7280" />
        <TextInput
          style={styles.searchInput}
          placeholder="Search posts..."
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      {/* Filter Chips */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filterChips}
      >
        {(['all', 'published', 'scheduled', 'failed', 'draft'] as FilterType[]).map(filter => (
          <TouchableOpacity
            key={filter}
            style={[
              styles.filterChip,
              selectedFilter === filter && styles.filterChipActive
            ]}
            onPress={() => setSelectedFilter(filter)}
          >
            <Text
              style={[
                styles.filterChipText,
                selectedFilter === filter && styles.filterChipTextActive
              ]}
            >
              {filter.charAt(0).toUpperCase() + filter.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Posts List */}
      <FlatList
        data={filteredPosts}
        renderItem={renderPostItem}
        keyExtractor={item => item.id}
        style={styles.postsList}
        refreshing={refreshing}
        onRefresh={handleRefresh}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No posts found</Text>
          </View>
        }
      />

      {/* Filter Modal */}
      <Modal
        visible={showFilterModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowFilterModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Filter & Sort</Text>

            <Text style={styles.sectionTitle}>Sort By</Text>
            {(['newest', 'oldest', 'engagement'] as SortType[]).map(sort => (
              <TouchableOpacity
                key={sort}
                style={styles.modalOption}
                onPress={() => setSelectedSort(sort)}
              >
                <Text style={styles.modalOptionText}>
                  {sort.charAt(0).toUpperCase() + sort.slice(1)}
                </Text>
                {selectedSort === sort && <CheckCircle size={20} color="#497552" />}
              </TouchableOpacity>
            ))}

            <TouchableOpacity
              style={styles.modalCloseButton}
              onPress={() => setShowFilterModal(false)}
            >
              <Text style={styles.modalCloseText}>Close</Text>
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#6B7280',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#FFFFFF',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1F2937',
    marginLeft: 12,
  },
  filterButton: {
    padding: 8,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    marginTop: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    ...(Platform.OS === 'web' ? {
      boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
    } : {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 8,
      elevation: 4,
    }),
  },
  searchInput: {
    flex: 1,
    marginLeft: 12,
    fontSize: 16,
    color: '#1F2937',
  },
  filterChips: {
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#F3F4F6',
    borderRadius: 20,
    marginRight: 8,
  },
  filterChipActive: {
    backgroundColor: '#497552',
  },
  filterChipText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6B7280',
  },
  filterChipTextActive: {
    color: '#FFFFFF',
  },
  postsList: {
    flex: 1,
    paddingHorizontal: 20,
  },
  postItem: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    ...(Platform.OS === 'web' ? {
      boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
    } : {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 8,
      elevation: 4,
    }),
  },
  postHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusText: {
    marginLeft: 6,
    fontSize: 12,
    fontWeight: '600',
  },
  moreButton: {
    padding: 4,
  },
  postContent: {
    fontSize: 16,
    color: '#1F2937',
    lineHeight: 24,
    marginBottom: 12,
  },
  platformsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 12,
  },
  platformBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: 6,
    marginBottom: 4,
  },
  platformText: {
    fontSize: 12,
    fontWeight: '500',
  },
  engagementContainer: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  engagementItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
  },
  engagementText: {
    marginLeft: 4,
    fontSize: 12,
    color: '#6B7280',
  },
  postFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dateText: {
    fontSize: 12,
    color: '#6B7280',
  },
  retryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  retryText: {
    marginLeft: 4,
    fontSize: 12,
    color: '#EF4444',
    fontWeight: '500',
  },
  emptyContainer: {
    padding: 40,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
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
    padding: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 20,
    textAlign: 'center',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 12,
  },
  modalOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  modalOptionText: {
    fontSize: 16,
    color: '#1F2937',
  },
  modalCloseButton: {
    backgroundColor: '#497552',
    paddingVertical: 12,
    borderRadius: 8,
    marginTop: 20,
    alignItems: 'center',
  },
  modalCloseText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});