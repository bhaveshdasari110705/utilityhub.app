const express = require('express');
const {
  mergePdfs,
  optimizePdf,
  rotatePdf,
  watermarkPdf,
  inspectPdf,
} = require('../controllers/pdfController');
const { optionalAuth } = require('../middleware/auth');
const { processingLimiter } = require('../middleware/rateLimiter');
const { uploadPdfSingle, uploadPdfMultiple } = require('../middleware/upload');

const router = express.Router();

router.post('/merge', processingLimiter, optionalAuth, uploadPdfMultiple.array('files', 20), mergePdfs);
router.post('/optimize', processingLimiter, optionalAuth, uploadPdfSingle.single('file'), optimizePdf);
router.post('/rotate', processingLimiter, optionalAuth, uploadPdfSingle.single('file'), rotatePdf);
router.post('/watermark', processingLimiter, optionalAuth, uploadPdfSingle.single('file'), watermarkPdf);
router.post('/inspect', processingLimiter, optionalAuth, uploadPdfSingle.single('file'), inspectPdf);

module.exports = router;
