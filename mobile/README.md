# 📱 Broadcast Platform - Mobile App (Expo)

A **native mobile app** for the Broadcast Communication Platform built with **React Native** and **Expo**. Works seamlessly with the MERN backend for real-time messaging and notifications.

## ✨ Features

### ✅ Admin Features
- 📊 Dashboard with statistics
- 📁 Create and manage groups
- 👥 Add/remove group members
- 📤 Send broadcast messages (to all members)
- 📨 Send selective messages (to specific members)
- 📈 View message delivery status
- ⚙️ Manage profile

### ✅ User Features
- 📬 Inbox with all received messages
- 📖 Read full message content
- 📊 View message delivery status
- 🔔 Real-time notifications
- ⚙️ Manage profile

### ✅ Cross-Platform
- 📱 iOS & Android support
- 🎨 Native mobile design
- 🌙 Optimized for mobile screens
- ⚡ Real-time Socket.io updates
- 🔐 Secure JWT authentication

---

## 🚀 Quick Start

### Prerequisites
- Node.js 16+ installed
- npm or yarn
- Expo CLI: `npm install -g expo-cli`
- Expo Go app (available on iOS App Store or Google Play)
- Backend running on your local network

### Installation

#### 1. Clone/Copy Mobile App
```bash
cd mobile
npm install
```

#### 2. Configure Backend URL
Edit `src/config.js` with your backend IP:

```javascript
// Get your IP: ipconfig (Windows) or ifconfig (Mac/Linux)
export const API_URL = 'http://YOUR_COMPUTER_IP:5000/api/v1';
export const SOCKET_URL = 'http://YOUR_COMPUTER_IP:5000';
```

Example:
```javascript
export const API_URL = 'http://192.168.1.100:5000/api/v1';
export const SOCKET_URL = 'http://192.168.1.100:5000';
```

#### 3. Start the App
```bash
npm start
```

You'll see a QR code in the terminal.

#### 4. Connect on Your Device
- **Scan QR code** with your phone's camera or Expo Go app
- App will build and launch in Expo Go
- First launch takes 1-2 minutes

---

## 📖 Usage Guide

### For Admins
1. **Login** with: `admin@example.com / password123`
2. Go to **Dashboard** - see statistics
3. Go to **Groups** - create a new group
4. Select group → **Send Message**
5. Choose **Broadcast** (all members) or **Selective** (specific members)
6. Type message and send

### For Users
1. **Login** with: `user@example.com / password123` (or register)
2. **Inbox** shows all messages
3. **Tap message** to see full content
4. View **Delivery Status**
5. Go to **Profile** to edit details

---

## 🛠️ Project Structure

```
mobile/
├── App.js                      # Main navigation & routing
├── app.json                    # Expo configuration
├── package.json                # Dependencies
├── .env.example                # Environment template
│
├── src/
│   ├── config.js               # API & Socket URLs
│   │
│   ├── store/
│   │   ├── authStore.js        # Auth state (Zustand)
│   │   └── messageStore.js     # Groups & messages state
│   │
│   ├── services/
│   │   ├── api.js              # Axios client with auth
│   │   └── socket.js           # Socket.io service
│   │
│   └── screens/
│       ├── SplashScreen.js     # Loading screen
│       │
│       ├── auth/
│       │   ├── LoginScreen.js
│       │   └── RegisterScreen.js
│       │
│       ├── admin/
│       │   ├── AdminDashboardScreen.js
│       │   ├── CreateGroupScreen.js
│       │   ├── ManageGroupScreen.js
│       │   └── SendMessageScreen.js
│       │
│       ├── user/
│       │   ├── UserInboxScreen.js
│       │   └── MessageDetailScreen.js
│       │
│       └── shared/
│           └── ProfileScreen.js
```

---

## 🔧 Configuration

### For Different Environments

#### Physical Device (Phone/Tablet)
```javascript
// src/config.js
export const API_URL = 'http://192.168.1.100:5000/api/v1';
export const SOCKET_URL = 'http://192.168.1.100:5000';
```

#### Android Emulator
```javascript
export const API_URL = 'http://10.0.2.2:5000/api/v1';
export const SOCKET_URL = 'http://10.0.2.2:5000';
```

