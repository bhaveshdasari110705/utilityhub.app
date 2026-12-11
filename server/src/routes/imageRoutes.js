const express = require('express');
const { processImage, getMetadata } = require('../controllers/imageController');
const { optionalAuth } = require('../middleware/auth');
const { processingLimiter } = require('../middleware/rateLimiter');
const { uploadImage } = require('../middleware/upload');

const router = express.Router();

router.post('/process', processingLimiter, optionalAuth, uploadImage.single('image'), processImage);
router.post('/metadata', processingLimiter, optionalAuth, uploadImage.single('image'), getMetadata);

module.exports = router;
