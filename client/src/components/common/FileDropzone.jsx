import React, { useRef, useState } from 'react';
import { UploadCloud } from 'lucide-react';

export default function FileDropzone({
  accept,
  multiple = false,
  maxSizeMb = 20,
  onFilesSelected,
  label = 'Drop files here or click to browse',
  helperText = 'Processed privately in your browser',
}) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState('');

  const handleFiles = (fileList) => {
    setError('');
    const files = Array.from(fileList || []);
    if (!files.length) return;

    const maxBytes = maxSizeMb * 1024 * 1024;
    const oversized = files.find((f) => f.size > maxBytes);
    if (oversized) {
      setError(`"${oversized.name}" exceeds the ${maxSizeMb} MB file size limit.`);
      return;
    }

    onFilesSelected(multiple ? files : [files[0]]);
  };

  const onDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    handleFiles(e.dataTransfer.files);
  };

  return (
    <div>
      <div
        role="button"
        tabIndex={0}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-8 text-center transition ${
          dragging
            ? 'border-brand-500 bg-brand-50/70 dark:bg-brand-950/30'
            : 'border-zinc-300 bg-zinc-50/60 hover:border-brand-400 hover:bg-zinc-100/60 dark:border-zinc-700 dark:bg-zinc-900/40 dark:hover:border-brand-500/70'
        }`}
      >
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-brand-100 text-brand-600 dark:bg-brand-950 dark:text-brand-400">
          <UploadCloud className="h-6 w-6" />
        </div>
        <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">{label}</p>
        <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
          {helperText} · Max {maxSizeMb} MB{multiple ? ' per file' : ''}
        </p>
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          multiple={multiple}
          className="hidden"
          onChange={(e) => {
            handleFiles(e.target.files);
            e.target.value = '';
          }}
        />
      </div>
      {error && (
        <p role="alert" className="mt-2 text-xs font-medium text-rose-600 dark:text-rose-400">
          {error}
        </p>
      )}
    </div>
  );
}
