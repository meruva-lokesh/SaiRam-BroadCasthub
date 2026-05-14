import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { ActivityIndicator, View, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useAuthStore } from './src/store/authStore';

// Auth Screens
import LoginScreen from './src/screens/auth/LoginScreen';
import RegisterScreen from './src/screens/auth/RegisterScreen';
import ForgotPasswordScreen from './src/screens/auth/ForgotPasswordScreen';

// Admin Screens
import AdminDashboardScreen from './src/screens/admin/AdminDashboardScreen';
import CreateGroupScreen from './src/screens/admin/CreateGroupScreen';
import ManageGroupScreen from './src/screens/admin/ManageGroupScreen';
import SendMessageScreen from './src/screens/admin/SendMessageScreen';
import AccessRequestsScreen from './src/screens/admin/AccessRequestsScreen';

// User Screens
import UserInboxScreen from './src/screens/user/UserInboxScreen';
import MessageDetailScreen from './src/screens/user/MessageDetailScreen';
import UserRequestScreen from './src/screens/user/UserRequestScreen';

// Shared Screens
import ProfileScreen from './src/screens/shared/ProfileScreen';
import GroupChatScreen from './src/screens/shared/GroupChatScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const AuthStack = () => (
  <Stack.Navigator
    screenOptions={{
      headerShown: true,
      contentStyle: { backgroundColor: '#fff' },
    }}
  >
    <Stack.Screen
      name="Login"
      component={LoginScreen}
      options={{ headerShown: false }}
    />
    <Stack.Screen
      name="Register"
      component={RegisterScreen}
      options={{ title: 'Create Account' }}
    />
    <Stack.Screen
      name="ForgotPassword"
      component={ForgotPasswordScreen}
      options={{ title: 'Forgot Password' }}
    />
  </Stack.Navigator>
);

const AdminTabs = () => (
  <Tab.Navigator
    screenOptions={({ route }) => ({
      headerShown: true,
      tabBarIcon: ({ focused, color, size }) => {
        let iconName;
        if (route.name === 'AdminDashboard') {
          iconName = focused ? 'home' : 'home-outline';
        } else if (route.name === 'Groups') {
          iconName = focused ? 'folder-multiple' : 'folder-multiple-outline';
        } else if (route.name === 'Requests') {
          iconName = focused ? 'account-clock' : 'account-clock-outline';
        } else if (route.name === 'Profile') {
          iconName = focused ? 'account' : 'account-outline';
        }
        return <MaterialCommunityIcons name={iconName} size={size} color={color} />;
      },
      tabBarActiveTintColor: '#000',
      tabBarInactiveTintColor: '#999',
      tabBarStyle: {
        backgroundColor: '#fff',
        borderTopColor: '#eee',
        borderTopWidth: 1,
      },
    })}
  >
    <Tab.Screen
      name="AdminDashboard"
      component={AdminDashboardScreen}
      options={{ title: 'Dashboard', tabBarLabel: 'Home' }}
    />
    <Tab.Screen
      name="Groups"
      component={ManageGroupScreen}
      options={{ title: 'Groups', tabBarLabel: 'Groups' }}
    />
    <Tab.Screen
      name="Requests"
      component={AccessRequestsScreen}
      options={{ title: 'Access Requests', tabBarLabel: 'Requests' }}
    />
    <Tab.Screen
      name="Profile"
      component={ProfileScreen}
      options={{ title: 'Profile', tabBarLabel: 'Profile' }}
    />
  </Tab.Navigator>
);

const AdminStack = () => (
  <Stack.Navigator
    screenOptions={{
      headerShown: true,
      contentStyle: { backgroundColor: '#fff' },
    }}
  >
    <Stack.Screen
      name="AdminTabs"
      component={AdminTabs}
      options={{ headerShown: false }}
    />
    <Stack.Screen
      name="CreateGroup"
      component={CreateGroupScreen}
      options={{ title: 'Create Group' }}
    />
    <Stack.Screen
      name="SendMessage"
      component={SendMessageScreen}
      options={{ title: 'Send Message' }}
    />
    <Stack.Screen
      name="GroupChat"
      component={GroupChatScreen}
      options={{ title: 'Chat' }}
    />
  </Stack.Navigator>
);

const UserTabs = () => (
  <Tab.Navigator
    screenOptions={({ route }) => ({
      headerShown: true,
      tabBarIcon: ({ focused, color, size }) => {
        let iconName;
        if (route.name === 'Inbox') {
          iconName = focused ? 'inbox-multiple' : 'inbox-multiple-outline';
        } else if (route.name === 'RequestAccess') {
          iconName = focused ? 'account-plus' : 'account-plus-outline';
        } else if (route.name === 'Profile') {
          iconName = focused ? 'account' : 'account-outline';
        }
        return <MaterialCommunityIcons name={iconName} size={size} color={color} />;
      },
      tabBarActiveTintColor: '#000',
      tabBarInactiveTintColor: '#999',
      tabBarStyle: {
        backgroundColor: '#fff',
        borderTopColor: '#eee',
        borderTopWidth: 1,
      },
    })}
  >
    <Tab.Screen
      name="Inbox"
      component={UserInboxScreen}
      options={{ title: 'Messages', tabBarLabel: 'Inbox' }}
    />
    <Tab.Screen
      name="RequestAccess"
      component={UserRequestScreen}
      options={{ title: 'Request Access', tabBarLabel: 'Request' }}
    />
    <Tab.Screen
      name="Profile"
      component={ProfileScreen}
      options={{ title: 'Profile', tabBarLabel: 'Profile' }}
    />
  </Tab.Navigator>
);

const UserStack = () => (
  <Stack.Navigator
    screenOptions={{
      headerShown: true,
      contentStyle: { backgroundColor: '#fff' },
    }}
  >
    <Stack.Screen
      name="UserTabs"
      component={UserTabs}
      options={{ headerShown: false }}
    />
    <Stack.Screen
      name="MessageDetail"
      component={MessageDetailScreen}
      options={{ title: 'Message' }}
    />
    <Stack.Screen
      name="GroupChat"
      component={GroupChatScreen}
      options={{ title: 'Chat' }}
    />
  </Stack.Navigator>
);

const LoadingScreen = () => (
  <View style={styles.loadingContainer}>
    <ActivityIndicator size="large" color="#000" />
  </View>
);

const RootNavigator = ({ isLoading, isLoggedIn, userRole }) => {
  if (isLoading) {
    return <LoadingScreen />;
  }

  return (
    <NavigationContainer>
      {isLoggedIn ? (
        userRole === 'admin' ? <AdminStack /> : <UserStack />
      ) : (
        <AuthStack />
      )}
    </NavigationContainer>
  );
};

export default function App() {
  const { isLoggedIn, userRole, initialize, logout } = useAuthStore();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const bootstrapAsync = async () => {
      try {
        await initialize();
      } catch (e) {
        console.error('Failed to restore session', e);
        await logout();
      } finally {
        setIsLoading(false);
      }
    };

    bootstrapAsync();
  }, []);

  return (
    <SafeAreaProvider>
      <RootNavigator isLoading={isLoading} isLoggedIn={isLoggedIn} userRole={userRole} />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
});
