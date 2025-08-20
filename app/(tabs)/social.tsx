import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Dimensions, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Users, Plus, Calendar, History } from 'lucide-react-native';
import { router } from 'expo-router';
import SocialAccountsManager from '../../components/SocialAccountsManager';
import { ayrshareService } from '@/services/ayrshare';
import { socialAccountsService } from '@/services/socialAccounts';
import { businessRulesService } from '@/services/businessRules';

const { width: screenWidth } = Dimensions.get('window');

export default function SocialScreen() {
  const mockUserId = 'user_123'; // In a real app, this would come from authentication

  const handlePress = (route) => {
    // In a real app, you'd fetch user roles here to determine access
    if (route === '/team-management' && !['admin', 'manager'].includes('user_role')) { // Placeholder for role check
      Alert.alert('Access Denied', 'You do not have permission to access Team Management.');
      return;
    }
    router.push(route);
  };

  const user = { id: mockUserId }; // Mock user object for the service call

  const [linkedAccounts, setLinkedAccounts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadLinkedAccounts = async () => {
      try {
        setLoading(true);
        const accounts = await socialAccountsService.getLinkedAccounts(user?.id || 'demo');
        setLinkedAccounts(accounts);
      } catch (error) {
        console.error('Error loading linked accounts:', error);
      } finally {
        setLoading(false);
      }
    };

    loadLinkedAccounts();
  }, [user]);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Users size={28} color="#497552" />
          <Text style={styles.title}>Social Media</Text>
        </View>

        {/* Quick Actions */}
        <View style={styles.quickActions}>
          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => router.push('/create')}
          >
            <Plus size={24} color="#497552" />
            <Text style={styles.actionTitle}>Create Post</Text>
            <Text style={styles.actionSubtitle}>Start creating content</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => router.push('/calendar')}
          >
            <Calendar size={24} color="#6B8CAE" />
            <Text style={styles.actionTitle}>Calendar</Text>
            <Text style={styles.actionSubtitle}>Schedule content</Text>
          </TouchableOpacity>
        </View>

        {/* Social Accounts Manager */}
        <SocialAccountsManager userId={mockUserId} />

        {/* Management Section */}
        <View style={styles.managementSection}>
          <Text style={styles.sectionTitle}>Management</Text>
          <View style={styles.managementActions}>
            <TouchableOpacity
              style={styles.managementCard}
              onPress={() => handlePress('/post-history')}
            >
              <History size={24} color="#7C3AED" />
              <Text style={styles.managementTitle}>Post History</Text>
              <Text style={styles.managementSubtitle}>View past posts</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.managementCard}
              onPress={() => handlePress('/team-management')}
            >
              <Users size={24} color="#3B82F6" />
              <Text style={styles.managementTitle}>Team Management</Text>
              <Text style={styles.managementSubtitle}>Manage users & roles</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAF9F7',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: screenWidth < 375 ? 16 : 20,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 0.5,
    borderBottomColor: '#E5E7EB',
  },
  title: {
    fontSize: screenWidth < 375 ? 20 : 24,
    fontWeight: '700',
    color: '#1F2937',
    marginLeft: 12,
    flex: 1,
  },
  quickActions: {
    flexDirection: 'row',
    paddingHorizontal: screenWidth < 375 ? 16 : 20,
    paddingVertical: 16,
    gap: screenWidth < 375 ? 8 : 12,
  },
  actionCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    padding: screenWidth < 375 ? 14 : 16,
    borderRadius: screenWidth < 375 ? 12 : 16,
    alignItems: 'center',
    minHeight: 88, // Ensure adequate touch target
    justifyContent: 'center',
    ...(Platform.OS === 'web' ? {
      boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)',
    } : {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.08,
      shadowRadius: 8,
      elevation: 4,
    }),
  },
  actionTitle: {
    fontSize: screenWidth < 375 ? 14 : 16,
    fontWeight: '600',
    color: '#1F2937',
    marginTop: 8,
    marginBottom: 4,
    textAlign: 'center',
  },
  actionSubtitle: {
    fontSize: screenWidth < 375 ? 11 : 12,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: screenWidth < 375 ? 16 : 18,
  },
  managementSection: {
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 12,
  },
  managementActions: {
    flexDirection: 'row',
    gap: 12,
  },
  managementCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    ...(Platform.OS === 'web' ? {
      boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)',
    } : {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.08,
      shadowRadius: 8,
      elevation: 4,
    }),
  },
  managementTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
    marginTop: 8,
    marginBottom: 4,
  },
  managementSubtitle: {
    fontSize: 12,
    color: '#6B7280',
    textAlign: 'center',
  },
});