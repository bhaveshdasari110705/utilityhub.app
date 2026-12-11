import { PDFDocument, degrees, rgb, StandardFonts } from 'pdf-lib';
import * as pdfjsLib from 'pdfjs-dist';
import JSZip from 'jszip';

// Configure pdfjs-dist worker cleanly using Vite module URL resolution
pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url
).toString();

export async function getPdfDetails(file) {
  const bytes = await file.arrayBuffer();
  const pdf = await PDFDocument.load(bytes, { ignoreEncryption: true });
  return {
    pageCount: pdf.getPageCount(),
    title: pdf.getTitle() || 'Untitled',
    author: pdf.getAuthor() || 'Not specified',
    creator: pdf.getCreator() || 'Not specified',
    producer: pdf.getProducer() || 'Not specified',
    sizeBytes: file.size,
  };
}

/**
 * Parses page ranges such as "1,3-5,8" into 0-based page indices.
 */
export function parsePageRanges(rangeStr, totalPages) {
  const indices = new Set();
  const parts = String(rangeStr || '')
    .split(',')
    .map((p) => p.trim())
    .filter(Boolean);

  for (const part of parts) {
    if (part.includes('-')) {
      const [startRaw, endRaw] = part.split('-').map((n) => parseInt(n.trim(), 10));
      if (!Number.isNaN(startRaw) && !Number.isNaN(endRaw)) {
        const start = Math.max(1, Math.min(startRaw, endRaw));
        const end = Math.min(totalPages, Math.max(startRaw, endRaw));
        for (let p = start; p <= end; p++) indices.add(p - 1);
      }
    } else {
      const num = parseInt(part, 10);
      if (!Number.isNaN(num) && num >= 1 && num <= totalPages) {
        indices.add(num - 1);
      }
    }
  }
  return Array.from(indices).sort((a, b) => a - b);
}

export async function mergePdfFiles(files) {
  const merged = await PDFDocument.create();
  for (const file of files) {
    const bytes = await file.arrayBuffer();
    const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
    const pages = await merged.copyPages(doc, doc.getPageIndices());
    pages.forEach((p) => merged.addPage(p));
  }
  const out = await merged.save({ useObjectStreams: true });
  return new Blob([out], { type: 'application/pdf' });
}

export async function splitPdfToZip(file) {
  const bytes = await file.arrayBuffer();
  const src = await PDFDocument.load(bytes, { ignoreEncryption: true });
  const zip = new JSZip();
  const total = src.getPageCount();

  for (let i = 0; i < total; i++) {
    const single = await PDFDocument.create();
    const [copied] = await single.copyPages(src, [i]);
    single.addPage(copied);
    const pdfBytes = await single.save({ useObjectStreams: true });
    zip.file(`page-${i + 1}.pdf`, pdfBytes);
  }

  const blob = await zip.generateAsync({ type: 'blob' });
  return { blob, pageCount: total };
}

/**
 * Performs structural PDF rewriting with object streams enabled.
 * Does NOT falsely claim lossless compression or raster image downsampling.
 */
export async function rewriteOptimizePdf(file) {
  const bytes = await file.arrayBuffer();
  const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
  doc.setProducer('UtilityHub');
  const out = await doc.save({ useObjectStreams: true, addDefaultPage: false });
  return new Blob([out], { type: 'application/pdf' });
}

export async function rotatePdfFile(file, angle = 90, rangeStr = '') {
  const bytes = await file.arrayBuffer();
  const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
  const total = doc.getPageCount();
  const targetIndices = rangeStr.trim()
    ? parsePageRanges(rangeStr, total)
    : doc.getPageIndices();

  const pages = doc.getPages();
  targetIndices.forEach((idx) => {
    const page = pages[idx];
    if (page) {
      const curr = page.getRotation().angle;
      page.setRotation(degrees((curr + Number(angle)) % 360));
    }
  });

  const out = await doc.save({ useObjectStreams: true });
  return new Blob([out], { type: 'application/pdf' });
}

export async function deletePdfPages(file, rangeStr) {
  const bytes = await file.arrayBuffer();
  const src = await PDFDocument.load(bytes, { ignoreEncryption: true });
  const total = src.getPageCount();
  const toDelete = new Set(parsePageRanges(rangeStr, total));
  const keepIndices = src.getPageIndices().filter((i) => !toDelete.has(i));

  if (keepIndices.length === 0) {
    throw new Error('Cannot delete all pages from a PDF. Keep at least one page.');
  }

  const outDoc = await PDFDocument.create();
  const copied = await outDoc.copyPages(src, keepIndices);
  copied.forEach((p) => outDoc.addPage(p));
  const out = await outDoc.save({ useObjectStreams: true });
  return { blob: new Blob([out], { type: 'application/pdf' }), remainingPages: keepIndices.length };
}

