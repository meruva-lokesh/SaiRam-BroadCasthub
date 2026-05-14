const Notification = require('../models/Notification');

class NotificationController {
  static async getNotifications(req, res) {
    try {
      const notifications = await Notification.find({
        user_id: req.user.id,
        status: { $ne: 'deleted' }
      })
        .populate('message_id', 'content group_id')
        .sort({ createdAt: -1 })
        .limit(50);
      
      res.status(200).json({ notifications });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }

  static async markAsRead(req, res) {
    try {
      const notification = await Notification.findOneAndUpdate(
        { _id: req.params.id, user_id: req.user.id },
        { status: 'read' },
        { new: true }
      );

      if (!notification) {
        return res.status(404).json({ message: 'Notification not found' });
      }

      res.status(200).json({ notification });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }

  static async deleteNotification(req, res) {
    try {
      const notification = await Notification.findOneAndUpdate(
        { _id: req.params.id, user_id: req.user.id },
        { status: 'deleted' },
        { new: true }
      );

      if (!notification) {
        return res.status(404).json({ message: 'Notification not found' });
      }

      res.status(200).json({ message: 'Notification deleted' });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }
}

module.exports = NotificationController;
