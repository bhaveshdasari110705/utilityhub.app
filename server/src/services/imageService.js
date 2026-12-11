const sharp = require('sharp');

/**
 * Server-side image processing service powered by Sharp.
 * Operates strictly on in-memory buffers so private user files are not stored on disk.
 */
async function processImageBuffer(buffer, options = {}) {
  const {
    format,
    quality = 82,
    width,
    height,
    fit = 'inside',
    rotate = 0,
    background = '#ffffff',
  } = options;

  let pipeline = sharp(buffer, { failOnError: false }).rotate();

  const numericRotate = Number(rotate) || 0;
  if (numericRotate !== 0) {
    pipeline = pipeline.rotate(numericRotate, { background });
  }

  const w = width ? Math.min(Math.max(parseInt(width, 10), 1), 8000) : null;
  const h = height ? Math.min(Math.max(parseInt(height, 10), 1), 8000) : null;
  if (w || h) {
    pipeline = pipeline.resize({
      width: w || undefined,
      height: h || undefined,
      fit: ['cover', 'contain', 'fill', 'inside', 'outside'].includes(fit) ? fit : 'inside',
      withoutEnlargement: false,
      background,
    });
  }

  const clampedQuality = Math.min(Math.max(parseInt(quality, 10) || 82, 10), 100);
  const targetFormat = (format || 'jpeg').toLowerCase();

  let contentType = 'image/jpeg';
  let ext = 'jpg';

  if (targetFormat === 'png') {
    pipeline = pipeline.png({ compressionLevel: 9, quality: clampedQuality });
    contentType = 'image/png';
    ext = 'png';
  } else if (targetFormat === 'webp') {
    pipeline = pipeline.webp({ quality: clampedQuality });
    contentType = 'image/webp';
    ext = 'webp';
  } else {
    pipeline = pipeline.flatten({ background }).jpeg({ quality: clampedQuality, mozjpeg: true });
    contentType = 'image/jpeg';
    ext = 'jpg';
  }

  const { data, info } = await pipeline.toBuffer({ resolveWithObject: true });
  return { buffer: data, info, contentType, ext };
}

async function extractImageMetadata(buffer) {
  const meta = await sharp(buffer, { failOnError: false }).metadata();
  return {
    format: meta.format || 'unknown',
    width: meta.width || 0,
    height: meta.height || 0,
    space: meta.space || 'unknown',
    channels: meta.channels || 0,
    depth: meta.depth || 'unknown',
    density: meta.density || null,
    hasAlpha: Boolean(meta.hasAlpha),
    orientation: meta.orientation || 1,
    hasExif: Boolean(meta.exif),
    hasIccProfile: Boolean(meta.icc),
    sizeBytes: buffer.length,
  };
}

module.exports = { processImageBuffer, extractImageMetadata };
