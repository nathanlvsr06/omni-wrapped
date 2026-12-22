import type { RankedItem, SortMetric } from '../../types/index.js';
import { formatCount, formatDuration } from './formatters.js';

interface RankedListCardProps {
  title: string;
  items: readonly RankedItem[];
  sortMetric: SortMetric;
}

function getMetricValue(item: RankedItem, sortMetric: SortMetric): number {
  return sortMetric === 'playTime' ? item.totalMsPlayed : item.playCount;
}

function formatPrimaryMetric(item: RankedItem, sortMetric: SortMetric): string {
  return sortMetric === 'playTime'
    ? formatDuration(item.totalMsPlayed)
    : formatCount(item.playCount);
}

function formatSecondaryMetric(item: RankedItem, sortMetric: SortMetric): string {
  return sortMetric === 'playTime'
    ? `${formatCount(item.playCount)} plays`
    : formatDuration(item.totalMsPlayed);
}

export default function RankedListCard({ title, items, sortMetric }: RankedListCardProps) {
  const topMetric = items[0] === undefined ? 0 : getMetricValue(items[0], sortMetric);

  return (
    <section className="min-w-0 border border-border bg-canvas" aria-label={title}>
      <h2 className="border-b border-border px-4 py-3 font-mono text-xs font-semibold tracking-[0.18em] text-accent-text">
        {title}
      </h2>
      {items.length === 0 ? (
        <p className="px-4 py-6 font-mono text-xs text-text-muted">NO RANKED ITEMS</p>
      ) : (
        <ol className="divide-y divide-border">
          {items.map((item, index) => {
            const metric = getMetricValue(item, sortMetric);
            const barWidth =
              topMetric > 0 ? Math.max(0, Math.min(100, (metric / topMetric) * 100)) : 0;

            return (
              <li className="min-w-0 px-4 py-3" key={item.key}>
                <div className="flex min-w-0 items-start gap-3">
                  <span className="pt-0.5 font-mono text-xs text-text-muted">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex min-w-0 items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="h-5 truncate text-sm font-medium leading-5 text-text-primary">
                          {item.name}
                        </p>
                        {item.subtitle !== undefined && item.subtitle !== '' ? (
                          <p className="mt-1 h-4 truncate text-xs leading-4 text-text-muted">
                            {item.subtitle}
                          </p>
                        ) : (
                          <p aria-hidden="true" className="mt-1 h-4 text-xs leading-4" />
                        )}
                      </div>
                      <div className="shrink-0 text-right">
                        <p className="font-mono text-xs text-text-primary">
                          {formatPrimaryMetric(item, sortMetric)}
                        </p>
                        <p className="mt-1 font-mono text-[10px] text-text-muted">
                          {formatSecondaryMetric(item, sortMetric)}
                        </p>
                      </div>
                    </div>
                    <div aria-hidden="true" className="mt-3 h-1 w-full bg-surface-elevated">
                      <div className="h-full bg-accent" style={{ width: `${barWidth}%` }} />
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
