import type { NormalizedStream, TimeFilter } from '../types/index.js';

function getUtcYear(timestamp: number): number | undefined {
  if (!Number.isFinite(timestamp)) {
    return undefined;
  }

  const date = new Date(timestamp);
  if (!Number.isFinite(date.getTime())) {
    return undefined;
  }

  return date.getUTCFullYear();
}

export function getAvailableYears(streams: readonly NormalizedStream[]): number[] {
  const years = new Set<number>();

  for (const stream of streams) {
    const year = getUtcYear(stream.timestamp);
    if (year !== undefined) {
      years.add(year);
    }
  }

  return [...years].sort((left, right) => left - right);
}

export function filterStreamsByTime(
  streams: readonly NormalizedStream[],
  filter: TimeFilter
): NormalizedStream[] {
  switch (filter.type) {
    case 'all':
      return [...streams];
    case 'year':
      return streams.filter((stream) => getUtcYear(stream.timestamp) === filter.year);
    case 'custom':
      if (filter.startTimestamp > filter.endTimestamp) {
        return [];
      }

      return streams.filter(
        (stream) =>
          stream.timestamp >= filter.startTimestamp && stream.timestamp <= filter.endTimestamp
      );
  }
}
