const mongoose = require('mongoose');

const siteSettingSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      default: 'global',
    },
    siteName: {
      type: String,
      default: 'UtilityHub',
      trim: true,
    },
    tagline: {
      type: String,
      default: 'Fast, private everyday tools for images, PDFs, QR codes, and developers.',
      trim: true,
    },
    maintenanceMode: {
      type: Boolean,
      default: false,
    },
    allowRegistrations: {
      type: Boolean,
      default: true,
    },
    adsEnabled: {
      type: Boolean,
      default: false,
    },
    maxFileSizeMbFree: {
      type: Number,
      default: 20,
      min: 1,
      max: 100,
    },
    maxFileSizeMbPro: {
      type: Number,
      default: 100,
      min: 5,
      max: 500,
    },
    announcementBanner: {
      type: String,
      default: '',
      trim: true,
      maxlength: 200,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('SiteSetting', siteSettingSchema);
