const User = require('../models/User');
const ToolUsage = require('../models/ToolUsage');
const ToolSetting = require('../models/ToolSetting');
const SiteSetting = require('../models/SiteSetting');
const ContactMessage = require('../models/ContactMessage');
const { TOOLS_CATALOG } = require('../config/toolsCatalog');
const { sanitizeText } = require('../utils/sanitize');

async function getOverview(_req, res, next) {
  try {
    const last7Days = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

    const [
      totalUsers,
      activeUsers,
      totalUsage,
      recentUsageCount,
      popularTools,
      categoryBreakdown,
      dailyUsage,
      unreadMessages,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ isActive: true }),
      ToolUsage.countDocuments(),
      ToolUsage.countDocuments({ createdAt: { $gte: last7Days } }),
      ToolUsage.aggregate([
        { $group: { _id: '$toolSlug', count: { $sum: 1 }, category: { $first: '$category' } } },
        { $sort: { count: -1 } },
        { $limit: 10 },
      ]),
      ToolUsage.aggregate([
        { $group: { _id: '$category', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
      ToolUsage.aggregate([
        { $match: { createdAt: { $gte: last7Days } } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            count: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),
      ContactMessage.countDocuments({ status: 'new' }),
    ]);

    return res.json({
      success: true,
      overview: {
        totalUsers,
        activeUsers,
        totalUsage,
        recentUsageCount,
        unreadMessages,
        popularTools,
        categoryBreakdown,
        dailyUsage,
      },
    });
  } catch (error) {
    return next(error);
  }
}

async function listUsers(req, res, next) {
  try {
    const search = sanitizeText(req.query.search || '', 80);
    const filter = search
      ? {
          $or: [
            { name: { $regex: search, $options: 'i' } },
            { email: { $regex: search, $options: 'i' } },
          ],
        }
      : {};

    const users = await User.find(filter).sort({ createdAt: -1 }).limit(100);
    return res.json({
      success: true,
      users: users.map((u) => u.toSafeObject()),
    });
  } catch (error) {
    return next(error);
  }
}

async function updateUser(req, res, next) {
  try {
    const { id } = req.params;
    const { role, isActive, plan } = req.body;

    if (String(id) === String(req.user._id) && (role === 'user' || isActive === false)) {
      return res.status(400).json({
        success: false,
        message: 'You cannot demote or suspend your own administrator account.',
      });
    }

    const updates = {};
    if (['user', 'admin'].includes(role)) updates.role = role;
    if (typeof isActive === 'boolean') updates.isActive = isActive;
    if (['free', 'pro'].includes(plan)) {
      updates.plan = plan;
      updates.subscriptionStatus = plan === 'pro' ? 'active' : 'none';
    }

    const user = await User.findByIdAndUpdate(id, updates, { new: true });
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    return res.json({ success: true, user: user.toSafeObject() });
  } catch (error) {
    return next(error);
  }
}

async function listToolSettings(_req, res, next) {
  try {
    let settings = await ToolSetting.find().sort({ category: 1, name: 1 }).lean();
    if (settings.length < TOOLS_CATALOG.length) {
      const ops = TOOLS_CATALOG.map((tool) => ({
        updateOne: {
          filter: { slug: tool.slug },
          update: { $setOnInsert: { ...tool, enabled: true, isPremiumOnly: false } },
          upsert: true,
        },
      }));
      await ToolSetting.bulkWrite(ops);
      settings = await ToolSetting.find().sort({ category: 1, name: 1 }).lean();
    }
    return res.json({ success: true, tools: settings });
  } catch (error) {
    return next(error);
  }
}

async function updateToolSetting(req, res, next) {
  try {
    const { slug } = req.params;
    const updates = { updatedBy: req.user._id };
    if (typeof req.body.enabled === 'boolean') updates.enabled = req.body.enabled;
    if (typeof req.body.isPremiumOnly === 'boolean') updates.isPremiumOnly = req.body.isPremiumOnly;

    const tool = await ToolSetting.findOneAndUpdate({ slug }, updates, { new: true });
    if (!tool) {
      return res.status(404).json({ success: false, message: 'Tool setting not found.' });
    }

    return res.json({ success: true, tool });
  } catch (error) {
    return next(error);
  }
}

async function getSiteSettings(_req, res, next) {
  try {
    const settings = await SiteSetting.findOneAndUpdate(
      { key: 'global' },
      { $setOnInsert: { key: 'global' } },
      { upsert: true, new: true }
    );
    return res.json({ success: true, settings });
  } catch (error) {
    return next(error);
  }
}

async function updateSiteSettings(req, res, next) {
  try {
    const allowed = {};
    if (req.body.siteName !== undefined) allowed.siteName = sanitizeText(req.body.siteName, 80);
    if (req.body.tagline !== undefined) allowed.tagline = sanitizeText(req.body.tagline, 180);
    if (typeof req.body.maintenanceMode === 'boolean') allowed.maintenanceMode = req.body.maintenanceMode;
    if (typeof req.body.allowRegistrations === 'boolean') {
      allowed.allowRegistrations = req.body.allowRegistrations;
    }
    if (typeof req.body.adsEnabled === 'boolean') allowed.adsEnabled = req.body.adsEnabled;
    if (req.body.maxFileSizeMbFree !== undefined) {
      allowed.maxFileSizeMbFree = Math.min(Math.max(Number(req.body.maxFileSizeMbFree) || 20, 1), 100);
    }
    if (req.body.maxFileSizeMbPro !== undefined) {
      allowed.maxFileSizeMbPro = Math.min(Math.max(Number(req.body.maxFileSizeMbPro) || 100, 5), 500);
    }
    if (req.body.announcementBanner !== undefined) {
      allowed.announcementBanner = sanitizeText(req.body.announcementBanner, 200);
    }

    const settings = await SiteSetting.findOneAndUpdate(
      { key: 'global' },
      { $set: allowed },
      { upsert: true, new: true }
    );

    return res.json({ success: true, message: 'Site settings saved.', settings });
  } catch (error) {
    return next(error);
  }
}

async function listContactMessages(_req, res, next) {
  try {
    const messages = await ContactMessage.find().sort({ createdAt: -1 }).limit(50);
    return res.json({ success: true, messages });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getOverview,
  listUsers,
  updateUser,
  listToolSettings,
  updateToolSetting,
  getSiteSettings,
  updateSiteSettings,
  listContactMessages,
};
