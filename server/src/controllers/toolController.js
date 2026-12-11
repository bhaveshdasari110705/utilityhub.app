const ToolSetting = require('../models/ToolSetting');
const ToolUsage = require('../models/ToolUsage');
const SiteSetting = require('../models/SiteSetting');
const User = require('../models/User');
const { TOOLS_CATALOG, TOOL_SLUGS } = require('../config/toolsCatalog');
const { PLANS } = require('../config/plans');

async function getPublicConfig(_req, res, next) {
  try {
    const [toolSettings, siteSettings] = await Promise.all([
      ToolSetting.find().select('slug enabled isPremiumOnly').lean(),
      SiteSetting.findOne({ key: 'global' }).lean(),
    ]);

    const disabledSlugs = toolSettings.filter((t) => !t.enabled).map((t) => t.slug);

    return res.json({
      success: true,
      site: siteSettings || {
        siteName: 'UtilityHub',
        tagline: 'Fast, private everyday tools for images, PDFs, QR codes, and developers.',
        maintenanceMode: false,
        allowRegistrations: true,
        adsEnabled: false,
        maxFileSizeMbFree: 20,
        maxFileSizeMbPro: 100,
        announcementBanner: '',
      },
      disabledSlugs,
      plans: PLANS,
    });
  } catch (error) {
    return next(error);
  }
}

async function logUsage(req, res, next) {
  try {
    const { toolSlug, processingMode = 'client', fileCount = 0, inputSizeBytes = 0 } = req.body;
    if (!toolSlug || !TOOL_SLUGS.has(toolSlug)) {
      return res.status(400).json({ success: false, message: 'Invalid tool slug.' });
    }

    const catalogItem = TOOLS_CATALOG.find((t) => t.slug === toolSlug);
    await ToolUsage.create({
      user: req.user ? req.user._id : null,
      toolSlug,
      category: catalogItem.category,
      processingMode: processingMode === 'server' ? 'server' : 'client',
      metadata: {
        fileCount: Math.max(0, Number(fileCount) || 0),
        inputSizeBytes: Math.max(0, Number(inputSizeBytes) || 0),
      },
    });

    if (req.user) {
      const user = await User.findById(req.user._id);
      if (user) {
        const filtered = user.recentTools.filter((item) => item.slug !== toolSlug);
        filtered.unshift({ slug: toolSlug, usedAt: new Date() });
        user.recentTools = filtered.slice(0, 15);
        await user.save();
      }
    }

    return res.status(201).json({ success: true });
  } catch (error) {
    return next(error);
  }
}

module.exports = { getPublicConfig, logUsage };
