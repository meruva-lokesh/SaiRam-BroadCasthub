import React, { useEffect, useState, useRef } from 'react';
import {
  View, StyleSheet, Text, FlatList, TextInput, TouchableOpacity,
  KeyboardAvoidingView, Platform, ActivityIndicator, Alert
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { format } from 'date-fns';
import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';
import { useMessageStore, useGroupStore } from '../../store/messageStore';
import { useAuthStore } from '../../store/authStore';
import { API_URL } from '../../config';

export default function GroupChatScreen({ route, navigation }) {
  const { groupId, groupName, isAdmin } = route.params;
  const { user } = useAuthStore();
  const { messages, setMessages, fetchGroupMessages, sendGroupMessage, markMessageAsRead, deleteMessage, isLoading } = useMessageStore();
  const { groups } = useGroupStore();
  const [content, setContent] = useState('');
  const [sending, setSending] = useState(false);
  const [replyTarget, setReplyTarget] = useState(null);
  const [visibility, setVisibility] = useState('group');
  const [selectedRecipient, setSelectedRecipient] = useState(null);
  const [attachedFile, setAttachedFile] = useState(null); // { uri, name, type, size }
  const flatListRef = useRef(null);

  const BASE_URL = API_URL.replace('/api/v1', ''); // e.g. http://10.x.x.x:5000

  const group = groups.find(g => g._id === groupId);
  const members = group?.members || [];

  useEffect(() => {
    fetchGroupMessages(groupId);
  }, [groupId]);

  // Track already-marked IDs to avoid infinite loop
  const markedIds = useRef(new Set());

  useEffect(() => {
    messages.forEach(msg => {
      if (markedIds.current.has(msg._id)) return; // already processed

      const myRecipient = msg.recipients?.find(r => {
        const rId = r.recipient_id?._id || r.recipient_id;
        return rId?.toString() === user?._id && r.status !== 'read';
      });

      if (myRecipient) {
        markedIds.current.add(msg._id);
        markMessageAsRead(msg._id);
      }
    });
  }, [messages]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleSend = async () => {
    const trimmed = content.trim();
    if (!trimmed && !attachedFile) return;

    setSending(true);

    try {
      let recipientId = null;
      let finalContent = trimmed;
      let effectiveVisibility = visibility;

      if (isAdmin && visibility === 'private' && selectedRecipient) {
        recipientId = selectedRecipient._id;
        finalContent = `@${selectedRecipient.first_name} ${trimmed}`;
      }

      if (attachedFile) {
        // Upload with multipart/form-data using XMLHttpRequest (fetch doesn't stream well on RN)
        const formData = new FormData();
        if (finalContent) formData.append('content', finalContent);
        formData.append('file', {
          uri: attachedFile.uri,
          name: attachedFile.name,
          type: attachedFile.type || 'application/octet-stream'
        });
        formData.append('visibility', replyTarget?.visibility === 'private' ? 'private' : effectiveVisibility);
        if (recipientId) formData.append('recipient_id', recipientId);
        if (replyTarget?._id) formData.append('parent_message_id', replyTarget._id);

        const { token } = useAuthStore.getState();
        const response = await fetch(`${BASE_URL}/api/v1/messages/group/${groupId}/send`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
          body: formData
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || 'Upload failed');
      } else {
        const success = await sendGroupMessage(
          groupId,
          finalContent,
          replyTarget?.visibility === 'private' ? 'private' : effectiveVisibility,
          recipientId,
          replyTarget?._id || null
        );
        if (!success) throw new Error('Failed to send message');
      }

      setContent('');
      setAttachedFile(null);
      setReplyTarget(null);
      await fetchGroupMessages(groupId);
      setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 300);
    } catch (err) {
      Alert.alert('Error', err.message || 'Failed to send');
    } finally {
      setSending(false);
    }
  };

  const handlePickFile = () => {
    Alert.alert('Attach File', 'Choose source', [
      {
        text: '📷 Photo / Video',
        onPress: async () => {
          const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
          if (status !== 'granted') {
            Alert.alert('Permission needed', 'Allow photo access in settings.');
            return;
          }
          const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.All,
            quality: 0.8
          });
          if (!result.canceled && result.assets?.[0]) {
            const asset = result.assets[0];
            setAttachedFile({
              uri: asset.uri,
              name: asset.fileName || `photo_${Date.now()}.jpg`,
              type: asset.mimeType || 'image/jpeg',
              size: asset.fileSize
            });
          }
        }
      },
      {
        text: '📄 Document',
        onPress: async () => {
          const result = await DocumentPicker.getDocumentAsync({
            type: '*/*',
            copyToCacheDirectory: true
          });
          if (!result.canceled && result.assets?.[0]) {
            const asset = result.assets[0];
            setAttachedFile({
              uri: asset.uri,
              name: asset.name,
              type: asset.mimeType || 'application/octet-stream',
              size: asset.size
            });
          }
        }
      },
      { text: 'Cancel', style: 'cancel' }
    ]);
  };

  const handleDeleteMessage = (messageId, isOwn) => {
    if (!isAdmin && !isOwn) return;
    Alert.alert(
      'Delete Message',
      'Are you sure you want to delete this message?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            const success = await deleteMessage(messageId);
            if (!success) {
              Alert.alert('Error', 'Failed to delete message');
            }
          }
        }
      ]
    );
  };

  const getSenderName = (msg) => {
    const sender = msg.sender_id || msg.admin_id;
    if (!sender || typeof sender === 'string') return 'Unknown';
    return `${sender.first_name || ''} ${sender.last_name || ''}`.trim() || 'Unknown';
  };

  const isOwnMessage = (msg) => {
    const senderId = msg.sender_id?._id || msg.sender_id;
    return senderId === user?._id;
  };

  const renderMessage = ({ item: msg }) => {
    const own = isOwnMessage(msg);
    const senderName = getSenderName(msg);
    const isPrivate = msg.visibility === 'private';
    const hasParent = msg.parent_message_id;
    const time = msg.sent_at || msg.createdAt;
    const canDelete = isAdmin || own;

    return (
      <View style={[styles.bubbleRow, own && styles.bubbleRowOwn]}>
        <View style={[styles.bubble, own ? styles.bubbleOwn : styles.bubbleOther]}>
          {/* Sender info */}
          <View style={styles.bubbleHeader}>
            <Text style={[styles.senderName, own && styles.textWhite]}>{senderName}</Text>
            <Text style={[styles.bubbleTime, own && { color: 'rgba(255,255,255,0.7)' }]}>
              {time ? format(new Date(time), 'hh:mm a') : ''}
            </Text>
          </View>

          {/* Private badge */}
          {isPrivate && (
            <View style={[styles.privateBadge, own && { backgroundColor: 'rgba(255,255,255,0.15)' }]}>
              <MaterialCommunityIcons name="at" size={12} color={own ? '#fff' : '#6366f1'} />
              <Text style={[styles.privateBadgeText, own && { color: '#fff' }]}>Private</Text>
            </View>
          )}

          {/* Reply context */}
          {hasParent && (
            <View style={[styles.replyContext, own && { backgroundColor: 'rgba(255,255,255,0.12)', borderLeftColor: '#fff' }]}>
              <Text style={[styles.replyLabel, own && { color: '#fff' }]}>Replying to</Text>
              <Text style={[styles.replyText, own && { color: 'rgba(255,255,255,0.8)' }]} numberOfLines={2}>
                {typeof hasParent === 'object' ? hasParent.content : 'Earlier message'}
              </Text>
            </View>
          )}

          {/* Content */}
          {msg.content ? (
            <Text style={[styles.bubbleContent, own && styles.textWhite]}>{msg.content}</Text>
          ) : null}

          {/* File attachment */}
          {msg.file_name && (
            <View style={[styles.fileAttachment, own && { backgroundColor: 'rgba(255,255,255,0.15)' }]}>
              <MaterialCommunityIcons name="paperclip" size={14} color={own ? '#fff' : '#6366f1'} />
              <Text style={[styles.fileName, own && { color: '#fff' }]} numberOfLines={1}>
                {msg.file_name}
              </Text>
              {msg.file_size && (
                <Text style={[styles.fileSize, own && { color: 'rgba(255,255,255,0.7)' }]}>
                  {(msg.file_size / 1024).toFixed(1)}KB
                </Text>
              )}
            </View>
          )}

          {/* Actions */}
          <View style={styles.bubbleFooter}>
            <Text style={[styles.visibilityText, own && { color: 'rgba(255,255,255,0.6)' }]}>
              {isPrivate ? 'Private' : 'Group'}
            </Text>
            <View style={styles.bubbleActions}>
              <TouchableOpacity style={styles.replyButton} onPress={() => setReplyTarget(msg)}>
                <MaterialCommunityIcons name="reply" size={16} color={own ? 'rgba(255,255,255,0.7)' : '#666'} />
                <Text style={[styles.replyButtonText, own && { color: 'rgba(255,255,255,0.7)' }]}>Reply</Text>
              </TouchableOpacity>
              {canDelete && (
                <TouchableOpacity
                  style={styles.deleteButton}
                  onPress={() => handleDeleteMessage(msg._id, own)}
                >
                  <MaterialCommunityIcons name="delete-outline" size={16} color={own ? 'rgba(255,100,100,0.8)' : '#e53e3e'} />
                </TouchableOpacity>
              )}
            </View>
          </View>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.container}
        keyboardVerticalOffset={90}
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerInfo}>
            <View style={styles.groupAvatar}>
              <Text style={styles.groupAvatarText}>{groupName?.charAt(0)?.toUpperCase()}</Text>
            </View>
            <View>
              <Text style={styles.headerTitle}>{groupName}</Text>
              <Text style={styles.headerSubtitle}>{members.length} members</Text>
            </View>
          </View>
          {isAdmin && (
            <View style={styles.modeToggle}>
              <TouchableOpacity
                style={[styles.modeBtn, visibility === 'group' && styles.modeBtnActive]}
                onPress={() => { setVisibility('group'); setSelectedRecipient(null); }}
              >
                <Text style={[styles.modeBtnText, visibility === 'group' && styles.modeBtnTextActive]}>Group</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modeBtn, visibility === 'private' && styles.modeBtnActive]}
                onPress={() => setVisibility('private')}
              >
                <MaterialCommunityIcons name="at" size={14} color={visibility === 'private' ? '#fff' : '#666'} />
                <Text style={[styles.modeBtnText, visibility === 'private' && styles.modeBtnTextActive]}>Private</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* Private recipient selector */}
        {isAdmin && visibility === 'private' && (
          <View style={styles.recipientBar}>
            <Text style={styles.recipientLabel}>Mention:</Text>
            <FlatList
              horizontal
              data={members.filter(m => m._id !== user?._id)}
              keyExtractor={item => item._id}
              showsHorizontalScrollIndicator={false}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[styles.recipientChip, selectedRecipient?._id === item._id && styles.recipientChipActive]}
                  onPress={() => setSelectedRecipient(item)}
                >
                  <Text style={[styles.recipientChipText, selectedRecipient?._id === item._id && { color: '#fff' }]}>
                    @{item.first_name}
                  </Text>
                </TouchableOpacity>
              )}
            />
          </View>
        )}

        {/* Messages */}
        {isLoading && messages.length === 0 ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#6366f1" />
          </View>
        ) : (
          <FlatList
            ref={flatListRef}
            data={messages}
            keyExtractor={item => item._id}
            renderItem={renderMessage}
            contentContainerStyle={styles.messagesList}
            onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: false })}
            ListEmptyComponent={
              <View style={styles.emptyChat}>
                <MaterialCommunityIcons name="chat-outline" size={48} color="#ccc" />
                <Text style={styles.emptyChatText}>No messages yet</Text>
                <Text style={styles.emptyChatSubtext}>Start the conversation</Text>
              </View>
            }
          />
        )}

        {/* Reply bar */}
        {replyTarget && (
          <View style={styles.replyBar}>
            <View style={styles.replyBarContent}>
              <Text style={styles.replyBarLabel}>
                Replying to {getSenderName(replyTarget)}
                {replyTarget.visibility === 'private' ? ' (private)' : ''}
              </Text>
              <Text style={styles.replyBarText} numberOfLines={1}>{replyTarget.content}</Text>
            </View>
            <TouchableOpacity onPress={() => setReplyTarget(null)}>
              <MaterialCommunityIcons name="close" size={20} color="#666" />
            </TouchableOpacity>
          </View>
        )}

        {/* File attachment preview */}
        {attachedFile && (
          <View style={styles.attachPreview}>
            <MaterialCommunityIcons name="paperclip" size={16} color="#6366f1" />
            <Text style={styles.attachPreviewName} numberOfLines={1}>{attachedFile.name}</Text>
            {attachedFile.size && (
              <Text style={styles.attachPreviewSize}>
                {(attachedFile.size / 1024).toFixed(1)}KB
              </Text>
            )}
            <TouchableOpacity onPress={() => setAttachedFile(null)}>
              <MaterialCommunityIcons name="close-circle" size={18} color="#e53e3e" />
            </TouchableOpacity>
          </View>
        )}

        {/* Composer */}
        <View style={styles.composer}>
          {/* Attach button */}
          <TouchableOpacity style={styles.attachBtn} onPress={handlePickFile}>
            <MaterialCommunityIcons name="paperclip" size={22} color="#6366f1" />
          </TouchableOpacity>

          <TextInput
            style={styles.composerInput}
            value={content}
            onChangeText={setContent}
            placeholder={
              isAdmin
                ? visibility === 'private'
                  ? 'Private @mention...'
                  : 'Group message...'
                : 'Write a message to admin...'
            }
            placeholderTextColor="#999"
            multiline
            maxLength={2000}
          />
          <TouchableOpacity
            style={[styles.sendBtn, ((!content.trim() && !attachedFile) || sending) && styles.sendBtnDisabled]}
            onPress={handleSend}
            disabled={(!content.trim() && !attachedFile) || sending}
          >
            {sending ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <MaterialCommunityIcons name="send" size={20} color="#fff" />
            )}
          </TouchableOpacity>
        </View>

      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  header: { paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#eee' },
  headerInfo: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  groupAvatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#6366f1', alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  groupAvatarText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  headerTitle: { fontSize: 16, fontWeight: '700', color: '#000' },
  headerSubtitle: { fontSize: 12, color: '#999' },
  modeToggle: { flexDirection: 'row', gap: 8 },
  modeBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#f0f0f0', borderRadius: 6, paddingHorizontal: 12, paddingVertical: 6 },
  modeBtnActive: { backgroundColor: '#6366f1' },
  modeBtnText: { fontSize: 12, fontWeight: '600', color: '#666' },
  modeBtnTextActive: { color: '#fff' },
  recipientBar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#eee' },
  recipientLabel: { fontSize: 12, fontWeight: '600', color: '#000', marginRight: 8 },
  recipientChip: { backgroundColor: '#f0f0f0', borderRadius: 16, paddingHorizontal: 12, paddingVertical: 6, marginRight: 6 },
  recipientChipActive: { backgroundColor: '#6366f1' },
  recipientChipText: { fontSize: 12, fontWeight: '600', color: '#333' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  messagesList: { paddingHorizontal: 12, paddingVertical: 8 },
  bubbleRow: { flexDirection: 'row', justifyContent: 'flex-start', marginBottom: 10 },
  bubbleRowOwn: { justifyContent: 'flex-end' },
  bubble: { maxWidth: '82%', borderRadius: 14, padding: 12 },
  bubbleOwn: { backgroundColor: '#6366f1', borderBottomRightRadius: 4 },
  bubbleOther: { backgroundColor: '#f5f5f5', borderBottomLeftRadius: 4 },
  bubbleHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  senderName: { fontSize: 12, fontWeight: '700', color: '#000' },
  textWhite: { color: '#fff' },
  bubbleTime: { fontSize: 10, color: '#999' },
  privateBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#ede9fe', borderRadius: 4, paddingHorizontal: 6, paddingVertical: 2, gap: 2, alignSelf: 'flex-start', marginBottom: 6 },
  privateBadgeText: { fontSize: 10, fontWeight: '600', color: '#6366f1' },
  replyContext: { backgroundColor: 'rgba(0,0,0,0.04)', borderLeftWidth: 3, borderLeftColor: '#6366f1', borderRadius: 4, paddingHorizontal: 8, paddingVertical: 6, marginBottom: 6 },
  replyLabel: { fontSize: 10, fontWeight: '700', color: '#000' },
  replyText: { fontSize: 11, color: '#666' },
  bubbleContent: { fontSize: 14, color: '#000', lineHeight: 20, marginBottom: 2 },
  fileAttachment: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.05)',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginTop: 4,
    marginBottom: 4,
    gap: 6
  },
  fileName: { flex: 1, fontSize: 12, fontWeight: '600', color: '#374151' },
  fileSize: { fontSize: 11, color: '#6b7280' },
  bubbleFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 6 },
  visibilityText: { fontSize: 10, color: '#999' },
  bubbleActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  replyButton: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  replyButtonText: { fontSize: 11, color: '#666', fontWeight: '500' },
  deleteButton: { padding: 2 },
  emptyChat: { alignItems: 'center', justifyContent: 'center', paddingVertical: 80 },
  emptyChatText: { fontSize: 16, fontWeight: '600', color: '#999', marginTop: 12 },
  emptyChatSubtext: { fontSize: 13, color: '#bbb' },
  replyBar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 8, backgroundColor: '#fafafa', borderTopWidth: 1, borderTopColor: '#eee' },
  replyBarContent: { flex: 1, marginRight: 8 },
  replyBarLabel: { fontSize: 11, fontWeight: '700', color: '#000' },
  replyBarText: { fontSize: 12, color: '#666' },
  composer: { flexDirection: 'row', alignItems: 'flex-end', paddingHorizontal: 8, paddingVertical: 8, borderTopWidth: 1, borderTopColor: '#eee' },
  attachBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center', marginRight: 2 },
  composerInput: { flex: 1, backgroundColor: '#f5f5f5', borderRadius: 20, paddingHorizontal: 14, paddingVertical: 10, fontSize: 14, maxHeight: 100, color: '#000' },
  sendBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#6366f1', alignItems: 'center', justifyContent: 'center', marginLeft: 8 },
  sendBtnDisabled: { opacity: 0.4 },
  attachPreview: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    backgroundColor: '#ede9fe',
    borderTopWidth: 1,
    borderTopColor: '#c4b5fd',
    gap: 6
  },
  attachPreviewName: { flex: 1, fontSize: 12, fontWeight: '600', color: '#4c1d95' },
  attachPreviewSize: { fontSize: 11, color: '#7c3aed' }
});
