import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy, Download, Sparkles, X } from 'lucide-react';
import { SpecFormState } from '../types/spec';
import { buildAiFillPrompt, buildAiImportTemplate } from '../utils/aiFillExchange';
import { slugifyBusinessName } from '../utils/markdownGenerator';

interface AiFillPromptModalProps {
  isOpen: boolean;
  state: SpecFormState;
  onClose: () => void;
}

export function AiFillPromptModal({ isOpen, state, onClose }: AiFillPromptModalProps) {
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState<string | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  const promptText = useMemo(() => buildAiFillPrompt(state), [state]);
  const templateJson = useMemo(
    () => JSON.stringify(buildAiImportTemplate(state), null, 2),
    [state]
  );

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  if (!isOpen) return null;

  const markCopied = () => {
    setCopyError(null);
    setCopied(true);
    if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setCopied(false), 2200);
  };

  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(promptText);
      markCopied();
    } catch {
      try {
        const textarea = document.createElement('textarea');
        textarea.value = promptText;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        const ok = document.execCommand('copy');
        document.body.removeChild(textarea);
        if (ok) {
          markCopied();
        } else {
          setCopyError('Unable to copy automatically — select the prompt text below and press Ctrl/Cmd+C.');
        }
      } catch {
        setCopyError('Unable to copy automatically — select the prompt text below and press Ctrl/Cmd+C.');
      }
    }
  };

  const handleDownloadTemplate = () => {
    const slug = slugifyBusinessName(state.businessName || state.businessTypeId);
    const blob = new Blob([templateJson], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${slug}-ai-template.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-xs p-3 sm:p-5"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="ai-fill-prompt-modal-title"
        className="w-full max-w-3xl max-h-[90vh] flex flex-col rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-4 sm:px-5 py-3.5 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2 min-w-0">
            <Sparkles aria-hidden="true" className="w-4 h-4 text-indigo-500 shrink-0" />
            <h2
              id="ai-fill-prompt-modal-title"
              className="text-sm font-semibold text-slate-900 dark:text-white truncate"
            >
              AI Auto-Fill Prompt &amp; Blank Template
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close AI Fill Prompt modal"
            className="inline-flex items-center justify-center h-8 w-8 rounded-md text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            <X aria-hidden="true" className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-5 space-y-4">
          <ol className="rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/70 px-4 py-3 text-xs text-slate-600 dark:text-slate-300 space-y-1.5 list-decimal list-inside">
            <li>Select your industry preset first (currently matched to this prompt).</li>
            <li>
              Copy the generated prompt and paste it into ChatGPT, Gemini, or another AI assistant
              together with the client&rsquo;s website URL or business notes.
            </li>
            <li>
              Copy the AI&rsquo;s JSON response and paste it into <strong>Import JSON</strong> to
              auto-fill the form, then review warnings and confirm verification items.
            </li>
          </ol>

          {copyError && (
            <div
              role="alert"
              className="rounded-md border border-amber-400/70 dark:border-amber-500/40 bg-amber-50 dark:bg-amber-950/40 px-3.5 py-2.5 text-xs text-amber-900 dark:text-amber-200"
            >
              {copyError}
            </div>
          )}

          <div>
            <span className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Generated Prompt Preview (Editable Business Fields Only)
            </span>
            <pre className="max-h-[46vh] overflow-auto rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3.5 font-mono text-xs leading-relaxed text-slate-800 dark:text-slate-200 whitespace-pre-wrap break-words select-all">
              <code>{promptText}</code>
            </pre>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 px-4 sm:px-5 py-3.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/90">
          <button
            type="button"
            onClick={handleDownloadTemplate}
            className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-2 text-xs font-medium rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            <Download aria-hidden="true" className="w-3.5 h-3.5" />
            <span>Download Blank Template (.json)</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center min-h-[38px] px-3 py-2 text-xs font-medium rounded-md border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            >
              Close
            </button>
            <button
              type="button"
              onClick={handleCopyPrompt}
              className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-2 text-xs font-semibold rounded-md bg-indigo-600 hover:bg-indigo-500 text-white transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
            >
              {copied ? (
                <>
                  <Check aria-hidden="true" className="w-3.5 h-3.5" />
                  <span>Copied!</span>
                </>
              ) : (
                <>
                  <Copy aria-hidden="true" className="w-3.5 h-3.5" />
                  <span>Copy Prompt for ChatGPT / Gemini</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
