/**
 * Client-side Image Processing Engine powered by HTML5 Canvas API.
 * All 12 image tools run privately in the browser with zero external APIs.
 */

export function loadImageFromFile(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      resolve({ img, url, width: img.naturalWidth, height: img.naturalHeight });
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Could not decode image file. Make sure it is a valid image.'));
    };
    img.src = url;
  });
}

function canvasToBlob(canvas, mimeType = 'image/jpeg', quality = 0.85) {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) return reject(new Error('Failed to encode output image.'));
        return resolve(blob);
      },
      mimeType,
      quality
    );
  });
}

function hexToRgb(hex) {
  const clean = hex.replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const num = parseInt(full, 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

export async function processImageClient(file, options = {}) {
  const {
    mimeType = 'image/jpeg',
    quality = 0.85,
    width,
    height,
    rotate = 0,
    flipH = false,
    flipV = false,
    crop = null, // { x, y, w, h }
    watermark = null, // { text, opacity, fontSize, color, position }
    fillBackground = null, // '#ffffff' for PNG->JPG or transparent bg fill
    replaceBg = null, // { targetColor, newColor, tolerance }
  } = options;

  const { img, url, width: origW, height: origH } = await loadImageFromFile(file);

  try {
    // 1. Source crop region
    const sx = crop ? Math.max(0, Math.min(origW - 1, Math.round(crop.x))) : 0;
    const sy = crop ? Math.max(0, Math.min(origH - 1, Math.round(crop.y))) : 0;
    const sw = crop ? Math.max(1, Math.min(origW - sx, Math.round(crop.w))) : origW;
    const sh = crop ? Math.max(1, Math.min(origH - sy, Math.round(crop.h))) : origH;

    // 2. Target dimensions before rotation
    const targetW = width ? Math.max(1, Math.round(width)) : sw;
    const targetH = height ? Math.max(1, Math.round(height)) : sh;

    // 3. Rotation canvas dimensions
    const rad = ((rotate % 360) * Math.PI) / 180;
    const absCos = Math.abs(Math.cos(rad));
    const absSin = Math.abs(Math.sin(rad));
    const outW = Math.max(1, Math.round(targetW * absCos + targetH * absSin));
    const outH = Math.max(1, Math.round(targetW * absSin + targetH * absCos));

    const canvas = document.createElement('canvas');
    canvas.width = outW;
    canvas.height = outH;
    const ctx = canvas.getContext('2d');

    if (fillBackground || mimeType === 'image/jpeg') {
      ctx.fillStyle = fillBackground || '#ffffff';
      ctx.fillRect(0, 0, outW, outH);
    }

    ctx.save();
    ctx.translate(outW / 2, outH / 2);
    ctx.rotate(rad);
    ctx.scale(flipH ? -1 : 1, flipV ? -1 : 1);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, sx, sy, sw, sh, -targetW / 2, -targetH / 2, targetW, targetH);
    ctx.restore();

    // 4. Optional color-tolerance background replacement (edge-connected flood fill + transparent fill)
    if (replaceBg && replaceBg.newColor) {
      const imgData = ctx.getImageData(0, 0, outW, outH);
      const data = imgData.data;
      const newRgb = hexToRgb(replaceBg.newColor);
      const tol = Math.max(0, Math.min(180, Number(replaceBg.tolerance) || 35));

      // Determine target color: either user-picked or sampled from top-left pixel
      const targetRgb = replaceBg.sampleCorner
        ? { r: data[0], g: data[1], b: data[2] }
        : hexToRgb(replaceBg.targetColor || '#ffffff');

      const visited = new Uint8Array(outW * outH);
      const stack = [];

      // Seed flood fill from all 4 image borders so interior matching pixels stay intact
      for (let x = 0; x < outW; x++) {
        stack.push(x, (outH - 1) * outW + x);
      }
      for (let y = 0; y < outH; y++) {
        stack.push(y * outW, y * outW + (outW - 1));
      }

      const matchesTarget = (idx) => {
        const p = idx * 4;
        const a = data[p + 3];
        if (a < 20) return true; // Always replace transparent pixels
        const dr = data[p] - targetRgb.r;
        const dg = data[p + 1] - targetRgb.g;
        const db = data[p + 2] - targetRgb.b;
        return Math.sqrt(dr * dr + dg * dg + db * db) <= tol;
      };

      while (stack.length > 0) {
        const idx = stack.pop();
        if (visited[idx]) continue;
        visited[idx] = 1;
        if (!matchesTarget(idx)) continue;

        const p = idx * 4;
        data[p] = newRgb.r;
        data[p + 1] = newRgb.g;
        data[p + 2] = newRgb.b;
        data[p + 3] = 255;

        const x = idx % outW;
        const y = (idx - x) / outW;
        if (x > 0 && !visited[idx - 1]) stack.push(idx - 1);
        if (x < outW - 1 && !visited[idx + 1]) stack.push(idx + 1);
        if (y > 0 && !visited[idx - outW]) stack.push(idx - outW);
        if (y < outH - 1 && !visited[idx + outW]) stack.push(idx + outW);
      }

      ctx.putImageData(imgData, 0, 0);
    }

    // 5. Optional text watermark
    if (watermark && watermark.text) {
      ctx.save();
      const fontSize = Math.max(14, Number(watermark.fontSize) || Math.round(outW * 0.05));
      ctx.font = `600 ${fontSize}px Inter, system-ui, sans-serif`;
      ctx.fillStyle = watermark.color || '#ffffff';
      ctx.globalAlpha = Math.max(0.08, Math.min(1, Number(watermark.opacity) || 0.45));
      ctx.textBaseline = 'middle';

      const pos = watermark.position || 'bottom-right';
      const pad = Math.round(fontSize * 0.8);
      if (pos === 'center') {
        ctx.textAlign = 'center';
        ctx.translate(outW / 2, outH / 2);
        ctx.rotate(-Math.PI / 6);
        ctx.fillText(watermark.text, 0, 0);
      } else if (pos === 'top-left') {
        ctx.textAlign = 'left';
        ctx.fillText(watermark.text, pad, pad + fontSize / 2);
      } else if (pos === 'top-right') {
        ctx.textAlign = 'right';
        ctx.fillText(watermark.text, outW - pad, pad + fontSize / 2);
      } else if (pos === 'bottom-left') {
        ctx.textAlign = 'left';
        ctx.fillText(watermark.text, pad, outH - pad);
      } else {
        ctx.textAlign = 'right';
        ctx.fillText(watermark.text, outW - pad, outH - pad);
      }
      ctx.restore();
    }

    const blob = await canvasToBlob(canvas, mimeType, quality);
    const previewUrl = URL.createObjectURL(blob);

    return {
      blob,
      previewUrl,
      width: outW,
      height: outH,
      size: blob.size,
      mimeType,
    };
  } finally {
    URL.revokeObjectURL(url);
  }
}

/**
 * Generates a passport photo at standard presets (e.g., 2x2 in @ 300 DPI = 600x600 px,
 * 35x45 mm @ 300 DPI = 413x531 px) with center-crop and background color fill.
 */
export async function generatePassportPhoto(file, { widthPx, heightPx, bgColor = '#ffffff' }) {
  const { img, url, width: origW, height: origH } = await loadImageFromFile(file);
  try {
    const targetRatio = widthPx / heightPx;
    const srcRatio = origW / origH;
    let sx = 0;
    let sy = 0;
    let sw = origW;
    let sh = origH;

    if (srcRatio > targetRatio) {
      sw = origH * targetRatio;
      sx = (origW - sw) / 2;
    } else {
      sh = origW / targetRatio;
      sy = (origH - sh) / 2;
    }

    const canvas = document.createElement('canvas');
    canvas.width = widthPx;
    canvas.height = heightPx;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, widthPx, heightPx);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, widthPx, heightPx);

    const blob = await canvasToBlob(canvas, 'image/jpeg', 0.95);
    return {
      blob,
      previewUrl: URL.createObjectURL(blob),
      width: widthPx,
      height: heightPx,
      size: blob.size,
      mimeType: 'image/jpeg',
    };
  } finally {
    URL.revokeObjectURL(url);
  }
}

