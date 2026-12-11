const express = require('express');
const { getPublicConfig, logUsage } = require('../controllers/toolController');
const { optionalAuth } = require('../middleware/auth');

const router = express.Router();

router.get('/config', getPublicConfig);
router.post('/usage', optionalAuth, logUsage);

module.exports = router;
