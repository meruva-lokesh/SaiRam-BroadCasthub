import React, { useEffect, useState } from 'react';
import {
  View, StyleSheet, Text, FlatList, TouchableOpacity, TextInput,
  ActivityIndicator, Alert, RefreshControl, Modal
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { formatDistanceToNow } from 'date-fns';
import { useAccessRequestStore } from '../../store/accessRequestStore';
import { useGroupStore } from '../../store/messageStore';

export default function AccessRequestsScreen({ navigation }) {
  const { requests, fetchRequests, approveRequest, rejectRequest, isLoading } = useAccessRequestStore();
  const { groups, fetchGroups } = useGroupStore();
  const [refreshing, setRefreshing] = useState(false);
  const [selectedGroupId, setSelectedGroupId] = useState({});
  const [rejectionReasons, setRejectionReasons] = useState({});
  const [showRejectModal, setShowRejectModal] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    await fetchGroups();
    await fetchRequests('pending');
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const handleApprove = async (requestId) => {
    const groupId = selectedGroupId[requestId];
    if (!groupId) {
      Alert.alert('Select Group', 'Please choose a group to add this user to.');
      return;
    }
    const result = await approveRequest(requestId, groupId);
    if (result) {
      Alert.alert('Done', 'User added to group');
      fetchGroups();
    } else {
      Alert.alert('Error', 'Failed to approve request');
    }
  };

  const handleReject = async (requestId) => {
    const reason = rejectionReasons[requestId]?.trim();
    if (!reason) {
      Alert.alert('Reason Required', 'Please provide a reason for rejection.');
      return;
    }
    const success = await rejectRequest(requestId, reason);
    if (success) {
      setShowRejectModal(null);
      Alert.alert('Done', 'Request rejected');
    } else {
      Alert.alert('Error', 'Failed to reject request');
    }
  };

  const renderRequest = ({ item: request }) => {
    const userName = `${request.user_id?.first_name || ''} ${request.user_id?.last_name || ''}`.trim();
    const userEmail = request.user_id?.email || '';

    return (
      <View style={styles.requestCard}>
        {/* User info */}
        <View style={styles.userRow}>
          <View style={styles.userAvatar}>
            <Text style={styles.userAvatarText}>{userName.charAt(0).toUpperCase()}</Text>
          </View>
          <View style={styles.userInfo}>
            <Text style={styles.userName}>{userName}</Text>
            <Text style={styles.userEmail}>{userEmail}</Text>
            <Text style={styles.requestTime}>
              {request.createdAt
                ? formatDistanceToNow(new Date(request.createdAt), { addSuffix: true })
                : ''}
            </Text>
          </View>
        </View>

        {/* Request message */}
        {request.message ? (
          <View style={styles.messageBubble}>
            <Text style={styles.messageLabel}>Message</Text>
            <Text style={styles.messageText}>{request.message}</Text>
          </View>
        ) : null}

        {/* Group selector */}
        <Text style={styles.sectionLabel}>Assign to Group</Text>
        <View style={styles.groupPicker}>
          {groups.map(group => (
            <TouchableOpacity
              key={group._id}
              style={[styles.groupChip, selectedGroupId[request._id] === group._id && styles.groupChipActive]}
              onPress={() => setSelectedGroupId(prev => ({ ...prev, [request._id]: group._id }))}
            >
              <Text style={[styles.groupChipText, selectedGroupId[request._id] === group._id && { color: '#fff' }]}>
                {group.name}
              </Text>
            </TouchableOpacity>
          ))}
          {groups.length === 0 && (
            <Text style={styles.noGroupsText}>No groups available. Create a group first.</Text>
          )}
        </View>

        {/* Actions */}
        <View style={styles.actions}>
          <TouchableOpacity
            style={[styles.approveBtn, groups.length === 0 && styles.btnDisabled]}
            onPress={() => handleApprove(request._id)}
            disabled={groups.length === 0}
          >
            <MaterialCommunityIcons name="check" size={18} color="#fff" />
            <Text style={styles.approveBtnText}>Approve</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.rejectBtn}
            onPress={() => setShowRejectModal(request._id)}
          >
            <MaterialCommunityIcons name="close" size={18} color="#000" />
            <Text style={styles.rejectBtnText}>Reject</Text>
          </TouchableOpacity>
        </View>

        {/* Inline rejection reason */}
        {showRejectModal === request._id && (
          <View style={styles.rejectSection}>
            <TextInput
              style={styles.rejectInput}
              value={rejectionReasons[request._id] || ''}
              onChangeText={text => setRejectionReasons(prev => ({ ...prev, [request._id]: text }))}
              placeholder="Reason for rejection..."
              placeholderTextColor="#999"
              multiline
            />
            <View style={styles.rejectActions}>
              <TouchableOpacity style={styles.cancelRejectBtn} onPress={() => setShowRejectModal(null)}>
                <Text style={styles.cancelRejectText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.confirmRejectBtn} onPress={() => handleReject(request._id)}>
                <Text style={styles.confirmRejectText}>Confirm Reject</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={requests}
        keyExtractor={item => item._id}
        renderItem={renderRequest}
        contentContainerStyle={styles.listContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#000" />}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <View style={styles.emptyIcon}>
              <MaterialCommunityIcons name="account-clock-outline" size={48} color="#999" />
            </View>
            <Text style={styles.emptyText}>No pending requests</Text>
            <Text style={styles.emptySubtext}>User requests to join groups will appear here</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  listContent: { paddingHorizontal: 16, paddingVertical: 12 },
  requestCard: { backgroundColor: '#fafafa', borderRadius: 12, padding: 16, marginBottom: 12 },
  userRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  userAvatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#000', alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  userAvatarText: { color: '#fff', fontSize: 18, fontWeight: '700' },
  userInfo: { flex: 1 },
  userName: { fontSize: 15, fontWeight: '700', color: '#000' },
  userEmail: { fontSize: 12, color: '#888', marginTop: 1 },
  requestTime: { fontSize: 11, color: '#aaa', marginTop: 2 },
  messageBubble: { backgroundColor: '#f0f0f0', borderRadius: 8, padding: 10, marginBottom: 12 },
  messageLabel: { fontSize: 10, fontWeight: '700', color: '#000', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 4 },
  messageText: { fontSize: 13, color: '#333', lineHeight: 18 },
  sectionLabel: { fontSize: 12, fontWeight: '700', color: '#000', marginBottom: 8 },
  groupPicker: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 },
  groupChip: { backgroundColor: '#eee', borderRadius: 8, paddingHorizontal: 14, paddingVertical: 8 },
  groupChipActive: { backgroundColor: '#000' },
  groupChipText: { fontSize: 13, fontWeight: '600', color: '#333' },
  noGroupsText: { fontSize: 12, color: '#999' },
  actions: { flexDirection: 'row', gap: 10 },
  approveBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, backgroundColor: '#000', borderRadius: 8, paddingVertical: 12 },
  approveBtnText: { color: '#fff', fontSize: 14, fontWeight: '600' },
  rejectBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, backgroundColor: '#f0f0f0', borderRadius: 8, paddingVertical: 12 },
  rejectBtnText: { color: '#000', fontSize: 14, fontWeight: '600' },
  btnDisabled: { opacity: 0.4 },
  rejectSection: { marginTop: 12, backgroundColor: '#f5f5f5', borderRadius: 8, padding: 12 },
  rejectInput: { backgroundColor: '#fff', borderRadius: 8, paddingHorizontal: 12, paddingVertical: 10, fontSize: 14, color: '#000', minHeight: 60, textAlignVertical: 'top', borderWidth: 1, borderColor: '#eee' },
  rejectActions: { flexDirection: 'row', gap: 8, marginTop: 10 },
  cancelRejectBtn: { flex: 1, alignItems: 'center', paddingVertical: 10, backgroundColor: '#eee', borderRadius: 6 },
  cancelRejectText: { fontSize: 13, fontWeight: '600', color: '#666' },
  confirmRejectBtn: { flex: 1, alignItems: 'center', paddingVertical: 10, backgroundColor: '#000', borderRadius: 6 },
  confirmRejectText: { fontSize: 13, fontWeight: '600', color: '#fff' },
  emptyContainer: { alignItems: 'center', justifyContent: 'center', paddingVertical: 100 },
  emptyIcon: { width: 80, height: 80, borderRadius: 40, backgroundColor: '#f5f5f5', alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  emptyText: { fontSize: 18, fontWeight: '700', color: '#000' },
  emptySubtext: { fontSize: 13, color: '#999', textAlign: 'center' },
});
