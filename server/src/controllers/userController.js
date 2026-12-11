const User = require('../models/User');
const ToolUsage = require('../models/ToolUsage');
const { TOOL_SLUGS } = require('../config/toolsCatalog');
const { getPlanLimits } = require('../config/plans');
const { sanitizeText } = require('../utils/sanitize');

async function getDashboard(req, res, next) {
  try {
    const userId = req.user._id;
    const [recentUsage, totalUsageCount] = await Promise.all([
      ToolUsage.find({ user: userId }).sort({ createdAt: -1 }).limit(30).lean(),
      ToolUsage.countDocuments({ user: userId }),
    ]);

    return res.json({
      success: true,
      profile: req.user.toSafeObject(),
      planLimits: getPlanLimits(req.user.plan),
      stats: {
        totalUses: totalUsageCount,
        favouritesCount: req.user.favourites.length,
        recentCount: req.user.recentTools.length,
      },
      usageHistory: recentUsage,
    });
  } catch (error) {
    return next(error);
  }
}

async function updateProfile(req, res, next) {
  try {
    const updates = {};
    if (req.body.name !== undefined) {
      const cleanName = sanitizeText(req.body.name, 80);
      if (cleanName.length < 2) {
        return res.status(400).json({ success: false, message: 'Name must be at least 2 characters.' });
      }
      updates.name = cleanName;
    }
    if (req.body.bio !== undefined) {
      updates.bio = sanitizeText(req.body.bio, 240);
    }
    if (['system', 'light', 'dark'].includes(req.body.themePreference)) {
      updates.themePreference = req.body.themePreference;
    }

    const updatedUser = await User.findByIdAndUpdate(req.user._id, updates, {
      new: true,
      runValidators: true,
    });

    return res.json({
      success: true,
      message: 'Profile updated successfully.',
      user: updatedUser.toSafeObject(),
    });
  } catch (error) {
    return next(error);
  }
}

async function changePassword(req, res, next) {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Both current and new passwords are required.',
      });
    }
    if (typeof newPassword !== 'string' || newPassword.length < 8) {
      return res.status(400).json({
        success: false,
        message: 'New password must be at least 8 characters long.',
      });
    }

    const user = await User.findById(req.user._id).select('+password');
    const matches = await user.comparePassword(currentPassword);
    if (!matches) {
      return res.status(400).json({ success: false, message: 'Current password is incorrect.' });
    }

    user.password = newPassword;
    await user.save();

    return res.json({ success: true, message: 'Password updated successfully.' });
  } catch (error) {
    return next(error);
  }
}

async function toggleFavourite(req, res, next) {
  try {
    const { slug } = req.params;
    if (!TOOL_SLUGS.has(slug)) {
      return res.status(404).json({ success: false, message: 'Unknown tool slug.' });
    }

    const user = await User.findById(req.user._id);
    const exists = user.favourites.includes(slug);
    if (exists) {
      user.favourites = user.favourites.filter((s) => s !== slug);
    } else {
      user.favourites.unshift(slug);
    }
    await user.save();

    return res.json({
      success: true,
      isFavourite: !exists,
      favourites: user.favourites,
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = { getDashboard, updateProfile, changePassword, toggleFavourite };