#### iOS Simulator
```javascript
export const API_URL = 'http://localhost:5000/api/v1';
export const SOCKET_URL = 'http://localhost:5000';
```

#### Expo Go (Physical Device)
```javascript
export const API_URL = 'http://YOUR_COMPUTER_IP:5000/api/v1';
export const SOCKET_URL = 'http://YOUR_COMPUTER_IP:5000';
```

---

## 📦 Technology Stack

### Core
- **React Native** - Native mobile framework
- **Expo** - React Native framework & build tools
- **React Navigation** - Navigation library

### State Management & API
- **Zustand** - Lightweight state management
- **Axios** - HTTP client
- **Socket.io-client** - Real-time communication

### UI & Forms
- **React Native Paper** - Material Design components
- **React Native Material Core** - Additional components
- **Formik + Yup** - Form management & validation

### Utilities
- **date-fns** - Date formatting
- **AsyncStorage** - Local data persistence
- **Expo Notifications** - Push notifications (setup ready)

---

## 🔐 Security Features

- ✅ JWT Authentication (7-day expiration)
- ✅ Secure password hashing (bcrypt)
- ✅ Role-based access control
- ✅ Token stored in AsyncStorage
- ✅ Bearer token in API requests
- ✅ Automatic logout on token expiration

---

## 🚨 Troubleshooting

### "Network request failed"
- Check backend is running: `npm run dev` in `/backend`
- Verify IP address in `src/config.js`
- Ensure phone is on same WiFi as computer

### "Cannot find module" error
- Run: `npm install`
- Restart Expo: `npm start`

### QR code not showing
- Run: `npm start`
- Press `w` to open in web browser (if needed)

### Socket.io not connecting
- Check SOCKET_URL in `src/config.js`
- Ensure backend Socket.io is running
- Check firewall settings (allow port 5000)

### Login fails
- Verify backend is running
- Check API_URL is correct
- Ensure demo user exists: run `npm run seed` in backend

---

## 📱 Building for Production

### EAS Build (Expo)
```bash
# Install EAS CLI
npm install -g eas-cli

# Build for iOS
eas build --platform ios

# Build for Android
eas build --platform android

# Build for web
eas build --platform web
```

### APK/IPA Generation
Releases available via EAS Build - requires Expo account

---

## 🔄 Connecting to Backend

### Backend Must Be Running
```bash
cd backend
npm install
npm run migrate
npm run seed
npm run dev
# Backend at http://localhost:5000
```

### Find Your Computer's IP
**Windows:**
```bash
ipconfig
# Look for "IPv4 Address: 192.168.x.x"
```

**Mac/Linux:**
```bash
ifconfig
# Look for "inet" address (not 127.0.0.1)
```

### Update Mobile App Config
Edit `mobile/src/config.js`:
```javascript
export const API_URL = 'http://192.168.1.YOUR_IP:5000/api/v1';
export const SOCKET_URL = 'http://192.168.1.YOUR_IP:5000';
```

---

## 📝 Demo Accounts

After running backend seed:
```
Admin:  admin@example.com / password123
User:   user@example.com / password123
```

---

## 🎨 UI/UX Features

- **Native Mobile Design** - Material-UI adapted for mobile
- **Responsive Layout** - Optimized for all screen sizes
- **Smooth Animations** - Professional transitions
- **Dark Mode Ready** - Can be extended
- **Accessible** - Large touch targets, readable fonts
- **Loading States** - Clear feedback for actions

---

## 📊 Real-Time Features

- ✅ Live message delivery updates via Socket.io
- ✅ Real-time notification delivery
- ✅ User room joining for personalized updates
- ✅ Group room joining for broadcast updates
- ✅ Automatic reconnection on connection loss

---

## 🤝 Integration with Backend

The mobile app connects to your existing MERN backend:
- Same authentication system
- Same database
- Same API endpoints
- Real-time Socket.io events
- No additional backend needed

---

## 📄 License

MIT License - See main project LICENSE

---

## 🆘 Support

For issues or questions:
1. Check backend is running and accessible
2. Verify IP configuration in `src/config.js`
3. Review error messages in Expo console
4. Check backend logs for API errors
5. Ensure .env variables are set

---

**Happy messaging! 🚀**
