import { useMemo, useState } from 'react';
import { computeWrappedStats, filterStreamsByTime, getAvailableYears } from '../../engine/index.js';
import type { IngestionReport } from '../../types/stream.js';
import type { SortMetric, TimeFilter } from '../../types/stats.js';
import DistributionCharts from './DistributionCharts.js';
import FilterBar from './FilterBar.js';
import IngestionSummary from './IngestionSummary.js';
import RankedListCard from './RankedListCard.js';
import StatsOverview from './StatsOverview.js';

interface WrappedDashboardProps {
  report: IngestionReport;
  onReset: () => void;
}

export default function WrappedDashboard({ report, onReset }: WrappedDashboardProps) {
  const [timeFilter, setTimeFilter] = useState<TimeFilter>({ type: 'all' });
  const [sortMetric, setSortMetric] = useState<SortMetric>('playTime');
  const availableYears = useMemo(() => getAvailableYears(report.streams), [report.streams]);
  const filteredStreams = useMemo(
    () => filterStreamsByTime(report.streams, timeFilter),
    [report.streams, timeFilter]
  );
  const stats = useMemo(
    () => computeWrappedStats(filteredStreams, { sortBy: sortMetric, topLimit: 10 }),
    [filteredStreams, sortMetric]
  );

  const clearTimeFilter = () => setTimeFilter({ type: 'all' });

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6">
      <header className="flex flex-col gap-4 border border-border bg-canvas p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-accent-text">
            LISTENING REPORT
          </p>
          <h1 className="mt-2 font-mono text-xl font-semibold text-text-primary sm:text-2xl">
            Your Wrapped
          </h1>
        </div>
        <button
          className="self-start border border-accent px-4 py-2 font-mono text-xs text-accent-text transition-colors hover:bg-accent hover:text-text-inverse focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-text sm:self-auto"
          onClick={onReset}
          type="button"
        >
          RESET / IMPORT NEW FILES
        </button>
      </header>

      <FilterBar
        availableYears={availableYears}
        onSortMetricChange={setSortMetric}
        onTimeFilterChange={setTimeFilter}
        sortMetric={sortMetric}
        timeFilter={timeFilter}
      />

      <IngestionSummary report={report} />

      {filteredStreams.length === 0 ? (
        <section className="border border-border bg-canvas p-8 text-center" role="status">
          <p className="font-mono text-sm text-text-secondary">NO STREAMS IN THIS UTC RANGE</p>
          <p className="mt-2 text-sm text-text-muted">
            Choose another year or date range to view listening activity.
          </p>
          <button
            className="mt-5 border border-accent px-4 py-2 font-mono text-xs text-accent-text transition-colors hover:bg-accent hover:text-text-inverse focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-text"
            onClick={clearTimeFilter}
            type="button"
          >
            RESET FILTER / ALL TIME
          </button>
        </section>
      ) : (
        <>
          <StatsOverview stats={stats} />

          <section aria-labelledby="rankings-heading">
            <h2
              className="mb-3 font-mono text-xs uppercase tracking-[0.2em] text-accent-text"
              id="rankings-heading"
            >
              TOP LISTENING / RANKED
            </h2>
            <div className="grid min-w-0 grid-cols-1 gap-4 lg:grid-cols-3">
              <RankedListCard
                items={stats.topArtists}
                sortMetric={sortMetric}
                title="TOP ARTISTS"
              />
              <RankedListCard items={stats.topTracks} sortMetric={sortMetric} title="TOP TRACKS" />
              <RankedListCard items={stats.topAlbums} sortMetric={sortMetric} title="TOP ALBUMS" />
            </div>
          </section>

          <DistributionCharts stats={stats} />
        </>
      )}
    </div>
  );
}
