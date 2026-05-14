require('dotenv').config();
const bcrypt = require('bcryptjs');
const connectDB = require('../config/database');
const User = require('../models/User');

const seedAdmin = async () => {
  try {
    await connectDB();
    
    console.log('🌱 Starting Demo Seed...\n');

    // Check if admin already exists
    const existingAdmin = await User.findOne({ role: 'admin', email: 'admin@example.com' });
    const existingUser = await User.findOne({ role: 'user', email: 'user@example.com' });
    
    if (existingAdmin && existingUser) {
      console.log('⚠️  Demo users already exist');
      console.log('✅ Seed completed. No changes made.\n');
      process.exit(0);
    }

    // Hash password
    const passwordHash = await bcrypt.hash('password123', 10);

    if (!existingAdmin) {
      await User.create({
        email: 'admin@example.com',
        password_hash: passwordHash,
        first_name: 'Admin',
        last_name: 'User',
        role: 'admin',
        status: 'active',
        phone: null,
        avatar_url: null,
      });
    }

    if (!existingUser) {
      await User.create({
        email: 'user@example.com',
        password_hash: passwordHash,
        first_name: 'Demo',
        last_name: 'User',
        role: 'user',
        status: 'active',
        phone: null,
        avatar_url: null,
      });
    }

    console.log('✅ Demo Users Ready!\n');
    console.log('📋 Admin Details:');
    console.log('   Email: admin@example.com');
    console.log('   Password: password123');
    console.log('   Role: admin');
    console.log('   Status: active\n');
    console.log('📋 User Details:');
    console.log('   Email: user@example.com');
    console.log('   Password: password123');
    console.log('   Role: user');
    console.log('   Status: active\n');
    console.log('💡 Tip: Change the password after first login!\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Admin Seed failed:', error.message);
    process.exit(1);
  }
};

// Run seed
seedAdmin();
