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
  Switch,
  Platform, // Import Platform
  ActivityIndicator, // Import ActivityIndicator
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Users,
  UserPlus,
  Shield,
  Settings,
  Mail,
  Crown,
  Edit3,
  Trash2,
  Check,
  X,
  Eye,
  Lock,
  Unlock,
  MousePointer // Import MousePointer
} from 'lucide-react-native';
import { useAuth } from '../../hooks/useAuth';
import { useSubscription } from '../../hooks/useSubscription';

interface TeamMember {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'editor' | 'contributor' | 'viewer';
  status: 'active' | 'pending' | 'suspended';
  joinedAt: string;
  lastActive: string;
  permissions: {
    canCreatePosts: boolean;
    canSchedulePosts: boolean;
    canDeletePosts: boolean;
    canManageTeam: boolean;
    canViewAnalytics: boolean;
    canManageSettings: boolean;
  };
  assignedPlatforms: string[];
}

const ROLE_PERMISSIONS = {
  admin: {
    canCreatePosts: true,
    canSchedulePosts: true,
    canDeletePosts: true,
    canManageTeam: true,
    canViewAnalytics: true,
    canManageSettings: true,
  },
  editor: {
    canCreatePosts: true,
    canSchedulePosts: true,
    canDeletePosts: true,
    canManageTeam: false,
    canViewAnalytics: true,
    canManageSettings: false,
  },
  contributor: {
    canCreatePosts: true,
    canSchedulePosts: false,
    canDeletePosts: false,
    canManageTeam: false,
    canViewAnalytics: true,
    canManageSettings: false,
  },
  viewer: {
    canCreatePosts: false,
    canSchedulePosts: false,
    canDeletePosts: false,
    canManageTeam: false,
    canViewAnalytics: true,
    canManageSettings: false,
  },
};

