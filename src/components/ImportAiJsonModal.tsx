import React, { useEffect, useRef, useState } from 'react';
import { AlertCircle, AlertTriangle, FileJson, Upload, X } from 'lucide-react';
import { SpecFormState } from '../types/spec';
import { AiImportResult, parseAndValidateAiJson } from '../utils/aiFillExchange';

const MAX_IMPORT_FILE_BYTES = 512 * 1024; // 512 KB cap for safety

interface ImportAiJsonModalProps {
  isOpen: boolean;
  state: SpecFormState;
  hasUnsavedData: boolean;
  onApplyImport: (result: AiImportResult) => void;
  onClose: () => void;
}

export function ImportAiJsonModal({
  isOpen,
  state,
  hasUnsavedData,
  onApplyImport,
  onClose,
}: ImportAiJsonModalProps) {
  const [rawJson, setRawJson] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [loadedFileName, setLoadedFileName] = useState<string | null>(null);
  const [pendingConfirmResult, setPendingConfirmResult] = useState<AiImportResult | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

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

  if (!isOpen) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    // Reset input value so re-selecting the same file triggers onChange again
    e.target.value = '';
    if (!file) return;

    setPendingConfirmResult(null);
    setError(null);
    setWarnings([]);

    if (file.size === 0) {
      setLoadedFileName(null);
      setError('The selected file is empty. Please choose a populated .json file.');
      return;
    }

    if (file.size > MAX_IMPORT_FILE_BYTES) {
      setLoadedFileName(null);
      setError(
        `The selected file exceeds the 512 KB limit (${Math.round(
          file.size / 1024
        )} KB). Only structured business JSON templates are supported.`
      );
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      if (!content.trim()) {
        setLoadedFileName(null);
        setError('The selected file contains only whitespace.');
        return;
      }
      // Load into textarea only — user must explicitly click "Apply & Auto-Fill Form"
      setRawJson(content);
      setLoadedFileName(file.name);
      setError(null);
      setWarnings([]);
    };
    reader.onerror = () => {
      setLoadedFileName(null);
      setError('Could not read the selected file. Please paste the JSON text directly.');
    };
    reader.readAsText(file);
  };

  const handleApplyClick = () => {
    setError(null);
    setWarnings([]);
    setPendingConfirmResult(null);

    const result = parseAndValidateAiJson(rawJson, state);
    if (!result.ok || !result.nextState) {
      // Preserve pasted text and keep modal open on failure
      setError(result.error ?? 'Could not import JSON.');
      setWarnings(result.warnings);
      return;
    }

    if (hasUnsavedData) {
      // Require explicit confirmation before overwriting existing client work
      setPendingConfirmResult(result);
      setWarnings(result.warnings);
      return;
    }

    finalizeImport(result);
  };

  const finalizeImport = (result: AiImportResult) => {
    setRawJson('');
    setLoadedFileName(null);
    setError(null);
    setWarnings([]);
    setPendingConfirmResult(null);
    onApplyImport(result);
    onClose();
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
        aria-labelledby="import-ai-json-modal-title"
        className="w-full max-w-2xl max-h-[90vh] flex flex-col rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-4 sm:px-5 py-3.5 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2 min-w-0">
            <FileJson aria-hidden="true" className="w-4 h-4 text-indigo-500 shrink-0" />
            <h2
              id="import-ai-json-modal-title"
              className="text-sm font-semibold text-slate-900 dark:text-white truncate"
            >
              Import AI JSON Response
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Import JSON modal"
            className="inline-flex items-center justify-center h-8 w-8 rounded-md text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            <X aria-hidden="true" className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Paste raw JSON or a Markdown <code className="font-mono">```json</code> block returned
              by ChatGPT or Gemini, or load a <code className="font-mono">.json</code> file.
            </p>
            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                onChange={handleFileChange}
                className="sr-only"
                aria-label="Select JSON file to load"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 min-h-[34px] px-3 py-1.5 text-xs font-medium rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
              >
                <Upload aria-hidden="true" className="w-3.5 h-3.5" />
                <span>Load .json File</span>
              </button>
            </div>
          </div>

          {loadedFileName && (
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Loaded <code className="font-mono text-indigo-600 dark:text-indigo-400">{loadedFileName}</code> into preview below. Review and click <strong>Apply &amp; Auto-Fill Form</strong> to import.
            </p>
          )}

          <div>
            <label
              htmlFor="ai-json-import-textarea"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
            >
              AI JSON Payload
            </label>
            <textarea
              id="ai-json-import-textarea"
              rows={10}
              value={rawJson}
              onChange={(e) => {
                setRawJson(e.target.value);
                if (pendingConfirmResult) setPendingConfirmResult(null);
              }}
              placeholder={'{\n  "businessName": "Summit Flow Plumbing",\n  "phone": "(903) 893-3060",\n  "addressLocality": "Austin",\n  "addressRegion": "TX",\n  "addressCountry": "US"\n}'}
              className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2.5 font-mono text-xs leading-relaxed text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 resize-y"
            />
          </div>

          {/* Validation Error Area */}
          {error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-md border border-red-400/70 dark:border-red-500/40 bg-red-50 dark:bg-red-950/40 px-3.5 py-2.5 text-xs text-red-900 dark:text-red-200"
            >
              <AlertCircle
                aria-hidden="true"
                className="w-4 h-4 shrink-0 mt-0.5 text-red-600 dark:text-red-400"
              />
              <span>{error}</span>
            </div>
          )}

          {/* Unsaved Project Overwrite Confirmation */}
          {pendingConfirmResult && (
            <div
              role="alert"
              className="rounded-md border border-amber-400/70 dark:border-amber-500/40 bg-amber-50 dark:bg-amber-950/40 p-3.5 text-xs text-amber-950 dark:text-amber-100 space-y-2.5"
            >
              <div className="flex items-start gap-2">
                <AlertTriangle
                  aria-hidden="true"
                  className="w-4 h-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400"
                />
                <p className="leading-relaxed">
                  <strong>Confirm applying {pendingConfirmResult.importedFieldsCount} imported field(s):</strong>{' '}
                  This project already contains entered client data. Matching fields will be updated
                  (omitted fields are preserved, and verification flags stay unconfirmed). You can
                  also Undo right after applying.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 pl-6">
                <button
                  type="button"
                  onClick={() => finalizeImport(pendingConfirmResult)}
                  className="inline-flex items-center min-h-[32px] px-3 py-1 text-xs font-semibold rounded-md bg-amber-600 hover:bg-amber-500 text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                >
                  Confirm &amp; Apply Import
                </button>
                <button
                  type="button"
                  onClick={() => setPendingConfirmResult(null)}
                  className="inline-flex items-center min-h-[32px] px-3 py-1 text-xs font-medium rounded-md border border-amber-400/70 dark:border-amber-600/60 bg-white dark:bg-slate-900 text-amber-900 dark:text-amber-200 hover:bg-amber-100/70 dark:hover:bg-slate-800 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {/* Warnings Area */}
          {warnings.length > 0 && (
            <div
              role="status"
              className="rounded-md border border-amber-300/70 dark:border-amber-500/30 bg-amber-50/80 dark:bg-amber-950/30 px-3.5 py-2.5 text-xs text-amber-900 dark:text-amber-200 space-y-1"
            >
              <p className="font-semibold">Import Warnings ({warnings.length})</p>
              <ul className="list-disc pl-4 space-y-0.5 text-[11px] text-amber-800 dark:text-amber-200/90">
                {warnings.map((w, idx) => (
                  <li key={idx}>{w}</li>
                ))}
              </ul>
            </div>
          )}

          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Safety rules: Only allowlisted editable fields are accepted. Verification flags (
            <code className="font-mono">publicAddressConfirmed</code>,{' '}
            <code className="font-mono">reviewsVerified</code>,{' '}
            <code className="font-mono">trustSignalsVerified</code>) can never be enabled by AI
            import, and SAB privacy protections remain locked.
          </p>
        </div>

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-end gap-2 px-4 sm:px-5 py-3.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/90">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center min-h-[38px] px-3 py-2 text-xs font-medium rounded-md border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleApplyClick}
            className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-2 text-xs font-semibold rounded-md bg-indigo-600 hover:bg-indigo-500 text-white transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
          >
            <FileJson aria-hidden="true" className="w-3.5 h-3.5" />
            <span>Apply &amp; Auto-Fill Form</span>
          </button>
        </div>
      </div>
    </div>
  );
}
