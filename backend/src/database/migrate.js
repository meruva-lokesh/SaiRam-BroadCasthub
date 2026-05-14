require('dotenv').config();
const connectDB = require('../config/database');
const User = require('../models/User');
const Group = require('../models/Group');
const Message = require('../models/Message');
const Notification = require('../models/Notification');
const AccessRequest = require('../models/AccessRequest');

const runMigrations = async () => {
  try {
    await connectDB();

    console.log('Starting MongoDB migrations...\n');

    console.log('Creating User indexes...');
    await User.collection.createIndex({ email: 1 }, { unique: true });
    await User.collection.createIndex({ role: 1 });
    await User.collection.createIndex({ status: 1 });
    console.log('User indexes created\n');

    console.log('Creating Group indexes...');
    await Group.collection.createIndex({ admin_id: 1 });
    await Group.collection.createIndex({ deleted_at: 1 });
    await Group.collection.createIndex({ createdAt: -1 });
    console.log('Group indexes created\n');

    console.log('Creating Message indexes...');
    await Message.collection.createIndex({ group_id: 1 });
    await Message.collection.createIndex({ admin_id: 1 });
    await Message.collection.createIndex({ createdAt: -1 });
    await Message.collection.createIndex({ 'recipients.recipient_id': 1 });
    await Message.collection.createIndex({ 'recipients.status': 1 });
    console.log('Message indexes created\n');

    console.log('Creating Notification indexes...');
    await Notification.collection.createIndex({ user_id: 1 });
    await Notification.collection.createIndex({ createdAt: -1 });
    await Notification.collection.createIndex({ status: 1 });
    console.log('Notification indexes created\n');

    console.log('Creating AccessRequest indexes...');
    await AccessRequest.collection.createIndex({ user_id: 1 });
    await AccessRequest.collection.createIndex({ status: 1 });
    await AccessRequest.collection.createIndex({ createdAt: -1 });
    console.log('AccessRequest indexes created\n');

    console.log('All migrations completed successfully!');
    console.log('MongoDB collections and indexes are ready.\n');
  } catch (error) {
    console.error('Migration failed:', error.message);
    process.exit(1);
  }
};

if (require.main === module) {
  runMigrations()
    .then(() => {
      process.exit(0);
    })
    .catch((error) => {
      console.error('Migration error:', error);
      process.exit(1);
    });
}

module.exports = runMigrations;
