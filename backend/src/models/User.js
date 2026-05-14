const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },
    phone: {
      type: String,
      default: null
    },
    password_hash: {
      type: String,
      required: true
    },
    first_name: {
      type: String,
      required: true
    },
    last_name: {
      type: String,
      required: true
    },
    role: {
      type: String,
      enum: ['admin', 'user'],
      default: 'user'
    },
    // 'pending' = waiting for admin approval (new user default)
    // 'active'  = approved and can access the platform
    // 'inactive' / 'suspended' = disabled by admin
    status: {
      type: String,
      enum: ['pending', 'active', 'inactive', 'suspended'],
      default: 'active' // admins are active immediately; users use 'pending'
    },
    avatar_url: {
      type: String,
      default: null
    },
    // ── Forgot-password OTP ──────────────────────────────────
    otp: {
      type: String,
      default: null
    },
    otp_expires_at: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true
  }
);

const User = mongoose.model('User', userSchema);

module.exports = User;
