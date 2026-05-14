import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
  ActivityIndicator,
  Text,
  Alert
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { TextInput, Checkbox } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useMessageStore, useGroupStore } from '../../store/messageStore';

export default function SendMessageScreen({ route, navigation }) {
  const { groupId, groupName } = route.params;
  const [messageType, setMessageType] = useState('broadcast');
  const [content, setContent] = useState('');
  const [selectedRecipients, setSelectedRecipients] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const { sendBroadcastMessage, sendSelectiveMessage } = useMessageStore();
  const { groups } = useGroupStore();

  const group = groups.find(g => g._id === groupId);
  const members = group?.members || [];

  const toggleRecipient = (memberId) => {
    if (selectedRecipients.includes(memberId)) {
      setSelectedRecipients(selectedRecipients.filter(id => id !== memberId));
    } else {
      setSelectedRecipients([...selectedRecipients, memberId]);
    }
  };

  const handleSend = async () => {
    if (!content.trim()) {
      Alert.alert('Error', 'Message cannot be empty');
      return;
    }

    if (messageType === 'selective' && selectedRecipients.length === 0) {
      Alert.alert('Error', 'Please select at least one recipient');
      return;
    }

    setIsLoading(true);
    let success;

    if (messageType === 'broadcast') {
      success = await sendBroadcastMessage(groupId, content);
    } else {
      success = await sendSelectiveMessage(groupId, selectedRecipients, content);
    }

    setIsLoading(false);

    if (success) {
      Alert.alert('Success', 'Message sent successfully', [
        {
          text: 'OK',
          onPress: () => {
            setContent('');
            setSelectedRecipients([]);
            navigation.goBack();
          }
        }
      ]);
    } else {
      Alert.alert('Error', 'Failed to send message');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.content}
      >
        <ScrollView showsVerticalScrollIndicator={false}>
          <View style={styles.form}>
            {/* Group Info */}
            <View style={styles.groupInfo}>
              <MaterialCommunityIcons name="folder" size={24} color="#4F46E5" />
              <View style={styles.groupInfoText}>
                <Text style={styles.groupLabel}>Group</Text>
                <Text style={styles.groupName}>{groupName}</Text>
              </View>
            </View>

            {/* Message Type Selection */}
            <Text style={styles.label}>Message Type</Text>
            <View style={styles.typeButtons}>
              <TouchableOpacity
                style={[styles.typeButton, messageType === 'broadcast' && styles.typeButtonActive]}
                onPress={() => setMessageType('broadcast')}
              >
                <MaterialCommunityIcons
                  name="send-multiple"
                  size={18}
                  color={messageType === 'broadcast' ? '#fff' : '#666'}
                />
                <Text
                  style={[
                    styles.typeButtonText,
                    messageType === 'broadcast' && styles.typeButtonTextActive
                  ]}
                >
                  Broadcast
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.typeButton, messageType === 'selective' && styles.typeButtonActive]}
                onPress={() => setMessageType('selective')}
              >
                <MaterialCommunityIcons
                  name="send"
                  size={18}
                  color={messageType === 'selective' ? '#fff' : '#666'}
                />
                <Text
                  style={[
                    styles.typeButtonText,
                    messageType === 'selective' && styles.typeButtonTextActive
                  ]}
                >
                  Selective
                </Text>
              </TouchableOpacity>
            </View>

            {/* Message Content */}
            <Text style={[styles.label, { marginTop: 20 }]}>Message *</Text>
            <TextInput
              value={content}
              onChangeText={setContent}
              placeholder="Type your message here..."
              multiline
              numberOfLines={6}
              editable={!isLoading}
              style={styles.messageInput}
            />

            {/* Recipients Selection (for selective messaging) */}
            {messageType === 'selective' && (
              <>
                <Text style={[styles.label, { marginTop: 20 }]}>Select Recipients *</Text>
                <View style={styles.recipientsList}>
                  {members.map(member => (
                    <TouchableOpacity
                      key={member._id}
                      style={styles.recipientItem}
                      onPress={() => toggleRecipient(member._id)}
                    >
                      <Checkbox.Android
                        status={selectedRecipients.includes(member._id) ? 'checked' : 'unchecked'}
                        onPress={() => toggleRecipient(member._id)}
                        color="#000"
                      />
                      <View style={styles.recipientInfo}>
                        <Text style={styles.recipientName}>
                          {member.first_name} {member.last_name}
                        </Text>
                        <Text style={styles.recipientEmail}>{member.email}</Text>
                      </View>
                    </TouchableOpacity>
                  ))}
                </View>

                {selectedRecipients.length > 0 && (
                  <Text style={styles.selectedCount}>
                    {selectedRecipients.length} recipient{selectedRecipients.length > 1 ? 's' : ''} selected
                  </Text>
                )}
              </>
            )}

            {messageType === 'broadcast' && (
              <View style={styles.broadcastInfo}>
                <MaterialCommunityIcons name="information" size={16} color="#F59E0B" />
                <Text style={styles.broadcastInfoText}>
                  This message will be sent to all {members.length} group members
                </Text>
              </View>
            )}

            {/* Send Button */}
            <TouchableOpacity
              style={[styles.sendButton, isLoading && styles.disabled]}
              onPress={handleSend}
              disabled={isLoading}
            >
              {isLoading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <>
                  <MaterialCommunityIcons name="send" size={18} color="#fff" />
                  <Text style={styles.sendButtonText}>Send Message</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff'
  },
  content: {
    flex: 1
  },
  form: {
    padding: 16
  },
  groupInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f9f9f9',
    borderRadius: 12,
    padding: 12,
    marginBottom: 20
  },
  groupInfoText: {
    marginLeft: 12,
    flex: 1
  },
  groupLabel: {
    fontSize: 12,
    color: '#999'
  },
  groupName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#000',
    marginTop: 2
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000',
    marginBottom: 8
  },
  typeButtons: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20
  },
  typeButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    paddingVertical: 12,
    gap: 8
  },
  typeButtonActive: {
    backgroundColor: '#000'
  },
  typeButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666'
  },
  typeButtonTextActive: {
    color: '#fff'
  },
  messageInput: {
    backgroundColor: '#f5f5f5',
    textAlignVertical: 'top',
    height: 140
  },
  recipientsList: {
    backgroundColor: '#f9f9f9',
    borderRadius: 12,
    padding: 8
  },
  recipientItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#eee'
  },
  recipientInfo: {
    marginLeft: 12,
    flex: 1
  },
  recipientName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000'
  },
  recipientEmail: {
    fontSize: 12,
    color: '#999',
    marginTop: 2
  },
  selectedCount: {
    fontSize: 12,
    color: '#4F46E5',
    marginTop: 12,
    fontWeight: '600'
  },
  broadcastInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    borderRadius: 8,
    padding: 12,
    marginTop: 16,
    marginBottom: 20,
    gap: 8
  },
  broadcastInfoText: {
    fontSize: 13,
    color: '#92400E',
    flex: 1
  },
  sendButton: {
    backgroundColor: '#000',
    flexDirection: 'row',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 24,
    gap: 8
  },
  sendButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600'
  },
  disabled: {
    opacity: 0.6
  }
});