export default function TeamManagementScreen() {
  const { user } = useAuth();
  const { currentPlan, isWithinLimits } = useSubscription();

  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [showMemberModal, setShowMemberModal] = useState(false);
  const [selectedMember, setSelectedMember] = useState<TeamMember | null>(null);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<TeamMember['role']>('contributor');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadTeamMembers();
  }, []);

  const loadTeamMembers = async () => {
    // Mock data - replace with actual API call
    const mockMembers: TeamMember[] = [
      {
        id: '1',
        email: 'john.doe@company.com',
        name: 'John Doe',
        role: 'admin',
        status: 'active',
        joinedAt: '2024-01-01T00:00:00Z',
        lastActive: '2024-01-20T10:30:00Z',
        permissions: ROLE_PERMISSIONS.admin,
        assignedPlatforms: ['linkedin', 'twitter', 'facebook'],
      },
      {
        id: '2',
        email: 'sarah.smith@company.com',
        name: 'Sarah Smith',
        role: 'editor',
        status: 'active',
        joinedAt: '2024-01-05T00:00:00Z',
        lastActive: '2024-01-19T15:45:00Z',
        permissions: ROLE_PERMISSIONS.editor,
        assignedPlatforms: ['instagram', 'tiktok'],
      },
      {
        id: '3',
        email: 'mike.wilson@company.com',
        name: 'Mike Wilson',
        role: 'contributor',
        status: 'pending',
        joinedAt: '2024-01-18T00:00:00Z',
        lastActive: '2024-01-18T00:00:00Z',
        permissions: ROLE_PERMISSIONS.contributor,
        assignedPlatforms: ['linkedin'],
      },
    ];

    setTeamMembers(mockMembers);
  };

  const handleInviteMember = async () => {
    if (!inviteEmail || !inviteEmail.includes('@')) {
      Alert.alert('Error', 'Please enter a valid email address');
      return;
    }

    if (!isWithinLimits('team_members', 1)) {
      Alert.alert('Limit Reached', 'You have reached your team member limit. Please upgrade your plan.');
      return;
    }

    try {
      setLoading(true);

      // Simulate API call
      const newMember: TeamMember = {
        id: Date.now().toString(),
        email: inviteEmail,
        name: inviteEmail.split('@')[0],
        role: inviteRole,
        status: 'pending',
        joinedAt: new Date().toISOString(),
        lastActive: new Date().toISOString(),
        permissions: ROLE_PERMISSIONS[inviteRole],
        assignedPlatforms: [],
      };

      setTeamMembers(prev => [...prev, newMember]);
      setInviteEmail('');
      setShowInviteModal(false);

      Alert.alert('Success', 'Team member invited successfully!');
    } catch (error) {
      Alert.alert('Error', 'Failed to invite team member');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateMemberRole = async (memberId: string, newRole: TeamMember['role']) => {
    setTeamMembers(prev =>
      prev.map(member =>
        member.id === memberId
          ? { ...member, role: newRole, permissions: ROLE_PERMISSIONS[newRole] }
          : member
      )
    );

    Alert.alert('Success', 'Member role updated successfully!');
  };

  const handleRemoveMember = (memberId: string) => {
    Alert.alert(
      'Remove Team Member',
      'Are you sure you want to remove this team member?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => {
            setTeamMembers(prev => prev.filter(member => member.id !== memberId));
          },
        },
      ]
    );
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'admin':
        return <Crown size={16} color="#EF4444" />;
      case 'editor':
        return <Edit3 size={16} color="#F59E0B" />;
      case 'contributor':
        return <Users size={16} color="#10B981" />;
      case 'viewer':
        return <Eye size={16} color="#6B7280" />;
      default:
        return <Users size={16} color="#6B7280" />;
    }
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'admin': return '#EF4444';
      case 'editor': return '#F59E0B';
      case 'contributor': return '#10B981';
      case 'viewer': return '#6B7280';
      default: return '#6B7280';
    }
  };

  const renderTeamMember = ({ item }: { item: TeamMember }) => (
    <TouchableOpacity
      style={styles.memberItem}
      onPress={() => {
        setSelectedMember(item);
        setShowMemberModal(true);
      }}
    >
      <View style={styles.memberInfo}>
        <View style={styles.memberHeader}>
          <View style={styles.memberAvatar}>
            <Text style={styles.avatarText}>
              {item.name.split(' ').map(n => n[0]).join('').toUpperCase()}
            </Text>
          </View>
          <View style={styles.memberDetails}>
            <Text style={styles.memberName}>{item.name}</Text>
            <Text style={styles.memberEmail}>{item.email}</Text>
          </View>
        </View>

        <View style={styles.memberMeta}>
          <View style={[styles.roleTag, { backgroundColor: getRoleColor(item.role) + '20' }]}>
            {getRoleIcon(item.role)}
            <Text style={[styles.roleText, { color: getRoleColor(item.role) }]}>
              {item.role.charAt(0).toUpperCase() + item.role.slice(1)}
            </Text>
          </View>

          <View style={[
            styles.statusTag,
            { backgroundColor: item.status === 'active' ? '#10B981' : '#F59E0B' }
          ]}>
            <Text style={styles.statusText}>
              {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
            </Text>
          </View>
        </View>

        <Text style={styles.lastActive}>
          Last active: {new Date(item.lastActive).toLocaleDateString()}
        </Text>
      </View>
    </TouchableOpacity>
  );

  if (currentPlan.id === 'free' || currentPlan.id === 'basic') {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.upgradeContainer}>
          <Shield size={48} color="#6B7280" />
          <Text style={styles.upgradeTitle}>Team Collaboration</Text>
          <Text style={styles.upgradeDescription}>
            Team collaboration features are available with Business and Enterprise plans.
            Upgrade to invite team members and manage roles.
          </Text>
          <TouchableOpacity style={styles.upgradeButton}>
            <Text style={styles.upgradeButtonText}>Upgrade Plan</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Users size={24} color="#1F2937" />
          <Text style={styles.title}>Team Management</Text>
        </View>
        <TouchableOpacity
          style={styles.inviteButton}
          onPress={() => setShowInviteModal(true)}
        >
          <UserPlus size={20} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      {/* Team Stats */}
      <View style={styles.statsContainer}>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>{teamMembers.length}</Text>
          <Text style={styles.statLabel}>Team Members</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>
            {teamMembers.filter(m => m.status === 'active').length}
          </Text>
          <Text style={styles.statLabel}>Active</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>
            {teamMembers.filter(m => m.status === 'pending').length}
          </Text>
          <Text style={styles.statLabel}>Pending</Text>
        </View>
      </View>

      {/* Team Members List */}
      <FlatList
        data={teamMembers}
        renderItem={renderTeamMember}
        keyExtractor={item => item.id}
        style={styles.membersList}
        showsVerticalScrollIndicator={false}
      />

      {/* Invite Modal */}
      <Modal
        visible={showInviteModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowInviteModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Invite Team Member</Text>

            <TextInput
              style={styles.emailInput}
              placeholder="Enter email address"
              value={inviteEmail}
              onChangeText={setInviteEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />

            <Text style={styles.roleLabel}>Select Role</Text>
            <View style={styles.roleSelector}>
              {(['admin', 'editor', 'contributor', 'viewer'] as const).map(role => (
                <TouchableOpacity
                  key={role}
                  style={[
                    styles.roleOption,
                    inviteRole === role && styles.roleOptionSelected
                  ]}
                  onPress={() => setInviteRole(role)}
                >
                  {getRoleIcon(role)}
                  <Text style={[
                    styles.roleOptionText,
                    inviteRole === role && styles.roleOptionTextSelected
                  ]}>
                    {role.charAt(0).toUpperCase() + role.slice(1)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => setShowInviteModal(false)}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.inviteConfirmButton}
                onPress={handleInviteMember}
                disabled={loading}
              >
                <Text style={styles.inviteConfirmButtonText}>
                  {loading ? 'Inviting...' : 'Send Invite'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Member Details Modal */}
      <Modal
        visible={showMemberModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowMemberModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {selectedMember && (
              <>
                <Text style={styles.modalTitle}>Member Details</Text>

                <View style={styles.memberDetailsContainer}>
                  <Text style={styles.detailLabel}>Name</Text>
                  <Text style={styles.detailValue}>{selectedMember.name}</Text>

                  <Text style={styles.detailLabel}>Email</Text>
                  <Text style={styles.detailValue}>{selectedMember.email}</Text>

                  <Text style={styles.detailLabel}>Current Role</Text>
                  <View style={styles.currentRoleContainer}>
                    {getRoleIcon(selectedMember.role)}
                    <Text style={styles.currentRoleText}>
                      {selectedMember.role.charAt(0).toUpperCase() + selectedMember.role.slice(1)}
                    </Text>
                  </View>

                  <Text style={styles.detailLabel}>Permissions</Text>
                  <View style={styles.permissionsContainer}>
                    {Object.entries(selectedMember.permissions).map(([permission, allowed]) => (
                      <View key={permission} style={styles.permissionItem}>
                        {allowed ? (
                          <Check size={16} color="#10B981" />
                        ) : (
                          <X size={16} color="#EF4444" />
                        )}
                        <Text style={styles.permissionText}>
                          {permission.replace(/([A-Z])/g, ' $1').toLowerCase()}
                        </Text>
                      </View>
                    ))}
                  </View>
                </View>

                <View style={styles.modalActions}>
                  <TouchableOpacity
                    style={styles.removeButton}
                    onPress={() => {
                      setShowMemberModal(false);
                      handleRemoveMember(selectedMember.id);
                    }}
                  >
                    <Trash2 size={16} color="#EF4444" />
                    <Text style={styles.removeButtonText}>Remove</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.closeButton}
                    onPress={() => setShowMemberModal(false)}
                  >
                    <Text style={styles.closeButtonText}>Close</Text>
                  </TouchableOpacity>
                </View>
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
  upgradeContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  upgradeTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1F2937',
    marginTop: 16,
    marginBottom: 8,
  },
  upgradeDescription: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 24,
  },
  upgradeButton: {
    backgroundColor: '#497552',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  upgradeButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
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
  inviteButton: {
    backgroundColor: '#497552',
    padding: 10,
    borderRadius: 8,
  },
  statsContainer: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    marginTop: 16,
    borderRadius: 12,
    padding: 16,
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
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1F2937',
  },
  statLabel: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 4,
  },
  membersList: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  memberItem: {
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
  memberInfo: {
    flex: 1,
  },
  memberHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  memberAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#497552',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  memberDetails: {
    flex: 1,
  },
  memberName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
  },
  memberEmail: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 2,
  },
  memberMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  roleTag: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: 8,
  },
  roleText: {
    marginLeft: 4,
    fontSize: 12,
    fontWeight: '500',
  },
  statusTag: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '500',
  },
  lastActive: {
    fontSize: 12,
    color: '#6B7280',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    width: '90%',
    maxHeight: '80%',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 20,
    textAlign: 'center',
  },
  emailInput: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    marginBottom: 16,
  },
  roleLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 12,
  },
  roleSelector: {
    marginBottom: 20,
  },
  roleOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 8,
    marginBottom: 8,
  },
  roleOptionSelected: {
    borderColor: '#497552',
    backgroundColor: '#497552' + '10',
  },
  roleOptionText: {
    marginLeft: 8,
    fontSize: 16,
    color: '#374151',
  },
  roleOptionTextSelected: {
    color: '#497552',
    fontWeight: '500',
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  cancelButtonText: {
    color: '#6B7280',
    fontSize: 16,
    fontWeight: '500',
  },
  inviteConfirmButton: {
    flex: 1,
    backgroundColor: '#497552',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginLeft: 8,
  },
  inviteConfirmButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  memberDetailsContainer: {
    marginBottom: 20,
  },
  detailLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginTop: 12,
    marginBottom: 4,
  },
  detailValue: {
    fontSize: 16,
    color: '#1F2937',
  },
  currentRoleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  currentRoleText: {
    marginLeft: 8,
    fontSize: 16,
    color: '#1F2937',
  },
  permissionsContainer: {
    marginTop: 4,
  },
  permissionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
  },
  permissionText: {
    marginLeft: 8,
    fontSize: 14,
    color: '#374151',
  },
  removeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#EF4444',
  },
  removeButtonText: {
    marginLeft: 4,
    color: '#EF4444',
    fontSize: 16,
    fontWeight: '500',
  },
  closeButton: {
    flex: 1,
    backgroundColor: '#497552',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginLeft: 8,
  },
  closeButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});