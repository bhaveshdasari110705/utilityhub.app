const express = require('express');
const authRoutes = require('./authRoutes');
const userRoutes = require('./userRoutes');
const adminRoutes = require('./adminRoutes');
const toolRoutes = require('./toolRoutes');
const imageRoutes = require('./imageRoutes');
const pdfRoutes = require('./pdfRoutes');
const contactRoutes = require('./contactRoutes');

const router = express.Router();

router.get('/health', (_req, res) => {
  res.json({
    success: true,
    service: 'UtilityHub API',
    status: 'ok',
    timestamp: new Date().toISOString(),
  });
});

router.use('/auth', authRoutes);
router.use('/user', userRoutes);
router.use('/admin', adminRoutes);
router.use('/tools', toolRoutes);
router.use('/images', imageRoutes);
router.use('/pdf', pdfRoutes);
router.use('/contact', contactRoutes);

module.exports = router;
