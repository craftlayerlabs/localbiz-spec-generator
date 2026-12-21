import { useMemo, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Download,
  FileJson,
  KeyRound,
  Package,
} from 'lucide-react';
import type { MotherTemplateExportResult } from '../utils/motherTemplateExporter';
import { buildZipArchive } from '../utils/zipBuilder';

type ExportFileTab = 'systemConfig' | 'siteData' | 'manifest';

interface MotherTemplateExportPanelProps {
  result: MotherTemplateExportResult;
  canonicalUrl: string;
  onCanonicalUrlChange: (value: string) => void;
  onNotify: (message: string) => void;
}

const FILE_TABS: Array<{
  id: ExportFileTab;
  fileName: string;
  targetPath: string;
  description: string;
}> = [
  {
    id: 'systemConfig',
    fileName: 'systemConfig.json',
    targetPath: 'src/config/systemConfig.json',
    description: 'Protected builder & architecture config (not editable by client CMS)',
  },
  {
    id: 'siteData',
    fileName: 'siteData.json',
    targetPath: 'src/config/siteData.json',
    description: 'Pages CMS editable business content (hours, areas, gallery, team, FAQ)',
  },
  {
    id: 'manifest',
    fileName: 'craftlayer.manifest.json',
    targetPath: 'craftlayer.manifest.json',
    description: 'Template compatibility & schema version metadata',
  },
];

