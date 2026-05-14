const mongoose = require('mongoose');

const groupSchema = new mongoose.Schema(
  {
    admin_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    name: {
      type: String,
      required: true,
      trim: true
    },
    description: {
      type: String,
      default: null
    },
    members: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }],
    type: {
      type: String,
      enum: ['private', 'public'],
      default: 'private'
    },
    deleted_at: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true
  }
);

const Group = mongoose.model('Group', groupSchema);

module.exports = Group;
