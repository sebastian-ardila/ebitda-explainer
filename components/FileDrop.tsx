'use client';

import { useRef, useState } from 'react';
import type { Messages } from '@/lib/i18n';

export function FileDrop({
  t,
  onFile,
  onError,
  compact = false,
  slim = false,
}: {
  t: Messages;
  onFile: (file: File) => void;
  onError: (message: string) => void;
  /** Variante compacta para usar dentro de un panel lateral. */
  compact?: boolean;
  /** Variante mínima de una fila ("subir otro archivo") cuando ya hay datos. */
  slim?: boolean;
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

  if (slim) {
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
        className={`flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed px-3 py-2.5 text-xs font-medium transition-all ${
          dragging
            ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
            : 'border-stone-300 text-stone-500 hover:border-emerald-400 hover:text-stone-800'
        }`}
      >
        <svg
          aria-hidden="true"
          className="h-4 w-4"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={1.8}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5"
          />
        </svg>
        {t.uploadAnother}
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
      className={`flex w-full flex-col items-center justify-center gap-2 border-2 border-dashed text-center transition-all duration-200 ${
        compact ? 'rounded-2xl px-4 py-7' : 'rounded-3xl px-6 py-14'
      } ${
        dragging
          ? 'scale-[1.01] border-emerald-500 bg-emerald-50 ring-4 ring-emerald-100'
          : 'border-stone-300 bg-white shadow-sm hover:-translate-y-0.5 hover:border-emerald-400 hover:shadow-md'
      }`}
    >
      <span
        aria-hidden="true"
        className={`mb-1 flex items-center justify-center rounded-2xl transition-colors ${
          compact ? 'h-10 w-10' : 'h-14 w-14'
        } ${dragging ? 'bg-emerald-100 text-emerald-600' : 'bg-stone-100 text-stone-400'}`}
      >
        <svg
          className={compact ? 'h-5 w-5' : 'h-7 w-7'}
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
      </span>
      <span className={`font-semibold text-stone-800 ${compact ? 'text-sm' : 'text-lg'}`}>
        {t.dropTitle}
      </span>
      <span className={`text-stone-500 ${compact ? 'text-xs' : 'text-sm'}`}>{t.dropHint}</span>
      <span className="mt-2 flex items-center gap-1.5" aria-hidden="true">
        <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-200">
          .xlsx
        </span>
        <span className="rounded-md bg-sky-50 px-2 py-0.5 text-[11px] font-semibold text-sky-700 ring-1 ring-sky-200">
          .csv
        </span>
      </span>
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
