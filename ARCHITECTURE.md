# System Architecture

## High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                         CLIENT SIDE                                  │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │  React Application (Port 3000)                                │  │
│  │  ┌────────────────────────────────────────────────────────┐  │  │
│  │  │  Material-UI Components & Pages                        │  │  │
│  │  │  - Home, Login, Register                               │  │  │
│  │  │  - Admin Dashboard, Groups, Messages                   │  │  │
│  │  │  - User Dashboard, Inbox                               │  │  │
│  │  └────────────────────────────────────────────────────────┘  │  │
│  │  ┌────────────────────────────────────────────────────────┐  │  │
│  │  │  Zustand Store (State Management)                      │  │  │
│  │  │  - Auth Store, Group Store, Message Store             │  │  │
│  │  └────────────────────────────────────────────────────────┘  │  │
│  │  ┌────────────────────────────────────────────────────────┐  │  │
│  │  │  Axios API Client                                      │  │  │
│  │  │  - JWT Bearer Token Authentication                     │  │  │
│  │  │  - Interceptors for errors                             │  │  │
│  │  └────────────────────────────────────────────────────────┘  │  │
│  │  ┌────────────────────────────────────────────────────────┐  │  │
│  │  │  Socket.io Client                                      │  │  │
│  │  │  - Real-time notifications                             │  │  │
│  │  │  - Message delivery updates                            │  │  │
│  │  └────────────────────────────────────────────────────────┘  │  │
│  └──────────────────────────────────────────────────────────────┘  │
│                              ↓                                       │
│           ┌─────────────────────────────────────┐                  │
│           │   HTTPS/REST API Calls              │                  │
│           │   WebSocket for Real-time Events    │                  │
│           └─────────────────────────────────────┘                  │
└─────────────────────────────────────────────────────────────────────┘
                               ↓
┌─────────────────────────────────────────────────────────────────────┐
│                         SERVER SIDE                                  │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │  Express.js Server (Port 5000)                                │  │
│  │  ┌────────────────────────────────────────────────────────┐  │  │
│  │  │  API Routes & Controllers                              │  │  │
│  │  │  - /auth (login, register)                             │  │  │
│  │  │  - /groups (CRUD operations)                           │  │  │
│  │  │  - /messages (broadcast, selective, delivery)          │  │  │
│  │  │  - /notifications (notification management)            │  │  │
│  │  └────────────────────────────────────────────────────────┘  │  │
│  │  ┌────────────────────────────────────────────────────────┐  │  │
│  │  │  Middleware Stack                                      │  │  │
│  │  │  - CORS, Helmet (Security)                             │  │  │
│  │  │  - JWT Authentication                                  │  │  │
│  │  │  - Error Handling                                      │  │  │
│  │  │  - Request Logging                                     │  │  │
│  │  └────────────────────────────────────────────────────────┘  │  │
│  │  ┌────────────────────────────────────────────────────────┐  │  │
│  │  │  Socket.io Server                                      │  │  │
│  │  │  - Real-time message broadcasting                      │  │  │
│  │  │  - Notification emission                               │  │  │
│  │  └────────────────────────────────────────────────────────┘  │  │
│  │  ┌────────────────────────────────────────────────────────┐  │  │
│  │  │  Models & Database Layer                               │  │  │
│  │  │  - User, Group, Message models                         │  │  │
│  │  │  - Query builders                                      │  │  │
│  │  │  - Data validation                                     │  │  │
│  │  └────────────────────────────────────────────────────────┘  │  │
│  └──────────────────────────────────────────────────────────────┘  │
│                              ↓                                       │
│           ┌─────────────────────────────────────┐                  │
│           │   PostgreSQL Queries                │                  │
│           │   Connection Pooling                │                  │
│           │   Transaction Management            │                  │
│           └─────────────────────────────────────┘                  │
└─────────────────────────────────────────────────────────────────────┘
                               ↓
