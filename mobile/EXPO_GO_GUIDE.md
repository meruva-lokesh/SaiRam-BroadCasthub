# 🚀 Expo Go Quick Start Guide

## Get the App Running in 5 Minutes!

### Step 1: Get Your Computer's IP Address

**Windows (PowerShell):**
```powershell
ipconfig
```
Look for "IPv4 Address: 192.168.x.x" under your WiFi network

**Mac/Linux (Terminal):**
```bash
ifconfig
```
Look for "inet" address (not 127.0.0.1)

Write down your IP: `__________________`

---

### Step 2: Configure Mobile App

1. Edit file: `mobile/src/config.js`
2. Replace IP address in both lines:

```javascript
export const API_URL = 'http://192.168.1.100:5000/api/v1';  // ← Change this IP
export const SOCKET_URL = 'http://192.168.1.100:5000';      // ← And this IP
```

Example if your IP is `192.168.1.50`:
```javascript
export const API_URL = 'http://192.168.1.50:5000/api/v1';
export const SOCKET_URL = 'http://192.168.1.50:5000';
```

---

### Step 3: Start Backend (if not already running)

Open Terminal/PowerShell and run:

```bash
cd backend
npm run dev
```

✅ You should see: `"Server is running on port 5000"`

---

### Step 4: Start Mobile App

Open **another** Terminal/PowerShell in the mobile folder:

```bash
cd mobile
npm install    # Only needed first time
npm start
```

✅ You'll see a QR code appear in the terminal

---

### Step 5: Scan QR Code with Your Phone

#### Option A: Using Expo Go App (Recommended)
1. Download **Expo Go** from App Store or Google Play
2. Open Expo Go on your phone
3. Tap **Scan QR Code**
4. Point camera at QR code in terminal
5. Wait 1-2 minutes for app to build and launch

#### Option B: Using Camera
1. Open Camera app on your phone
2. Point at QR code in terminal
3. Tap link that appears
4. Open in Expo Go

#### Option C: Manual URL
1. In terminal, press `c` to copy QR code URL
2. In Expo Go app, paste URL
3. App will build and launch

---

### Step 6: Login to App

Once app loads, login with:
- **Email:** `admin@example.com`
- **Password:** `password123`

Or register as a new user!

---

## 🎯 What You Can Do

### As Admin
- ✅ Create groups
- ✅ Add members
- ✅ Send broadcast messages
- ✅ Send selective messages
- ✅ View delivery status

### As User
- ✅ View messages
- ✅ Mark as read
- ✅ See message details
- ✅ View delivery status

---

## 🔧 Troubleshooting

### "Network request failed"
❌ Problem: Can't connect to backend

✅ Solutions:
1. Check backend is running: `npm run dev` in `/backend`
2. Verify IP address is correct in `src/config.js`
3. Make sure phone is on **same WiFi** as computer
4. Check firewall isn't blocking port 5000

### "Connection refused"
❌ Problem: Socket.io not connecting

✅ Solutions:
1. Stop app: Press `Ctrl+C` in mobile terminal
2. Check backend is running
3. Update IP in `src/config.js`
4. Restart: `npm start` in mobile folder

### "Cannot find module"
❌ Problem: Dependencies missing

✅ Solutions:
```bash
# In mobile folder:
npm install
npm start
```

### App won't load
❌ Problem: Build failing

✅ Solutions:
1. Check terminal for error messages
2. Try clearing cache: `npm start --reset-cache`
3. Check Node.js version: `node -v` (need v16+)

---

## 📞 Need Help?

1. **Check backend logs** - Look for errors in backend terminal
2. **Check mobile logs** - Expand logs in Expo Go or terminal
3. **Verify IP address** - Make sure it matches your computer
4. **Restart everything** - Stop backend, stop mobile app, start again

---

## 💡 Pro Tips

### Speed Up Development
- Use hot reload (changes appear instantly)
- Keep backend and mobile terminals side-by-side
- Use your phone's hotspot if WiFi unstable

### Test Different User Types
- Login as admin to create/manage groups
- Create multiple test users
- Switch between accounts to test different features

### Debug Issues
- Tap device name in Expo Go to see logs
- Check backend API response in backend terminal
- Look for "Network request failed" in Expo Go

---

## 🚀 Next Steps

1. ✅ Get app running in Expo Go
2. 📝 Create some test groups
3. 💬 Send test messages
4. 👥 Add test users
5. 🎉 Build with `eas build` for production

---

**You're ready to go! Happy messaging! 📱✨**
