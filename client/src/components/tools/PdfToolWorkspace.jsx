import React, { useEffect, useState } from 'react';
import { Download, Trash2, ArrowUp, ArrowDown, Info, ShieldAlert, Play } from 'lucide-react';
import FileDropzone from '../common/FileDropzone';
import LoadingSpinner from '../common/LoadingSpinner';
import {
  getPdfDetails,
  mergePdfFiles,
  splitPdfToZip,
  rewriteOptimizePdf,
  rotatePdfFile,
  deletePdfPages,
  extractPdfPages,
  rearrangePdfPages,
  imagesToPdf,
  pdfToImagesZip,
  addPdfWatermark,
  renderPdfFirstPagePreview,
} from '../../utils/pdfProcessor';
import { formatBytes } from '../../utils/formatBytes';
import { downloadBlob } from '../../utils/downloadFile';
import { useToast } from '../../context/ToastContext';
import { useToolUsage } from '../../hooks/useToolUsage';

export default function PdfToolWorkspace({ slug }) {
  const { toast } = useToast();
  const { trackUsage } = useToolUsage();

  const [files, setFiles] = useState([]);
  const [pdfMeta, setPdfMeta] = useState(null);
  const [firstPagePreview, setFirstPagePreview] = useState(null);
  const [renderedPreviews, setRenderedPreviews] = useState([]);
  const [outputBlob, setOutputBlob] = useState(null);
  const [outputName, setOutputName] = useState('output.pdf');
  const [busy, setBusy] = useState(false);

  // Tool options
  const [rotateAngle, setRotateAngle] = useState(90);
  const [pageRange, setPageRange] = useState('');
  const [orderInput, setOrderInput] = useState('');
  const [watermarkText, setWatermarkText] = useState('CONFIDENTIAL');
  const [watermarkOpacity, setWatermarkOpacity] = useState(0.25);
  const [watermarkFontSize, setWatermarkFontSize] = useState(44);
  const [imgFormat, setImgFormat] = useState('image/png');
  const [renderScale, setRenderScale] = useState(1.5);

  useEffect(() => {
    setFiles([]);
    setPdfMeta(null);
    setFirstPagePreview(null);
    setRenderedPreviews([]);
    setOutputBlob(null);
    setPageRange('');
    setOrderInput('');
  }, [slug]);

  if (slug === 'protect-pdf') {
    return (
      <div className="surface-card p-6 space-y-4">
        <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50/80 p-4 text-sm text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0" />
          <div className="space-y-1.5">
            <h3 className="font-semibold">PDF Password Encryption Not Supported by Standard pdf-lib</h3>
            <p className="text-xs leading-relaxed">
              UtilityHub prioritizes security honesty and avoids paid APIs or unverified forks. The
              selected open-source <code>pdf-lib</code> library does not natively implement AES-256
              PDF encryption, so UtilityHub will not generate an unencrypted PDF while claiming it
              is password-protected.
            </p>
          </div>
        </div>
        <div className="rounded-xl border border-zinc-200 p-4 text-xs leading-relaxed text-zinc-600 dark:border-zinc-800 dark:text-zinc-400">
          <p className="font-semibold text-zinc-900 dark:text-zinc-100">
            Recommended Safe Local Alternatives on Windows:
          </p>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>
              <strong>qpdf (Open-Source CLI):</strong>{' '}
              <code>qpdf --encrypt userpass ownerpass 256 -- input.pdf protected.pdf</code>
            </li>
            <li>
              <strong>LibreOffice Draw / Writer:</strong> Export as PDF &rarr; Security tab &rarr; Set
              Open Password (AES-256).
            </li>
          </ul>
        </div>
      </div>
    );
  }

  const isMultiFile = slug === 'merge-pdf' || slug === 'images-to-pdf';
  const acceptType = slug === 'images-to-pdf' ? 'image/jpeg,image/png,image/webp' : 'application/pdf';

  const handleFilesSelected = async (selected) => {
    setOutputBlob(null);
    setRenderedPreviews([]);
    const nextFiles = isMultiFile ? [...files, ...selected] : [selected[0]];
    setFiles(nextFiles);

    if (!isMultiFile && selected[0]?.type === 'application/pdf') {
      try {
        const info = await getPdfDetails(selected[0]);
        setPdfMeta(info);
        setOrderInput(Array.from({ length: info.pageCount }, (_, i) => i + 1).join(', '));
        const preview = await renderPdfFirstPagePreview(selected[0], 0.7).catch(() => null);
        if (preview) setFirstPagePreview(preview.dataUrl);
        if (slug === 'pdf-page-counter') {
          trackUsage(slug, { processingMode: 'client', fileCount: 1, inputSizeBytes: selected[0].size });
        }
      } catch (err) {
        toast.error('Could not read PDF file. Ensure it is not corrupted or encrypted.');
      }
    }
  };

  const moveFile = (index, dir) => {
    const next = [...files];
    const target = index + dir;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    setFiles(next);
  };

  const removeFile = (index) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleRun = async () => {
    if (!files.length) {
      toast.error('Please upload the required file(s) first.');
      return;
    }

    setBusy(true);
    setOutputBlob(null);
    try {
      let blob = null;
      let filename = `utilityhub-${slug}.pdf`;

      if (slug === 'merge-pdf') {
        if (files.length < 2) throw new Error('Add at least 2 PDF files to merge.');
        blob = await mergePdfFiles(files);
        filename = 'utilityhub-merged.pdf';
      } else if (slug === 'split-pdf') {
        const res = await splitPdfToZip(files[0]);
        blob = res.blob;
        filename = 'utilityhub-split-pages.zip';
        toast.success(`Split ${res.pageCount} pages into a ZIP archive.`);
      } else if (slug === 'compress-pdf') {
        blob = await rewriteOptimizePdf(files[0]);
        filename = 'utilityhub-optimized.pdf';
      } else if (slug === 'rotate-pdf') {
        blob = await rotatePdfFile(files[0], rotateAngle, pageRange);
        filename = 'utilityhub-rotated.pdf';
      } else if (slug === 'delete-pdf-pages') {
        if (!pageRange.trim()) throw new Error('Enter page numbers to delete (e.g., 2, 4-5).');
        const res = await deletePdfPages(files[0], pageRange);
        blob = res.blob;
        filename = 'utilityhub-pages-deleted.pdf';
        toast.success(`Saved PDF with ${res.remainingPages} remaining pages.`);
      } else if (slug === 'extract-pdf-pages') {
        if (!pageRange.trim()) throw new Error('Enter page numbers to extract (e.g., 1-3, 5).');
        const res = await extractPdfPages(files[0], pageRange);
        blob = res.blob;
        filename = 'utilityhub-extracted.pdf';
        toast.success(`Extracted ${res.extractedPages} pages.`);
      } else if (slug === 'rearrange-pdf-pages') {
        const order = orderInput.split(',').map((s) => s.trim()).filter(Boolean);
        blob = await rearrangePdfPages(files[0], order);
        filename = 'utilityhub-rearranged.pdf';
      } else if (slug === 'images-to-pdf') {
        blob = await imagesToPdf(files);
        filename = 'utilityhub-images.pdf';
      } else if (slug === 'pdf-to-images') {
        const res = await pdfToImagesZip(files[0], imgFormat, renderScale);
        blob = res.zipBlob;
        setRenderedPreviews(res.previews);
        filename = 'utilityhub-pdf-images.zip';
        toast.success(`Rendered ${res.pageCount} page(s) to images.`);
      } else if (slug === 'add-pdf-watermark') {
        if (!watermarkText.trim()) throw new Error('Enter watermark text.');
        blob = await addPdfWatermark(files[0], {
          text: watermarkText.trim(),
          opacity: watermarkOpacity,
          fontSize: watermarkFontSize,
        });
        filename = 'utilityhub-watermarked.pdf';
      }

      if (blob) {
        setOutputBlob(blob);
        setOutputName(filename);
        trackUsage(slug, {
          processingMode: 'client',
          fileCount: files.length,
          inputSizeBytes: files.reduce((acc, f) => acc + f.size, 0),
        });
      }
    } catch (err) {
      toast.error(err.message || 'PDF operation failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      {slug === 'compress-pdf' && (
        <div className="flex items-start gap-2.5 rounded-xl border border-sky-200 bg-sky-50/80 p-3.5 text-xs text-sky-900 dark:border-sky-900/60 dark:bg-sky-950/40 dark:text-sky-200">
          <Info className="mt-0.5 h-4 w-4 shrink-0" />
          <p>
            <strong>How this works:</strong> Uses <code>pdf-lib</code> to rewrite the document with
            compressed object streams. It does not perform lossy image downsampling or claim
            guaranteed lossless compression—actual reduction depends on the input PDF’s internal
            structure.
          </p>
        </div>
      )}

      <FileDropzone
        accept={acceptType}
        multiple={isMultiFile}
        onFilesSelected={handleFilesSelected}
        label={
          isMultiFile
            ? `Drop ${slug === 'images-to-pdf' ? 'images' : 'PDF files'} here or click to add`
            : files[0]
              ? `Selected: ${files[0].name} (${formatBytes(files[0].size)})`
              : 'Drop a PDF document here or click to browse'
        }
        helperText={slug === 'images-to-pdf' ? 'Supports JPG, PNG, WebP' : 'Processed locally via pdf-lib & pdfjs-dist'}
      />

      {/* Multi-file queue for Merge PDF / Images to PDF */}
      {isMultiFile && files.length > 0 && (
        <div className="surface-card p-4 space-y-2">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
            Queued Files ({files.length})
          </h3>
          <ul className="divide-y divide-zinc-200 dark:divide-zinc-800">
            {files.map((f, idx) => (
              <li key={`${f.name}-${idx}`} className="flex items-center justify-between py-2 text-xs">
                <span className="truncate font-medium">
                  {idx + 1}. {f.name}{' '}
                  <span className="text-zinc-400">({formatBytes(f.size)})</span>
                </span>
                <div className="flex items-center gap-1">
                  <button type="button" onClick={() => moveFile(idx, -1)} className="btn-ghost !p-1" aria-label="Move up">
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button type="button" onClick={() => moveFile(idx, 1)} className="btn-ghost !p-1" aria-label="Move down">
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button type="button" onClick={() => removeFile(idx)} className="btn-ghost !p-1 text-rose-600" aria-label="Remove file">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Single PDF summary & Page Counter */}
      {!isMultiFile && pdfMeta && (
        <div className="surface-card p-5 grid gap-5 md:grid-cols-3">
          {firstPagePreview && (
            <div className="flex items-center justify-center rounded-lg bg-zinc-100 p-2 dark:bg-zinc-950">
              <img src={firstPagePreview} alt="PDF page 1 preview" className="max-h-56 rounded object-contain shadow-sm" />
            </div>
          )}
          <div className="md:col-span-2 grid grid-cols-2 gap-3 text-xs content-start">
            <div className="rounded-lg bg-zinc-50 p-3 dark:bg-zinc-950">
              <span className="text-zinc-500">Total Pages</span>
              <p className="mt-1 text-xl font-bold text-brand-600 dark:text-brand-400">{pdfMeta.pageCount}</p>
            </div>
            <div className="rounded-lg bg-zinc-50 p-3 dark:bg-zinc-950">
              <span className="text-zinc-500">File Size</span>
              <p className="mt-1 text-xl font-bold">{formatBytes(pdfMeta.sizeBytes)}</p>
            </div>
            <div className="rounded-lg bg-zinc-50 p-3 dark:bg-zinc-950">
              <span className="text-zinc-500">Title</span>
              <p className="mt-1 truncate font-medium">{pdfMeta.title}</p>
            </div>
            <div className="rounded-lg bg-zinc-50 p-3 dark:bg-zinc-950">
              <span className="text-zinc-500">Author</span>
              <p className="mt-1 truncate font-medium">{pdfMeta.author}</p>
            </div>
          </div>
        </div>
      )}

      {/* Action panel for processing PDF tools */}
      {slug !== 'pdf-page-counter' && files.length > 0 && (
        <div className="surface-card p-5 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            {slug === 'rotate-pdf' && (
              <>
                <div>
                  <label className="mb-1 block text-xs font-medium">Rotation Angle</label>
                  <select value={rotateAngle} onChange={(e) => setRotateAngle(Number(e.target.value))} className="input-field">
                    <option value={90}>90° Clockwise</option>
                    <option value={180}>180°</option>
                    <option value={270}>270° (90° Counter-Clockwise)</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">Pages (optional, e.g. 1, 3-5)</label>
                  <input type="text" value={pageRange} onChange={(e) => setPageRange(e.target.value)} placeholder="Leave blank for all pages" className="input-field" />
                </div>
              </>
            )}

            {(slug === 'delete-pdf-pages' || slug === 'extract-pdf-pages') && (
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-medium">
                  {slug === 'delete-pdf-pages' ? 'Pages to Delete' : 'Pages to Extract'} (1–{pdfMeta?.pageCount || '?'})
                </label>
                <input
                  type="text"
                  value={pageRange}
                  onChange={(e) => setPageRange(e.target.value)}
                  placeholder="Example: 1, 3-5, 8"
                  className="input-field"
                />
              </div>
            )}

            {slug === 'rearrange-pdf-pages' && (
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-medium">
                  New Page Order (comma-separated, 1–{pdfMeta?.pageCount || '?'})
                </label>
                <input
                  type="text"
                  value={orderInput}
                  onChange={(e) => setOrderInput(e.target.value)}
                  placeholder="Example: 3, 1, 2"
                  className="input-field"
                />
              </div>
            )}

            {slug === 'add-pdf-watermark' && (
              <>
                <div>
                  <label className="mb-1 block text-xs font-medium">Watermark Text</label>
                  <input type="text" value={watermarkText} onChange={(e) => setWatermarkText(e.target.value)} className="input-field" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">Font Size ({watermarkFontSize}pt)</label>
                  <input type="range" min={16} max={90} value={watermarkFontSize} onChange={(e) => setWatermarkFontSize(Number(e.target.value))} className="w-full accent-brand-600" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">Opacity ({Math.round(watermarkOpacity * 100)}%)</label>
                  <input type="range" min={5} max={85} value={Math.round(watermarkOpacity * 100)} onChange={(e) => setWatermarkOpacity(Number(e.target.value) / 100)} className="w-full accent-brand-600" />
                </div>
              </>
            )}

            {slug === 'pdf-to-images' && (
              <>
                <div>
                  <label className="mb-1 block text-xs font-medium">Output Image Format</label>
                  <select value={imgFormat} onChange={(e) => setImgFormat(e.target.value)} className="input-field">
                    <option value="image/png">PNG (.png)</option>
                    <option value="image/jpeg">JPEG (.jpg)</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">Render Scale ({renderScale}×)</label>
                  <input type="range" min={1} max={2.5} step={0.25} value={renderScale} onChange={(e) => setRenderScale(Number(e.target.value))} className="w-full accent-brand-600" />
                </div>
              </>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button type="button" onClick={handleRun} disabled={busy} className="btn-primary">
              <Play className="h-4 w-4" />
              {busy ? 'Processing...' : 'Run PDF Tool'}
            </button>

            {outputBlob && (
              <button
                type="button"
                onClick={() => downloadBlob(outputBlob, outputName)}
                className="btn-secondary"
              >
                <Download className="h-4 w-4" />
                Download {outputName} ({formatBytes(outputBlob.size)})
              </button>
            )}
          </div>

          {busy && <LoadingSpinner label="Processing PDF locally..." />}

          {renderedPreviews.length > 0 && (
            <div className="grid grid-cols-2 gap-3 pt-2 sm:grid-cols-3">
              {renderedPreviews.map((p) => (
                <div key={p.page} className="rounded-lg border border-zinc-200 p-2 dark:border-zinc-800">
                  <img src={p.dataUrl} alt={`Page ${p.page}`} className="w-full rounded" />
                  <p className="mt-1 text-center text-[11px] text-zinc-500">Page {p.page}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