┌─────────────────────────────────────────────────────────────────────┐
│                      DATABASE LAYER                                  │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  PostgreSQL Database (Port 5432)                                     │
│  ┌────────────────────────────────────────────────────────┐         │
│  │  Tables:                                                │         │
│  │  ├── users (auth, profiles)                            │         │
│  │  ├── groups (group definitions)                        │         │
│  │  ├── group_members (membership tracking)               │         │
│  │  ├── messages (message content)                        │         │
│  │  ├── message_recipients (delivery tracking)            │         │
│  │  └── notifications (notification log)                  │         │
│  │                                                          │         │
│  │  Indexes for Performance:                               │         │
│  │  ├── users.email (authentication)                      │         │
│  │  ├── groups.admin_id (ownership)                       │         │
│  │  ├── messages.group_id (group messages)                │         │
│  │  └── message_recipients.status (delivery)              │         │
│  └────────────────────────────────────────────────────────┘         │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
```

---

## Data Flow: Sending a Message

```
Admin User
    ↓
1. Clicks "Send Message" Button
    ↓
Frontend (React)
    ├─ Validates message content
    ├─ Shows loading state
    ├─ Calls POST /api/v1/messages/broadcast
    └─ Waits for response
        ↓
Backend (Express)
    ├─ Receives message payload
    ├─ Verifies JWT token
    ├─ Validates message data
    ├─ Creates message record in DB
    ├─ Fetches all group members
    ├─ Creates message_recipients records
    ├─ Emits Socket.io event
    └─ Returns success response
        ↓
Database (PostgreSQL)
    ├─ Inserts into messages table
    ├─ Inserts into message_recipients table
    └─ Returns confirmation
        ↓
Frontend (React)
    ├─ Shows success toast
    ├─ Updates UI
    └─ Redirects to dashboard
        ↓
All Connected Users
    ├─ Receive Socket.io event
    ├─ Update real-time status
    └─ Show notifications
```

---

## Authentication Flow

```
User Registration
    ↓
POST /auth/user/register
    ├─ Validate email format
    ├─ Check email uniqueness
    ├─ Hash password (bcrypt)
    ├─ Create user record
    └─ Generate JWT token
        ↓
Response: { user, token }
    ├─ Save token to localStorage
    ├─ Store user info in Zustand
    └─ Redirect to dashboard
        ↓
Authenticated Requests
    ├─ Include Bearer token in header
    ├─ JWT middleware verifies
    ├─ Extract user ID from token
    └─ Proceed to handler
        ↓
Token Expiry
    ├─ API returns 401 Unauthorized
    ├─ Frontend clears storage
    ├─ Redirect to login
    └─ User logs in again
```

---

## Group Management Flow

```
Admin Dashboard
    ↓
Creates Group
    ├─ POST /groups
    ├─ Database stores group
    └─ Returns group with ID
        ↓
Navigates to Group
    ├─ GET /groups/:id
    ├─ GET /groups/:id/members
    └─ Displays group details
        ↓
Adds Members
    ├─ POST /groups/:id/members
    ├─ Validates user exists
    ├─ Creates group_members record
    └─ Updates member count
        ↓
Sends Message
    ├─ POST /messages/broadcast
    ├─ Creates message record
    ├─ Creates recipient records
    └─ Emits Socket.io event
        ↓
Members Receive
    ├─ Socket.io notification
    ├─ Real-time update
    ├─ Database: delivered status
    └─ Display in inbox
```

---

## Component Architecture

```
App.js
├── Routing & Theme Setup
│
├── Public Routes
│   ├── HomePage
│   ├── LoginPage
│   └── RegisterPage
│
├── Admin Routes (Protected)
│   ├── AdminDashboard
│   │   ├── Stats Cards
│   │   └── Groups List
│   ├── GroupsPage
│   ├── CreateGroupPage
│   ├── GroupDetailPage
│   └── SendMessagePage
│
└── User Routes (Protected)
    ├── UserDashboard
    │   ├── Welcome Banner
    │   └── Messages List
    └── UserMessagesPage
```

---

## Database Schema Relationships

```
Users (Primary Key: id)
    ├── 1:Many ──→ Groups (admin_id)
    ├── Many:Many ──→ Groups (through group_members)
    ├── 1:Many ──→ Messages (admin_id)
    ├── 1:Many ──→ MessageRecipients (recipient_id)
    └── 1:Many ──→ Notifications (user_id)

Groups (Primary Key: id)
    ├── Many:1 ──→ Users (admin_id)
    ├── 1:Many ──→ GroupMembers (group_id)
    └── 1:Many ──→ Messages (group_id)

