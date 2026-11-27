import React from 'react';
import { ChevronDown } from 'lucide-react';

interface AccordionSectionProps {
  id: string;
  stepNumber: string;
  title: string;
  summary: string;
  isOpen: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}

export function AccordionSection({
  id,
  stepNumber,
  title,
  summary,
  isOpen,
  onToggle,
  children,
}: AccordionSectionProps) {
  const headerId = `accordion-header-${id}`;
  const panelId = `accordion-panel-${id}`;

  return (
    <section
      aria-labelledby={headerId}
      className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 transition-colors"
    >
      <h2 id={headerId} className="m-0">
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={isOpen}
          aria-controls={panelId}
          className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-inset hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer"
        >
          <div className="min-w-0 flex-1">
            <div className="flex items-baseline gap-2.5">
              <span className="font-mono text-xs font-semibold tabular-nums text-indigo-600 dark:text-indigo-400 shrink-0">
                {stepNumber}.
              </span>
              <span className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                {title}
              </span>
            </div>
            <p className="mt-1 pl-6 text-xs text-slate-500 dark:text-slate-400 truncate">
              {summary}
            </p>
          </div>
          <ChevronDown
            aria-hidden="true"
            className={`w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0 transition-transform duration-150 ${
              isOpen ? 'rotate-180 text-indigo-600 dark:text-indigo-400' : ''
            }`}
          />
        </button>
      </h2>

      {isOpen && (
        <div
          id={panelId}
          role="region"
          aria-labelledby={headerId}
          className="px-5 pb-5 pt-4 border-t border-slate-200 dark:border-slate-800 space-y-5"
        >
          {children}
        </div>
      )}
    </section>
  );
}
