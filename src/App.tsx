import { useState } from 'react';
import DataGuideModal from './components/wrapped/DataGuideModal.js';
import FileDropzone from './components/wrapped/FileDropzone.js';
import IngestionSummary from './components/wrapped/IngestionSummary.js';
import type { IngestionReport } from './types/index.js';

export default function App() {
  const [report, setReport] = useState<IngestionReport | null>(null);
  const [isGuideOpen, setIsGuideOpen] = useState(false);
  const [initialGuidePlatformId, setInitialGuidePlatformId] = useState<string | undefined>();

  const resetImport = () => setReport(null);
  const closeDataGuide = () => setIsGuideOpen(false);
  const openDataGuide = (platformId?: string) => {
    setInitialGuidePlatformId(platformId);
    setIsGuideOpen(true);
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <header className="border-b border-zinc-800 bg-zinc-950">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <span className="font-mono text-lg font-bold tracking-tight text-zinc-100">
            OMNI <span className="text-orange-500">WRAPPED</span>
          </span>
          <button
            className="rounded-none border border-orange-500/50 bg-transparent px-4 py-2 font-mono text-sm text-orange-400 transition-colors hover:border-orange-400 hover:bg-orange-500/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-400"
            onClick={() => openDataGuide()}
            type="button"
          >
            How to export your data?
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12">
        {report === null ? (
          <div className="flex min-h-[calc(100vh-10rem)] items-center justify-center py-8">
            <FileDropzone onIngestionComplete={setReport} onOpenGuide={openDataGuide} />
          </div>
        ) : report.streams.length === 0 ? (
          <div className="mx-auto flex max-w-4xl flex-col items-center gap-6 py-6">
            <IngestionSummary onReset={resetImport} report={report} />
            <FileDropzone onIngestionComplete={setReport} onOpenGuide={openDataGuide} />
          </div>
        ) : (
          <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-[minmax(18rem,0.8fr)_minmax(0,1.2fr)]">
            <IngestionSummary onReset={resetImport} report={report} />
            <section
              aria-labelledby="dashboard-placeholder-heading"
              className="flex min-h-80 flex-col items-center justify-center rounded-none border border-zinc-800 bg-zinc-950 p-8 text-center"
            >
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-orange-400">
                Import complete / Dashboard pending
              </p>
              <h1
                className="mt-4 font-mono text-2xl font-semibold tracking-tight text-zinc-100"
                id="dashboard-placeholder-heading"
              >
                Your Wrapped dashboard starts here
              </h1>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-zinc-400">
                Your listening history is loaded locally. The dashboard will appear in this
                workspace.
              </p>
            </section>
          </div>
        )}
      </main>

      {isGuideOpen && (
        <DataGuideModal initialPlatformId={initialGuidePlatformId} onClose={closeDataGuide} />
      )}
    </div>
  );
}
