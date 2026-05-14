import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Text,
  ActivityIndicator,
  RefreshControl,
  FlatList
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { formatDistanceToNow } from 'date-fns';
import { useMessageStore, useGroupStore } from '../../store/messageStore';

export default function UserInboxScreen({ navigation }) {
  const { messages, fetchMessages, isLoading, markMessageAsRead } = useMessageStore();
  const { groups, fetchGroups } = useGroupStore();
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadMessages();
  }, []);

  const loadMessages = async () => {
    await fetchMessages();
    await fetchGroups();
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadMessages();
    setRefreshing(false);
  };

  const getRecipientStatus = (message) => {
    if (!message.recipients || message.recipients.length === 0) return 'delivered';
    // Find the current user's recipient entry
    const myRecipient = message.recipients.find(r => {
      const rId = r.recipient_id?._id || r.recipient_id;
      return r.status === 'read' || r.status === 'delivered';
    });
    return myRecipient?.status || 'delivered';
  };

  const isMessageRead = (message) => {
    return getRecipientStatus(message) === 'read';
  };

  const getSenderName = (message) => {
    const sender = message.sender_id || message.admin_id;
    if (!sender) return 'Admin';
    if (typeof sender === 'string') return 'Admin';
    return `${sender.first_name || ''} ${sender.last_name || ''}`.trim() || 'Admin';
  };

  const getGroupName = (message) => {
    if (!message.group_id) return '';
    if (typeof message.group_id === 'string') return '';
    return message.group_id.name || '';
  };

  const handleMessagePress = async (message) => {
    const isRead = isMessageRead(message);
    if (!isRead) {
      await markMessageAsRead(message._id);
    }
    navigation.navigate('MessageDetail', { message });
  };

  const renderMessageCard = ({ item: message }) => {
    const isRead = isMessageRead(message);
    const senderName = getSenderName(message);
    const groupName = getGroupName(message);
    const isPrivate = message.visibility === 'private';
    const createdAt = message.sent_at || message.createdAt;

    return (
      <TouchableOpacity
        style={[styles.messageCard, !isRead && styles.messageCardUnread]}
        onPress={() => handleMessagePress(message)}
        activeOpacity={0.7}
      >
        {/* Left accent */}
        {!isRead && <View style={styles.unreadAccent} />}

        <View style={styles.messageCardContent}>
          <View style={styles.messageHeader}>
            <View style={styles.messageTitleSection}>
              <View style={styles.senderAvatar}>
                <Text style={styles.senderAvatarText}>
                  {senderName.charAt(0).toUpperCase()}
                </Text>
              </View>
              <View style={styles.senderInfo}>
                <Text style={[styles.senderName, !isRead && styles.textBold]} numberOfLines={1}>
                  {senderName}
                </Text>
                {groupName ? (
                  <Text style={styles.groupLabel} numberOfLines={1}>
                    {groupName}
                  </Text>
                ) : null}
              </View>
            </View>
            <View style={styles.timeSection}>
              <Text style={styles.messageTime}>
                {createdAt
                  ? formatDistanceToNow(new Date(createdAt), { addSuffix: true })
                  : ''}
              </Text>
              {!isRead && <View style={styles.unreadDot} />}
            </View>
          </View>

          <Text
            style={[styles.messagePreview, !isRead && styles.messagePreviewBold]}
            numberOfLines={2}
          >
            {message.content}
          </Text>

          <View style={styles.messageFooter}>
            <View style={styles.tagsRow}>
              {isPrivate && (
                <View style={styles.privateBadge}>
                  <MaterialCommunityIcons name="at" size={12} color="#000" />
                  <Text style={styles.privateBadgeText}>Private</Text>
                </View>
              )}
              <View style={styles.typeBadge}>
                <Text style={styles.typeBadgeText}>
                  {message.type === 'broadcast' ? 'Broadcast' : message.type === 'selective' ? 'Selective' : message.type === 'reply' ? 'Reply' : 'Message'}
                </Text>
              </View>
            </View>
            <View style={styles.messageStatus}>
              <MaterialCommunityIcons
                name={isRead ? 'check-all' : 'check'}
                size={14}
                color={isRead ? '#000' : '#999'}
              />
              <Text style={[styles.messageStatusText, isRead && { color: '#000' }]}>
                {isRead ? 'Read' : 'New'}
              </Text>
            </View>
          </View>
        </View>

        <MaterialCommunityIcons name="chevron-right" size={18} color="#ccc" />
      </TouchableOpacity>
    );
  };

  if (isLoading && messages.length === 0) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#000" />
        <Text style={styles.loadingText}>Loading messages...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={messages}
        keyExtractor={item => item._id}
        renderItem={renderMessageCard}
        contentContainerStyle={styles.listContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#000" />}
        ListHeaderComponent={
          groups.length > 0 ? (
            <View style={styles.groupsHeader}>
              <Text style={styles.groupsHeaderTitle}>Your Groups</Text>
              <FlatList
                horizontal
                data={groups}
                keyExtractor={item => item._id}
                showsHorizontalScrollIndicator={false}
                renderItem={({ item: group }) => (
                  <TouchableOpacity
                    style={styles.groupChip}
                    onPress={() => navigation.navigate('GroupChat', { groupId: group._id, groupName: group.name, isAdmin: false })}
                  >
                    <View style={styles.groupChipAvatar}>
                      <Text style={styles.groupChipAvatarText}>{group.name?.charAt(0)?.toUpperCase()}</Text>
                    </View>
                    <Text style={styles.groupChipText} numberOfLines={1}>{group.name}</Text>
                    <MaterialCommunityIcons name="chat" size={14} color="#fff" />
                  </TouchableOpacity>
                )}
              />
              <View style={styles.sectionDivider} />
              <Text style={styles.groupsHeaderTitle}>Messages</Text>
            </View>
          ) : null
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <View style={styles.emptyIcon}>
              <MaterialCommunityIcons name="inbox-outline" size={48} color="#999" />
            </View>
            <Text style={styles.emptyText}>No messages yet</Text>
            <Text style={styles.emptySubtext}>
              Messages from your admin will appear here.{'\n'}Pull down to refresh.
            </Text>
          </View>
        }
        showsVerticalScrollIndicator={false}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff'
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff'
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#999'
  },
  listContent: {
    paddingHorizontal: 16,
    paddingVertical: 8
  },
  separator: {
    height: 1,
    backgroundColor: '#f0f0f0',
    marginLeft: 72
  },
  messageCard: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    paddingVertical: 14,
    paddingHorizontal: 0,
    alignItems: 'center',
    position: 'relative'
  },
  messageCardUnread: {
    backgroundColor: '#fafafa'
  },
  unreadAccent: {
    position: 'absolute',
    left: -16,
    top: 0,
    bottom: 0,
    width: 3,
    backgroundColor: '#000',
    borderRadius: 2
  },
  messageCardContent: {
    flex: 1,
    marginRight: 8
  },
  messageHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 6
  },
  messageTitleSection: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 12
  },
  senderAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#000',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10
  },
  senderAvatarText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700'
  },
  senderInfo: {
    flex: 1
  },
  senderName: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333'
  },
  groupLabel: {
    fontSize: 12,
    color: '#999',
    marginTop: 1
  },
  textBold: {
    fontWeight: '700',
    color: '#000'
  },
  timeSection: {
    alignItems: 'flex-end',
    gap: 4
  },
  messageTime: {
    fontSize: 11,
    color: '#999'
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#000'
  },
  messagePreview: {
    fontSize: 13,
    color: '#666',
    lineHeight: 19,
    marginBottom: 8,
    marginLeft: 50
  },
  messagePreviewBold: {
    fontWeight: '500',
    color: '#333'
  },
  messageFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginLeft: 50
  },
  tagsRow: {
    flexDirection: 'row',
    gap: 6
  },
  privateBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
    gap: 2
  },
  privateBadgeText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#000'
  },
  typeBadge: {
    backgroundColor: '#f5f5f5',
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2
  },
  typeBadgeText: {
    fontSize: 10,
    fontWeight: '500',
    color: '#888'
  },
  messageStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3
  },
  messageStatusText: {
    fontSize: 11,
    color: '#999',
    fontWeight: '500'
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 100
  },
  emptyIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#f5f5f5',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#000',
    marginBottom: 6
  },
  emptySubtext: {
    fontSize: 13,
    color: '#999',
    textAlign: 'center',
    lineHeight: 20
  },
  groupsHeader: {
    marginBottom: 12
  },
  groupsHeaderTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#000',
    marginBottom: 10
  },
  groupChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#000',
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
    marginRight: 8
  },
  groupChipAvatar: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center'
  },
  groupChipAvatarText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '700'
  },
  groupChipText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
    maxWidth: 100
  },
  sectionDivider: {
    height: 1,
    backgroundColor: '#eee',
    marginVertical: 14
  }
});
