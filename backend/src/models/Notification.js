const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema(
  {
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    message_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Message',
      default: null
    },
    type: {
      type: String,
      enum: ['in_app', 'email', 'push'],
      default: 'in_app'
    },
    title: {
      type: String,
      default: null
    },
    body: {
      type: String,
      required: true
    },
    status: {
      type: String,
      enum: ['sent', 'read', 'deleted'],
      default: 'sent'
    },
    sent_at: {
      type: Date,
      default: Date.now
    }
  },
  {
    timestamps: true
  }
);

const Notification = mongoose.model('Notification', notificationSchema);

module.exports = Notification;