/**
 * Extracts client-side image metadata including dimensions, aspect ratio,
 * MIME type, last modified timestamp, and basic EXIF / JPEG header markers.
 */
export async function readImageMetadataClient(file) {
  const { url, width, height } = await loadImageFromFile(file);
  URL.revokeObjectURL(url);

  const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));
  const divisor = gcd(width, height) || 1;
  const megapixels = ((width * height) / 1_000_000).toFixed(2);

  // Inspect binary header for EXIF APP1 marker in JPEGs
  const buffer = await file.slice(0, 65536).arrayBuffer();
  const view = new DataView(buffer);
  let hasExifMarker = false;
  if (view.byteLength >= 4 && view.getUint16(0) === 0xffd8) {
    let offset = 2;
    while (offset + 4 < view.byteLength) {
      const marker = view.getUint16(offset);
      if (marker === 0xffe1) {
        hasExifMarker = true;
        break;
      }
      if ((marker & 0xff00) !== 0xff00) break;
      const segLen = view.getUint16(offset + 2);
      if (segLen < 2) break;
      offset += 2 + segLen;
    }
  }

  return {
    fileName: file.name,
    mimeType: file.type || 'unknown',
    sizeBytes: file.size,
    width,
    height,
    aspectRatio: `${width / divisor}:${height / divisor}`,
    megapixels: `${megapixels} MP`,
    lastModified: new Date(file.lastModified).toISOString(),
    hasExifMarker,
  };
}
