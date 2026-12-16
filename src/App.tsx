import { useState } from 'react';
import DataGuideModal from './components/wrapped/DataGuideModal.js';
import FileDropzone from './components/wrapped/FileDropzone.js';
import IngestionSummary from './components/wrapped/IngestionSummary.js';
import WrappedDashboard from './components/wrapped/WrappedDashboard.js';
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
    <div className="flex min-h-screen flex-col bg-canvas text-text-primary">
      <header className="w-full border-b border-border bg-canvas">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <span className="font-mono text-lg font-bold tracking-tight text-text-primary">
            OMNI <span className="text-accent">WRAPPED</span>
          </span>
          <button
            className="rounded-none border border-accent/50 bg-transparent px-4 py-2 font-mono text-sm text-accent-text transition-colors hover:border-accent-text hover:bg-accent/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-text"
            onClick={() => openDataGuide()}
            type="button"
          >
            How to export your data?
          </button>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col px-4 py-8 sm:px-6 sm:py-12">
        {report === null ? (
          <div className="flex flex-1 items-center justify-center py-8">
            <FileDropzone onIngestionComplete={setReport} onOpenGuide={openDataGuide} />
          </div>
        ) : report.streams.length === 0 ? (
          <div className="mx-auto flex max-w-4xl flex-col items-center gap-6 py-6">
            <IngestionSummary defaultOpen report={report} />
            <FileDropzone onIngestionComplete={setReport} onOpenGuide={openDataGuide} />
          </div>
        ) : (
          <WrappedDashboard onReset={resetImport} report={report} />
        )}
      </main>

      <footer className="w-full border-t border-border bg-canvas">
        <div className="mx-auto flex max-w-7xl justify-end px-4 py-3 sm:px-6">
          <a
            aria-label={`Omni Wrapped version v${__APP_VERSION__} (opens in a new tab)`}
            className="font-mono text-xs text-text-muted transition-colors hover:text-accent"
            href="https://github.com/nathanlvsr06/omni-wrapped/releases"
            rel="noopener noreferrer"
            target="_blank"
          >
            v{__APP_VERSION__}
          </a>
        </div>
      </footer>

      {isGuideOpen && (
        <DataGuideModal initialPlatformId={initialGuidePlatformId} onClose={closeDataGuide} />
      )}
    </div>
  );
}
