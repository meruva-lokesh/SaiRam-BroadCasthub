# Broadcast Platform Backend

Express + MongoDB API for the broadcast communication platform.

## Setup

```bash
cd backend
npm install
cp .env.example .env
npm run migrate
npm run seed
npm run dev
```

Set these values in `.env` before starting:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-url>/<database-name>?retryWrites=true&w=majority
JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRE=7d
ADMIN_REGISTRATION_CODE=replace_with_private_admin_code
FRONTEND_URL=http://localhost:3000
```

Never commit real MongoDB credentials or JWT secrets. If a real connection string was ever shared, rotate that MongoDB user password and generate a new JWT secret.

## Scripts

- `npm run dev` - start with nodemon
- `npm start` - production start
- `npm run migrate` - create MongoDB indexes
- `npm run seed` - create demo admin/user accounts

## Demo Accounts

- Admin: `admin@example.com` / `password123`
- User: `user@example.com` / `password123`

## API

All protected routes require `Authorization: Bearer <token>`.

### Auth

- `POST /api/v1/auth/admin/register`
- `POST /api/v1/auth/user/register`
- `POST /api/v1/auth/login`
- `GET /api/v1/auth/profile`
- `PUT /api/v1/auth/profile`
- `GET /api/v1/auth/users` - admin only

### Groups

Admin only. Groups are always scoped to the authenticated admin.

- `POST /api/v1/groups`
- `GET /api/v1/groups`
- `GET /api/v1/groups/:id`
- `PUT /api/v1/groups/:id`
- `DELETE /api/v1/groups/:id`
- `GET /api/v1/groups/:id/members`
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
