import type { IngestionReport } from '../../types/index.js';

interface IngestionSummaryProps {
  report: IngestionReport;
  onReset: () => void;
}

export default function IngestionSummary({ report, onReset }: IngestionSummaryProps) {
  return (
    <section
      aria-labelledby="ingestion-summary-heading"
      className="w-full rounded-none border border-zinc-800 bg-zinc-950 p-5 sm:p-6"
    >
      <div className="flex flex-col gap-4 border-b border-zinc-800 pb-5 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-orange-400">
            Import report
          </p>
          <h2
            className="mt-2 font-mono text-lg font-semibold text-zinc-100"
            id="ingestion-summary-heading"
          >
            INGESTION SUMMARY
          </h2>
          <p className="mt-2 text-sm text-zinc-400">
            <span className="font-mono text-orange-400">{report.streams.length}</span> valid music{' '}
            {report.streams.length === 1 ? 'stream' : 'streams'} loaded
          </p>
        </div>
        <button
          className="inline-flex shrink-0 items-center justify-center rounded-none border border-orange-500 px-4 py-2 font-mono text-xs text-orange-400 transition-colors hover:bg-orange-500 hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-400"
          onClick={onReset}
          type="button"
        >
          RESET / IMPORT NEW FILES
        </button>
      </div>

      <dl className="mt-5 grid gap-px border border-zinc-800 bg-zinc-800 sm:grid-cols-3">
        <div className="bg-zinc-950 p-4">
          <dt className="font-mono text-[11px] uppercase tracking-wide text-zinc-500">
            Raw entries processed
          </dt>
          <dd className="mt-2 font-mono text-2xl text-zinc-100">{report.totalRawEntries}</dd>
        </div>
        <div className="bg-zinc-950 p-4">
          <dt className="font-mono text-[11px] uppercase tracking-wide text-zinc-500">
            Filtered short plays (&lt; 30s)
          </dt>
          <dd className="mt-2 font-mono text-2xl text-zinc-100">{report.skippedShortCount}</dd>
        </div>
        <div className="bg-zinc-950 p-4">
          <dt className="font-mono text-[11px] uppercase tracking-wide text-zinc-500">
            Filtered non-music entries
          </dt>
          <dd className="mt-2 font-mono text-2xl text-zinc-100">{report.skippedNonMusicCount}</dd>
        </div>
      </dl>

      {report.ignoredFiles.length > 0 && (
        <div className="mt-5 rounded-none border border-zinc-800 bg-zinc-950 p-4">
          <h3 className="font-mono text-xs uppercase tracking-wider text-orange-400">
            Ignored non-audio files
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-zinc-400">
            Only Spotify audio history JSON files are imported. Other selected files, such as video
            history, were ignored.
          </p>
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
        <div className="mt-5 rounded-none border border-zinc-800 bg-zinc-950 p-4" role="status">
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
    </section>
  );
}
