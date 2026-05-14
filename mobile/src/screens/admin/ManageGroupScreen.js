import React, { useEffect, useState } from 'react';
import {
  View, StyleSheet, ScrollView, TouchableOpacity, Text,
  ActivityIndicator, RefreshControl, Alert, FlatList, TextInput
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useGroupStore } from '../../store/messageStore';
import * as api from '../../services/api';

export default function ManageGroupScreen({ navigation }) {
  const { groups, fetchGroups, isLoading, selectGroup } = useGroupStore();
  const [refreshing, setRefreshing] = useState(false);
  const [expandedGroup, setExpandedGroup] = useState(null);
  const [editingGroup, setEditingGroup] = useState(null);
  const [editName, setEditName] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [addMemberEmail, setAddMemberEmail] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    loadGroups();
  }, []);

  const loadGroups = async () => {
    await fetchGroups();
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadGroups();
    setRefreshing(false);
  };

  const handleSelectGroup = (group) => {
    selectGroup(group);
    navigation.navigate('GroupChat', {
      groupId: group._id,
      groupName: group.name,
      isAdmin: true
    });
  };

  const handleDeleteGroup = (group) => {
    Alert.alert('Delete Group', `Are you sure you want to delete "${group.name}"?`, [
      { text: 'Cancel' },
      {
        text: 'Delete', style: 'destructive', onPress: async () => {
          try {
            setActionLoading(true);
            await api.deleteReq(`/groups/${group._id}`);
            Alert.alert('Deleted', 'Group deleted successfully');
            fetchGroups();
          } catch (err) {
            Alert.alert('Error', err.response?.data?.message || 'Failed to delete');
          } finally {
            setActionLoading(false);
          }
        }
      }
    ]);
  };

  const handleEditGroup = async (groupId) => {
    if (!editName.trim()) {
      Alert.alert('Error', 'Group name is required');
      return;
    }
    try {
      setActionLoading(true);
      await api.put(`/groups/${groupId}`, { name: editName, description: editDesc });
      Alert.alert('Updated', 'Group updated successfully');
      setEditingGroup(null);
      fetchGroups();
    } catch (err) {
      Alert.alert('Error', err.response?.data?.message || 'Failed to update');
    } finally {
      setActionLoading(false);
    }
  };

  const handleAddMember = async (groupId) => {
    if (!addMemberEmail.trim()) {
      Alert.alert('Error', 'Enter user email to add');
      return;
    }
    try {
      setActionLoading(true);
      await api.post(`/groups/${groupId}/members`, { email: addMemberEmail.trim() });
      Alert.alert('Added', 'Member added successfully');
      setAddMemberEmail('');
      fetchGroups();
    } catch (err) {
      Alert.alert('Error', err.response?.data?.message || 'Failed to add member');
    } finally {
      setActionLoading(false);
    }
  };

  const handleRemoveMember = (groupId, member) => {
    const name = `${member.first_name} ${member.last_name}`;
    Alert.alert('Remove Member', `Remove ${name} from this group?`, [
      { text: 'Cancel' },
      {
        text: 'Remove', style: 'destructive', onPress: async () => {
          try {
            setActionLoading(true);
            await api.deleteReq(`/groups/${groupId}/members`, { data: { user_id: member._id } });
            Alert.alert('Removed', `${name} removed from group`);
            fetchGroups();
          } catch (err) {
            Alert.alert('Error', err.response?.data?.message || 'Failed to remove');
          } finally {
            setActionLoading(false);
          }
        }
      }
    ]);
  };

  const renderGroupCard = ({ item: group }) => {
    const isExpanded = expandedGroup === group._id;
    const isEditing = editingGroup === group._id;

    return (
      <View style={styles.groupCard}>
        {/* Header */}
        <TouchableOpacity style={styles.groupHeader} onPress={() => setExpandedGroup(isExpanded ? null : group._id)}>
          <View style={styles.groupIcon}>
            <Text style={styles.groupIconText}>{group.name?.charAt(0)?.toUpperCase()}</Text>
          </View>
          <View style={styles.groupTitleSection}>
            <Text style={styles.groupName}>{group.name}</Text>
            {group.description ? <Text style={styles.groupDesc} numberOfLines={1}>{group.description}</Text> : null}
            <Text style={styles.groupMeta}>{group.members?.length || 0} members</Text>
          </View>
          <MaterialCommunityIcons name={isExpanded ? 'chevron-up' : 'chevron-down'} size={24} color="#999" />
        </TouchableOpacity>

        {/* Quick actions */}
        <View style={styles.quickActions}>
          <TouchableOpacity style={styles.chatBtn} onPress={() => handleSelectGroup(group)}>
            <MaterialCommunityIcons name="chat" size={16} color="#fff" />
            <Text style={styles.chatBtnText}>Chat</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.editBtn}
            onPress={() => { setEditingGroup(isEditing ? null : group._id); setEditName(group.name); setEditDesc(group.description || ''); }}
          >
            <MaterialCommunityIcons name="pencil" size={16} color="#000" />
            <Text style={styles.editBtnText}>Edit</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.deleteBtn} onPress={() => handleDeleteGroup(group)}>
            <MaterialCommunityIcons name="delete-outline" size={16} color="#666" />
          </TouchableOpacity>
        </View>

        {/* Edit form */}
        {isEditing && (
          <View style={styles.editSection}>
            <TextInput
              style={styles.editInput}
              value={editName}
              onChangeText={setEditName}
              placeholder="Group name"
              placeholderTextColor="#999"
            />
            <TextInput
              style={[styles.editInput, { minHeight: 60 }]}
              value={editDesc}
              onChangeText={setEditDesc}
              placeholder="Description (optional)"
              placeholderTextColor="#999"
              multiline
            />
            <View style={styles.editActions}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setEditingGroup(null)}>
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveBtn} onPress={() => handleEditGroup(group._id)} disabled={actionLoading}>
                {actionLoading ? <ActivityIndicator color="#fff" size="small" /> : <Text style={styles.saveBtnText}>Save</Text>}
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Expanded members */}
        {isExpanded && (
          <View style={styles.membersSection}>
            <Text style={styles.membersTitle}>Members</Text>

            {/* Add member */}
            <View style={styles.addMemberRow}>
              <TextInput
                style={styles.addMemberInput}
                value={addMemberEmail}
                onChangeText={setAddMemberEmail}
                placeholder="User email to add"
                placeholderTextColor="#999"
                keyboardType="email-address"
                autoCapitalize="none"
              />
              <TouchableOpacity style={styles.addBtn} onPress={() => handleAddMember(group._id)} disabled={actionLoading}>
                <MaterialCommunityIcons name="plus" size={18} color="#fff" />
              </TouchableOpacity>
            </View>

            {/* Members list */}
            {(group.members || []).map(member => (
              <View key={member._id} style={styles.memberRow}>
                <View style={styles.memberAvatar}>
                  <Text style={styles.memberAvatarText}>{(member.first_name || '?').charAt(0).toUpperCase()}</Text>
                </View>
                <View style={styles.memberInfo}>
                  <Text style={styles.memberName}>{member.first_name} {member.last_name}</Text>
                  <Text style={styles.memberEmail}>{member.email}</Text>
                </View>
                <TouchableOpacity onPress={() => handleRemoveMember(group._id, member)}>
                  <MaterialCommunityIcons name="account-remove-outline" size={20} color="#999" />
                </TouchableOpacity>
              </View>
            ))}
            {(group.members || []).length === 0 && (
              <Text style={styles.noMembersText}>No members yet</Text>
            )}
          </View>
        )}
      </View>
    );
  };

  if (isLoading && groups.length === 0) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#000" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={groups}
        keyExtractor={item => item._id}
        renderItem={renderGroupCard}
        contentContainerStyle={styles.listContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#000" />}
        ListHeaderComponent={
          <TouchableOpacity style={styles.createCard} onPress={() => navigation.navigate('CreateGroup')}>
            <View style={styles.createIcon}>
              <MaterialCommunityIcons name="plus" size={24} color="#fff" />
            </View>
            <View>
              <Text style={styles.createTitle}>Create New Group</Text>
              <Text style={styles.createSubtitle}>Set up a new group and add members</Text>
            </View>
          </TouchableOpacity>
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <MaterialCommunityIcons name="folder-open-outline" size={48} color="#ccc" />
            <Text style={styles.emptyText}>No groups created yet</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  listContent: { paddingHorizontal: 16, paddingVertical: 12 },
  createCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#000', borderRadius: 12, padding: 16, marginBottom: 16 },
  createIcon: { width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  createTitle: { fontSize: 15, fontWeight: '700', color: '#fff' },
  createSubtitle: { fontSize: 12, color: 'rgba(255,255,255,0.7)', marginTop: 2 },
  groupCard: { backgroundColor: '#fafafa', borderRadius: 12, marginBottom: 12, overflow: 'hidden' },
  groupHeader: { flexDirection: 'row', alignItems: 'center', padding: 14 },
  groupIcon: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#000', alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  groupIconText: { color: '#fff', fontSize: 18, fontWeight: '700' },
  groupTitleSection: { flex: 1 },
  groupName: { fontSize: 15, fontWeight: '700', color: '#000' },
  groupDesc: { fontSize: 12, color: '#888', marginTop: 1 },
  groupMeta: { fontSize: 11, color: '#aaa', marginTop: 2 },
  quickActions: { flexDirection: 'row', gap: 8, paddingHorizontal: 14, paddingBottom: 12 },
  chatBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#000', borderRadius: 6, paddingHorizontal: 14, paddingVertical: 8 },
  chatBtnText: { color: '#fff', fontSize: 12, fontWeight: '600' },
  editBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#eee', borderRadius: 6, paddingHorizontal: 14, paddingVertical: 8 },
  editBtnText: { color: '#000', fontSize: 12, fontWeight: '600' },
  deleteBtn: { alignItems: 'center', justifyContent: 'center', backgroundColor: '#f5f5f5', borderRadius: 6, paddingHorizontal: 10, paddingVertical: 8 },
  editSection: { paddingHorizontal: 14, paddingBottom: 14 },
  editInput: { backgroundColor: '#fff', borderRadius: 8, paddingHorizontal: 12, paddingVertical: 10, fontSize: 14, color: '#000', borderWidth: 1, borderColor: '#eee', marginBottom: 8 },
  editActions: { flexDirection: 'row', gap: 8 },
  cancelBtn: { flex: 1, alignItems: 'center', paddingVertical: 10, backgroundColor: '#eee', borderRadius: 6 },
  cancelBtnText: { fontSize: 13, fontWeight: '600', color: '#666' },
  saveBtn: { flex: 1, alignItems: 'center', paddingVertical: 10, backgroundColor: '#000', borderRadius: 6 },
  saveBtnText: { fontSize: 13, fontWeight: '600', color: '#fff' },
  membersSection: { paddingHorizontal: 14, paddingBottom: 14, borderTopWidth: 1, borderTopColor: '#eee', marginTop: 4, paddingTop: 12 },
  membersTitle: { fontSize: 13, fontWeight: '700', color: '#000', marginBottom: 10 },
  addMemberRow: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  addMemberInput: { flex: 1, backgroundColor: '#fff', borderRadius: 8, paddingHorizontal: 12, paddingVertical: 8, fontSize: 13, color: '#000', borderWidth: 1, borderColor: '#eee' },
  addBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#000', alignItems: 'center', justifyContent: 'center' },
  memberRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#f0f0f0' },
  memberAvatar: { width: 32, height: 32, borderRadius: 16, backgroundColor: '#ddd', alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  memberAvatarText: { fontSize: 13, fontWeight: '700', color: '#333' },
  memberInfo: { flex: 1 },
  memberName: { fontSize: 13, fontWeight: '600', color: '#000' },
  memberEmail: { fontSize: 11, color: '#999' },
  noMembersText: { fontSize: 12, color: '#999', textAlign: 'center', paddingVertical: 16 },
  emptyContainer: { alignItems: 'center', justifyContent: 'center', paddingVertical: 80 },
  emptyText: { fontSize: 16, color: '#999', marginTop: 12 },
});