GroupMembers (Composite Key: group_id + user_id)
    ├── Many:1 ──→ Groups (group_id)
    └── Many:1 ──→ Users (user_id)

Messages (Primary Key: id)
    ├── Many:1 ──→ Users (admin_id)
    ├── Many:1 ──→ Groups (group_id)
    └── 1:Many ──→ MessageRecipients (message_id)

MessageRecipients (Composite Key: message_id + recipient_id)
    ├── Many:1 ──→ Messages (message_id)
    ├── Many:1 ──→ Users (recipient_id)
    └── Tracks: status (pending/delivered/read)

Notifications (Primary Key: id)
    ├── Many:1 ──→ Users (user_id)
    └── Many:1 ──→ Messages (message_id)
```

---

## API Request/Response Flow

```
Request
    ├─ Method: GET/POST/PUT/DELETE
    ├─ URL: /api/v1/resource/:id
    ├─ Headers: Authorization: Bearer <token>
    ├─ Body: { data }
    └─ Send to Express Server
        ↓
Express Middleware
    ├─ CORS Check
    ├─ Parse JSON
    ├─ Logging
    ├─ Authentication
    └─ Route Matching
        ↓
Controller Handler
    ├─ Validate Input
    ├─ Query Database
    ├─ Process Data
    ├─ Error Handling
    └─ Format Response
        ↓
Response
    ├─ Status Code: 200/400/401/500
    ├─ Headers: Content-Type: application/json
    ├─ Body: { message, data, error }
    └─ Send to Client
        ↓
Frontend (React)
    ├─ Receive Response
    ├─ Update State
    ├─ Update UI
    ├─ Show Notifications
    └─ Handle Errors
```

---

## Deployment Architecture

```
┌────────────────────────────────────────────────────────┐
│                   CDN / CloudFront                     │
│         (Static Assets, Images, CSS, JS)              │
└────────────────────────────────────────────────────────┘
                         ↓
┌────────────────────────────────────────────────────────┐
│                   Frontend Hosting                     │
│         (Vercel / Netlify / AWS S3 + CloudFront)     │
│         - React Build Output                          │
│         - Auto-scaling                                │
│         - HTTPS/SSL Termination                       │
└────────────────────────────────────────────────────────┘
                         ↓
┌────────────────────────────────────────────────────────┐
│              Load Balancer / API Gateway              │
│         (AWS ALB / API Gateway / Cloud Load Balancer) │
└────────────────────────────────────────────────────────┘
                         ↓
┌────────────────────────────────────────────────────────┐
│              Backend Servers (Auto-scaling)            │
│         (Heroku / AWS EC2 / App Service)             │
│         - Node.js / Express Instances                 │
│         - Multiple Replicas                           │
│         - Health Checks                               │
└────────────────────────────────────────────────────────┘
                         ↓
┌────────────────────────────────────────────────────────┐
│              Database Cluster                          │
│         (RDS / Cloud SQL / Heroku Postgres)          │
│         - Primary Node (Write)                        │
│         - Replica Nodes (Read)                        │
│         - Automatic Backups                           │
│         - Point-in-time Recovery                      │
└────────────────────────────────────────────────────────┘
```

---

## Security Layers

```
1. Transport Security
   ├─ HTTPS/TLS Encryption
   ├─ Certificate Management
   └─ Forward Secrecy

2. Application Security
   ├─ CORS Configuration
   ├─ CSRF Protection
   ├─ XSS Prevention (Content Security Policy)
   └─ Rate Limiting

3. Authentication & Authorization
   ├─ JWT Tokens
   ├─ Password Hashing (bcrypt)
   ├─ Role-Based Access Control
   └─ Token Expiration

4. Data Security
   ├─ Input Validation
   ├─ SQL Injection Prevention (Parameterized Queries)
   ├─ Encryption at Rest (TDE)
   └─ Encryption in Transit

5. Infrastructure Security
   ├─ VPC / Network Segmentation
   ├─ Security Groups / Firewalls
   ├─ Secret Management
   └─ Monitoring & Logging
```

---

**This architecture is scalable, secure, and production-ready.**
