const mongoose = require('mongoose');

const toolUsageSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true,
    },
    toolSlug: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    category: {
      type: String,
      enum: ['image', 'pdf', 'qr', 'developer'],
      required: true,
      index: true,
    },
    processingMode: {
      type: String,
      enum: ['client', 'server'],
      default: 'client',
    },
    metadata: {
      fileCount: { type: Number, default: 0 },
      inputSizeBytes: { type: Number, default: 0 },
    },
  },
  { timestamps: true }
);

toolUsageSchema.index({ createdAt: -1 });

module.exports = mongoose.model('ToolUsage', toolUsageSchema);
