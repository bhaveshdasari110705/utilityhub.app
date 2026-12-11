/**
 * Master catalog of all UtilityHub tools used for seeding ToolSetting records,
 * validating usage logs, and enforcing admin enable/disable controls.
 */
const TOOLS_CATALOG = [
  // Image Tools (12)
  { slug: 'image-compressor', name: 'Image Compressor', category: 'image' },
  { slug: 'image-resizer', name: 'Image Resizer', category: 'image' },
  { slug: 'image-cropper', name: 'Image Cropper', category: 'image' },
  { slug: 'jpg-to-png', name: 'JPG to PNG Converter', category: 'image' },
  { slug: 'png-to-jpg', name: 'PNG to JPG Converter', category: 'image' },
  { slug: 'image-to-webp', name: 'Image to WebP Converter', category: 'image' },
  { slug: 'webp-to-png', name: 'WebP to PNG Converter', category: 'image' },
  { slug: 'image-rotator', name: 'Image Rotator', category: 'image' },
  { slug: 'image-watermark', name: 'Image Watermark Tool', category: 'image' },
  { slug: 'passport-photo-maker', name: 'Passport Photo Maker', category: 'image' },
  { slug: 'image-background-color-changer', name: 'Image Background Color Changer', category: 'image' },
  { slug: 'image-metadata-viewer', name: 'Image Metadata Viewer', category: 'image' },

  // PDF Tools (12)
  { slug: 'merge-pdf', name: 'Merge PDF', category: 'pdf' },
  { slug: 'split-pdf', name: 'Split PDF', category: 'pdf' },
  { slug: 'compress-pdf', name: 'Compress PDF', category: 'pdf' },
  { slug: 'rotate-pdf', name: 'Rotate PDF Pages', category: 'pdf' },
  { slug: 'delete-pdf-pages', name: 'Delete PDF Pages', category: 'pdf' },
  { slug: 'extract-pdf-pages', name: 'Extract PDF Pages', category: 'pdf' },
  { slug: 'images-to-pdf', name: 'Images to PDF', category: 'pdf' },
  { slug: 'pdf-to-images', name: 'PDF to Images', category: 'pdf' },
  { slug: 'add-pdf-watermark', name: 'Add PDF Watermark', category: 'pdf' },
  { slug: 'pdf-page-counter', name: 'PDF Page Counter', category: 'pdf' },
  { slug: 'rearrange-pdf-pages', name: 'Rearrange PDF Pages', category: 'pdf' },
  { slug: 'protect-pdf', name: 'Protect PDF with Password', category: 'pdf' },

  // QR Code Tools (11)
  { slug: 'url-qr-generator', name: 'URL QR Generator', category: 'qr' },
  { slug: 'text-qr-generator', name: 'Text QR Generator', category: 'qr' },
  { slug: 'wifi-qr-generator', name: 'Wi-Fi QR Generator', category: 'qr' },
  { slug: 'whatsapp-qr-generator', name: 'WhatsApp QR Generator', category: 'qr' },
  { slug: 'email-qr-generator', name: 'Email QR Generator', category: 'qr' },
  { slug: 'phone-qr-generator', name: 'Phone Number QR Generator', category: 'qr' },
  { slug: 'vcard-qr-generator', name: 'Contact / vCard QR Generator', category: 'qr' },
  { slug: 'custom-qr-design', name: 'Custom QR Design', category: 'qr' },
  { slug: 'qr-color-customization', name: 'QR Color Customization', category: 'qr' },
  { slug: 'qr-png-download', name: 'QR Code PNG Download', category: 'qr' },
  { slug: 'qr-svg-download', name: 'QR Code SVG Download', category: 'qr' },

  // Developer Tools (18)
  { slug: 'json-formatter', name: 'JSON Formatter', category: 'developer' },
  { slug: 'json-validator', name: 'JSON Validator', category: 'developer' },
  { slug: 'json-minifier', name: 'JSON Minifier', category: 'developer' },
  { slug: 'base64-encoder', name: 'Base64 Encoder', category: 'developer' },
  { slug: 'base64-decoder', name: 'Base64 Decoder', category: 'developer' },
  { slug: 'url-encoder', name: 'URL Encoder', category: 'developer' },
  { slug: 'url-decoder', name: 'URL Decoder', category: 'developer' },
  { slug: 'uuid-generator', name: 'UUID Generator', category: 'developer' },
  { slug: 'password-generator', name: 'Password Generator', category: 'developer' },
  { slug: 'html-minifier', name: 'HTML Minifier', category: 'developer' },
  { slug: 'css-minifier', name: 'CSS Minifier', category: 'developer' },
  { slug: 'js-minifier', name: 'JavaScript Minifier', category: 'developer' },
  { slug: 'case-converter', name: 'Case Converter', category: 'developer' },
  { slug: 'word-counter', name: 'Word Counter', category: 'developer' },
  { slug: 'regex-tester', name: 'Regex Tester', category: 'developer' },
  { slug: 'timestamp-converter', name: 'Timestamp Converter', category: 'developer' },
  { slug: 'color-code-converter', name: 'Color Code Converter', category: 'developer' },
  { slug: 'text-diff-checker', name: 'Text Diff Checker', category: 'developer' },
];

const TOOL_SLUGS = new Set(TOOLS_CATALOG.map((t) => t.slug));

module.exports = { TOOLS_CATALOG, TOOL_SLUGS };
