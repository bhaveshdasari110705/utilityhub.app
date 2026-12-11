const express = require('express');
const {
  getOverview,
  listUsers,
  updateUser,
  listToolSettings,
  updateToolSetting,
  getSiteSettings,
  updateSiteSettings,
  listContactMessages,
} = require('../controllers/adminController');
const { protect, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// Enforce authentication and admin role on every admin route
router.use(protect, requireAdmin);

router.get('/overview', getOverview);
router.get('/users', listUsers);
router.patch('/users/:id', updateUser);
router.get('/tools', listToolSettings);
router.patch('/tools/:slug', updateToolSetting);
router.get('/settings', getSiteSettings);
router.put('/settings', updateSiteSettings);
router.get('/messages', listContactMessages);

module.exports = router;
