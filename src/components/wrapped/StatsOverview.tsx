import type { WrappedStats } from '../../types/index.js';
import {
  formatAverageStreamLength,
  formatCount,
  formatDuration,
  formatPercent,
} from './formatters.js';

interface StatsOverviewProps {
  stats: WrappedStats;
}

export default function StatsOverview({ stats }: StatsOverviewProps) {
  const metrics = [
    { label: 'Total listening time', value: formatDuration(stats.totalMsPlayed) },
    { label: 'Total streams', value: formatCount(stats.totalPlayCount) },
    { label: 'Unique tracks', value: formatCount(stats.uniqueTrackCount) },
    { label: 'Unique artists', value: formatCount(stats.uniqueArtistCount) },
    { label: 'Unique albums', value: formatCount(stats.uniqueAlbumCount) },
    { label: 'Skip rate', value: formatPercent(stats.skipRate) },
    { label: 'Shuffle rate', value: formatPercent(stats.shuffleRate) },
    {
      label: 'AVG STREAM LENGTH',
      value: formatAverageStreamLength(
        stats.totalPlayCount === 0 ? 0 : stats.totalMsPlayed / stats.totalPlayCount
      ),
    },
  ];

  return (
    <section aria-labelledby="stats-overview-title">
      <h2
        className="mb-3 font-mono text-xs uppercase tracking-[0.2em] text-accent-text"
        id="stats-overview-title"
      >
        OVERVIEW / ALL METRICS
      </h2>
      <dl className="grid gap-px border border-border bg-surface-elevated sm:grid-cols-2 lg:grid-cols-4">
        {metrics.map((metric) => (
          <div className="min-w-0 bg-canvas p-4" key={metric.label}>
            <dt className="font-mono text-[10px] uppercase tracking-wide text-text-muted">
              {metric.label}
            </dt>
            <dd className="mt-2 break-words font-mono text-xl font-semibold text-text-primary">
              {metric.value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
