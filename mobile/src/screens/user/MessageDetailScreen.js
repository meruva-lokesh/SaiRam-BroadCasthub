import React from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Text,
  TouchableOpacity
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { formatDistanceToNow, format } from 'date-fns';

export default function MessageDetailScreen({ route, navigation }) {
  const { message } = route.params;

  const getSenderName = () => {
    const sender = message.sender_id || message.admin_id;
    if (!sender || typeof sender === 'string') return 'Admin';
    return `${sender.first_name || ''} ${sender.last_name || ''}`.trim() || 'Admin';
  };

  const getGroupName = () => {
    if (!message.group_id || typeof message.group_id === 'string') return 'Unknown Group';
    return message.group_id.name || 'Unknown Group';
  };

  const isRead = () => {
    if (!message.recipients || message.recipients.length === 0) return false;
    return message.recipients.some(r => r.status === 'read');
  };

  const getReadAt = () => {
    if (!message.recipients) return null;
    const readRecipient = message.recipients.find(r => r.status === 'read' && r.read_at);
    return readRecipient?.read_at || null;
  };

  const createdAt = message.sent_at || message.createdAt;
  const senderName = getSenderName();
  const groupName = getGroupName();
  const messageIsRead = isRead();
  const readAt = getReadAt();
  const isPrivate = message.visibility === 'private';
  const parentMessage = message.parent_message_id;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Sender Card */}
        <View style={styles.senderCard}>
          <View style={styles.senderAvatar}>
            <Text style={styles.senderAvatarText}>
              {senderName.charAt(0).toUpperCase()}
            </Text>
          </View>
          <View style={styles.senderDetails}>
            <Text style={styles.senderName}>{senderName}</Text>
            <Text style={styles.groupName}>{groupName}</Text>
            <Text style={styles.sentTime}>
              {createdAt
                ? `${format(new Date(createdAt), 'MMM dd, yyyy')} at ${format(new Date(createdAt), 'hh:mm a')}`
                : 'Just now'}
            </Text>
          </View>
        </View>

        {/* Status & Tags */}
        <View style={styles.tagsRow}>
          <View style={[styles.statusBadge, messageIsRead ? styles.readBadge : styles.unreadBadge]}>
            <MaterialCommunityIcons
              name={messageIsRead ? 'check-all' : 'clock-outline'}
              size={14}
              color={messageIsRead ? '#000' : '#666'}
            />
            <Text style={[styles.statusText, messageIsRead && { color: '#000' }]}>
              {messageIsRead ? 'Read' : 'Unread'}
            </Text>
          </View>
          {isPrivate && (
            <View style={styles.privateBadge}>
              <MaterialCommunityIcons name="at" size={14} color="#000" />
              <Text style={styles.privateBadgeText}>Private mention</Text>
            </View>
          )}
          <View style={styles.typeBadge}>
            <Text style={styles.typeBadgeText}>
              {message.type === 'broadcast' ? 'Broadcast' : message.type === 'selective' ? 'Selective' : message.type === 'reply' ? 'Reply' : 'Message'}
            </Text>
          </View>
        </View>

        {/* Reply Context */}
        {parentMessage && (
          <View style={styles.replyCard}>
            <View style={styles.replyAccent} />
            <View style={styles.replyContent}>
              <Text style={styles.replyLabel}>Replying to</Text>
              <Text style={styles.replyText} numberOfLines={3}>
                {typeof parentMessage === 'object' ? parentMessage.content : 'Earlier message'}
              </Text>
            </View>
          </View>
        )}

        {/* Message Content */}
        <View style={styles.contentCard}>
          <Text style={styles.content}>{message.content}</Text>
        </View>

        {/* Details */}
        <View style={styles.detailsCard}>
          <Text style={styles.detailsTitle}>Details</Text>

          <View style={styles.detailItem}>
            <MaterialCommunityIcons name="calendar-outline" size={18} color="#999" />
            <View style={styles.detailContent}>
              <Text style={styles.detailLabel}>Sent</Text>
              <Text style={styles.detailValue}>
                {createdAt
                  ? format(new Date(createdAt), 'EEEE, MMM dd, yyyy • hh:mm a')
                  : 'Unknown'}
              </Text>
            </View>
          </View>

          <View style={styles.detailItem}>
            <MaterialCommunityIcons name="clock-outline" size={18} color="#999" />
            <View style={styles.detailContent}>
              <Text style={styles.detailLabel}>Received</Text>
              <Text style={styles.detailValue}>
                {createdAt
                  ? formatDistanceToNow(new Date(createdAt), { addSuffix: true })
                  : 'Unknown'}
              </Text>
            </View>
          </View>

          <View style={styles.detailItem}>
            <MaterialCommunityIcons
              name={message.type === 'broadcast' ? 'bullhorn-outline' : message.type === 'selective' ? 'account-arrow-right-outline' : 'message-reply-outline'}
              size={18}
              color="#999"
            />
            <View style={styles.detailContent}>
              <Text style={styles.detailLabel}>Type</Text>
              <Text style={styles.detailValue}>
                {message.type === 'broadcast' ? 'Broadcast to group' : message.type === 'selective' ? 'Selective / Private' : message.type === 'reply' ? 'Reply' : 'Standard'}
              </Text>
            </View>
          </View>

          <View style={styles.detailItem}>
            <MaterialCommunityIcons name="eye-outline" size={18} color="#999" />
            <View style={styles.detailContent}>
              <Text style={styles.detailLabel}>Visibility</Text>
              <Text style={styles.detailValue}>
                {isPrivate ? 'Only you and the admin' : 'Visible to group members'}
              </Text>
            </View>
          </View>

          {readAt && (
            <View style={styles.detailItem}>
              <MaterialCommunityIcons name="check-circle-outline" size={18} color="#000" />
              <View style={styles.detailContent}>
                <Text style={styles.detailLabel}>Read at</Text>
                <Text style={styles.detailValue}>
                  {format(new Date(readAt), 'MMM dd, yyyy • hh:mm a')}
                </Text>
              </View>
            </View>
          )}
        </View>

        {/* Delivery Status */}
        {message.recipients && message.recipients.length > 0 && (
          <View style={styles.deliveryCard}>
            <Text style={styles.deliveryTitle}>Delivery Status</Text>
            {message.recipients.map((recipient, index) => {
              const recipientName = typeof recipient.recipient_id === 'object'
                ? `${recipient.recipient_id.first_name || ''} ${recipient.recipient_id.last_name || ''}`.trim()
                : 'Recipient';
              return (
                <View key={index} style={styles.deliveryItem}>
                  <View
                    style={[
                      styles.deliveryDot,
                      {
                        backgroundColor:
                          recipient.status === 'read' ? '#000'
                          : recipient.status === 'delivered' ? '#888'
                          : '#ccc'
                      }
                    ]}
                  />
                  <View style={styles.deliveryContent}>
                    <Text style={styles.deliveryName}>{recipientName}</Text>
                    <Text style={styles.deliveryStatus}>
                      {recipient.status === 'read' ? 'Read' : recipient.status === 'delivered' ? 'Delivered' : 'Pending'}
                    </Text>
                  </View>
                  {recipient.read_at && (
                    <Text style={styles.deliveryTime}>
                      {format(new Date(recipient.read_at), 'hh:mm a')}
                    </Text>
                  )}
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
  container: {
    flex: 1,
    backgroundColor: '#fff'
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingVertical: 16
  },
  senderCard: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16
  },
  senderAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#000',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12
  },
  senderAvatarText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '700'
  },
  senderDetails: {
    flex: 1
  },
  senderName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#000'
  },
  groupName: {
    fontSize: 13,
    color: '#888',
    marginTop: 1
  },
  sentTime: {
    fontSize: 12,
    color: '#aaa',
    marginTop: 2
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    gap: 4
  },
  readBadge: {
    backgroundColor: '#f0f0f0'
  },
  unreadBadge: {
    backgroundColor: '#f5f5f5'
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#666'
  },
  privateBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    gap: 4
  },
  privateBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#000'
  },
  typeBadge: {
    backgroundColor: '#f5f5f5',
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 5
  },
  typeBadgeText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#888'
  },
  replyCard: {
    flexDirection: 'row',
    backgroundColor: '#fafafa',
    borderRadius: 10,
    marginBottom: 16,
    overflow: 'hidden'
  },
  replyAccent: {
    width: 3,
    backgroundColor: '#000'
  },
  replyContent: {
    padding: 12,
    flex: 1
  },
  replyLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#000',
    marginBottom: 4,
    textTransform: 'uppercase',
    letterSpacing: 0.5
  },
  replyText: {
    fontSize: 13,
    color: '#666',
    lineHeight: 18
  },
  contentCard: {
    backgroundColor: '#fafafa',
    borderRadius: 12,
    padding: 18,
    marginBottom: 16
  },
  content: {
    fontSize: 15,
    color: '#111',
    lineHeight: 24
  },
  detailsCard: {
    backgroundColor: '#fafafa',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16
  },
  detailsTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#000',
    marginBottom: 14,
    textTransform: 'uppercase',
    letterSpacing: 0.5
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#eee'
  },
  detailContent: {
    flex: 1
  },
  detailLabel: {
    fontSize: 11,
    color: '#999',
    marginBottom: 2
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '500',
    color: '#000'
  },
  deliveryCard: {
    backgroundColor: '#fafafa',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20
  },
  deliveryTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#000',
    marginBottom: 14,
    textTransform: 'uppercase',
    letterSpacing: 0.5
  },
  deliveryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#eee'
  },
  deliveryDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 12
  },
  deliveryContent: {
    flex: 1
  },
  deliveryName: {
    fontSize: 14,
    fontWeight: '500',
    color: '#000'
  },
  deliveryStatus: {
    fontSize: 12,
    color: '#888',
    marginTop: 1
  },
  deliveryTime: {
    fontSize: 12,
    color: '#999'
  }
});
