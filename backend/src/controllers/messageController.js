const Message = require('../models/Message');
const Group = require('../models/Group');
const Notification = require('../models/Notification');
const User = require('../models/User');
const emailService = require('../config/emailService');

class MessageController {
  // ─── Helpers ──────────────────────────────────────────────────────────
  static normalizeId(value) {
    if (!value) return null;
    if (typeof value === 'string') return value;
    if (typeof value === 'object') {
      if (value._id) return value._id.toString();
      if (typeof value.toString === 'function') {
        const normalized = value.toString();
        return normalized === '[object Object]' ? null : normalized;
      }
    }
    return null;
  }

  static uniqueUserIds(ids) {
    return [...new Set(ids.map((id) => MessageController.normalizeId(id)).filter(Boolean))];
  }

  static async getAccessibleGroup(groupId, user) {
    const query = { _id: groupId, deleted_at: null };
    if (user.role === 'admin') {
      query.admin_id = user.id;
    } else {
      query.members = user.id;
    }
    return Group.findOne(query)
      .populate('admin_id', 'email first_name last_name avatar_url role')
      .populate('members', 'email first_name last_name avatar_url role');
  }

  static isVisibleToUser(message, userId, adminId) {
    // Soft-deleted messages are never visible
    if (message.deleted_at) return false;

    const normalizedUserId = MessageController.normalizeId(userId);
    const normalizedAdminId = MessageController.normalizeId(adminId);
    const senderId = MessageController.normalizeId(message.sender_id || message.admin_id);
    const recipientIds = (message.recipients || []).map((r) =>
      MessageController.normalizeId(r.recipient_id)
    );

    if (message.visibility === 'group') return true;

    return (
      senderId === normalizedUserId ||
      normalizedAdminId === normalizedUserId ||
      recipientIds.includes(normalizedUserId)
    );
  }

  static buildRecipients(group, senderId, visibility, explicitRecipientIds = []) {
    const groupMemberIds = MessageController.uniqueUserIds(
      group.members.map((m) => m._id || m)
    );
    const adminId = MessageController.normalizeId(group.admin_id);
    const normalizedSenderId = MessageController.normalizeId(senderId);

    if (visibility === 'private') {
      return MessageController.uniqueUserIds(explicitRecipientIds)
        .filter((recipientId) => recipientId !== normalizedSenderId)
        .map((recipientId) => ({
          recipient_id: recipientId,
          status: 'delivered',
          delivered_at: new Date()
        }));
    }

    const visibleRecipientIds = [...groupMemberIds, adminId].filter(
      (recipientId) => recipientId && recipientId !== normalizedSenderId
    );

    return MessageController.uniqueUserIds(visibleRecipientIds).map((recipientId) => ({
      recipient_id: recipientId,
      status: 'delivered',
      delivered_at: new Date()
    }));
  }

  static async notifyRecipients(req, message, recipientIds, sender) {
    if (recipientIds.length === 0) return [];

    const groupName = message.group_id?.name || 'your group';
    const title =
      message.visibility === 'private'
        ? `Private message from ${sender.first_name}`
        : `New message in ${groupName}`;

    const notifications = await Notification.insertMany(
      recipientIds.map((recipientId) => ({
        user_id: recipientId,
        message_id: message._id,
        type: 'in_app',
        title,
        body: message.content || (message.file_name ? `[File: ${message.file_name}]` : ''),
        status: 'sent',
        sent_at: new Date()
      }))
    );

    const io = req.app.get('io');
    if (io) {
      recipientIds.forEach((recipientId) => {
        io.to(`user-${recipientId}`).emit('new-message', {
          message,
          notification: notifications.find(
            (n) => n.user_id.toString() === recipientId.toString()
          )
        });
      });
    }

    // Send email notifications to each recipient (async, non-blocking)
    try {
      const senderName = sender
        ? `${sender.first_name} ${sender.last_name}`
        : 'Someone';
      const preview = message.content
        ? message.content.substring(0, 200)
        : message.file_name
        ? `[File: ${message.file_name}]`
        : 'New message';

      const recipientUsers = await User.find(
        { _id: { $in: recipientIds }, status: 'active' },
        'email first_name'
      );

      for (const rUser of recipientUsers) {
        emailService.sendGroupMessageNotification(
          rUser.email,
          rUser.first_name,
          senderName,
          groupName,
          preview
        );
      }
    } catch (emailError) {
      console.error('[MessageController] Email notification error:', emailError.message);
    }

    return notifications;
  }

