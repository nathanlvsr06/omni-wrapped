import { useState } from 'react';
import type { ChangeEvent, DragEvent } from 'react';
import { ingestSpotifyFiles } from '../../parsers/index.js';
import type { SpotifyInputFile } from '../../parsers/index.js';
import { platformGuides } from '../../data/platformGuides.js';
import type { IngestionReport } from '../../types/index.js';
import PlatformIcon from './PlatformIcon.js';

interface FileDropzoneProps {
  onIngestionComplete: (report: IngestionReport) => void;
  onOpenGuide: (platformId: string) => void;
}

export default function FileDropzone({ onIngestionComplete, onOpenGuide }: FileDropzoneProps) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [readError, setReadError] = useState<string | null>(null);

  const processFiles = async (files: readonly File[]) => {
    if (files.length === 0 || isProcessing) {
      return;
    }

    setIsProcessing(true);
    setReadError(null);

    try {
      const inputs: SpotifyInputFile[] = await Promise.all(
        files.map(async (file) => ({
          name: file.name,
          content: await file.text(),
        }))
      );
      onIngestionComplete(ingestSpotifyFiles(inputs));
    } catch {
      setReadError('One or more files could not be read. Please try selecting the export again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleFileSelection = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.currentTarget.files ?? []);
    event.currentTarget.value = '';
    void processFiles(files);
  };

  const handleDragOver = (event: DragEvent<HTMLElement>) => {
    event.preventDefault();
    if (!isProcessing) {
      setIsDragging(true);
    }
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (event: DragEvent<HTMLElement>) => {
    event.preventDefault();
    setIsDragging(false);
    if (!isProcessing) {
      void processFiles(Array.from(event.dataTransfer.files));
    }
  };

  return (
    <section
      aria-busy={isProcessing}
      className={`w-full max-w-2xl rounded-none border border-dashed p-6 text-center transition-colors lg:p-12 ${
        isDragging
          ? 'border-accent bg-accent/5'
          : 'border-border bg-canvas hover:border-border-strong'
      }`}
      onDragLeave={handleDragLeave}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      <div className="mx-auto flex max-w-xl flex-col items-center gap-6">
        <div className="space-y-3">
          <h1 className="font-mono text-xl font-semibold tracking-tight text-text-primary sm:text-2xl">
            Your music Wrapped, all in one place.
          </h1>
          <p className="text-sm leading-relaxed text-text-secondary">
            Select or drop your exported streaming history files.
          </p>
        </div>

        <label className="inline-flex cursor-pointer items-center justify-center rounded-none border border-accent bg-accent px-5 py-3 font-mono text-sm font-semibold text-text-inverse transition-colors hover:border-accent-hover hover:bg-accent-hover focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent-text has-disabled:cursor-not-allowed has-disabled:opacity-60">
          {isProcessing ? 'PROCESSING FILES…' : 'SELECT JSON FILES'}
          <input
            accept=".json,application/json"
            className="sr-only"
            disabled={isProcessing}
            multiple
            onChange={handleFileSelection}
            type="file"
          />
        </label>

        <p aria-live="polite" className="min-h-6 font-mono text-xs text-text-muted">
          {isProcessing ? 'Reading and parsing in browser memory…' : 'OR DROP FILES HERE'}
        </p>

        {readError !== null && (
          <p
            className="w-full rounded-none border border-danger bg-danger/10 px-4 py-3 text-left text-sm text-danger-text"
            role="alert"
          >
            {readError}
          </p>
        )}

        <div className="w-full rounded-none border border-border bg-canvas p-4 text-left">
          <p className="font-mono text-xs uppercase tracking-wider text-accent-text">
            Privacy notice
          </p>
          <p className="mt-2 text-sm leading-relaxed text-text-secondary">
            All files are processed 100% locally in browser memory; zero network uploads.
          </p>
        </div>

        <section aria-labelledby="supported-platforms-heading" className="w-full text-left">
          <h2
            className="font-mono text-xs uppercase tracking-[0.2em] text-text-secondary"
            id="supported-platforms-heading"
          >
            SUPPORTED PLATFORMS
          </h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {platformGuides.map((guide) => (
              <button
                className="inline-flex items-center gap-2 rounded-none border border-border bg-canvas px-3 py-2 font-mono text-xs text-text-secondary transition-colors hover:border-accent hover:text-accent-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                key={guide.id}
                onClick={() => onOpenGuide(guide.id)}
                type="button"
              >
                <PlatformIcon className="h-5 w-5 text-accent-text" platformId={guide.id} />
                <span>{guide.name}</span>
              </button>
            ))}
          </div>
        </section>
      </div>
    </section>
  );
}
