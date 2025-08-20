import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChartBar as BarChart3, TrendingUp, Users, Eye } from 'lucide-react-native';

export default function AnalyticsScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <BarChart3 size={28} color="#497552" />
          <Text style={styles.title}>Analytics</Text>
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

        {/* Placeholder for charts */}
        <View style={styles.chartContainer}>
          <Text style={styles.chartTitle}>Performance Overview</Text>
          <View style={styles.chartPlaceholder}>
            <BarChart3 size={48} color="#D1D5DB" />
            <Text style={styles.placeholderText}>
              Connect your social accounts to view detailed analytics
            </Text>
          </View>
        </View>

        {/* Platform Performance */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Platform Performance</Text>
          <View style={styles.platformList}>
            <View style={styles.platformItem}>
              <View style={[styles.platformIndicator, { backgroundColor: '#1877F2' }]} />
              <View style={styles.platformInfo}>
                <Text style={styles.platformName}>Facebook</Text>
                <Text style={styles.platformMetric}>2.1K impressions</Text>
              </View>
              <Text style={styles.platformGrowth}>+12%</Text>
            </View>
            <View style={styles.platformItem}>
              <View style={[styles.platformIndicator, { backgroundColor: '#E4405F' }]} />
              <View style={styles.platformInfo}>
                <Text style={styles.platformName}>Instagram</Text>
                <Text style={styles.platformMetric}>1.8K impressions</Text>
              </View>
              <Text style={styles.platformGrowth}>+18%</Text>
            </View>
            <View style={styles.platformItem}>
              <View style={[styles.platformIndicator, { backgroundColor: '#1DA1F2' }]} />
              <View style={styles.platformInfo}>
                <Text style={styles.platformName}>Twitter</Text>
                <Text style={styles.platformMetric}>956 impressions</Text>
              </View>
              <Text style={styles.platformGrowth}>+8%</Text>
            </View>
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
    padding: 20,
    backgroundColor: '#FFFFFF',
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1F2937',
    marginLeft: 12,
  },
  overviewContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 20,
    gap: 12,
  },
  overviewCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
  overviewNumber: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1F2937',
    marginTop: 8,
    marginBottom: 4,
  },
  overviewLabel: {
    fontSize: 12,
    color: '#6B7280',
    textAlign: 'center',
  },
  chartContainer: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
  chartTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 16,
  },
  chartPlaceholder: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  placeholderText: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    marginTop: 16,
    lineHeight: 20,
  },
  section: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 16,
  },
  platformList: {
    gap: 12,
  },
  platformItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
  },
  platformIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 12,
  },
  platformInfo: {
    flex: 1,
  },
  platformName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 2,
  },
  platformMetric: {
    fontSize: 14,
    color: '#6B7280',
  },
  platformGrowth: {
    fontSize: 14,
    fontWeight: '600',
    color: '#10B981',
  },
});