function triggerJsonDownload(fileName: string, content: string) {
  const blob = new Blob([content], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function triggerZipDownload(fileName: string, bytes: Uint8Array) {
  const buffer = bytes.buffer.slice(
    bytes.byteOffset,
    bytes.byteOffset + bytes.byteLength,
  ) as ArrayBuffer;
  const blob = new Blob([buffer], { type: 'application/zip' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function toBundleSlug(name: unknown): string {
  const raw = typeof name === 'string' ? name : '';
  const slug = raw
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return slug || 'craftlayer-bundle';
}

export function MotherTemplateExportPanel({
  result,
  canonicalUrl,
  onCanonicalUrlChange,
  onNotify,
}: MotherTemplateExportPanelProps) {
  const [activeFile, setActiveFile] = useState<ExportFileTab>('systemConfig');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const activeJson = useMemo(() => {
    if (activeFile === 'systemConfig') return result.systemConfigJson;
    if (activeFile === 'siteData') return result.siteDataJson;
    return result.manifestJson;
  }, [activeFile, result]);

  const activeMeta = FILE_TABS.find((t) => t.id === activeFile) ?? FILE_TABS[0];
  const lines = useMemo(() => activeJson.split('\n'), [activeJson]);

  const copyText = async (text: string, key: string, toastMessage: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      onNotify(toastMessage);
      window.setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 2000);
    } catch {
      onNotify('Unable to copy automatically — please select and copy manually.');
    }
  };

  const handleDownloadCurrent = () => {
    if (!result.ok) return;
    triggerJsonDownload(activeMeta.fileName, activeJson);
    onNotify(`Downloaded ${activeMeta.fileName}`);
  };

  const handleDownloadAll = () => {
    if (!result.ok) return;
    const businessObj = result.systemConfig.business as { name?: string } | undefined;
    const slug = toBundleSlug(businessObj?.name);
    const zipName = `${slug}-mother-template-v${result.templateVersion}.zip`;
    const zipBytes = buildZipArchive([
      { name: 'systemConfig.json', content: result.systemConfigJson },
      { name: 'siteData.json', content: result.siteDataJson },
      { name: 'craftlayer.manifest.json', content: result.manifestJson },
    ]);
    triggerZipDownload(zipName, zipBytes);
    onNotify(`Downloaded ${zipName} (3 JSON files)`);
  };

  return (
    <div className="flex flex-col h-full w-full max-w-full min-w-0 bg-slate-100/70 dark:bg-slate-950">
      {/* Top Action Bar */}
      <div className="shrink-0 px-3 sm:px-5 py-3 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <Package aria-hidden="true" className="w-4 h-4 text-indigo-500 shrink-0" />
            <span className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
              Mother Template v{result.templateVersion} Bundle
            </span>
            <span
              className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                result.ok
                  ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300'
                  : 'bg-red-100 text-red-800 dark:bg-red-500/15 dark:text-red-300'
              }`}
            >
              {result.ok ? 'Valid' : `${result.errors.length} Blocker${result.errors.length === 1 ? '' : 's'}`}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={!result.ok}
              onClick={handleDownloadAll}
              className={`inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                result.ok
                  ? 'bg-indigo-600 hover:bg-indigo-500 text-white cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400'
                  : 'bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-500 cursor-not-allowed'
              }`}
            >
              <Download aria-hidden="true" className="w-3.5 h-3.5" />
              <span>Download Bundle (.zip)</span>
            </button>
          </div>
        </div>

        {/* Canonical Origin URL (required for LIVE export) */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-2">
          <label
            htmlFor="mother-template-canonical-url"
            className="text-xs font-medium text-slate-700 dark:text-slate-300 shrink-0"
          >
            Canonical Origin {result.mode === 'live' ? '(Required in LIVE)' : '(Optional in DEMO)'}
          </label>
          <input
            id="mother-template-canonical-url"
            type="url"
            value={canonicalUrl}
            onChange={(e) => onCanonicalUrlChange(e.target.value)}
            placeholder="https://clientdomain.com"
            className="flex-1 min-h-[36px] rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-1.5 font-mono text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          />
        </div>
      </div>

      {/* Blockers / Warnings / Cloudflare Env Guidance */}
      <div className="shrink-0 max-h-[34vh] overflow-y-auto divide-y divide-slate-200 dark:divide-slate-800 border-b border-slate-200 dark:border-slate-800">
        {result.errors.length > 0 ? (
          <div
            role="alert"
            className="px-3 sm:px-5 py-2.5 bg-red-50/90 dark:bg-red-950/35 text-xs text-red-900 dark:text-red-200"
          >
            <div className="flex items-start gap-2">
              <AlertCircle
                aria-hidden="true"
                className="w-4 h-4 shrink-0 mt-0.5 text-red-600 dark:text-red-400"
              />
              <div className="min-w-0 flex-1 space-y-1">
                <p className="font-semibold">
                  Export Blocked — Resolve {result.errors.length} issue
                  {result.errors.length === 1 ? '' : 's'} before downloading:
                </p>
                <ul className="list-disc pl-4 space-y-0.5 text-[11px] text-red-800 dark:text-red-200/90">
                  {result.errors.map((err, idx) => (
                    <li key={idx}>{err}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        ) : (
          <div className="px-3 sm:px-5 py-2 bg-emerald-50/80 dark:bg-emerald-950/25 text-xs text-emerald-900 dark:text-emerald-200 flex items-center gap-2">
            <CheckCircle2
              aria-hidden="true"
              className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400"
            />
            <span>
              Ready for Mother Template v{result.templateVersion} ({result.mode.toUpperCase()} mode).
              Place <code className="font-mono">systemConfig.json</code> and{' '}
              <code className="font-mono">siteData.json</code> in{' '}
              <code className="font-mono">src/config/</code>. For post-handoff structural updates,
              replace only <code className="font-mono">systemConfig.json</code> so client CMS edits in{' '}
              <code className="font-mono">siteData.json</code> are preserved.
            </span>
          </div>
        )}

        {result.warnings.length > 0 && (
          <div className="px-3 sm:px-5 py-2.5 bg-amber-50/80 dark:bg-amber-950/30 text-xs text-amber-900 dark:text-amber-200">
            <div className="flex items-start gap-2">
              <AlertTriangle
                aria-hidden="true"
                className="w-4 h-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400"
              />
              <div className="min-w-0 flex-1 space-y-1">
                <p className="font-semibold">Warnings ({result.warnings.length})</p>
                <ul className="list-disc pl-4 space-y-0.5 text-[11px] text-amber-800 dark:text-amber-200/90">
                  {result.warnings.map((w, idx) => (
                    <li key={idx}>{w}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* Cloudflare Pages Env Var Guidance */}
        <div className="px-3 sm:px-5 py-2.5 bg-slate-50 dark:bg-slate-900/70 text-xs text-slate-700 dark:text-slate-300">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="flex items-start gap-2 min-w-0 flex-1">
              <KeyRound
                aria-hidden="true"
                className="w-4 h-4 shrink-0 mt-0.5 text-indigo-500"
              />
              <div className="min-w-0 space-y-0.5">
                <p className="font-semibold text-slate-900 dark:text-slate-100">
                  Cloudflare Env Var ({result.deploymentEnvGuidance.provider}):{' '}
                  <code className="font-mono text-indigo-600 dark:text-indigo-400">
                    {result.deploymentEnvGuidance.envVarName}
                  </code>
                </p>
                <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                  {result.deploymentEnvGuidance.instructions}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() =>
                copyText(
                  result.deploymentEnvGuidance.envVarName,
                  'env',
                  `Copied ${result.deploymentEnvGuidance.envVarName}`
                )
              }
              className="inline-flex items-center gap-1 min-h-[30px] px-2.5 py-1 text-[11px] font-medium rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 shrink-0 cursor-pointer"
            >
              {copiedKey === 'env' ? (
                <>
                  <Check aria-hidden="true" className="w-3 h-3 text-emerald-500" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy aria-hidden="true" className="w-3 h-3" />
                  <span>Copy Var</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* File Tabs + File Actions */}
      <div className="shrink-0 flex flex-wrap items-center justify-between gap-2 px-3 sm:px-5 py-2 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        <div role="tablist" aria-label="Export JSON files" className="flex flex-wrap items-center gap-1">
          {FILE_TABS.map((tab) => {
            const active = tab.id === activeFile;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveFile(tab.id)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-mono rounded-md transition-colors cursor-pointer ${
                  active
                    ? 'bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 font-semibold border border-indigo-500/30'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <FileJson aria-hidden="true" className="w-3.5 h-3.5" />
                <span>{tab.fileName}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={!result.ok}
            onClick={() => {
              if (!result.ok) return;
              copyText(activeJson, activeFile, `Copied ${activeMeta.fileName}`);
            }}
            className={`inline-flex items-center gap-1 min-h-[32px] px-2.5 py-1 text-xs font-medium rounded border transition-colors ${
              result.ok
                ? 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 cursor-pointer'
                : 'border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 text-slate-400 cursor-not-allowed'
            }`}
          >
            {copiedKey === activeFile ? (
              <>
                <Check aria-hidden="true" className="w-3.5 h-3.5 text-emerald-500" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy aria-hidden="true" className="w-3.5 h-3.5" />
                <span>Copy</span>
              </>
            )}
          </button>
          <button
            type="button"
            disabled={!result.ok}
            onClick={handleDownloadCurrent}
            className={`inline-flex items-center gap-1 min-h-[32px] px-2.5 py-1 text-xs font-medium rounded border transition-colors ${
              result.ok
                ? 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 cursor-pointer'
                : 'border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 text-slate-400 cursor-not-allowed'
            }`}
          >
            <Download aria-hidden="true" className="w-3.5 h-3.5" />
            <span>Download</span>
          </button>
        </div>
      </div>

      {/* Target Path Helper */}
      <div className="shrink-0 px-3 sm:px-5 py-1.5 bg-slate-50 dark:bg-slate-950/80 border-b border-slate-200/80 dark:border-slate-800/80 text-[11px] text-slate-500 dark:text-slate-400 flex flex-wrap items-center justify-between gap-2">
        <span>
          Target: <code className="font-mono text-slate-700 dark:text-slate-300">{activeMeta.targetPath}</code>
        </span>
        <span>{activeMeta.description}</span>
      </div>

      {/* JSON Viewport */}
      <div
        role="region"
        aria-label={`${activeMeta.fileName} preview`}
        tabIndex={0}
        className="flex-1 w-full max-w-full min-w-0 overflow-auto p-3 sm:p-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-500"
      >
        <pre className="w-full max-w-full overflow-x-auto font-mono text-[12.5px] leading-relaxed text-slate-800 dark:text-slate-200 whitespace-pre-wrap break-words">
          <code className="block w-full max-w-full break-words">
            {lines.map((line, idx) => (
              <div
                key={idx}
                className="flex gap-2.5 sm:gap-4 min-w-0 hover:bg-slate-200/40 dark:hover:bg-slate-900/70 rounded-xs px-1"
              >
                <span
                  aria-hidden="true"
                  className="select-none w-7 sm:w-8 shrink-0 text-right text-slate-400 dark:text-slate-600 tabular-nums text-[11px] leading-relaxed pt-[1px]"
                >
                  {idx + 1}
                </span>
                <span className="min-w-0 flex-1 break-words">
                  {line === '' ? '\u00A0' : line}
                </span>
              </div>
            ))}
          </code>
        </pre>
      </div>
    </div>
  );
}