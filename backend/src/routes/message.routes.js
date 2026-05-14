const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const crypto = require('crypto');
const MessageController = require('../controllers/messageController');
const { authenticate, authorize } = require('../middleware/auth');

// ── Multer file upload configuration ──────────────────────────────────
const ALLOWED_TYPES = [
  'image/jpeg', 'image/png', 'image/gif', 'image/webp',
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'text/plain',
  'video/mp4',
  'audio/mpeg', 'audio/mp3'
];

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../../uploads');
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const unique = crypto.randomBytes(8).toString('hex');
    const ext = path.extname(file.originalname);
    cb(null, `${unique}${ext}`);
  }
});

const upload = multer({
  storage,
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE || '10485760', 10) // 10 MB default
  },
  fileFilter: (req, file, cb) => {
    if (ALLOWED_TYPES.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error(`File type "${file.mimetype}" is not allowed`));
    }
  }
});

// ── Routes ─────────────────────────────────────────────────────────────
router.use(authenticate);

// Admin-only broadcast/selective shortcuts
router.post('/broadcast', authorize('admin'), MessageController.sendBroadcast);
router.post('/selective', authorize('admin'), MessageController.sendSelective);

// Send message (with optional file upload)
router.post('/group/:groupId/send', upload.single('file'), MessageController.sendGroupMessage);

// Get messages
router.get('/group/:groupId', MessageController.getGroupMessages);
router.get('/user/messages', MessageController.getUserMessages);

// Delete message
router.delete('/:id', MessageController.deleteMessage);

// Delivery / read tracking
router.get('/:id/delivery-status', authorize('admin'), MessageController.getDeliveryStatus);
router.put('/:id/read', MessageController.markAsRead);

module.exports = router;