  static async populateMessage(message) {
    await message.populate('admin_id', 'email first_name last_name avatar_url role');
    await message.populate('sender_id', 'email first_name last_name avatar_url role');
    await message.populate('group_id', 'name description admin_id members');
    await message.populate('recipients.recipient_id', 'email first_name last_name avatar_url role');
    await message.populate('parent_message_id', 'content visibility sender_id createdAt');
    return message;
  }

  // ─── Send Group Message ───────────────────────────────────────────────
  static async sendGroupMessage(req, res) {
    try {
      const { groupId } = req.params;
      const {
        content = '',
        visibility = 'group',
        recipient_id = null,
        parent_message_id = null
      } = req.body;

      // Require content OR a file upload
      if (!content?.trim() && !req.file) {
        return res.status(400).json({ message: 'Message content or file is required' });
      }

      const group = await MessageController.getAccessibleGroup(groupId, req.user);
      if (!group) {
        return res.status(404).json({ message: 'Group not found' });
      }

      let effectiveVisibility = visibility;
      let recipientIds = [];
      let type = 'broadcast';
      let parentMessage = null;
      const adminId = MessageController.normalizeId(group.admin_id);
      const memberIds = MessageController.uniqueUserIds(
        group.members.map((m) => m._id || m)
      );

      if (parent_message_id) {
        parentMessage = await Message.findById(parent_message_id)
          .populate('sender_id', 'first_name last_name role')
          .populate('recipients.recipient_id', 'first_name last_name role');

        if (
          !parentMessage ||
          MessageController.normalizeId(parentMessage.group_id) !== groupId
        ) {
          return res.status(404).json({ message: 'Reply target not found' });
        }
      }

      if (req.user.role === 'admin') {
        if (visibility === 'private') {
          if (!recipient_id || !memberIds.includes(recipient_id)) {
            return res
              .status(400)
              .json({ message: 'Select a valid member to mention privately' });
          }
          recipientIds = [recipient_id];
          type = parent_message_id ? 'reply' : 'selective';
        } else {
          recipientIds = memberIds;
          type = parent_message_id ? 'reply' : 'broadcast';
        }
      } else {
        // ── Regular user: ALL messages go to admin only (private) ──────
        // Users cannot send to the whole group; they can only message the admin.
        effectiveVisibility = 'private';
        recipientIds = [adminId];
        type = parent_message_id ? 'reply' : 'selective';
      }

      const recipients = MessageController.buildRecipients(
        group,
        req.user.id,
        effectiveVisibility,
        recipientIds
      );

      // Build file attachment data if a file was uploaded
      let fileData = {};
      if (req.file) {
        fileData = {
          file_url: `/uploads/${req.file.filename}`,
          file_name: req.file.originalname,
          file_type: req.file.mimetype,
          file_size: req.file.size
        };
      }

      const message = await Message.create({
        admin_id: adminId,
        sender_id: req.user.id,
        group_id: groupId,
        parent_message_id,
        content: content.trim(),
        recipients,
        visibility: effectiveVisibility,
        type,
        status: 'sent',
        sent_at: new Date(),
        ...fileData
      });

      await MessageController.populateMessage(message);

      const recipientUserIds = recipients
        .map((r) => MessageController.normalizeId(r.recipient_id))
        .filter(Boolean);
      await MessageController.notifyRecipients(req, message, recipientUserIds, message.sender_id);

      res.status(201).json({ message: 'Message sent successfully', data: message });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }

  // ─── Get Group Messages ───────────────────────────────────────────────
  static async getGroupMessages(req, res) {
    try {
      const { groupId } = req.params;
      const { limit = 100, offset = 0 } = req.query;

      const group = await MessageController.getAccessibleGroup(groupId, req.user);
      if (!group) {
        return res.status(404).json({ message: 'Group not found' });
      }

      const messages = await Message.find({ group_id: groupId })
        .populate('admin_id', 'email first_name last_name avatar_url role')
        .populate('sender_id', 'email first_name last_name avatar_url role')
        .populate('group_id', 'name description admin_id members')
        .populate('recipients.recipient_id', 'email first_name last_name avatar_url role')
        .populate('parent_message_id', 'content visibility sender_id createdAt')
        .sort({ createdAt: 1 })
        .limit(parseInt(limit, 10))
        .skip(parseInt(offset, 10));

      // Filter: hide soft-deleted messages and messages not visible to user
      const visibleMessages = messages.filter(
        (message) =>
          !message.deleted_at &&
          MessageController.isVisibleToUser(
            message,
            req.user.id,
            group.admin_id._id || group.admin_id
          )
      );

      res.status(200).json({ messages: visibleMessages, group });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }

  // ─── Get User Messages ────────────────────────────────────────────────
  static async getUserMessages(req, res) {
    try {
      const { limit = 100, offset = 0 } = req.query;

      const groupQuery =
        req.user.role === 'admin'
          ? { admin_id: req.user.id, deleted_at: null }
          : { members: req.user.id, deleted_at: null };

      const groups = await Group.find(groupQuery, '_id admin_id');
      const groupIds = groups.map((g) => g._id);
      const adminIdsByGroup = new Map(
        groups.map((g) => [
          MessageController.normalizeId(g._id),
          MessageController.normalizeId(g.admin_id)
        ])
      );

      const messages = await Message.find({
        group_id: { $in: groupIds },
        deleted_at: null
      })
        .populate('admin_id', 'email first_name last_name avatar_url role')
        .populate('sender_id', 'email first_name last_name avatar_url role')
        .populate('group_id', 'name description admin_id members')
        .populate('recipients.recipient_id', 'email first_name last_name avatar_url role')
        .populate('parent_message_id', 'content visibility sender_id createdAt')
        .sort({ createdAt: -1 })
        .limit(parseInt(limit, 10))
        .skip(parseInt(offset, 10));

      const visibleMessages = messages.filter((message) =>
        MessageController.isVisibleToUser(
          message,
          req.user.id,
          adminIdsByGroup.get(MessageController.normalizeId(message.group_id)) || req.user.id
        )
      );

      res.status(200).json({ messages: visibleMessages });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }

  // ─── Delete Message (soft delete) ────────────────────────────────────
  static async deleteMessage(req, res) {
    try {
      const message = await Message.findById(req.params.id);
      if (!message || message.deleted_at) {
        return res.status(404).json({ message: 'Message not found' });
      }

      const senderId = MessageController.normalizeId(message.sender_id);
      const isAdmin = req.user.role === 'admin';
      const isOwner = senderId === req.user.id;

      if (!isAdmin && !isOwner) {
        return res.status(403).json({ message: 'You can only delete your own messages' });
      }

      message.deleted_at = new Date();
      message.deleted_by = req.user.id;
      await message.save();

      // Notify all group members via socket that message was deleted
      const io = req.app.get('io');
      if (io) {
        io.to(`group-${message.group_id}`).emit('message-deleted', {
          messageId: message._id,
          groupId: message.group_id
        });
      }

      res.status(200).json({ message: 'Message deleted successfully' });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }

  // ─── Get Delivery Status ──────────────────────────────────────────────
  static async getDeliveryStatus(req, res) {
    try {
      const message = await Message.findById(req.params.id);
      if (!message) {
        return res.status(404).json({ message: 'Message not found' });
      }

      const group = await Group.findOne({
        _id: message.group_id,
        admin_id: req.user.id,
        deleted_at: null
      });

      if (!group) {
        return res.status(404).json({ message: 'Message not found' });
      }

      const statusCounts = { pending: 0, delivered: 0, read: 0 };
      message.recipients.forEach((r) => {
        statusCounts[r.status] += 1;
      });

      res.status(200).json({
        deliveryStatus: [
          { status: 'pending', count: statusCounts.pending },
          { status: 'delivered', count: statusCounts.delivered },
          { status: 'read', count: statusCounts.read }
        ]
      });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }

  // ─── Mark As Read ─────────────────────────────────────────────────────
  static async markAsRead(req, res) {
    try {
      const message = await Message.findById(req.params.id);
      if (!message) {
        // Non-critical — just return 200 so mobile doesn't spam errors
        return res.status(200).json({ message: 'OK' });
      }

      const recipientIndex = message.recipients.findIndex(
        (r) => r.recipient_id?.toString() === req.user.id
      );

      // If user is not a listed recipient (e.g. reading a group-broadcast),
      // silently succeed — no error needed
      if (recipientIndex === -1) {
        return res.status(200).json({ message: 'OK' });
      }

      if (message.recipients[recipientIndex].status !== 'read') {
        message.recipients[recipientIndex].status = 'read';
        message.recipients[recipientIndex].read_at = new Date();
        await message.save();
      }

      await Notification.updateMany(
        { user_id: req.user.id, message_id: message._id },
        { status: 'read' }
      );

      res.status(200).json({ data: message });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }

  // ─── Convenience wrappers ─────────────────────────────────────────────
  static async sendBroadcast(req, res) {
    req.body.visibility = 'group';
    return MessageController.sendGroupMessage(req, res);
  }

  static async sendSelective(req, res) {
    req.body.visibility = 'private';
    req.body.recipient_id = req.body.recipient_ids?.[0] || null;
    return MessageController.sendGroupMessage(req, res);
  }

  static async getMessages(req, res) {
    return MessageController.getGroupMessages(req, res);
  }
}

module.exports = MessageController;
