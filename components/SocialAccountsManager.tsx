import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { Settings, Plus, Trash2, RefreshCw } from 'lucide-react-native';
import SocialLinker from './SocialLinker';
import { ayrshareService } from '../services/ayrshare';
import { SocialLinkingResult } from '../types/ayrshare';
import { SocialAccount } from '../types/platform'; // Import SocialAccount

interface SocialAccountsManagerProps {
  userId: string;
}

export default function SocialAccountsManager({ userId }: SocialAccountsManagerProps) {
  const [linkedAccounts, setLinkedAccounts] = useState<SocialAccount[]>([]); // Changed to SocialAccount[]
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [showLinker, setShowLinker] = useState(false);

  useEffect(() => {
    loadLinkedAccounts();
  }, []);

  const loadLinkedAccounts = async () => {
    try {
      const accounts = await ayrshareService.getLinkedAccounts(userId);
      setLinkedAccounts(accounts);
    } catch (error) {
      console.error('Error loading linked accounts:', error);
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await loadLinkedAccounts();
    setIsRefreshing(false);
  };

  const handleLinkingComplete = (result: SocialLinkingResult) => {
    if (result.success) {
      loadLinkedAccounts();
      setShowLinker(false);
    }
  };

  const getPlatformColor = (platform: SocialPlatform): string => { // Changed parameter type
    const colors: { [key: string]: string } = {
      facebook: '#1877F2',
      instagram: '#E4405F',
      twitter: '#1DA1F2',
      linkedin: '#0A66C2',
      tiktok: '#000000',
      youtube: '#FF0000',
      pinterest: '#BD081C',
    };
    return colors[platform.toLowerCase()] || '#6B7280';
  };

  const getPlatformDisplayName = (platform: SocialPlatform): string => { // Changed parameter type
    const names: { [key: string]: string } = {
      facebook: 'Facebook',
      instagram: 'Instagram',
      twitter: 'Twitter',
      linkedin: 'LinkedIn',
      tiktok: 'TikTok',
      youtube: 'YouTube',
      pinterest: 'Pinterest',
    };
    return names[platform.toLowerCase()] || platform;
  };

  if (showLinker) {
    return (
      <View style={styles.container}>
        <SocialLinker
          userId={userId}
          onLinkingComplete={handleLinkingComplete}
        />
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => setShowLinker(false)}
        >
          <Text style={styles.backButtonText}>Back to Accounts</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} />
      }
    >
      {/* Header */}
      <View style={styles.header}>
        <Settings size={24} color="#497552" />
        <Text style={styles.title}>Social Media Manager</Text>
      </View>

      {/* Stats */}
      <View style={styles.statsContainer}>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>{linkedAccounts.length}</Text>
          <Text style={styles.statLabel}>Connected Accounts</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>
            {linkedAccounts.length > 0 ? 'Active' : 'Inactive'}
          </Text>
          <Text style={styles.statLabel}>Status</Text>
        </View>
      </View>

      {/* Connected Accounts */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Connected Accounts</Text>
        
        {linkedAccounts.length === 0 ? (
          <View style={styles.emptyState}>
            <Plus size={48} color="#D1D5DB" />
            <Text style={styles.emptyStateTitle}>No accounts connected</Text>
            <Text style={styles.emptyStateText}>
              Connect your social media accounts to start publishing content and tracking analytics.
            </Text>
          </View>
        ) : (
          <View style={styles.accountsList}>
            {linkedAccounts.map((account, index) => (
              <View key={index} style={styles.accountItem}>
                <View style={styles.accountInfo}>
                  <View
                    style={[
                      styles.platformIndicator,
                      { backgroundColor: getPlatformColor(account.platform) } // Use account.platform
                    ]}
                  />
                  <View style={styles.accountDetails}>
                    <Text style={styles.platformName}>
                      {account.display_name} ({getPlatformDisplayName(account.platform)}) {/* Use account.display_name and account.platform */}
                    </Text>
                    <Text style={styles.accountStatus}>Connected</Text>
                  </View>
                </View>
                <TouchableOpacity style={styles.accountAction}>
                  <Settings size={16} color="#6B7280" />
                </TouchableOpacity>
              </View>
            ))}
          </View>
        )}
      </View>

      {/* Actions */}
      <View style={styles.actionsContainer}>
        <TouchableOpacity
          style={styles.primaryButton}
          onPress={() => setShowLinker(true)}
        >
          <Plus size={20} color="#FFFFFF" />
          <Text style={styles.primaryButtonText}>
            {linkedAccounts.length === 0 ? 'Connect Accounts' : 'Add More Accounts'}
          </Text>
        </TouchableOpacity>

        {linkedAccounts.length > 0 && (
          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={handleRefresh}
          >
            <RefreshCw size={20} color="#497552" />
            <Text style={styles.secondaryButtonText}>Refresh Status</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Help Text */}
      <View style={styles.helpContainer}>
        <Text style={styles.helpTitle}>Need Help?</Text>
        <Text style={styles.helpText}>
          • Connect multiple social media accounts{'\n'}
          • Manage posting permissions{'\n'}
          • View connection status{'\n'}
          • Troubleshoot connection issues
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#FFFFFF',
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1F2937',
    marginLeft: 12,
  },
  statsContainer: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    marginTop: 16,
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: '700',
    color: '#497552',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 14,
    color: '#6B7280',
  },
  section: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    marginTop: 16,
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 16,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyStateTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#374151',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyStateText: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 20,
  },
  accountsList: {
    gap: 12,
  },
  accountItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
  },
  accountInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  platformIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 12,
  },
  accountDetails: {
    flex: 1,
  },
  platformName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 2,
  },
  accountStatus: {
    fontSize: 14,
    color: '#10B981',
  },
  accountAction: {
    padding: 8,
  },
  actionsContainer: {
    padding: 20,
    gap: 12,
  },
  primaryButton: {
    backgroundColor: '#497552',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 12,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  secondaryButton: {
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#497552',
  },
  secondaryButtonText: {
    color: '#497552',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  backButton: {
    backgroundColor: '#F3F4F6',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    marginTop: 16,
    alignSelf: 'center',
  },
  backButtonText: {
    color: '#374151',
    fontSize: 14,
    fontWeight: '500',
  },
  helpContainer: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    marginTop: 16,
    marginBottom: 32,
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  helpTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 12,
  },
  helpText: {
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 20,
  },
});