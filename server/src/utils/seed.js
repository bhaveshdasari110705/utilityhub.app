const connectDB = require('../config/db');
const User = require('../models/User');
const ToolSetting = require('../models/ToolSetting');
const SiteSetting = require('../models/SiteSetting');
const { TOOLS_CATALOG } = require('../config/toolsCatalog');

async function seedDatabase() {
  await connectDB();

  // 1. Seed default site settings
  await SiteSetting.findOneAndUpdate(
    { key: 'global' },
    { $setOnInsert: { key: 'global' } },
    { upsert: true, new: true }
  );

  // 2. Seed tool settings for all 53 tools
  const ops = TOOLS_CATALOG.map((tool) => ({
    updateOne: {
      filter: { slug: tool.slug },
      update: {
        $setOnInsert: {
          slug: tool.slug,
          name: tool.name,
          category: tool.category,
          enabled: true,
          isPremiumOnly: false,
        },
      },
      upsert: true,
    },
  }));
  await ToolSetting.bulkWrite(ops);

  // 3. Seed default admin user if not present
  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@utilityhub.local').toLowerCase();
  const existingAdmin = await User.findOne({ email: adminEmail });
  if (!existingAdmin) {
    await User.create({
      name: process.env.ADMIN_NAME || 'UtilityHub Admin',
      email: adminEmail,
      password: process.env.ADMIN_PASSWORD || 'ChangeMe123!',
      role: 'admin',
      plan: 'pro',
      subscriptionStatus: 'active',
    });
    console.log(`[Seed] Created default admin account: ${adminEmail}`);
  } else {
    console.log(`[Seed] Admin account already exists: ${adminEmail}`);
  }

  console.log(`[Seed] Verified ${TOOLS_CATALOG.length} tool settings and site settings.`);
}

if (require.main === module) {
  seedDatabase()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('[Seed] Failed:', err);
      process.exit(1);
    });
}

module.exports = { seedDatabase };
