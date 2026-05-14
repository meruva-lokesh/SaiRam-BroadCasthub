const express = require('express');
const router = express.Router();
const AuthController = require('../controllers/authController');
const { authenticate, authorize } = require('../middleware/auth');

// ── Public routes ──────────────────────────────────────────────────────
router.post('/admin/register', AuthController.registerAdmin);
router.post('/user/register', AuthController.registerUser);
router.post('/login', AuthController.login);

// Forgot password / OTP flow
router.post('/forgot-password', AuthController.forgotPassword);
router.post('/verify-otp', AuthController.verifyOTP);
router.post('/reset-password', AuthController.resetPassword);

// ── Protected routes ───────────────────────────────────────────────────
router.get('/profile', authenticate, AuthController.getProfile);
router.put('/profile', authenticate, AuthController.updateProfile);

// Active users list (admin only)
router.get('/users', authenticate, authorize('admin'), AuthController.getAllUsers);

// Pending users management (admin only)
router.get('/users/pending', authenticate, authorize('admin'), AuthController.getPendingUsers);
router.put('/users/:userId/approve', authenticate, authorize('admin'), AuthController.approveUser);

module.exports = router;
