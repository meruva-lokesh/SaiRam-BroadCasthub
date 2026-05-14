const User = require('../models/User');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const emailService = require('../config/emailService');

class AuthController {
  // ─── Admin Registration ───────────────────────────────────────────────
  static async registerAdmin(req, res) {
    try {
      const { email, password, first_name, last_name, phone, registration_code } = req.body;

      const existingAdmin = await User.findOne({ role: 'admin' });
      const requiredCode = process.env.ADMIN_REGISTRATION_CODE;
      if (existingAdmin && (!requiredCode || registration_code !== requiredCode)) {
        return res.status(403).json({ message: 'Admin registration is restricted' });
      }

      const existingUser = await User.findOne({ email: email.toLowerCase() });
      if (existingUser) {
        return res.status(400).json({ message: 'User already exists' });
      }

      const hashedPassword = await bcrypt.hash(password, 10);

      const user = await User.create({
        email: email.toLowerCase(),
        password_hash: hashedPassword,
        first_name,
        last_name,
        phone,
        role: 'admin',
        status: 'active' // admins are always active immediately
      });

      const userObj = user.toObject();
      delete userObj.password_hash;
      delete userObj.otp;
      delete userObj.otp_expires_at;

      const token = jwt.sign(
        { id: user._id, email: user.email, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRE || '7d' }
      );

      res.status(201).json({ message: 'Admin registered successfully', user: userObj, token });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }

  // ─── User Registration (with approval gate) ───────────────────────────
  static async registerUser(req, res) {
    try {
      const { email, password, first_name, last_name, phone } = req.body;

      const existingUser = await User.findOne({ email: email.toLowerCase() });
      if (existingUser) {
        return res.status(400).json({ message: 'User already exists' });
      }

      const hashedPassword = await bcrypt.hash(password, 10);

      // New users are 'pending' until an admin approves them
      const user = await User.create({
        email: email.toLowerCase(),
        password_hash: hashedPassword,
        first_name,
        last_name,
        phone,
        role: 'user',
        status: 'pending'
      });

      // Notify all admins about the new signup (email + in-app via socket)
      const admins = await User.find({ role: 'admin', status: 'active' }, 'email first_name _id');
      for (const admin of admins) {
        // Fire-and-forget email notification to admin
        emailService.sendSignupNotificationToAdmin(admin.email, { first_name, last_name, email: email.toLowerCase() });
      }

      // DO NOT issue a JWT — user must wait for approval
      res.status(201).json({
        message: 'Account created! Your account is pending admin approval. You will receive an email once approved.',
        pending: true
      });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }

  // ─── Login ────────────────────────────────────────────────────────────
  static async login(req, res) {
    try {
      const { email, password } = req.body;

      const user = await User.findOne({ email: email.toLowerCase() });
      if (!user) {
        return res.status(401).json({ message: 'Invalid credentials' });
      }

      const isPasswordValid = await bcrypt.compare(password, user.password_hash);
      if (!isPasswordValid) {
        return res.status(401).json({ message: 'Invalid credentials' });
      }

      // Block pending users from logging in
      if (user.status === 'pending') {
        return res.status(403).json({
          message: 'Your account is pending admin approval. You will be notified by email once approved.',
          pending: true
        });
      }

      // Block suspended/inactive users
      if (user.status !== 'active') {
        return res.status(403).json({ message: 'Your account has been suspended. Please contact admin.' });
      }

      const userObj = user.toObject();
      delete userObj.password_hash;
      delete userObj.otp;
      delete userObj.otp_expires_at;

      const token = jwt.sign(
        { id: user._id, email: user.email, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRE || '7d' }
      );

      res.status(200).json({ message: 'Login successful', user: userObj, token });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }

  // ─── Forgot Password — Step 1: Request OTP ───────────────────────────
  static async forgotPassword(req, res) {
    try {
      const { email } = req.body;
      if (!email) {
        return res.status(400).json({ message: 'Email is required' });
      }

      const user = await User.findOne({ email: email.toLowerCase() });
      // Always return success to avoid email enumeration
      if (!user) {
        return res.status(200).json({ message: 'If this email exists, an OTP has been sent.' });
      }

      // Generate 6-digit OTP
      const otp = crypto.randomInt(100000, 999999).toString();
      const expiry = parseInt(process.env.OTP_EXPIRE_MINUTES || '10', 10);
      user.otp = await bcrypt.hash(otp, 8); // store hashed OTP
      user.otp_expires_at = new Date(Date.now() + expiry * 60 * 1000);
      await user.save();

      await emailService.sendOTPEmail(user.email, user.first_name, otp);

      res.status(200).json({ message: 'If this email exists, an OTP has been sent.' });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }

  // ─── Forgot Password — Step 2: Verify OTP ────────────────────────────
  static async verifyOTP(req, res) {
    try {
      const { email, otp } = req.body;
      if (!email || !otp) {
        return res.status(400).json({ message: 'Email and OTP are required' });
      }

      const user = await User.findOne({ email: email.toLowerCase() });
      if (!user || !user.otp || !user.otp_expires_at) {
        return res.status(400).json({ message: 'Invalid or expired OTP' });
      }

      if (new Date() > user.otp_expires_at) {
        return res.status(400).json({ message: 'OTP has expired. Please request a new one.' });
      }

      const isValid = await bcrypt.compare(otp, user.otp);
      if (!isValid) {
        return res.status(400).json({ message: 'Invalid OTP' });
      }

      // Issue a short-lived reset token
      const resetToken = jwt.sign(
        { id: user._id, purpose: 'password_reset' },
        process.env.JWT_SECRET,
        { expiresIn: '15m' }
      );

      res.status(200).json({ message: 'OTP verified', resetToken });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }

  // ─── Forgot Password — Step 3: Reset Password ────────────────────────
  static async resetPassword(req, res) {
    try {
      const { resetToken, newPassword } = req.body;
      if (!resetToken || !newPassword) {
        return res.status(400).json({ message: 'Reset token and new password are required' });
      }

      let decoded;
      try {
        decoded = jwt.verify(resetToken, process.env.JWT_SECRET);
      } catch {
        return res.status(400).json({ message: 'Invalid or expired reset token' });
      }

      if (decoded.purpose !== 'password_reset') {
        return res.status(400).json({ message: 'Invalid reset token' });
      }

      if (newPassword.length < 6) {
        return res.status(400).json({ message: 'Password must be at least 6 characters' });
      }

      const user = await User.findById(decoded.id);
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }

      user.password_hash = await bcrypt.hash(newPassword, 10);
      user.otp = null;
      user.otp_expires_at = null;
      await user.save();

      await emailService.sendPasswordChangedEmail(user.email, user.first_name);

      res.status(200).json({ message: 'Password reset successfully. You can now log in.' });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }

  // ─── Admin: Approve a Pending User ───────────────────────────────────
  static async approveUser(req, res) {
    try {
      const { userId } = req.params;

      const user = await User.findById(userId);
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }

      if (user.status === 'active') {
        return res.status(400).json({ message: 'User is already active' });
      }

      user.status = 'active';
      await user.save();

      const userObj = user.toObject();
      delete userObj.password_hash;
      delete userObj.otp;
      delete userObj.otp_expires_at;

      // Send approval email
      await emailService.sendApprovalEmail(user.email, user.first_name);

      // Emit socket event so user gets realtime notification if connected
      const io = req.app.get('io');
      if (io) {
        io.to(`user-${user._id}`).emit('account-approved', {
          message: 'Your account has been approved!'
        });
      }

      res.status(200).json({
        message: `${user.first_name} ${user.last_name} approved successfully`,
        user: userObj
      });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }

  // ─── Get Profile ──────────────────────────────────────────────────────
  static async getProfile(req, res) {
    try {
      const user = await User.findById(req.user.id);
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }
      const userObj = user.toObject();
      delete userObj.password_hash;
      delete userObj.otp;
      delete userObj.otp_expires_at;
      res.status(200).json({ user: userObj });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }

  // ─── Update Profile ───────────────────────────────────────────────────
  static async updateProfile(req, res) {
    try {
      const { first_name, last_name, avatar_url } = req.body;
      const user = await User.findByIdAndUpdate(
        req.user.id,
        { first_name, last_name, avatar_url },
        { new: true }
      );
      const userObj = user.toObject();
      delete userObj.password_hash;
      delete userObj.otp;
      delete userObj.otp_expires_at;
      res.status(200).json({ message: 'Profile updated successfully', user: userObj });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }

  // ─── Get All Active Users (admin) ─────────────────────────────────────
  static async getAllUsers(req, res) {
    try {
      const users = await User.find(
        { status: 'active', role: 'user' },
        '_id email first_name last_name avatar_url role status createdAt'
      ).sort({ createdAt: -1 });
      res.status(200).json({ users });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }

  // ─── Get All Pending Users (admin) ───────────────────────────────────
  static async getPendingUsers(req, res) {
    try {
      const users = await User.find(
        { status: 'pending', role: 'user' },
        '_id email first_name last_name avatar_url role status createdAt'
      ).sort({ createdAt: -1 });
      res.status(200).json({ users });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }
}

module.exports = AuthController;
