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
  Alert,
  FlatList
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { TextInput, Checkbox } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useGroupStore } from '../../store/messageStore';
import * as api from '../../services/api';

export default function CreateGroupScreen({ navigation }) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [selectedMembers, setSelectedMembers] = useState([]);
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const { createGroup, error } = useGroupStore();

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoadingUsers(true);
      const response = await api.get('/auth/users');
      setUsers(response.data.users || []);
    } catch (error) {
      Alert.alert('Error', 'Failed to fetch users');
    } finally {
      setLoadingUsers(false);
    }
  };

  const toggleMember = (userId) => {
    if (selectedMembers.includes(userId)) {
      setSelectedMembers(selectedMembers.filter(id => id !== userId));
    } else {
      setSelectedMembers([...selectedMembers, userId]);
    }
  };

  const handleCreate = async () => {
    if (!name.trim()) {
      Alert.alert('Error', 'Group name is required');
      return;
    }

    if (selectedMembers.length === 0) {
      Alert.alert('Error', 'Please select at least one member');
      return;
    }

    setIsLoading(true);
    const success = await createGroup(name, description, selectedMembers);
    setIsLoading(false);

    if (success) {
      Alert.alert('Success', 'Group created successfully', [
        {
          text: 'OK',
          onPress: () => navigation.goBack()
        }
      ]);
    } else {
      Alert.alert('Error', error || 'Failed to create group');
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
            <Text style={styles.label}>Group Name *</Text>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="Enter group name"
              editable={!isLoading}
              style={styles.input}
            />

            <Text style={[styles.label, { marginTop: 20 }]}>Description</Text>
            <TextInput
              value={description}
              onChangeText={setDescription}
              placeholder="Optional group description"
              multiline
              numberOfLines={4}
              editable={!isLoading}
              style={styles.input}
            />

            <Text style={[styles.label, { marginTop: 20 }]}>Select Members *</Text>
            {loadingUsers ? (
              <ActivityIndicator size="large" color="#000" />
            ) : (
              <View style={styles.membersList}>
                {users.map(user => (
                  <TouchableOpacity
                    key={user._id}
                    style={styles.memberItem}
                    onPress={() => toggleMember(user._id)}
                  >
                    <Checkbox.Android
                      status={selectedMembers.includes(user._id) ? 'checked' : 'unchecked'}
                      onPress={() => toggleMember(user._id)}
                      color="#000"
                    />
                    <View style={styles.memberInfo}>
                      <Text style={styles.memberName}>
                        {user.first_name} {user.last_name}
                      </Text>
                      <Text style={styles.memberEmail}>{user.email}</Text>
                    </View>
                  </TouchableOpacity>
                ))}
              </View>
            )}

            {selectedMembers.length > 0 && (
              <Text style={styles.selectedCount}>
                {selectedMembers.length} member{selectedMembers.length > 1 ? 's' : ''} selected
              </Text>
            )}

            <TouchableOpacity
              style={[styles.createButton, isLoading && styles.disabled]}
              onPress={handleCreate}
              disabled={isLoading}
            >
              {isLoading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.createButtonText}>Create Group</Text>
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
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000',
    marginBottom: 8
  },
  input: {
    backgroundColor: '#f5f5f5',
    marginBottom: 12
  },
  membersList: {
    backgroundColor: '#f9f9f9',
    borderRadius: 12,
    padding: 8
  },
  memberItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#eee'
  },
  memberInfo: {
    marginLeft: 12,
    flex: 1
  },
  memberName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000'
  },
  memberEmail: {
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
  createButton: {
    backgroundColor: '#000',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 24
  },
  createButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600'
  },
  disabled: {
    opacity: 0.6
  }
});
