const mongoose = require('mongoose');

const toolSettingSchema = new mongoose.Schema(
  {
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      enum: ['image', 'pdf', 'qr', 'developer'],
      required: true,
    },
    enabled: {
      type: Boolean,
      default: true,
    },
    isPremiumOnly: {
      type: Boolean,
      default: false,
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('ToolSetting', toolSettingSchema);
