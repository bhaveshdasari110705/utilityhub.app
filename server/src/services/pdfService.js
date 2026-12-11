const { PDFDocument, degrees, rgb, StandardFonts } = require('pdf-lib');

/**
 * Server-side PDF processing service powered by pdf-lib.
 * All operations work on in-memory Uint8Arrays/Buffers.
 */
async function mergePdfBuffers(buffers) {
  const merged = await PDFDocument.create();
  for (const buf of buffers) {
    const src = await PDFDocument.load(buf, { ignoreEncryption: true });
    const copied = await merged.copyPages(src, src.getPageIndices());
    copied.forEach((page) => merged.addPage(page));
  }
  return Buffer.from(await merged.save({ useObjectStreams: true }));
}

/**
 * Rewrites the PDF with object streams enabled to reduce structural overhead.
 * Note: pdf-lib does not perform lossy image recompression; savings depend on PDF structure.
 */
async function optimizePdfStructure(buffer) {
  const src = await PDFDocument.load(buffer, { ignoreEncryption: true });
  src.setProducer('UtilityHub');
  return Buffer.from(await src.save({ useObjectStreams: true, addDefaultPage: false }));
}

async function rotatePdfPages(buffer, angle = 90) {
  const pdf = await PDFDocument.load(buffer, { ignoreEncryption: true });
  const normalized = ((Number(angle) % 360) + 360) % 360;
  pdf.getPages().forEach((page) => {
    const current = page.getRotation().angle;
    page.setRotation(degrees((current + normalized) % 360));
  });
  return Buffer.from(await pdf.save({ useObjectStreams: true }));
}

async function addTextWatermarkToPdf(buffer, text = 'CONFIDENTIAL', opacity = 0.25) {
  const pdf = await PDFDocument.load(buffer, { ignoreEncryption: true });
  const font = await pdf.embedFont(StandardFonts.HelveticaBold);
  const clampedOpacity = Math.min(Math.max(Number(opacity) || 0.25, 0.05), 0.9);

  pdf.getPages().forEach((page) => {
    const { width, height } = page.getSize();
    const fontSize = Math.max(24, Math.min(width, height) * 0.08);
    const textWidth = font.widthOfTextAtSize(text, fontSize);
    page.drawText(text, {
      x: (width - textWidth * 0.7) / 2,
      y: height / 2,
      size: fontSize,
      font,
      color: rgb(0.45, 0.45, 0.52),
      opacity: clampedOpacity,
      rotate: degrees(45),
    });
  });

  return Buffer.from(await pdf.save({ useObjectStreams: true }));
}

async function getPdfInfo(buffer) {
  const pdf = await PDFDocument.load(buffer, { ignoreEncryption: true });
  return {
    pageCount: pdf.getPageCount(),
    title: pdf.getTitle() || '',
    author: pdf.getAuthor() || '',
    subject: pdf.getSubject() || '',
    creator: pdf.getCreator() || '',
    producer: pdf.getProducer() || '',
    sizeBytes: buffer.length,
  };
}

module.exports = {
  mergePdfBuffers,
  optimizePdfStructure,
  rotatePdfPages,
  addTextWatermarkToPdf,
  getPdfInfo,
};
