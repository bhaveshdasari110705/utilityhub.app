const {
  mergePdfBuffers,
  optimizePdfStructure,
  rotatePdfPages,
  addTextWatermarkToPdf,
  getPdfInfo,
} = require('../services/pdfService');
const { sanitizeText } = require('../utils/sanitize');

async function mergePdfs(req, res, next) {
  try {
    if (!req.files || req.files.length < 2) {
      return res.status(400).json({ success: false, message: 'Upload at least 2 PDF files to merge.' });
    }
    const output = await mergePdfBuffers(req.files.map((f) => f.buffer));
    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': 'attachment; filename="utilityhub-merged.pdf"',
    });
    return res.send(output);
  } catch (error) {
    return next(error);
  }
}

async function optimizePdf(req, res, next) {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Please upload a PDF file.' });
    }
    const output = await optimizePdfStructure(req.file.buffer);
    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': 'attachment; filename="utilityhub-optimized.pdf"',
    });
    return res.send(output);
  } catch (error) {
    return next(error);
  }
}

async function rotatePdf(req, res, next) {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Please upload a PDF file.' });
    }
    const output = await rotatePdfPages(req.file.buffer, req.body.angle || 90);
    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': 'attachment; filename="utilityhub-rotated.pdf"',
    });
    return res.send(output);
  } catch (error) {
    return next(error);
  }
}

async function watermarkPdf(req, res, next) {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Please upload a PDF file.' });
    }
    const text = sanitizeText(req.body.text || 'CONFIDENTIAL', 80) || 'CONFIDENTIAL';
    const output = await addTextWatermarkToPdf(req.file.buffer, text, req.body.opacity);
    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': 'attachment; filename="utilityhub-watermarked.pdf"',
    });
    return res.send(output);
  } catch (error) {
    return next(error);
  }
}

async function inspectPdf(req, res, next) {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Please upload a PDF file.' });
    }
    const info = await getPdfInfo(req.file.buffer);
    return res.json({ success: true, info });
  } catch (error) {
    return next(error);
  }
}

module.exports = { mergePdfs, optimizePdf, rotatePdf, watermarkPdf, inspectPdf };
