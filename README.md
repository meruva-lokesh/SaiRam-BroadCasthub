# Broadcast Communication Platform

A MERN broadcast communication platform for controlled one-way communication between an administrator and multiple users.

## Project Purpose

The system lets an admin create private groups, manage members, and send messages to all group members or selected members. Users receive messages individually and cannot see other users, group membership, or each other's messages. This preserves privacy while giving the admin full communication control.

## Stack

- Frontend: React 18, Material UI, Zustand, Axios, Socket.io Client
- Backend: Node.js, Express, MongoDB, Mongoose, JWT, Socket.io
- Database: MongoDB Atlas or local MongoDB

## Current Feature Set

- Admin and user authentication
- Admin-only group management
- Admin-only member visibility
- Broadcast messaging to every group member
- Selective messaging to chosen group members
- User inbox with read/unread state
- In-app notifications created for every recipient
- Real-time message delivery over Socket.io
- MongoDB migrations for indexes
- Docker setup using MongoDB

## Quick Start

### Backend

```bash
cd backend
npm install
cp .env.example .env
npm run migrate
npm run seed
npm run dev
```

Backend runs on `http://localhost:5000`.

### Frontend

```bash
cd frontend
npm install
cp .env.example .env
npm start
```

Frontend runs on `http://localhost:3000`.

## Environment

Backend `.env`:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-url>/<database-name>?retryWrites=true&w=majority
JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRE=7d
ADMIN_REGISTRATION_CODE=replace_with_private_admin_code
FRONTEND_URL=http://localhost:3000
```

Frontend `.env`:

```env
REACT_APP_API_URL=http://localhost:5000/api/v1
REACT_APP_SOCKET_URL=http://localhost:5000
```

Never commit real MongoDB credentials or JWT secrets. If a real connection string was ever exposed, rotate the MongoDB user password and regenerate the JWT secret.

## Demo Accounts

Run `npm run seed` in `backend` first.

- Admin: `admin@example.com` / `password123`
- User: `user@example.com` / `password123`

## API Overview

### Auth

- `POST /api/v1/auth/admin/register`
- `POST /api/v1/auth/user/register`
- `POST /api/v1/auth/login`
- `GET /api/v1/auth/profile`
- `GET /api/v1/auth/users` - admin only

### Groups

All group routes are admin-only and scoped to the authenticated admin.

- `POST /api/v1/groups`
- `GET /api/v1/groups`
- `GET /api/v1/groups/:id`
- `PUT /api/v1/groups/:id`
- `DELETE /api/v1/groups/:id`
- `POST /api/v1/groups/:id/members`
- `DELETE /api/v1/groups/:id/members`

### Messages

- `POST /api/v1/messages/broadcast` - admin only
- `POST /api/v1/messages/selective` - admin only
- `GET /api/v1/messages/group/:groupId` - admin only
- `GET /api/v1/messages/user/messages`
- `GET /api/v1/messages/:id/delivery-status` - admin only
- `PUT /api/v1/messages/:id/read`

### Notifications

- `GET /api/v1/notifications`
- `PUT /api/v1/notifications/:id/read`
- `DELETE /api/v1/notifications/:id`

## Deployment

For hosted deployment:

1. Create a MongoDB Atlas database.
2. Set backend environment variables on the hosting provider.
3. Set `FRONTEND_URL` to the deployed frontend URL.
4. Set frontend `REACT_APP_API_URL` and `REACT_APP_SOCKET_URL` to the deployed backend URL.
5. Run backend with `npm start`.
6. Build frontend with `npm run build`.

For Docker:

```bash
docker compose up --build
```
