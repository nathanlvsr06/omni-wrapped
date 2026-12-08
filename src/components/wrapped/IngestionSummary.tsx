import type { IngestionReport } from '../../types/index.js';
import { formatCount } from './formatters.js';

interface IngestionSummaryProps {
  report: IngestionReport;
  defaultOpen?: boolean;
}

export default function IngestionSummary({ report, defaultOpen }: IngestionSummaryProps) {
  return (
    <details className="w-full rounded-none border border-zinc-800 bg-zinc-950" open={defaultOpen}>
      <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-3 px-4 py-3 font-mono text-xs text-zinc-300 marker:text-orange-500">
        <span className="uppercase tracking-wider text-orange-400">Import report</span>
        <span>
          {formatCount(report.streams.length)} valid{' '}
          {report.streams.length === 1 ? 'stream' : 'streams'}
          {' / '}
          {formatCount(report.totalRawEntries)} raw entries
        </span>
      </summary>

      <div className="border-t border-zinc-800 p-4 sm:p-5">
        <dl className="grid gap-px border border-zinc-800 bg-zinc-800 sm:grid-cols-3">
          <div className="bg-zinc-950 p-3">
            <dt className="font-mono text-[10px] uppercase tracking-wide text-zinc-500">
              Raw entries processed
            </dt>
            <dd className="mt-2 font-mono text-lg text-zinc-100">
              {formatCount(report.totalRawEntries)}
            </dd>
          </div>
          <div className="bg-zinc-950 p-3">
            <dt className="font-mono text-[10px] uppercase tracking-wide text-zinc-500">
              Filtered short plays (&lt; 30s)
            </dt>
            <dd className="mt-2 font-mono text-lg text-zinc-100">
              {formatCount(report.skippedShortCount)}
            </dd>
          </div>
          <div className="bg-zinc-950 p-3">
            <dt className="font-mono text-[10px] uppercase tracking-wide text-zinc-500">
              Filtered non-music entries
            </dt>
            <dd className="mt-2 font-mono text-lg text-zinc-100">
              {formatCount(report.skippedNonMusicCount)}
            </dd>
          </div>
        </dl>

        {report.ignoredFiles.length > 0 && (
          <div className="mt-4 border border-zinc-800 bg-zinc-950 p-4">
            <h3 className="font-mono text-xs uppercase tracking-wider text-orange-400">
              Ignored non-audio files
            </h3>
            <ul className="mt-3 space-y-2">
              {report.ignoredFiles.map((fileName, index) => (
                <li
                  className="break-all font-mono text-xs text-zinc-300"
                  key={`${fileName}-${index}`}
                >
                  {fileName}
                </li>
              ))}
            </ul>
          </div>
        )}

        {report.errors.length > 0 && (
          <div className="mt-4 border border-zinc-800 bg-zinc-950 p-4" role="status">
            <h3 className="font-mono text-xs uppercase tracking-wider text-orange-400">
              Files or entries with errors
            </h3>
            <ul className="mt-3 space-y-2">
              {report.errors.map((error, index) => (
                <li
                  className="break-words font-mono text-xs leading-relaxed text-orange-200"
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
