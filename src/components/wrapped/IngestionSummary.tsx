import type { IngestionReport } from '../../types/index.js';
import { formatCount } from './formatters.js';

interface IngestionSummaryProps {
  report: IngestionReport;
  defaultOpen?: boolean;
}

export default function IngestionSummary({ report, defaultOpen }: IngestionSummaryProps) {
  return (
    <details className="w-full rounded-none border border-border bg-canvas" open={defaultOpen}>
      <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-3 px-4 py-3 font-mono text-xs text-text-secondary marker:text-accent">
        <span className="uppercase tracking-wider text-accent-text">Import report</span>
        <span>
          {formatCount(report.streams.length)} valid{' '}
          {report.streams.length === 1 ? 'stream' : 'streams'}
          {' / '}
          {formatCount(report.totalRawEntries)} raw entries
        </span>
      </summary>

      <div className="border-t border-border p-4 sm:p-5">
        <dl className="grid gap-px border border-border bg-surface-elevated sm:grid-cols-3">
          <div className="bg-canvas p-3">
            <dt className="font-mono text-[10px] uppercase tracking-wide text-text-muted">
              Raw entries processed
            </dt>
            <dd className="mt-2 font-mono text-lg text-text-primary">
              {formatCount(report.totalRawEntries)}
            </dd>
          </div>
          <div className="bg-canvas p-3">
            <dt className="font-mono text-[10px] uppercase tracking-wide text-text-muted">
              Filtered short plays (&lt; 30s)
            </dt>
            <dd className="mt-2 font-mono text-lg text-text-primary">
              {formatCount(report.skippedShortCount)}
            </dd>
          </div>
          <div className="bg-canvas p-3">
            <dt className="font-mono text-[10px] uppercase tracking-wide text-text-muted">
              Filtered non-music entries
            </dt>
            <dd className="mt-2 font-mono text-lg text-text-primary">
              {formatCount(report.skippedNonMusicCount)}
            </dd>
          </div>
        </dl>

        {report.ignoredFiles.length > 0 && (
          <div className="mt-4 border border-border bg-canvas p-4">
            <h3 className="font-mono text-xs uppercase tracking-wider text-accent-text">
              Ignored non-audio files
            </h3>
            <ul className="mt-3 space-y-2">
              {report.ignoredFiles.map((fileName, index) => (
                <li
                  className="break-all font-mono text-xs text-text-secondary"
                  key={`${fileName}-${index}`}
                >
                  {fileName}
                </li>
              ))}
            </ul>
          </div>
        )}

        {report.errors.length > 0 && (
          <div className="mt-4 border border-border bg-canvas p-4" role="status">
            <h3 className="font-mono text-xs uppercase tracking-wider text-danger-text">
              Files or entries with errors
            </h3>
            <ul className="mt-3 space-y-2">
              {report.errors.map((error, index) => (
                <li
                  className="break-words font-mono text-xs leading-relaxed text-danger-text"
                  key={`${error}-${index}`}
                >
                  {error}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </details>
  );
}
