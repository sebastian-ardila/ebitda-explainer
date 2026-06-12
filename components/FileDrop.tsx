'use client';

import { useRef, useState } from 'react';
import type { Messages } from '@/lib/i18n';

export function FileDrop({
  t,
  onFile,
  onError,
}: {
  t: Messages;
  onFile: (file: File) => void;
  onError: (message: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  function handleFile(file: File | undefined) {
    if (!file) return;
    const name = file.name.toLowerCase();
    if (!name.endsWith('.xlsx') && !name.endsWith('.csv') && !name.endsWith('.xls')) {
      onError(t.errors.badFile);
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      onError(t.errors.tooBig);
      return;
    }
    onFile(file);
  }

  return (
    <button
      type="button"
      onClick={() => inputRef.current?.click()}
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        handleFile(e.dataTransfer.files?.[0]);
      }}
      className={`flex w-full flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed px-6 py-16 text-center transition-colors ${
        dragging
          ? 'border-emerald-500 bg-emerald-50'
          : 'border-stone-300 bg-white hover:border-stone-400'
      }`}
    >
      <svg
        aria-hidden="true"
        className="h-10 w-10 text-stone-400"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={1.5}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5"
        />
      </svg>
      <span className="text-lg font-semibold text-stone-800">{t.dropTitle}</span>
      <span className="text-sm text-stone-500">{t.dropHint}</span>
      <input
        ref={inputRef}
        type="file"
        accept=".xlsx,.xls,.csv"
        className="hidden"
        onChange={(e) => {
          handleFile(e.target.files?.[0]);
          e.target.value = '';
        }}
      />
    </button>
  );
}
