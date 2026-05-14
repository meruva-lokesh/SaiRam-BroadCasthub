# Database Schema Setup

This file documents the database tables and their structure.

## Tables

### 1. users
Stores all user accounts

```sql
CREATE TABLE users (
  id UUID PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  phone VARCHAR(20),
  password_hash VARCHAR(255) NOT NULL,
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  avatar_url TEXT,
  role VARCHAR(50) DEFAULT 'user',  -- 'admin' or 'user'
  status VARCHAR(50) DEFAULT 'active',  -- 'active', 'inactive', 'suspended'
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  deleted_at TIMESTAMP
);
```

### 2. groups
Stores group definitions

```sql
CREATE TABLE groups (
  id UUID PRIMARY KEY,
  admin_id UUID NOT NULL REFERENCES users(id),
  name VARCHAR(255) NOT NULL,
  description TEXT,
  image_url TEXT,
  type VARCHAR(50) DEFAULT 'private',  -- 'public' or 'private'
  member_count INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  deleted_at TIMESTAMP
);
```

### 3. group_members
Tracks group membership

```sql
CREATE TABLE group_members (
  id UUID PRIMARY KEY,
  group_id UUID NOT NULL REFERENCES groups(id),
  user_id UUID NOT NULL REFERENCES users(id),
  role VARCHAR(50) DEFAULT 'member',  -- 'member' or 'moderator'
  joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  left_at TIMESTAMP,
  UNIQUE (group_id, user_id)
);
```

### 4. messages
Stores messages

```sql
CREATE TABLE messages (
  id UUID PRIMARY KEY,
  admin_id UUID NOT NULL REFERENCES users(id),
  group_id UUID NOT NULL REFERENCES groups(id),
  content TEXT NOT NULL,
  status VARCHAR(50) DEFAULT 'sent',  -- 'draft', 'scheduled', 'sent'
  scheduled_at TIMESTAMP,
  broadcast_id VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  sent_at TIMESTAMP,
  deleted_at TIMESTAMP
);
```

### 5. message_recipients
Tracks message delivery

```sql
CREATE TABLE message_recipients (
  id UUID PRIMARY KEY,
  message_id UUID NOT NULL REFERENCES messages(id),
  recipient_id UUID NOT NULL REFERENCES users(id),
  status VARCHAR(50) DEFAULT 'pending',  -- 'pending', 'delivered', 'read'
  delivered_at TIMESTAMP,
  read_at TIMESTAMP,
  delivery_attempts INT DEFAULT 0,
  UNIQUE (message_id, recipient_id)
);
```

### 6. notifications
Stores user notifications

```sql
CREATE TABLE notifications (
  id UUID PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES users(id),
  message_id UUID REFERENCES messages(id),
  type VARCHAR(50) DEFAULT 'in_app',  -- 'in_app', 'push', 'email'
  status VARCHAR(50) DEFAULT 'sent',  -- 'sent', 'delivered', 'failed'
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  sent_at TIMESTAMP
);
```

## Indexes

For performance optimization:

```sql
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_groups_admin_id ON groups(admin_id);
CREATE INDEX idx_groups_created_at ON groups(created_at);
CREATE INDEX idx_group_members_group_id ON group_members(group_id);
CREATE INDEX idx_group_members_user_id ON group_members(user_id);
CREATE INDEX idx_messages_group_id ON messages(group_id);
CREATE INDEX idx_messages_admin_id ON messages(admin_id);
CREATE INDEX idx_messages_created_at ON messages(created_at);
CREATE INDEX idx_message_recipients_message_id ON message_recipients(message_id);
CREATE INDEX idx_message_recipients_recipient_id ON message_recipients(recipient_id);
CREATE INDEX idx_message_recipients_status ON message_recipients(status);
CREATE INDEX idx_notifications_user_id ON notifications(user_id);
CREATE INDEX idx_notifications_created_at ON notifications(created_at);
```

## Demo Data

After running migrations, you can seed demo data:

```sql
-- Insert demo users
INSERT INTO users (id, email, password_hash, first_name, last_name, role)
VALUES 
  ('550e8400-e29b-41d4-a716-446655440000', 'admin@example.com', '$2a$10$...', 'Admin', 'User', 'admin'),
  ('550e8400-e29b-41d4-a716-446655440001', 'user@example.com', '$2a$10$...', 'John', 'Doe', 'user');

-- Insert demo group
INSERT INTO groups (id, admin_id, name, description)
VALUES ('550e8400-e29b-41d4-a716-446655440002', '550e8400-e29b-41d4-a716-446655440000', 'Demo Group', 'This is a demo group');
```

---

**See backend/src/database/migrate.js for full migration script.**
