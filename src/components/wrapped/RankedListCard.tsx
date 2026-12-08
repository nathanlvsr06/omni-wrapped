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
    <section className="min-w-0 border border-zinc-800 bg-zinc-950" aria-label={title}>
      <h2 className="border-b border-zinc-800 px-4 py-3 font-mono text-xs font-semibold tracking-[0.18em] text-orange-400">
        {title}
      </h2>
      {items.length === 0 ? (
        <p className="px-4 py-6 font-mono text-xs text-zinc-500">NO RANKED ITEMS</p>
      ) : (
        <ol className="divide-y divide-zinc-800">
          {items.map((item, index) => {
            const metric = getMetricValue(item, sortMetric);
            const barWidth =
              topMetric > 0 ? Math.max(0, Math.min(100, (metric / topMetric) * 100)) : 0;

            return (
              <li className="px-4 py-3" key={item.key}>
                <div className="flex items-start gap-3">
                  <span className="pt-0.5 font-mono text-xs text-zinc-500">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="break-words text-sm font-medium text-zinc-100">{item.name}</p>
                        {item.subtitle !== undefined && (
                          <p className="mt-1 break-words text-xs text-zinc-500">{item.subtitle}</p>
                        )}
                      </div>
                      <div className="shrink-0 text-right">
                        <p className="font-mono text-xs text-zinc-100">
                          {formatPrimaryMetric(item, sortMetric)}
                        </p>
                        <p className="mt-1 font-mono text-[10px] text-zinc-500">
                          {formatSecondaryMetric(item, sortMetric)}
                        </p>
                      </div>
                    </div>
                    <div aria-hidden="true" className="mt-3 h-1 w-full bg-zinc-800">
                      <div className="h-full bg-orange-500" style={{ width: `${barWidth}%` }} />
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
