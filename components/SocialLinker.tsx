import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import * as WebBrowser from 'expo-web-browser';
import * as Linking from 'expo-linking';
import { Link, Users, CircleCheck as CheckCircle, CircleAlert as AlertCircle, ExternalLink } from 'lucide-react-native';
import { ayrshareService } from '../services/ayrshare';
import { SocialLinkingResult, AyrshareResponse } from '../types/ayrshare'; // Import AyrshareResponse
import { SocialAccount } from '../types/platform'; // Import SocialAccount

interface SocialLinkerProps {
  userId: string;
  onLinkingComplete?: (result: SocialLinkingResult) => void;
  style?: any;
}

export default function SocialLinker({ userId, onLinkingComplete, style }: SocialLinkerProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [linkedAccounts, setLinkedAccounts] = useState<SocialAccount[]>([]); // Changed to SocialAccount[]
  const [error, setError] = useState<string | null>(null);
  const [isLoadingAccounts, setIsLoadingAccounts] = useState(true);

  useEffect(() => {
    loadLinkedAccounts();
    const subscription = setupLinkingListener(); // Capture the subscription object

    return () => {
      subscription.remove(); // Call remove on cleanup
    };
  }, []);

  const loadLinkedAccounts = async () => {
    try {
      setIsLoadingAccounts(true);
      const accounts = await ayrshareService.getLinkedAccounts(userId);
      setLinkedAccounts(accounts);
    } catch (error) {
      console.error('Error loading linked accounts:', error);
    } finally {
      setIsLoadingAccounts(false);
    }
  };

  const setupLinkingListener = () => {
    const subscription = Linking.addEventListener('url', ({ url }) => {
      if (url.includes('social-link-callback')) {
        handleLinkingCallback(url);
      }
    });
    return subscription;
  };

  const handleLinkingCallback = async (url: string) => {
    try {
      WebBrowser.dismissBrowser();
      
      const result = ayrshareService.parseLinkingResult(url);
      
      if (result.success) {
        await loadLinkedAccounts(); // Refresh linked accounts
        onLinkingComplete?.(result);
        
        Alert.alert(
          'Success!',
          'Your social media accounts have been linked successfully.',
          [{ text: 'OK' }]
        );
      } else {
        setError(result.error || 'Failed to link social accounts');
        Alert.alert(
          'Linking Failed',
          result.error || 'Failed to link social accounts. Please try again.',
          [{ text: 'OK' }]
        );
      }
    } catch (error) {
      console.error('Error handling linking callback:', error);
      setError('Failed to process linking result');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLinkSocialAccounts = async () => {
    try {
      setIsLoading(true);
      setError(null);

      // In development mode, simulate successful linking
      if (process.env.EXPO_PUBLIC_DEV_MODE === 'true') {
        await new Promise(resolve => setTimeout(resolve, 1500)); // Simulate loading
        await loadLinkedAccounts();
        onLinkingComplete?.({
          success: true,
          profileKey: 'demo-profile',
          linkedPlatforms: ['instagram', 'twitter']
        });
        
        Alert.alert(
          'Demo Mode',
          'Social accounts linked successfully! (This is demo data)',
          [{ text: 'OK' }]
        );
        setIsLoading(false);
        return;
      }

      // Create the redirect URL that Ayrshare will use to return to our app
      const redirectUrl = Linking.createURL('social-link-callback');
      
      // Generate the Ayrshare linking URL
      const response: AyrshareResponse = await ayrshareService.generateLinkingUrl(userId, redirectUrl);
      
      if (!response.success || !response.url) {
        throw new Error(response.error || 'Failed to generate linking URL');
      }

      // Open the Ayrshare social linking page
      const result = await WebBrowser.openBrowserAsync(response.url, {
        presentationStyle: WebBrowser.WebBrowserPresentationStyle.FORM_SHEET,
        controlsColor: '#497552', // sage color
      });

      // If user manually closed the browser
      if (result.type === 'cancel') {
        setIsLoading(false);
      }
    } catch (error) {
      console.error('Error linking social accounts:', error);
      setError(error instanceof Error ? error.message : 'Failed to link social accounts');
      setIsLoading(false);
      
      Alert.alert(
        'Error',
        'Failed to open social linking page. Please try again.',
        [{ text: 'OK' }]
      );
    }
  };

  const getSocialPlatformIcon = (account: SocialAccount) => {
    // You could expand this to show actual platform icons based on account.platform
    return <CheckCircle size={16} color="#10B981" />;
  };

  if (isLoadingAccounts) {
    return (
      <View style={[styles.container, style]}>
        <ActivityIndicator size="small" color="#497552" />
        <Text style={styles.loadingText}>Loading linked accounts...</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, style]}>
      {/* Header */}
      <View style={styles.header}>
        <Link size={24} color="#497552" />
        <Text style={styles.title}>Social Media Accounts</Text>
      </View>

      {/* Linked Accounts Display */}
      {linkedAccounts.length > 0 && (
        <View style={styles.linkedAccountsContainer}>
          <Text style={styles.linkedAccountsTitle}>Linked Accounts</Text>
          {linkedAccounts.map((account, index) => (
            <View key={index} style={styles.linkedAccount}>
              {getSocialPlatformIcon(account)}
              <Text style={styles.linkedAccountText}>
                {account.display_name} ({account.platform.charAt(0).toUpperCase() + account.platform.slice(1)})
              </Text>
            </View>
          ))}
        </View>
      )}

      {/* Error Display */}
      {error && (
        <View style={styles.errorContainer}>
          <AlertCircle size={16} color="#EF4444" />
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      {/* Link Button */}
      <TouchableOpacity
        style={[styles.linkButton, isLoading && styles.linkButtonDisabled]}
        onPress={handleLinkSocialAccounts}
        disabled={isLoading}
      >
        {isLoading ? (
          <ActivityIndicator size="small" color="#FFFFFF" />
        ) : (
          <>
            <ExternalLink size={20} color="#FFFFFF" />
            <Text style={styles.linkButtonText}>
              {linkedAccounts.length > 0 ? 'Manage Social Accounts' : 'Link Social Accounts'}
            </Text>
          </>
        )}
      </TouchableOpacity>

      {/* Info Text */}
      <Text style={styles.infoText}>
        Connect your social media accounts to enable content publishing and analytics.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1F2937',
    marginLeft: 12,
  },
  linkedAccountsContainer: {
    marginBottom: 16,
    padding: 16,
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
  },
  linkedAccountsTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 12,
  },
  linkedAccount: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  linkedAccountText: {
    fontSize: 14,
    color: '#6B7280',
    marginLeft: 8,
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF2F2',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  errorText: {
    fontSize: 14,
    color: '#EF4444',
    marginLeft: 8,
    flex: 1,
  },
  linkButton: {
    backgroundColor: '#497552',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    marginBottom: 12,
  },
  linkButtonDisabled: {
    backgroundColor: '#9CA3AF',
  },
  linkButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  infoText: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 20,
  },
  loadingText: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 8,
    textAlign: 'center',
  },
});