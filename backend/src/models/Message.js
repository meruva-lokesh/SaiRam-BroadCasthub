const mongoose = require('mongoose');

const messageRecipientSchema = new mongoose.Schema(
  {
    recipient_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    status: {
      type: String,
      enum: ['pending', 'delivered', 'read'],
      default: 'pending'
    },
    read_at: {
      type: Date,
      default: null
    },
    delivered_at: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true
  }
);

const messageSchema = new mongoose.Schema(
  {
    admin_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    sender_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    group_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Group',
      required: true
    },
    parent_message_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Message',
      default: null
    },
    content: {
      type: String,
      default: ''
    },
    recipients: [messageRecipientSchema],
    visibility: {
      type: String,
      enum: ['group', 'private'],
      default: 'group'
    },
    type: {
      type: String,
      enum: ['broadcast', 'selective', 'reply'],
      default: 'broadcast'
    },
    status: {
      type: String,
      enum: ['draft', 'sent', 'failed'],
      default: 'sent'
    },
    sent_at: {
      type: Date,
      default: null
    },
    // ── Soft delete ──────────────────────────────────────────
    deleted_at: {
      type: Date,
      default: null
    },
    deleted_by: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },
    // ── File attachments ─────────────────────────────────────
    file_url: {
      type: String,
      default: null
    },
    file_name: {
      type: String,
      default: null
    },
    file_type: {
      type: String,
      default: null
    },
    file_size: {
      type: Number,
      default: null
    }
  },
  {
    timestamps: true
  }
);

const Message = mongoose.model('Message', messageSchema);

module.exports = Message;
