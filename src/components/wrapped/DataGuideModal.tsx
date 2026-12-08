import { useEffect, useState } from 'react';
import type { MouseEvent } from 'react';
import { platformGuides } from '../../data/platformGuides.js';
import type { PlatformGuide } from '../../data/platformGuides.js';

interface DataGuideModalProps {
  onClose: () => void;
  initialPlatformId?: string;
}

export default function DataGuideModal({ onClose, initialPlatformId }: DataGuideModalProps) {
  const [selectedGuideId, setSelectedGuideId] = useState(
    initialPlatformId ?? platformGuides[0]?.id ?? ''
  );

  useEffect(() => {
    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const selectedGuide = platformGuides.find((guide) => guide.id === selectedGuideId);

  const handleBackdropClick = (event: MouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget) {
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 sm:p-6"
      onClick={handleBackdropClick}
    >
      <section
        aria-labelledby="data-guide-title"
        aria-modal="true"
        className="flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-none border border-zinc-800 bg-zinc-900 text-zinc-100"
        role="dialog"
      >
        <header className="flex items-start justify-between gap-4 border-b border-zinc-800 px-5 py-4 sm:px-7">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-orange-400">
              PLATFORM DATA GUIDE
            </p>
            <h2 className="mt-2 font-mono text-xl font-semibold" id="data-guide-title">
              How to export your data?
            </h2>
          </div>
          <button
            autoFocus
            aria-label="Close data guide"
            className="rounded-none border border-zinc-800 px-3 py-2 font-mono text-sm text-zinc-300 hover:border-orange-500 hover:text-orange-400 focus-visible:outline-2 focus-visible:outline-orange-500"
            onClick={onClose}
            type="button"
          >
            CLOSE <span aria-hidden="true">×</span>
          </button>
        </header>

        <div className="grid min-h-0 flex-1 lg:grid-cols-[14rem_minmax(0,1fr)]">
          <nav
            aria-label="Choose a streaming platform"
            className="flex gap-2 overflow-x-auto border-b border-zinc-800 p-3 lg:flex-col lg:overflow-y-auto lg:border-b-0 lg:border-r"
          >
            {platformGuides.map((guide) => (
              <PlatformButton
                guide={guide}
                isSelected={guide.id === selectedGuideId}
                key={guide.id}
                onSelect={setSelectedGuideId}
              />
            ))}
          </nav>

          <div className="min-h-0 overflow-y-auto p-5 sm:p-7">
            {selectedGuide === undefined ? (
              <p className="text-sm text-zinc-400">No platform guides are available yet.</p>
            ) : (
              <GuideDetails guide={selectedGuide} />
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

interface PlatformButtonProps {
  guide: PlatformGuide;
  isSelected: boolean;
  onSelect: (id: string) => void;
}

function PlatformButton({ guide, isSelected, onSelect }: PlatformButtonProps) {
  return (
    <button
      aria-pressed={isSelected}
      className={`shrink-0 rounded-none border px-4 py-3 text-left font-mono text-sm transition-colors lg:w-full ${
        isSelected
          ? 'border-orange-500 bg-orange-500/10 text-orange-400'
          : 'border-zinc-800 text-zinc-400 hover:border-zinc-600 hover:text-zinc-100'
      }`}
      onClick={() => onSelect(guide.id)}
      type="button"
    >
      <span className="mr-2 text-orange-500">&gt;</span>
      {guide.name}
    </button>
  );
}

interface GuideDetailsProps {
  guide: PlatformGuide;
}

function GuideDetails({ guide }: GuideDetailsProps) {
  return (
    <article className="mx-auto max-w-2xl">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-zinc-800 pb-5">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-zinc-500">
            {guide.id.toUpperCase()} / EXPORT INSTRUCTIONS
          </p>
          <h3 className="mt-2 text-2xl font-semibold text-zinc-100">{guide.name}</h3>
        </div>
        <div className="rounded-none border border-zinc-800 px-3 py-2">
          <p className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
            Estimated wait
          </p>
          <p className="mt-1 max-w-xs text-sm text-zinc-300">{guide.estimatedWait}</p>
        </div>
      </div>

      {guide.privacyUrl !== undefined && (
        <a
          className="mt-5 inline-flex rounded-none border border-orange-500/60 px-3 py-2 font-mono text-sm text-orange-400 hover:border-orange-400 hover:bg-orange-500/10 focus-visible:outline-2 focus-visible:outline-orange-500"
          href={guide.privacyUrl}
          rel="noopener noreferrer"
          target="_blank"
        >
          Open {guide.name} privacy settings <span aria-hidden="true">↗</span>
        </a>
      )}

      <section className="mt-6">
        <h4 className="font-mono text-sm uppercase tracking-wider text-zinc-300">Steps</h4>
        <ol className="mt-3 space-y-3">
          {guide.steps.map((step, index) => (
            <li
              className="flex gap-3 text-sm leading-relaxed text-zinc-300"
              key={`${guide.id}-step-${index}`}
            >
              <span className="font-mono text-orange-400">
                {String(index + 1).padStart(2, '0')}.
              </span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-6 rounded-none border border-zinc-800 bg-zinc-950/70 p-4">
        <h4 className="font-mono text-sm uppercase tracking-wider text-zinc-300">Expected files</h4>
        <ul className="mt-3 space-y-2">
          {guide.expectedFiles.map((filePattern) => (
            <li className="break-all font-mono text-sm text-orange-400" key={filePattern}>
              {filePattern}
            </li>
          ))}
        </ul>
      </section>

      {guide.notes.length > 0 && (
        <section className="mt-6">
          <h4 className="font-mono text-sm uppercase tracking-wider text-zinc-300">
            Important notes
          </h4>
          <ul className="mt-3 list-inside list-disc space-y-2 text-sm leading-relaxed text-zinc-400 marker:text-orange-500">
            {guide.notes.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}