export async function extractPdfPages(file, rangeStr) {
  const bytes = await file.arrayBuffer();
  const src = await PDFDocument.load(bytes, { ignoreEncryption: true });
  const total = src.getPageCount();
  const keepIndices = parsePageRanges(rangeStr, total);

  if (keepIndices.length === 0) {
    throw new Error('Enter valid page numbers or ranges (for example: 1, 3-5).');
  }

  const outDoc = await PDFDocument.create();
  const copied = await outDoc.copyPages(src, keepIndices);
  copied.forEach((p) => outDoc.addPage(p));
  const out = await outDoc.save({ useObjectStreams: true });
  return { blob: new Blob([out], { type: 'application/pdf' }), extractedPages: keepIndices.length };
}

export async function rearrangePdfPages(file, orderArray) {
  const bytes = await file.arrayBuffer();
  const src = await PDFDocument.load(bytes, { ignoreEncryption: true });
  const total = src.getPageCount();
  const validIndices = orderArray
    .map((n) => parseInt(n, 10) - 1)
    .filter((idx) => !Number.isNaN(idx) && idx >= 0 && idx < total);

  if (validIndices.length === 0) {
    throw new Error('Provide a valid page order such as: 3, 1, 2');
  }

  const outDoc = await PDFDocument.create();
  const copied = await outDoc.copyPages(src, validIndices);
  copied.forEach((p) => outDoc.addPage(p));
  const out = await outDoc.save({ useObjectStreams: true });
  return new Blob([out], { type: 'application/pdf' });
}

export async function imagesToPdf(files) {
  const doc = await PDFDocument.create();
  for (const file of files) {
    const bytes = await file.arrayBuffer();
    let embedded;
    if (file.type === 'image/png') {
      embedded = await doc.embedPng(bytes);
    } else if (file.type === 'image/jpeg' || file.type === 'image/jpg') {
      embedded = await doc.embedJpg(bytes);
    } else {
      // Convert WebP or other browser-readable images via Canvas to PNG first
      const bitmap = await createImageBitmap(file);
      const canvas = document.createElement('canvas');
      canvas.width = bitmap.width;
      canvas.height = bitmap.height;
      canvas.getContext('2d').drawImage(bitmap, 0, 0);
      const pngBlob = await new Promise((res) => canvas.toBlob(res, 'image/png'));
      embedded = await doc.embedPng(await pngBlob.arrayBuffer());
    }

    const { width, height } = embedded.scale(1);
    const page = doc.addPage([width, height]);
    page.drawImage(embedded, { x: 0, y: 0, width, height });
  }
  const out = await doc.save({ useObjectStreams: true });
  return new Blob([out], { type: 'application/pdf' });
}

export async function pdfToImagesZip(file, format = 'image/png', scale = 1.6) {
  const bytes = await file.arrayBuffer();
  const loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(bytes) });
  const pdf = await loadingTask.promise;
  const zip = new JSZip();
  const previews = [];
  const ext = format === 'image/jpeg' ? 'jpg' : 'png';

  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const viewport = page.getViewport({ scale });
    const canvas = document.createElement('canvas');
    canvas.width = viewport.width;
    canvas.height = viewport.height;
    const ctx = canvas.getContext('2d');
    await page.render({ canvasContext: ctx, viewport }).promise;

    const dataUrl = canvas.toDataURL(format, 0.92);
    const base64 = dataUrl.split(',')[1];
    zip.file(`page-${i}.${ext}`, base64, { base64: true });
    if (i <= 6) previews.push({ page: i, dataUrl });
  }

  const zipBlob = await zip.generateAsync({ type: 'blob' });
  return { zipBlob, pageCount: pdf.numPages, previews };
}

export async function addPdfWatermark(file, { text = 'CONFIDENTIAL', opacity = 0.25, fontSize = 42 }) {
  const bytes = await file.arrayBuffer();
  const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
  const font = await doc.embedFont(StandardFonts.HelveticaBold);

  doc.getPages().forEach((page) => {
    const { width, height } = page.getSize();
    const size = Math.max(16, Math.min(96, Number(fontSize) || 42));
    const textWidth = font.widthOfTextAtSize(text, size);
    page.drawText(text, {
      x: Math.max(20, (width - textWidth * 0.7) / 2),
      y: height / 2,
      size,
      font,
      color: rgb(0.45, 0.46, 0.54),
      opacity: Math.max(0.05, Math.min(0.9, Number(opacity) || 0.25)),
      rotate: degrees(45),
    });
  });

  const out = await doc.save({ useObjectStreams: true });
  return new Blob([out], { type: 'application/pdf' });
}

export async function renderPdfFirstPagePreview(file, scale = 0.8) {
  const bytes = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: new Uint8Array(bytes) }).promise;
  const page = await pdf.getPage(1);
  const viewport = page.getViewport({ scale });
  const canvas = document.createElement('canvas');
  canvas.width = viewport.width;
  canvas.height = viewport.height;
  await page.render({ canvasContext: canvas.getContext('2d'), viewport }).promise;
  return { dataUrl: canvas.toDataURL('image/png'), pageCount: pdf.numPages };
}
