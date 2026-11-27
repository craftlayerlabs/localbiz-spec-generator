import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, RotateCcw } from 'lucide-react';

interface MarkdownPreviewProps {
  markdown: string;
  fileName: string;
  onCopy: () => void;
  onDownload: () => void;
  onReset: () => void;
  copied: boolean;
}

function renderHighlightedLine(line: string, index: number): React.ReactNode {
  if (line.startsWith('# ')) {
    return (
      <span key={index} className="text-indigo-700 dark:text-indigo-300 font-semibold">
        {line}
      </span>
    );
  }
  if (line.startsWith('## ')) {
    return (
      <span key={index} className="text-indigo-600 dark:text-indigo-400 font-semibold">
        {line}
      </span>
    );
  }
  if (line.startsWith('### ')) {
    return (
      <span key={index} className="text-sky-700 dark:text-sky-300 font-semibold">
        {line}
      </span>
    );
  }
  if (line.startsWith('> ')) {
    return (
      <span key={index} className="text-amber-700 dark:text-amber-300/90">
        {line}
      </span>
    );
  }
  if (line.trim() === '---') {
    return (
      <span key={index} className="text-slate-400 dark:text-slate-600">
        {line}
      </span>
    );
  }
  if (line.includes('[✓]')) {
    const parts = line.split('[✓]');
    return (
      <span key={index}>
        {parts.map((part, i) => (
          <React.Fragment key={i}>
            {part}
            {i < parts.length - 1 && (
              <span className="text-emerald-600 dark:text-emerald-400 font-semibold">[✓]</span>
            )}
          </React.Fragment>
        ))}
      </span>
    );
  }
  if (line.includes('[ ]')) {
    const parts = line.split('[ ]');
    return (
      <span key={index}>
        {parts.map((part, i) => (
          <React.Fragment key={i}>
            {part}
            {i < parts.length - 1 && (
              <span className="text-slate-400 dark:text-slate-500">[ ]</span>
            )}
          </React.Fragment>
        ))}
      </span>
    );
  }
  if (line.includes('NOT_PUBLIC')) {
    const parts = line.split('NOT_PUBLIC');
    return (
      <span key={index}>
        {parts[0]}
        <span className="text-amber-600 dark:text-amber-400 font-semibold">NOT_PUBLIC</span>
        {parts.slice(1).join('NOT_PUBLIC')}
      </span>
    );
  }
  if (line.startsWith('```')) {
    return (
      <span key={index} className="text-slate-400 dark:text-slate-500">
        {line}
      </span>
    );
  }
  return <span key={index}>{line}</span>;
}

export function MarkdownPreview({
  markdown,
  fileName,
  onCopy,
  onDownload,
  onReset,
  copied,
}: MarkdownPreviewProps) {
  const [confirmReset, setConfirmReset] = useState(false);

  const lines = useMemo(() => markdown.split('\n'), [markdown]);
  const lineCount = lines.length;
  const charCount = markdown.length;

  const handleResetClick = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      window.setTimeout(() => setConfirmReset(false), 4000);
      return;
    }
    setConfirmReset(false);
    onReset();
  };

  return (
    <div className="flex flex-col h-full bg-slate-100/70 dark:bg-slate-950">
      {/* Sticky Toolbar */}
      <div className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-3 px-4 sm:px-5 py-3 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm">
        <div className="min-w-0 flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
          <span className="font-mono font-semibold text-slate-900 dark:text-slate-100 truncate max-w-[200px] sm:max-w-[260px]">
            {fileName}
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums whitespace-nowrap shrink-0">
            {lineCount} lines
          </span>
          <span aria-hidden="true" className="hidden sm:inline">
            ·
          </span>
          <span className="hidden sm:inline font-mono tabular-nums whitespace-nowrap shrink-0">
            {charCount.toLocaleString()} chars
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onCopy}
            className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-2 text-xs font-semibold rounded-md bg-indigo-600 hover:bg-indigo-500 text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-slate-900"
          >
            {copied ? (
              <>
                <Check aria-hidden="true" className="w-3.5 h-3.5" />
                <span>Copied!</span>
              </>
            ) : (
              <>
                <Copy aria-hidden="true" className="w-3.5 h-3.5" />
                <span>Copy to Clipboard</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onDownload}
            className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-2 text-xs font-medium rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-slate-900"
          >
            <Download aria-hidden="true" className="w-3.5 h-3.5" />
            <span>Download spec.md</span>
          </button>

          <button
            type="button"
            onClick={handleResetClick}
            aria-label={confirmReset ? 'Confirm reset form to defaults' : 'Reset Form'}
            className={`inline-flex items-center gap-1.5 min-h-[38px] px-3 py-2 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-slate-900 ${
              confirmReset
                ? 'border-red-500 bg-red-600 text-white hover:bg-red-500'
                : 'border-slate-300 dark:border-slate-700 bg-transparent hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300'
            }`}
          >
            <RotateCcw aria-hidden="true" className="w-3.5 h-3.5" />
            <span>{confirmReset ? 'Confirm Reset' : 'Reset Form'}</span>
          </button>
        </div>
      </div>

      {/* Live Markdown Code Viewport */}
      <div
        role="region"
        aria-label="Live Markdown Specification Output"
        tabIndex={0}
        className="flex-1 overflow-auto p-4 sm:p-6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-500"
      >
        <pre className="font-mono text-[13px] leading-relaxed text-slate-800 dark:text-slate-200 whitespace-pre-wrap break-words">
          <code>
            {lines.map((line, idx) => (
              <div key={idx} className="flex gap-4 hover:bg-slate-200/40 dark:hover:bg-slate-900/70 rounded-xs px-1">
                <span
                  aria-hidden="true"
                  className="select-none w-8 shrink-0 text-right text-slate-400 dark:text-slate-600 tabular-nums text-[11px] leading-relaxed pt-[1px]"
                >
                  {idx + 1}
                </span>
                <span className="min-w-0 flex-1">
                  {line === '' ? '\u00A0' : renderHighlightedLine(line, idx)}
                </span>
              </div>
            ))}
          </code>
        </pre>
      </div>
    </div>
  );
}
