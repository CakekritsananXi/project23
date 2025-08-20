import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Users, Plus, Calendar } from 'lucide-react-native';
import { router } from 'expo-router';
import SocialAccountsManager from '../../components/SocialAccountsManager';

const { width: screenWidth } = Dimensions.get('window');

export default function SocialScreen() {
  const mockUserId = 'user_123'; // In a real app, this would come from authentication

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
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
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
});