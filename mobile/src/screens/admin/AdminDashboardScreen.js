import React, { useEffect, useState } from 'react';
import {
  View, StyleSheet, ScrollView, TouchableOpacity, Text,
  ActivityIndicator, RefreshControl, Alert
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useGroupStore, useMessageStore } from '../../store/messageStore';
import { useAccessRequestStore } from '../../store/accessRequestStore';
import { useAuthStore } from '../../store/authStore';
import { authAPI } from '../../services/api';

export default function AdminDashboardScreen({ navigation }) {
  const { user } = useAuthStore();
  const { groups, fetchGroups, isLoading: groupsLoading } = useGroupStore();
  const { messages, fetchMessages } = useMessageStore();
  const { requests, fetchRequests } = useAccessRequestStore();
  const [refreshing, setRefreshing] = useState(false);
  const [pendingUsers, setPendingUsers] = useState([]);
  const [pendingLoading, setPendingLoading] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    await Promise.all([
      fetchGroups(),
      fetchMessages(),
      fetchRequests('pending'),
      loadPendingUsers()
    ]);
  };

  const loadPendingUsers = async () => {
    try {
      setPendingLoading(true);
      const response = await authAPI.getPendingUsers();
      setPendingUsers(response.data.users || []);
    } catch (err) {
      console.error('Failed to load pending users:', err.message);
    } finally {
      setPendingLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const handleApproveUser = (userId, userName) => {
    Alert.alert(
      'Approve User',
      `Approve ${userName}? They will receive an email notification.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Approve',
          onPress: async () => {
            try {
              await authAPI.approveUser(userId);
              setPendingUsers(current => current.filter(u => u._id !== userId));
              Alert.alert('Done!', `${userName} has been approved.`);
            } catch (err) {
              Alert.alert('Error', err.response?.data?.message || 'Failed to approve user');
            }
          }
        }
      ]
    );
  };

  const sentMessages = messages.filter(m => m.type !== 'draft').length;
  const totalMembers = groups.reduce((sum, g) => sum + (g.members?.length || 0), 0);

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#6366f1" />}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.greeting}>Hello, {user?.first_name}! 👋</Text>
          <Text style={styles.subheading}>Admin Dashboard</Text>
        </View>

        {/* Stats Cards */}
        <View style={styles.statsContainer}>
          <StatCard icon="folder-multiple" title="Groups" value={groups.length} />
          <StatCard icon="forum" title="Messages" value={sentMessages} />
          <StatCard icon="account-multiple" title="Members" value={totalMembers} />
          <StatCard icon="account-clock" title="Pending" value={pendingUsers.length} color="#f59e0b" />
        </View>

        {/* ── Pending Account Approvals ─────────────────────────────── */}
        {pendingUsers.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionTitleRow}>
                <MaterialCommunityIcons name="account-clock" size={18} color="#f59e0b" />
                <Text style={styles.sectionTitle}>Pending Approvals</Text>
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{pendingUsers.length}</Text>
                </View>
              </View>
            </View>
            <Text style={styles.sectionDesc}>
              These users are waiting for your approval to access the platform.
            </Text>

            {pendingUsers.map(pu => (
              <View key={pu._id} style={styles.pendingCard}>
                <View style={styles.pendingAvatar}>
                  <Text style={styles.pendingAvatarText}>
                    {pu.first_name?.charAt(0)?.toUpperCase()}
                  </Text>
                </View>
                <View style={styles.pendingInfo}>
                  <Text style={styles.pendingName}>{pu.first_name} {pu.last_name}</Text>
                  <Text style={styles.pendingEmail}>{pu.email}</Text>
                  <Text style={styles.pendingDate}>
                    {new Date(pu.createdAt).toLocaleDateString()}
                  </Text>
                </View>
                <TouchableOpacity
                  style={styles.approveBtn}
                  onPress={() => handleApproveUser(pu._id, `${pu.first_name} ${pu.last_name}`)}
                >
                  <Text style={styles.approveBtnText}>Approve</Text>
                </TouchableOpacity>
              </View>
            ))}
          </View>
        )}

        {/* Pending Group Requests Banner */}
        {requests.length > 0 && (
          <TouchableOpacity
            style={styles.requestsBanner}
            onPress={() => navigation.navigate('Requests')}
          >
            <View style={styles.requestsBannerIcon}>
              <MaterialCommunityIcons name="account-clock" size={24} color="#fff" />
            </View>
            <View style={styles.requestsBannerContent}>
              <Text style={styles.requestsBannerTitle}>
                {requests.length} Group Request{requests.length > 1 ? 's' : ''}
              </Text>
              <Text style={styles.requestsBannerSubtitle}>Users waiting to join groups</Text>
            </View>
            <MaterialCommunityIcons name="chevron-right" size={24} color="rgba(255,255,255,0.7)" />
          </TouchableOpacity>
        )}

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>

          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => navigation.navigate('CreateGroup')}
          >
            <View style={[styles.actionIcon, { backgroundColor: '#f0f0f0' }]}>
              <MaterialCommunityIcons name="plus" size={24} color="#000" />
            </View>
            <View style={styles.actionContent}>
              <Text style={styles.actionTitle}>Create Group</Text>
              <Text style={styles.actionDesc}>Set up a new group</Text>
            </View>
            <MaterialCommunityIcons name="chevron-right" size={24} color="#999" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => navigation.navigate('Groups')}
          >
            <View style={[styles.actionIcon, { backgroundColor: '#f0f0f0' }]}>
              <MaterialCommunityIcons name="folder-open" size={24} color="#000" />
            </View>
            <View style={styles.actionContent}>
              <Text style={styles.actionTitle}>Manage Groups</Text>
              <Text style={styles.actionDesc}>Edit, delete, manage members</Text>
            </View>
            <MaterialCommunityIcons name="chevron-right" size={24} color="#999" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => navigation.navigate('Requests')}
          >
            <View style={[styles.actionIcon, { backgroundColor: '#f0f0f0' }]}>
              <MaterialCommunityIcons name="account-clock" size={24} color="#000" />
            </View>
            <View style={styles.actionContent}>
              <Text style={styles.actionTitle}>Access Requests</Text>
              <Text style={styles.actionDesc}>Approve or reject user requests</Text>
            </View>
            <MaterialCommunityIcons name="chevron-right" size={24} color="#999" />
          </TouchableOpacity>
        </View>

        {/* Recent Groups */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Groups</Text>
            {groups.length > 0 && (
              <TouchableOpacity onPress={() => navigation.navigate('Groups')}>
                <Text style={styles.viewAll}>View All</Text>
              </TouchableOpacity>
            )}
          </View>

          {groupsLoading ? (
            <ActivityIndicator size="large" color="#6366f1" />
          ) : groups.length > 0 ? (
            groups.slice(0, 3).map(group => (
              <TouchableOpacity
                key={group._id}
                style={styles.groupCard}
                onPress={() => {
                  navigation.navigate('GroupChat', {
                    groupId: group._id,
                    groupName: group.name,
                    isAdmin: true
                  });
                }}
              >
                <View style={styles.groupIcon}>
                  <Text style={styles.groupIconText}>{group.name?.charAt(0)?.toUpperCase()}</Text>
                </View>
                <View style={styles.groupInfo}>
                  <Text style={styles.groupName}>{group.name}</Text>
                  <Text style={styles.groupMembers}>{group.members?.length || 0} members</Text>
                </View>
                <MaterialCommunityIcons name="chat" size={20} color="#6366f1" />
              </TouchableOpacity>
            ))
          ) : (
            <View style={styles.emptyState}>
              <MaterialCommunityIcons name="folder-open" size={48} color="#ccc" />
              <Text style={styles.emptyText}>No groups yet</Text>
              <TouchableOpacity
                style={styles.emptyButton}
                onPress={() => navigation.navigate('CreateGroup')}
              >
                <Text style={styles.emptyButtonText}>Create your first group</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

function StatCard({ icon, title, value, color = '#000' }) {
  return (
    <View style={styles.statCard}>
      <View style={[styles.statIcon, color !== '#000' && { backgroundColor: '#fef3c7' }]}>
        <MaterialCommunityIcons name={icon} size={24} color={color} />
      </View>
      <Text style={styles.statTitle}>{title}</Text>
      <Text style={[styles.statValue, color !== '#000' && { color }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  scrollContent: { paddingHorizontal: 16, paddingVertical: 20 },
  header: { marginBottom: 24 },
  greeting: { fontSize: 26, fontWeight: '800', color: '#000' },
  subheading: { fontSize: 14, color: '#666', marginTop: 4 },

  statsContainer: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 20, gap: 8 },
  statCard: { flex: 1, minWidth: '22%', backgroundColor: '#fafafa', borderRadius: 12, padding: 12, alignItems: 'center' },
  statIcon: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#f0f0f0', alignItems: 'center', justifyContent: 'center', marginBottom: 6 },
  statTitle: { fontSize: 10, color: '#666', marginBottom: 4 },
  statValue: { fontSize: 20, fontWeight: '700', color: '#000' },

  // Pending users
  section: { marginBottom: 24 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  sectionTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  sectionTitle: { fontSize: 17, fontWeight: '700', color: '#000' },
  sectionDesc: { fontSize: 12, color: '#666', marginBottom: 12 },
  badge: { backgroundColor: '#f59e0b', borderRadius: 10, paddingHorizontal: 7, paddingVertical: 2 },
  badgeText: { fontSize: 11, fontWeight: '700', color: '#fff' },
  viewAll: { fontSize: 12, color: '#6366f1', fontWeight: '600' },

  pendingCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fffbeb',
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#fde68a'
  },
  pendingAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#f59e0b',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10
  },
  pendingAvatarText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  pendingInfo: { flex: 1 },
  pendingName: { fontSize: 14, fontWeight: '700', color: '#000' },
  pendingEmail: { fontSize: 12, color: '#666' },
  pendingDate: { fontSize: 11, color: '#aaa', marginTop: 2 },
  approveBtn: {
    backgroundColor: '#22c55e',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8
  },
  approveBtnText: { color: '#fff', fontSize: 13, fontWeight: '700' },

  requestsBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#000',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20
  },
  requestsBannerIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12
  },
  requestsBannerContent: { flex: 1 },
  requestsBannerTitle: { fontSize: 15, fontWeight: '700', color: '#fff' },
  requestsBannerSubtitle: { fontSize: 12, color: 'rgba(255,255,255,0.7)', marginTop: 2 },

  actionCard: { flexDirection: 'row', backgroundColor: '#fafafa', borderRadius: 12, padding: 12, alignItems: 'center', marginBottom: 10 },
  actionIcon: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  actionContent: { flex: 1 },
  actionTitle: { fontSize: 14, fontWeight: '600', color: '#000', marginBottom: 2 },
  actionDesc: { fontSize: 12, color: '#666' },

  groupCard: { flexDirection: 'row', backgroundColor: '#fafafa', borderRadius: 12, padding: 12, alignItems: 'center', marginBottom: 10 },
  groupIcon: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#6366f1', alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  groupIconText: { color: '#fff', fontSize: 18, fontWeight: '700' },
  groupInfo: { flex: 1 },
  groupName: { fontSize: 14, fontWeight: '600', color: '#000', marginBottom: 2 },
  groupMembers: { fontSize: 12, color: '#999' },

  emptyState: { alignItems: 'center', paddingVertical: 40 },
  emptyText: { fontSize: 16, color: '#999', marginTop: 12, marginBottom: 20 },
  emptyButton: { backgroundColor: '#000', paddingHorizontal: 20, paddingVertical: 10, borderRadius: 8 },
  emptyButtonText: { color: '#fff', fontSize: 14, fontWeight: '600' }
});
