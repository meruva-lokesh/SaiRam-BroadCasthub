const Group = require('../models/Group');
const User = require('../models/User');
const Notification = require('../models/Notification');

class GroupController {
  static async findOwnedGroup(groupId, adminId) {
    return Group.findOne({
      _id: groupId,
      admin_id: adminId,
      deleted_at: null
    });
  }

  static async findAccessibleGroup(groupId, user) {
    const query = {
      _id: groupId,
      deleted_at: null
    };

    if (user.role === 'admin') {
      query.admin_id = user.id;
    } else {
      query.members = user.id;
    }

    return Group.findOne(query)
      .populate('admin_id', 'email first_name last_name')
      .populate('members', 'email first_name last_name avatar_url');
  }

  static uniqueUserIds(ids = []) {
    return [...new Set(ids.map((id) => id.toString()))];
  }

  static async notifyGroupMembers(req, group, memberIds) {
    if (memberIds.length === 0) {
      return;
    }

    const notifications = await Notification.insertMany(
      memberIds.map((memberId) => ({
        user_id: memberId,
        type: 'in_app',
        title: 'Added to a new group',
        body: `You were added to ${group.name}`,
        status: 'sent',
        sent_at: new Date()
      }))
    );

    const io = req.app.get('io');
    if (io) {
      memberIds.forEach((memberId) => {
        io.to(`user-${memberId}`).emit('group-updated', {
          group,
          notification: notifications.find(
            (notification) => notification.user_id.toString() === memberId.toString()
          )
        });
      });
    }
  }

  static async createGroup(req, res) {
    try {
      const { name, description, member_ids = [] } = req.body;
      const uniqueMemberIds = GroupController.uniqueUserIds(member_ids).filter((memberId) => memberId !== req.user.id);

      const users = uniqueMemberIds.length > 0
        ? await User.find({ _id: { $in: uniqueMemberIds }, role: 'user', status: 'active' })
        : [];

      if (users.length !== uniqueMemberIds.length) {
        return res.status(400).json({ message: 'Some selected members are invalid or inactive' });
      }

      const group = await Group.create({
        admin_id: req.user.id,
        name,
        description,
        members: users.map((user) => user._id)
      });

      await group.populate('admin_id', 'email first_name last_name');
      await group.populate('members', 'email first_name last_name avatar_url');

      await GroupController.notifyGroupMembers(req, group, users.map((user) => user._id.toString()));

      res.status(201).json({
        message: 'Group created successfully',
        group
      });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }

  static async getGroups(req, res) {
    try {
      const query = req.user.role === 'admin'
        ? { admin_id: req.user.id, deleted_at: null }
        : { members: req.user.id, deleted_at: null };

      const groups = await Group.find(query)
        .populate('admin_id', 'email first_name last_name')
        .populate('members', 'email first_name last_name avatar_url')
        .sort({ createdAt: -1 });

      res.status(200).json({ groups });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }

  static async getGroup(req, res) {
    try {
      const group = await GroupController.findAccessibleGroup(req.params.id, req.user);

      if (!group) {
        return res.status(404).json({ message: 'Group not found' });
      }

      res.status(200).json({ group });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }

  static async updateGroup(req, res) {
    try {
      const { name, description } = req.body;
      const group = await Group.findOneAndUpdate(
        { _id: req.params.id, admin_id: req.user.id, deleted_at: null },
        { name, description },
        { new: true }
      )
        .populate('admin_id', 'email first_name last_name')
        .populate('members', 'email first_name last_name avatar_url');

      if (!group) {
        return res.status(404).json({ message: 'Group not found' });
      }

      res.status(200).json({
        message: 'Group updated successfully',
        group
      });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }

  static async deleteGroup(req, res) {
    try {
      const group = await Group.findOneAndUpdate(
        { _id: req.params.id, admin_id: req.user.id, deleted_at: null },
        { deleted_at: new Date() },
        { new: true }
      );
      if (!group) {
        return res.status(404).json({ message: 'Group not found' });
      }
      res.status(200).json({ message: 'Group deleted successfully' });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }

  static async getMembers(req, res) {
    try {
      const group = await Group.findById(req.params.id)
        .populate('members', 'id email first_name last_name avatar_url createdAt');

      if (!group || group.deleted_at || group.admin_id.toString() !== req.user.id) {
        return res.status(404).json({ message: 'Group not found' });
      }

      const members = group.members.map((member) => ({
        id: member._id,
        email: member.email,
        first_name: member.first_name,
        last_name: member.last_name,
        avatar_url: member.avatar_url,
        joined_at: member.createdAt
      }));

      res.status(200).json({ members });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }

  static async addMember(req, res) {
    try {
      const { user_id, email } = req.body;

      const group = await GroupController.findOwnedGroup(req.params.id, req.user.id);
      if (!group) {
        return res.status(404).json({ message: 'Group not found' });
      }

      // Resolve user by id or email
      const user = user_id
        ? await User.findById(user_id)
        : await User.findOne({ email: email?.toLowerCase() });

      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }
      if (user.role !== 'user') {
        return res.status(400).json({ message: 'Only regular users can be added to a group' });
      }
      // ✅ Block pending/unapproved users
      if (user.status !== 'active') {
        return res.status(400).json({
          message: 'This user has not been approved yet. Approve the account first before adding to a group.'
        });
      }

      const updatedGroup = await Group.findOneAndUpdate(
        { _id: req.params.id, admin_id: req.user.id, deleted_at: null },
        { $addToSet: { members: user._id } },
        { new: true }
      ).populate('members', 'email first_name last_name avatar_url');

      await GroupController.notifyGroupMembers(req, updatedGroup, [user._id.toString()]);

      res.status(201).json({
        message: 'Member added successfully',
        group: updatedGroup
      });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }

  static async removeMember(req, res) {
    try {
      const { user_id } = req.body;

      const group = await Group.findOneAndUpdate(
        { _id: req.params.id, admin_id: req.user.id, deleted_at: null },
        { $pull: { members: user_id } },
        { new: true }
      ).populate('members', 'email first_name last_name avatar_url');

      if (!group) {
        return res.status(404).json({ message: 'Group not found' });
      }

      res.status(200).json({
        message: 'Member removed successfully',
        group
      });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }
}

module.exports = GroupController;
