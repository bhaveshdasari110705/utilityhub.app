import React, { useEffect, useState } from 'react';
import { Download, RefreshCw, Server, Laptop, Info, RotateCw, FlipHorizontal, FlipVertical } from 'lucide-react';
import FileDropzone from '../common/FileDropzone';
import LoadingSpinner from '../common/LoadingSpinner';
import {
  loadImageFromFile,
  processImageClient,
  generatePassportPhoto,
  readImageMetadataClient,
} from '../../utils/imageProcessor';
import { processingAPI } from '../../services/api';
import { formatBytes } from '../../utils/formatBytes';
import { downloadBlob } from '../../utils/downloadFile';
import { useToast } from '../../context/ToastContext';
import { useToolUsage } from '../../hooks/useToolUsage';

const PASSPORT_PRESETS = [
  { id: 'us', label: 'US / India Visa (2×2 in · 600×600 px)', w: 600, h: 600 },
  { id: 'eu', label: 'UK / EU / India Passport (35×45 mm · 413×531 px)', w: 413, h: 531 },
  { id: 'cn', label: 'China / Standard (33×48 mm · 390×567 px)', w: 390, h: 567 },
  { id: 'ca', label: 'Canada Passport (50×70 mm · 591×827 px)', w: 591, h: 827 },
];

