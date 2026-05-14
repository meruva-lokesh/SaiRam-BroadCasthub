import React, { useEffect, useState } from 'react';
import {
  View, StyleSheet, Text, TextInput, TouchableOpacity,
  ActivityIndicator, Alert, ScrollView, RefreshControl
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { formatDistanceToNow } from 'date-fns';
import { useAccessRequestStore } from '../../store/accessRequestStore';

export default function UserRequestScreen({ navigation }) {
  const { myRequests, fetchMyRequests, createRequest, isLoading, error } = useAccessRequestStore();
  const [message, setMessage] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchMyRequests();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchMyRequests();
    setRefreshing(false);
  };

  const hasPending = myRequests.some(r => r.status === 'pending');

  const handleSendRequest = async () => {
    const success = await createRequest(message.trim());
    if (success) {
      setMessage('');
      Alert.alert('Sent', 'Your request has been sent to the admin.');
    } else {
      Alert.alert('Error', error || 'Failed to send request');
    }
  };

  const getStatusInfo = (status) => {
    switch (status) {
      case 'approved':
        return { icon: 'check-circle', color: '#000', bg: '#f0f0f0', label: 'Approved' };
      case 'rejected':
        return { icon: 'close-circle', color: '#666', bg: '#f5f5f5', label: 'Rejected' };
      default:
        return { icon: 'clock-outline', color: '#888', bg: '#f8f8f8', label: 'Pending' };
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#000" />}
      >
        {/* Request form */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Need Access to a Group?</Text>
          <Text style={styles.cardSubtitle}>
            Send a request to the admin. They can add you to the right group.
          </Text>

          {hasPending ? (
            <View style={styles.pendingBanner}>
              <MaterialCommunityIcons name="clock-outline" size={18} color="#000" />
              <Text style={styles.pendingText}>You have a pending request with admin</Text>
            </View>
          ) : (
            <>
              <TextInput
                style={styles.messageInput}
                value={message}
                onChangeText={setMessage}
                placeholder="Message to admin (e.g., Please add me to the updates group)"
                placeholderTextColor="#999"
                multiline
                maxLength={500}
              />
              <TouchableOpacity
                style={[styles.sendBtn, isLoading && styles.sendBtnDisabled]}
                onPress={handleSendRequest}
                disabled={isLoading}
              >
                {isLoading ? (
                  <ActivityIndicator color="#fff" size="small" />
                ) : (
                  <>
                    <MaterialCommunityIcons name="send" size={18} color="#fff" />
                    <Text style={styles.sendBtnText}>Send Request</Text>
                  </>
                )}
              </TouchableOpacity>
            </>
          )}
        </View>

        {/* My requests history */}
        {myRequests.length > 0 && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Your Requests</Text>
            {myRequests.map(request => {
              const status = getStatusInfo(request.status);
              return (
                <View key={request._id} style={styles.requestItem}>
                  <View style={[styles.statusBadge, { backgroundColor: status.bg }]}>
                    <MaterialCommunityIcons name={status.icon} size={16} color={status.color} />
                    <Text style={[styles.statusText, { color: status.color }]}>{status.label}</Text>
                  </View>
                  {request.message ? (
                    <Text style={styles.requestMessage}>{request.message}</Text>
                  ) : null}
                  {request.status === 'approved' && request.group_id?.name && (
                    <Text style={styles.approvedGroup}>Added to: {request.group_id.name}</Text>
                  )}
                  {request.status === 'rejected' && request.rejection_reason && (
                    <Text style={styles.rejectionReason}>Reason: {request.rejection_reason}</Text>
                  )}
                  <Text style={styles.requestTime}>
                    {request.createdAt
                      ? formatDistanceToNow(new Date(request.createdAt), { addSuffix: true })
                      : ''}
                  </Text>
                </View>
              );
            })}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  scrollContent: { paddingHorizontal: 16, paddingVertical: 16 },
  card: { backgroundColor: '#fafafa', borderRadius: 12, padding: 16, marginBottom: 16 },
  cardTitle: { fontSize: 16, fontWeight: '700', color: '#000', marginBottom: 4 },
  cardSubtitle: { fontSize: 13, color: '#888', marginBottom: 16, lineHeight: 18 },
  pendingBanner: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#f0f0f0', borderRadius: 8, padding: 14 },
  pendingText: { fontSize: 13, fontWeight: '600', color: '#000' },
  messageInput: { backgroundColor: '#fff', borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12, fontSize: 14, color: '#000', minHeight: 80, textAlignVertical: 'top', borderWidth: 1, borderColor: '#eee', marginBottom: 12 },
  sendBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: '#000', borderRadius: 8, paddingVertical: 14 },
  sendBtnDisabled: { opacity: 0.5 },
  sendBtnText: { color: '#fff', fontSize: 14, fontWeight: '600' },
  requestItem: { paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#eee' },
  statusBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: 6, paddingHorizontal: 10, paddingVertical: 5, alignSelf: 'flex-start', marginBottom: 6 },
  statusText: { fontSize: 12, fontWeight: '600' },
  requestMessage: { fontSize: 13, color: '#333', marginBottom: 4 },
  approvedGroup: { fontSize: 12, color: '#000', fontWeight: '600', marginBottom: 4 },
  rejectionReason: { fontSize: 12, color: '#666', fontStyle: 'italic', marginBottom: 4 },
  requestTime: { fontSize: 11, color: '#aaa' },
});
