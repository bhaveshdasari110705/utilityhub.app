const { processImageBuffer, extractImageMetadata } = require('../services/imageService');
const ToolUsage = require('../models/ToolUsage');

async function processImage(req, res, next) {
  try {
    if (!req.file || !req.file.buffer) {
      return res.status(400).json({ success: false, message: 'Please upload an image file.' });
    }

    const { format, quality, width, height, fit, rotate, background, toolSlug } = req.body;
    const result = await processImageBuffer(req.file.buffer, {
      format,
      quality,
      width,
      height,
      fit,
      rotate,
      background,
    });

    await ToolUsage.create({
      user: req.user ? req.user._id : null,
      toolSlug: toolSlug || 'image-compressor',
      category: 'image',
      processingMode: 'server',
      metadata: { fileCount: 1, inputSizeBytes: req.file.size },
    }).catch(() => {});

    res.set({
      'Content-Type': result.contentType,
      'Content-Disposition': `attachment; filename="utilityhub-output.${result.ext}"`,
      'X-Output-Width': String(result.info.width || 0),
      'X-Output-Height': String(result.info.height || 0),
      'X-Output-Size': String(result.buffer.length),
    });

    return res.send(result.buffer);
  } catch (error) {
    return next(error);
  }
}

async function getMetadata(req, res, next) {
  try {
    if (!req.file || !req.file.buffer) {
      return res.status(400).json({ success: false, message: 'Please upload an image file.' });
    }

    const metadata = await extractImageMetadata(req.file.buffer);
    return res.json({ success: true, metadata });
  } catch (error) {
    return next(error);
  }
}

module.exports = { processImage, getMetadata };
