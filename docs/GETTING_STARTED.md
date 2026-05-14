# Getting Started - Complete Setup Guide

## 🎯 Prerequisites

Make sure you have installed:
- **Node.js** (v14 or higher) - [Download](https://nodejs.org/)
- **PostgreSQL** (v12 or higher) - [Download](https://www.postgresql.org/download/)
- **Git** (optional) - [Download](https://git-scm.com/)

---

## ⚡ Quick Setup (5 minutes)

### Step 1: Database Setup

Open **PostgreSQL Shell** or use your preferred PostgreSQL client:

```sql
-- Create database
CREATE DATABASE broadcast_platform;

-- Connect to database
\c broadcast_platform
```

### Step 2: Backend Setup

```bash
# Navigate to backend
cd backend

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Edit .env (open in text editor and update):
# - Set DB_PASSWORD to your PostgreSQL password
# - Keep other defaults

# Run migrations
npm run migrate

# Start backend (Terminal 1)
npm run dev
```

✅ Backend ready at `http://localhost:5000`

### Step 3: Frontend Setup

In a **new terminal**:

```bash
# Navigate to frontend
cd frontend

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Start frontend (Terminal 2)
npm start
```

✅ Frontend ready at `http://localhost:3000`

---

## 🔑 Demo Credentials

After setup, login with:

| Role  | Email | Password |
|-------|-------|----------|
| Admin | admin@example.com | password123 |
| User  | user@example.com | password123 |

---

## 📱 Default Ports

| Service  | Port | URL |
|----------|------|-----|
| Frontend | 3000 | http://localhost:3000 |
| Backend  | 5000 | http://localhost:5000 |
| Database | 5432 | localhost:5432 |

---

## 🧪 Testing the Application

### For Admin:
1. Login with admin@example.com
2. Create a new group
3. Add users to the group
4. Send a broadcast message

### For User:
1. Login with user@example.com
2. View messages on dashboard
3. See real-time notifications

---

## ⚠️ Common Issues

### "Cannot find module 'express'"
```bash
cd backend
npm install
```

### "Database connection failed"
- Check PostgreSQL is running
- Verify credentials in `.env`
- Ensure `broadcast_platform` database exists

### "Port 3000/5000 already in use"
```bash
# Find and kill process on port
# On Windows:
netstat -ano | findstr :3000

# On Mac/Linux:
lsof -i :3000
```

### "Cannot connect to localhost:5000 from frontend"
- Check backend is running: `npm run dev` in backend folder
- Verify REACT_APP_API_URL in frontend `.env`

---

## 📚 File Structure

```
SAIRAM_PROJECT/
├── backend/              # Express API
│   ├── src/
│   │   ├── server.js    # Main server file
│   │   ├── config/      # Configuration
│   │   ├── controllers/ # API handlers
│   │   ├── routes/      # Endpoints
│   │   └── database/    # Migrations
│   └── package.json
│
├── frontend/             # React App
│   ├── src/
│   │   ├── App.js       # Main app
│   │   ├── pages/       # Page components
│   │   ├── services/    # API client
│   │   └── theme/       # UI theme
│   └── package.json
│
├── database/            # Database docs
├── docs/               # Documentation
└── README.md          # Main readme
```

---

## 🚀 Next Steps

After successful setup:

1. **Explore Admin Features:**
   - Create groups
   - Manage members
   - Send messages
   - View analytics

2. **Test User Experience:**
   - Receive messages
   - View inbox
   - Check notifications

3. **Customize:**
   - Edit branding in `/frontend/src/theme/index.js`
   - Modify API endpoints in `/backend/src/routes/`
   - Add new features as needed

---

## 📖 Full Documentation

- [Backend README](../backend/README.md)
- [Frontend README](../frontend/README.md)
- [Product Requirements Document](../PRD.md)
- [Database Schema](../database/SCHEMA.md)

---

## 💡 Tips

✨ **Tip 1:** Keep both terminals open (one for backend, one for frontend)

✨ **Tip 2:** Use browser DevTools (F12) to check API calls and network tab

✨ **Tip 3:** Check console logs for any errors

✨ **Tip 4:** Use Postman for testing API endpoints directly

---

## 🎓 Learning Resources

- [Express.js Documentation](https://expressjs.com/)
- [React Documentation](https://react.dev/)
- [Material-UI Documentation](https://mui.com/)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)

---

## ❓ Need Help?

Check the troubleshooting sections in:
- [backend/README.md](../backend/README.md#-troubleshooting)
- [frontend/README.md](../frontend/README.md#-troubleshooting)

---

**🎉 You're all set! Start building!**
