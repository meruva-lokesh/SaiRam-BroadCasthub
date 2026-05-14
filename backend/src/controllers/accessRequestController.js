const AccessRequest = require('../models/AccessRequest');
const Group = require('../models/Group');
const Notification = require('../models/Notification');
const User = require('../models/User');
const emailService = require('../config/emailService');

class AccessRequestController {
  static async createRequest(req, res) {
    try {
      if (req.user.role !== 'user') {
        return res.status(403).json({ message: 'Only users can request group access' });
      }

      const existingPendingRequest = await AccessRequest.findOne({
        user_id: req.user.id,
        status: 'pending'
      });

      if (existingPendingRequest) {
        return res.status(400).json({ message: 'You already have a pending request' });
      }

      const accessRequest = await AccessRequest.create({
        user_id: req.user.id,
        message: req.body.message?.trim() || ''
      });

      await accessRequest.populate('user_id', 'email first_name last_name');

      const admins = await User.find({ role: 'admin', status: 'active' }, '_id');
      if (admins.length > 0) {
        const notifications = await Notification.insertMany(
          admins.map((admin) => ({
            user_id: admin._id,
            type: 'in_app',
            title: 'New group access request',
            body: `${accessRequest.user_id.first_name} requested to be added to a group.`,
            status: 'sent',
            sent_at: new Date()
          }))
        );

        const io = req.app.get('io');
        if (io) {
          admins.forEach((admin) => {
            const notification = notifications.find(
              (nextNotification) => nextNotification.user_id.toString() === admin._id.toString()
            );
            io.to(`user-${admin._id}`).emit('notification', notification);
          });
        }
      }

      res.status(201).json({
        message: 'Access request sent successfully',
        accessRequest
      });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }

  static async getMyRequests(req, res) {
    try {
      const requests = await AccessRequest.find({ user_id: req.user.id })
        .populate('group_id', 'name')
        .populate('handled_by', 'first_name last_name')
        .sort({ createdAt: -1 });

      res.status(200).json({ requests });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }

  static async getRequests(req, res) {
    try {
      const status = req.query.status || 'pending';
      const query = status === 'all' ? {} : { status };

      const requests = await AccessRequest.find(query)
        .populate('user_id', 'email first_name last_name createdAt')
        .populate('group_id', 'name')
        .populate('handled_by', 'first_name last_name')
        .sort({ createdAt: -1 })
        .limit(100);

      res.status(200).json({ requests });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }

  static async approveRequest(req, res) {
    try {
      const { group_id } = req.body;
      if (!group_id) {
        return res.status(400).json({ message: 'Choose a group before approving this request' });
      }

      const accessRequest = await AccessRequest.findById(req.params.id);
      if (!accessRequest || accessRequest.status !== 'pending') {
        return res.status(404).json({ message: 'Pending request not found' });
      }

      const group = await Group.findOneAndUpdate(
        { _id: group_id, admin_id: req.user.id, deleted_at: null },
        { $addToSet: { members: accessRequest.user_id } },
        { new: true }
      );

      if (!group) {
        return res.status(404).json({ message: 'Group not found' });
      }

      accessRequest.status = 'approved';
      accessRequest.group_id = group._id;
      accessRequest.handled_by = req.user.id;
      accessRequest.handled_at = new Date();
      await accessRequest.save();
      await accessRequest.populate('user_id', 'email first_name last_name');
      await accessRequest.populate('group_id', 'name');

      const notification = await Notification.create({
        user_id: accessRequest.user_id._id,
        type: 'in_app',
        title: 'Group request approved',
        body: `You were added to ${group.name}.`,
        status: 'sent',
        sent_at: new Date()
      });

      // Send approval email notification
      emailService.sendApprovalEmail(
        accessRequest.user_id.email,
        accessRequest.user_id.first_name
      );

      const io = req.app.get('io');
      if (io) {
        io.to(`user-${accessRequest.user_id._id}`).emit('notification', notification);
        io.to(`user-${accessRequest.user_id._id}`).emit('group-updated', {
          group,
          notification
        });
      }

      res.status(200).json({
        message: 'Request approved and user added to group',
        accessRequest,
        group
      });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }

  static async rejectRequest(req, res) {
    try {
      const rejectionReason = req.body.reason?.trim();
      if (!rejectionReason) {
        return res.status(400).json({ message: 'Rejection reason is required' });
      }

      const accessRequest = await AccessRequest.findById(req.params.id);
      if (!accessRequest || accessRequest.status !== 'pending') {
        return res.status(404).json({ message: 'Pending request not found' });
      }

      accessRequest.status = 'rejected';
      accessRequest.rejection_reason = rejectionReason;
      accessRequest.handled_by = req.user.id;
      accessRequest.handled_at = new Date();
      await accessRequest.save();
      await accessRequest.populate('user_id', 'email first_name last_name');

      const notification = await Notification.create({
        user_id: accessRequest.user_id._id,
        type: 'in_app',
        title: 'Group request rejected',
        body: `Your group access request was rejected. Reason: ${rejectionReason}`,
        status: 'sent',
        sent_at: new Date()
      });

      const io = req.app.get('io');
      if (io) {
        io.to(`user-${accessRequest.user_id._id}`).emit('notification', notification);
      }

      res.status(200).json({
        message: 'Request rejected',
        accessRequest
      });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }
}

module.exports = AccessRequestController;
