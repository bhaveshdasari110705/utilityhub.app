const multer = require('multer');
const env = require('../config/env');

const MAX_BYTES = env.maxFileSizeMb * 1024 * 1024;

// Use memory storage so private user files are never written permanently to disk
const memoryStorage = multer.memoryStorage();

const ALLOWED_IMAGE_MIMES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/avif',
  'image/tiff',
]);

const ALLOWED_PDF_MIMES = new Set(['application/pdf']);

function createFilter(allowedSet, label) {
  return (_req, file, cb) => {
    if (allowedSet.has(file.mimetype)) {
      cb(null, true);
    } else {
      const err = new Error(`Unsupported ${label} file type: ${file.mimetype}`);
      err.statusCode = 400;
      cb(err, false);
    }
  };
}

const uploadImage = multer({
  storage: memoryStorage,
  limits: { fileSize: MAX_BYTES, files: 1 },
  fileFilter: createFilter(ALLOWED_IMAGE_MIMES, 'image'),
});

const uploadPdfSingle = multer({
  storage: memoryStorage,
  limits: { fileSize: MAX_BYTES, files: 1 },
  fileFilter: createFilter(ALLOWED_PDF_MIMES, 'PDF'),
});

const uploadPdfMultiple = multer({
  storage: memoryStorage,
  limits: { fileSize: MAX_BYTES, files: 20 },
  fileFilter: createFilter(ALLOWED_PDF_MIMES, 'PDF'),
});

module.exports = { uploadImage, uploadPdfSingle, uploadPdfMultiple };
