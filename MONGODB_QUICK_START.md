# 🚀 Quick Start - MongoDB Backend

## Prerequisites

✅ Node.js v14+  
✅ npm or yarn  
✅ Internet connection (for MongoDB Atlas)  

---

## Setup (3 Steps)

### Step 1: Install Dependencies
```bash
cd backend
npm install
```

**Time**: ~2 minutes

### Step 2: Copy Environment File
```bash
cp .env.example .env
```

**Note**: `.env.example` already has your MongoDB connection string!

### Step 3: Create Indexes & Start Server
```bash
# Create database indexes (first time only)
npm run migrate

# Start server
npm run dev
```

✅ **Server running at**: http://localhost:5000

---

## Test the Backend

Open a new terminal and test the API:

```bash
# Health check
curl http://localhost:5000/api/health

# Register admin
curl -X POST http://localhost:5000/api/v1/auth/admin/register \
  -H "Content-Type: application/json" \
  -d '{
    "email":"admin@test.com",
    "password":"password123",
    "first_name":"Admin",
    "last_name":"User"
  }'

# Login
curl -X POST http://localhost:5000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email":"admin@test.com",
    "password":"password123"
  }'
```

---

## Full Demo Flow

### 1. Register Admin
```bash
POST /api/v1/auth/admin/register
{
  "email": "admin@example.com",
  "password": "password123",
  "first_name": "Admin",
  "last_name": "User"
}
```

Response:
```json
{
  "message": "Admin registered successfully",
  "user": { ... },
  "token": "eyJhbGc..."
}
```

### 2. Register User
```bash
POST /api/v1/auth/user/register
{
  "email": "user@example.com",
  "password": "password123",
  "first_name": "John",
  "last_name": "Doe"
}
```

### 3. Create Group (as Admin)
```bash
POST /api/v1/groups
Headers: Authorization: Bearer <admin_token>
{
  "name": "Marketing Team",
  "description": "All marketing staff"
}
```

### 4. Add Member to Group
```bash
POST /api/v1/groups/<group_id>/members
Headers: Authorization: Bearer <admin_token>
{
  "user_id": "<user_id>"
}
```

### 5. Send Broadcast Message
```bash
POST /api/v1/messages/broadcast
Headers: Authorization: Bearer <admin_token>
{
  "group_id": "<group_id>",
  "content": "Welcome to the group!"
}
```

### 6. View Messages (as User)
```bash
GET /api/v1/messages/user/messages
Headers: Authorization: Bearer <user_token>
```

---

## Environment Variables

Located in `.env` (copy from `.env.example`):

```bash
# Server
PORT=5000
NODE_ENV=development

# MongoDB
MONGODB_URI=mongodb+srv://lokeshmeuva2910_db_user:Pngz5pClxJNogGxf@cluster0.nhkxqtu.mongodb.net/?appName=Cluster0

# JWT
JWT_SECRET=your_jwt_secret_key_change_in_production
JWT_EXPIRE=7d

# Frontend
FRONTEND_URL=http://localhost:3000
```

---

## Common Commands

```bash
# Development mode (with auto-restart)
npm run dev

# Production mode
npm start

# Create indexes
npm run migrate

# Run tests
npm test
```

---

## Folder Structure

```
backend/
├── src/
│   ├── config/database.js          ← MongoDB connection
│   ├── models/                     ← Mongoose schemas
│   │   ├── User.js
│   │   ├── Group.js
│   │   ├── Message.js
│   │   └── Notification.js
│   ├── controllers/                ← API logic
│   │   ├── authController.js
│   │   ├── groupController.js
│   │   ├── messageController.js
│   │   └── notificationController.js
│   ├── routes/                     ← API endpoints
│   ├── middleware/                 ← Auth, logging, etc.
│   ├── database/migrate.js         ← Index creation
│   └── server.js                   ← Main app file
├── .env.example                    ← Configuration template
├── package.json
└── README.md
```

---

## Ports

| Service | Port | URL |
|---------|------|-----|
| Backend | 5000 | http://localhost:5000 |
| Frontend | 3000 | http://localhost:3000 |
| MongoDB | Cloud | MongoDB Atlas |

---

## API Documentation

### Base URL
```
http://localhost:5000/api/v1
```

### Response Format
```json
{
  "message": "Success/Error message",
  "data": { /* response data */ },
  "token": "JWT token (if auth endpoint)"
}
```

### Headers (for protected routes)
```
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
```

---

## Troubleshooting

### "Cannot connect to MongoDB"
```bash
# Check internet connection
ping google.com

# Verify MongoDB URI in .env
cat .env | grep MONGODB_URI
```

### "Port 5000 already in use"
```bash
# Change port in .env
PORT=5001
```

### "Missing dependencies"
```bash
# Reinstall
npm install
```

### "Migration error"
```bash
# Clear npm cache and reinstall
npm cache clean --force
npm install
npm run migrate
```

---

## Database

### MongoDB Atlas (Cloud)

Your database is hosted on MongoDB Atlas Cloud:
- **Cluster**: Cluster0
- **Connection**: Already configured in `.env`
- **No setup needed**!

### View Data

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Login with your credentials
3. Click "Browse Collections"
4. View Users, Groups, Messages, etc.

---

## Next Steps

1. ✅ Backend running? → Start Frontend
2. ✅ API working? → Test with Postman
3. ✅ Ready to deploy? → Follow deployment guide

---

## Support Resources

- **Backend Setup**: `backend/README.md`
- **Full Documentation**: `README.md`
- **API Guide**: Check route files in `src/routes/`
- **Mongoose Docs**: https://mongoosejs.com/

---

**Status**: ✅ MongoDB migration complete  
**Backend**: ✅ Ready to use  
**Frontend**: ✅ No changes needed  

**Time to run**: 5 minutes  
**Data loss**: None - fresh MongoDB collections  

---

**Let's go! 🚀**