export default function ImageToolWorkspace({ slug }) {
  const { toast } = useToast();
  const { trackUsage } = useToolUsage();

  const [file, setFile] = useState(null);
  const [originalInfo, setOriginalInfo] = useState(null);
  const [result, setResult] = useState(null);
  const [metadata, setMetadata] = useState(null);
  const [serverMeta, setServerMeta] = useState(null);
  const [busy, setBusy] = useState(false);
  const [engine, setEngine] = useState('client'); // 'client' | 'server'

  // Shared & tool-specific options
  const [quality, setQuality] = useState(80);
  const [outputFormat, setOutputFormat] = useState('image/jpeg');
  const [width, setWidth] = useState(800);
  const [height, setHeight] = useState(600);
  const [keepAspect, setKeepAspect] = useState(true);
  const [rotateAngle, setRotateAngle] = useState(90);
  const [flipH, setFlipH] = useState(false);
  const [flipV, setFlipV] = useState(false);
  const [crop, setCrop] = useState({ x: 0, y: 0, w: 400, h: 400 });
  const [watermarkText, setWatermarkText] = useState('UtilityHub');
  const [watermarkColor, setWatermarkColor] = useState('#ffffff');
  const [watermarkOpacity, setWatermarkOpacity] = useState(0.5);
  const [watermarkSize, setWatermarkSize] = useState(36);
  const [watermarkPos, setWatermarkPos] = useState('bottom-right');
  const [bgFillColor, setBgFillColor] = useState('#ffffff');
  const [passportPreset, setPassportPreset] = useState(PASSPORT_PRESETS[0].id);
  const [replaceTargetColor, setReplaceTargetColor] = useState('#ffffff');
  const [replaceNewColor, setReplaceNewColor] = useState('#e0f2fe');
  const [replaceTolerance, setReplaceTolerance] = useState(38);
  const [sampleCorner, setSampleCorner] = useState(true);

  useEffect(() => {
    // Set sensible format defaults per tool slug
    if (slug === 'jpg-to-png' || slug === 'webp-to-png' || slug === 'image-background-color-changer') {
      setOutputFormat('image/png');
    } else if (slug === 'image-to-webp') {
      setOutputFormat('image/webp');
    } else {
      setOutputFormat('image/jpeg');
    }
    setResult(null);
    setMetadata(null);
    setServerMeta(null);
  }, [slug]);

  const handleFileSelected = async (files) => {
    const selected = files[0];
    if (!selected) return;
    if (!selected.type.startsWith('image/')) {
      toast.error('Please upload a valid image file (JPG, PNG, WebP, GIF).');
      return;
    }

    setResult(null);
    setServerMeta(null);
    setFile(selected);

    try {
      const info = await loadImageFromFile(selected);
      setOriginalInfo({
        previewUrl: info.url,
        width: info.width,
        height: info.height,
        size: selected.size,
      });
      setWidth(info.width);
      setHeight(info.height);
      setCrop({
        x: Math.round(info.width * 0.1),
        y: Math.round(info.height * 0.1),
        w: Math.round(info.width * 0.8),
        h: Math.round(info.height * 0.8),
      });

      if (slug === 'image-metadata-viewer') {
        const meta = await readImageMetadataClient(selected);
        setMetadata(meta);
        trackUsage(slug, { processingMode: 'client', fileCount: 1, inputSizeBytes: selected.size });
      }
    } catch (err) {
      toast.error(err.message || 'Could not load image.');
    }
  };

  const handleWidthChange = (val) => {
    const num = Math.max(1, parseInt(val, 10) || 1);
    setWidth(num);
    if (keepAspect && originalInfo?.width && originalInfo?.height) {
      setHeight(Math.max(1, Math.round((num / originalInfo.width) * originalInfo.height)));
    }
  };

  const handleHeightChange = (val) => {
    const num = Math.max(1, parseInt(val, 10) || 1);
    setHeight(num);
    if (keepAspect && originalInfo?.width && originalInfo?.height) {
      setWidth(Math.max(1, Math.round((num / originalInfo.height) * originalInfo.width)));
    }
  };

  const applyCropPreset = (ratioW, ratioH) => {
    if (!originalInfo) return;
    const { width: ow, height: oh } = originalInfo;
    const targetRatio = ratioW / ratioH;
    let cw = ow;
    let ch = Math.round(ow / targetRatio);
    if (ch > oh) {
      ch = oh;
      cw = Math.round(oh * targetRatio);
    }
    setCrop({
      x: Math.round((ow - cw) / 2),
      y: Math.round((oh - ch) / 2),
      w: cw,
      h: ch,
    });
  };

  const runServerDeepInspect = async () => {
    if (!file) return;
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append('image', file);
      const { data } = await processingAPI.getImageMetadata(fd);
      if (data.success) {
        setServerMeta(data.metadata);
        toast.success('Loaded deep Sharp metadata from server.');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Backend server is not reachable. Client metadata is shown above.');
    } finally {
      setBusy(false);
    }
  };

  const handleProcess = async () => {
    if (!file) {
      toast.error('Please upload an image first.');
      return;
    }

    setBusy(true);
    try {
      // Optional Sharp server-side processing for compatible tools
      const supportsSharp = [
        'image-compressor',
        'image-resizer',
        'jpg-to-png',
        'png-to-jpg',
        'image-to-webp',
        'webp-to-png',
        'image-rotator',
      ].includes(slug);

      if (engine === 'server' && supportsSharp) {
        const fd = new FormData();
        fd.append('image', file);
        fd.append('toolSlug', slug);
        const fmt = outputFormat === 'image/png' ? 'png' : outputFormat === 'image/webp' ? 'webp' : 'jpeg';
        fd.append('format', fmt);
        fd.append('quality', String(quality));
        if (slug === 'image-resizer') {
          fd.append('width', String(width));
          fd.append('height', String(height));
          fd.append('fit', keepAspect ? 'inside' : 'fill');
        }
        if (slug === 'image-rotator') {
          fd.append('rotate', String(rotateAngle));
        }
        if (slug === 'png-to-jpg') {
          fd.append('background', bgFillColor);
        }

        const response = await processingAPI.processImage(fd);
        const blob = response.data;
        setResult({
          blob,
          previewUrl: URL.createObjectURL(blob),
          width: Number(response.headers['x-output-width']) || width,
          height: Number(response.headers['x-output-height']) || height,
          size: blob.size,
          mimeType: blob.type || outputFormat,
        });
        toast.success('Processed with Sharp on UtilityHub server.');
        return;
      }

      // Default fast, private client-side HTML5 Canvas processing
      let out;
      if (slug === 'passport-photo-maker') {
        const preset = PASSPORT_PRESETS.find((p) => p.id === passportPreset) || PASSPORT_PRESETS[0];
        out = await generatePassportPhoto(file, {
          widthPx: preset.w,
          heightPx: preset.h,
          bgColor: bgFillColor,
        });
      } else {
        out = await processImageClient(file, {
          mimeType: outputFormat,
          quality: quality / 100,
          width: slug === 'image-resizer' ? width : undefined,
          height: slug === 'image-resizer' ? height : undefined,
          rotate: slug === 'image-rotator' ? rotateAngle : 0,
          flipH: slug === 'image-rotator' ? flipH : false,
          flipV: slug === 'image-rotator' ? flipV : false,
          crop: slug === 'image-cropper' ? crop : null,
          fillBackground: slug === 'png-to-jpg' ? bgFillColor : null,
          watermark:
            slug === 'image-watermark'
              ? {
                  text: watermarkText,
                  color: watermarkColor,
                  opacity: watermarkOpacity,
                  fontSize: watermarkSize,
                  position: watermarkPos,
                }
              : null,
          replaceBg:
            slug === 'image-background-color-changer'
              ? {
                  targetColor: replaceTargetColor,
                  newColor: replaceNewColor,
                  tolerance: replaceTolerance,
                  sampleCorner,
                }
              : null,
        });
      }

      setResult(out);
      trackUsage(slug, { processingMode: 'client', fileCount: 1, inputSizeBytes: file.size });
      toast.success('Image processed successfully.');
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Image processing failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleDownload = () => {
    if (!result?.blob) return;
    const ext =
      result.mimeType === 'image/png'
        ? 'png'
        : result.mimeType === 'image/webp'
          ? 'webp'
          : 'jpg';
    const baseName = file?.name?.replace(/\.[^/.]+$/, '') || 'image';
    downloadBlob(result.blob, `${baseName}-${slug}.${ext}`);
  };

  const supportsSharpToggle = [
    'image-compressor',
    'image-resizer',
    'jpg-to-png',
    'png-to-jpg',
    'image-to-webp',
    'webp-to-png',
    'image-rotator',
  ].includes(slug);

  return (
    <div className="space-y-6">
      {slug === 'image-background-color-changer' && (
        <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/80 p-3.5 text-xs text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200">
          <Info className="mt-0.5 h-4 w-4 shrink-0" />
          <p>
            <strong>Honest Tool Note:</strong> This tool replaces transparent or uniform solid
            backgrounds using deterministic edge-connected color matching—not external AI background
            removal. For best results, use images with an even solid background or transparent PNGs.
          </p>
        </div>
      )}

      <FileDropzone
        accept="image/*"
        onFilesSelected={handleFileSelected}
        label={file ? `Selected: ${file.name} (${formatBytes(file.size)})` : 'Drop an image here or click to browse'}
        helperText="Supports JPG, PNG, WebP, GIF"
      />

      {originalInfo && slug === 'image-metadata-viewer' && metadata && (
        <div className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="surface-card p-4">
              <h3 className="mb-3 text-sm font-semibold">Image Preview</h3>
              <img
                src={originalInfo.previewUrl}
                alt="Uploaded preview"
                className="max-h-72 w-full rounded-lg bg-zinc-100 object-contain dark:bg-zinc-950"
              />
            </div>
            <div className="surface-card p-4">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-sm font-semibold">Client Metadata</h3>
                <button
                  type="button"
                  onClick={runServerDeepInspect}
                  disabled={busy}
                  className="btn-secondary !py-1 !px-2.5 !text-xs"
                >
                  <Server className="h-3.5 w-3.5" />
                  Deep Inspect (Sharp)
                </button>
              </div>
              <dl className="grid grid-cols-2 gap-2.5 text-xs">
                {Object.entries({
                  'File Name': metadata.fileName,
                  'MIME Type': metadata.mimeType,
                  'File Size': formatBytes(metadata.sizeBytes),
                  Dimensions: `${metadata.width} × ${metadata.height} px`,
                  'Aspect Ratio': metadata.aspectRatio,
                  Megapixels: metadata.megapixels,
                  'EXIF Header': metadata.hasExifMarker ? 'Detected (APP1)' : 'Not detected',
                  'Last Modified': new Date(metadata.lastModified).toLocaleString(),
                }).map(([k, v]) => (
                  <div key={k} className="rounded-lg bg-zinc-50 p-2.5 dark:bg-zinc-950/70">
                    <dt className="text-zinc-500">{k}</dt>
                    <dd className="mt-0.5 truncate font-medium text-zinc-900 dark:text-zinc-100">{v}</dd>
                  </div>
                ))}
              </dl>

              {serverMeta && (
                <div className="mt-4 border-t border-zinc-200 pt-3 dark:border-zinc-800">
                  <h4 className="mb-2 text-xs font-semibold text-brand-600 dark:text-brand-400">
                    Server Sharp Inspection
                  </h4>
                  <dl className="grid grid-cols-2 gap-2 text-xs">
                    <div>Color Space: <strong>{serverMeta.space}</strong></div>
                    <div>Channels: <strong>{serverMeta.channels}</strong></div>
                    <div>Alpha Channel: <strong>{serverMeta.hasAlpha ? 'Yes' : 'No'}</strong></div>
                    <div>ICC Profile: <strong>{serverMeta.hasIccProfile ? 'Present' : 'None'}</strong></div>
                  </dl>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {originalInfo && slug !== 'image-metadata-viewer' && (
        <div className="surface-card p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 pb-4 dark:border-zinc-800">
            <div>
              <h3 className="text-sm font-semibold">Processing Controls</h3>
              <p className="text-xs text-zinc-500">
                Original: {originalInfo.width} × {originalInfo.height} px · {formatBytes(originalInfo.size)}
              </p>
            </div>

            {supportsSharpToggle && (
              <div className="inline-flex rounded-lg border border-zinc-200 p-0.5 text-xs dark:border-zinc-800">
                <button
                  type="button"
                  onClick={() => setEngine('client')}
                  className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 font-medium transition ${
                    engine === 'client'
                      ? 'bg-brand-600 text-white'
                      : 'text-zinc-600 dark:text-zinc-400'
                  }`}
                >
                  <Laptop className="h-3.5 w-3.5" />
                  Browser
                </button>
                <button
                  type="button"
                  onClick={() => setEngine('server')}
                  className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 font-medium transition ${
                    engine === 'server'
                      ? 'bg-brand-600 text-white'
                      : 'text-zinc-600 dark:text-zinc-400'
                  }`}
                >
                  <Server className="h-3.5 w-3.5" />
                  Server (Sharp)
                </button>
              </div>
            )}
          </div>

          {/* Tool-specific controls */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {['image-compressor', 'png-to-jpg', 'image-to-webp'].includes(slug) && (
              <div>
                <label className="mb-1.5 block text-xs font-medium">
                  Quality: <span className="font-mono text-brand-600">{quality}%</span>
                </label>
                <input
                  type="range"
                  min={10}
                  max={100}
                  value={quality}
                  onChange={(e) => setQuality(Number(e.target.value))}
                  className="w-full accent-brand-600"
                />
              </div>
            )}

            {slug === 'image-compressor' && (
              <div>
                <label className="mb-1.5 block text-xs font-medium">Output Format</label>
                <select
                  value={outputFormat}
                  onChange={(e) => setOutputFormat(e.target.value)}
                  className="input-field"
                >
                  <option value="image/jpeg">JPEG (.jpg)</option>
                  <option value="image/webp">WebP (.webp)</option>
                  <option value="image/png">PNG (.png)</option>
                </select>
              </div>
            )}

            {slug === 'image-resizer' && (
              <>
                <div>
                  <label className="mb-1.5 block text-xs font-medium">Width (px)</label>
                  <input
                    type="number"
                    min={1}
                    max={8000}
                    value={width}
                    onChange={(e) => handleWidthChange(e.target.value)}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium">Height (px)</label>
                  <input
                    type="number"
                    min={1}
                    max={8000}
                    value={height}
                    onChange={(e) => handleHeightChange(e.target.value)}
                    className="input-field"
                  />
                </div>
                <label className="flex items-center gap-2 self-end pb-2 text-xs font-medium">
                  <input
                    type="checkbox"
                    checked={keepAspect}
                    onChange={(e) => setKeepAspect(e.target.checked)}
                    className="h-4 w-4 rounded accent-brand-600"
                  />
                  Maintain aspect ratio
                </label>
              </>
            )}

            {slug === 'image-cropper' && (
              <>
                <div className="sm:col-span-2 lg:col-span-3 flex flex-wrap gap-2">
                  <button type="button" onClick={() => applyCropPreset(1, 1)} className="btn-secondary !py-1 !text-xs">1:1 Square</button>
                  <button type="button" onClick={() => applyCropPreset(16, 9)} className="btn-secondary !py-1 !text-xs">16:9 Wide</button>
                  <button type="button" onClick={() => applyCropPreset(4, 3)} className="btn-secondary !py-1 !text-xs">4:3 Classic</button>
                  <button type="button" onClick={() => applyCropPreset(3, 4)} className="btn-secondary !py-1 !text-xs">3:4 Portrait</button>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">Start X (px)</label>
                  <input type="number" value={crop.x} onChange={(e) => setCrop({ ...crop, x: Number(e.target.value) })} className="input-field" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">Start Y (px)</label>
                  <input type="number" value={crop.y} onChange={(e) => setCrop({ ...crop, y: Number(e.target.value) })} className="input-field" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">Crop Width (px)</label>
                  <input type="number" value={crop.w} onChange={(e) => setCrop({ ...crop, w: Number(e.target.value) })} className="input-field" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">Crop Height (px)</label>
                  <input type="number" value={crop.h} onChange={(e) => setCrop({ ...crop, h: Number(e.target.value) })} className="input-field" />
                </div>
              </>
            )}

            {slug === 'image-rotator' && (
              <>
                <div>
                  <label className="mb-1.5 block text-xs font-medium">Rotation Angle ({rotateAngle}°)</label>
                  <div className="flex gap-2">
                    {[0, 90, 180, 270].map((deg) => (
                      <button
                        key={deg}
                        type="button"
                        onClick={() => setRotateAngle(deg)}
                        className={`btn-secondary !px-3 !py-1.5 !text-xs ${rotateAngle === deg ? '!border-brand-600 !text-brand-600' : ''}`}
                      >
                        <RotateCw className="h-3.5 w-3.5" />
                        {deg}°
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex items-end gap-2">
                  <button
                    type="button"
                    onClick={() => setFlipH((v) => !v)}
                    className={`btn-secondary !text-xs ${flipH ? '!border-brand-600 !text-brand-600' : ''}`}
                  >
                    <FlipHorizontal className="h-3.5 w-3.5" />
                    Flip H
                  </button>
                  <button
                    type="button"
                    onClick={() => setFlipV((v) => !v)}
                    className={`btn-secondary !text-xs ${flipV ? '!border-brand-600 !text-brand-600' : ''}`}
                  >
                    <FlipVertical className="h-3.5 w-3.5" />
                    Flip V
                  </button>
                </div>
              </>
            )}

            {slug === 'image-watermark' && (
              <>
                <div>
                  <label className="mb-1 block text-xs font-medium">Watermark Text</label>
                  <input type="text" value={watermarkText} onChange={(e) => setWatermarkText(e.target.value)} className="input-field" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">Position</label>
                  <select value={watermarkPos} onChange={(e) => setWatermarkPos(e.target.value)} className="input-field">
                    <option value="bottom-right">Bottom Right</option>
                    <option value="bottom-left">Bottom Left</option>
                    <option value="top-right">Top Right</option>
                    <option value="top-left">Top Left</option>
                    <option value="center">Center (Diagonal)</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">Text Color</label>
                  <input type="color" value={watermarkColor} onChange={(e) => setWatermarkColor(e.target.value)} className="h-10 w-full cursor-pointer rounded-lg border border-zinc-300 dark:border-zinc-700" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">Font Size ({watermarkSize}px)</label>
                  <input type="range" min={14} max={120} value={watermarkSize} onChange={(e) => setWatermarkSize(Number(e.target.value))} className="w-full accent-brand-600" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">Opacity ({Math.round(watermarkOpacity * 100)}%)</label>
                  <input type="range" min={10} max={100} value={Math.round(watermarkOpacity * 100)} onChange={(e) => setWatermarkOpacity(Number(e.target.value) / 100)} className="w-full accent-brand-600" />
                </div>
              </>
            )}

            {slug === 'passport-photo-maker' && (
              <>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-medium">Passport Standard Preset (300 DPI)</label>
                  <select value={passportPreset} onChange={(e) => setPassportPreset(e.target.value)} className="input-field">
                    {PASSPORT_PRESETS.map((p) => (
                      <option key={p.id} value={p.id}>{p.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">Background Fill</label>
                  <input type="color" value={bgFillColor} onChange={(e) => setBgFillColor(e.target.value)} className="h-10 w-full cursor-pointer rounded-lg border border-zinc-300 dark:border-zinc-700" />
                </div>
              </>
            )}

            {slug === 'png-to-jpg' && (
              <div>
                <label className="mb-1 block text-xs font-medium">Transparent Area Fill Color</label>
                <input type="color" value={bgFillColor} onChange={(e) => setBgFillColor(e.target.value)} className="h-10 w-full cursor-pointer rounded-lg border border-zinc-300 dark:border-zinc-700" />
              </div>
            )}

            {slug === 'image-background-color-changer' && (
              <>
                <div>
                  <label className="mb-1 block text-xs font-medium">New Background Color</label>
                  <input type="color" value={replaceNewColor} onChange={(e) => setReplaceNewColor(e.target.value)} className="h-10 w-full cursor-pointer rounded-lg border border-zinc-300 dark:border-zinc-700" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">Color Tolerance ({replaceTolerance})</label>
                  <input type="range" min={5} max={140} value={replaceTolerance} onChange={(e) => setReplaceTolerance(Number(e.target.value))} className="w-full accent-brand-600" />
                </div>
                <div className="space-y-1.5">
                  <label className="flex items-center gap-2 text-xs font-medium">
                    <input type="checkbox" checked={sampleCorner} onChange={(e) => setSampleCorner(e.target.checked)} className="h-4 w-4 rounded accent-brand-600" />
                    Auto-sample top-left corner color
                  </label>
                  {!sampleCorner && (
                    <input type="color" value={replaceTargetColor} onChange={(e) => setReplaceTargetColor(e.target.value)} className="h-8 w-full cursor-pointer rounded-lg border border-zinc-300 dark:border-zinc-700" />
                  )}
                </div>
              </>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button type="button" onClick={handleProcess} disabled={busy} className="btn-primary">
              <RefreshCw className={`h-4 w-4 ${busy ? 'animate-spin' : ''}`} />
              {busy ? 'Processing...' : 'Process Image'}
            </button>
            {result && (
              <button type="button" onClick={handleDownload} className="btn-secondary">
                <Download className="h-4 w-4" />
                Download Output ({formatBytes(result.size)})
              </button>
            )}
          </div>

          {busy && <LoadingSpinner label="Rendering processed image..." />}

          {/* Before / After Preview */}
          <div className="grid gap-4 pt-2 md:grid-cols-2">
            <div className="rounded-xl border border-zinc-200 p-3 dark:border-zinc-800">
              <div className="mb-2 flex items-center justify-between text-xs text-zinc-500">
                <span className="font-medium text-zinc-900 dark:text-zinc-100">Before</span>
                <span>{originalInfo.width}×{originalInfo.height} · {formatBytes(originalInfo.size)}</span>
              </div>
              <img
                src={originalInfo.previewUrl}
                alt="Original"
                className="max-h-80 w-full rounded-lg bg-zinc-100 object-contain dark:bg-zinc-950"
              />
            </div>

            <div className="rounded-xl border border-zinc-200 p-3 dark:border-zinc-800">
              <div className="mb-2 flex items-center justify-between text-xs text-zinc-500">
                <span className="font-medium text-zinc-900 dark:text-zinc-100">After</span>
                {result ? (
                  <span className="text-emerald-600 dark:text-emerald-400">
                    {result.width}×{result.height} · {formatBytes(result.size)} (
                    {Math.round(((originalInfo.size - result.size) / originalInfo.size) * 100) >= 0
                      ? `-${Math.round(((originalInfo.size - result.size) / originalInfo.size) * 100)}%`
                      : `+${Math.abs(Math.round(((originalInfo.size - result.size) / originalInfo.size) * 100))}%`}
                    )
                  </span>
                ) : (
                  <span>Click Process Image</span>
                )}
              </div>
              {result ? (
                <img
                  src={result.previewUrl}
                  alt="Processed output"
                  className="max-h-80 w-full rounded-lg bg-zinc-100 object-contain dark:bg-zinc-950"
                />
              ) : (
                <div className="flex h-64 items-center justify-center rounded-lg bg-zinc-50 text-xs text-zinc-400 dark:bg-zinc-950/60">
                  Processed preview will appear here
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
