import type { NormalizedStream } from '../types/stream.js';
import type { RankedItem, SortMetric, WrappedStats } from '../types/stats.js';

function serializeKey(parts: readonly string[]): string {
  return JSON.stringify(parts) ?? '';
}

function compareStrings(left: string, right: string): number {
  if (left < right) {
    return -1;
  }

  if (left > right) {
    return 1;
  }

  return 0;
}

function addRankedItem(
  groups: Map<string, RankedItem>,
  key: string,
  name: string,
  subtitle: string | undefined,
  stream: NormalizedStream
): void {
  const existing = groups.get(key);
  if (existing !== undefined) {
    existing.totalMsPlayed += stream.msPlayed;
    existing.playCount += 1;

    if (compareStrings(name, existing.name) < 0) {
      existing.name = name;
    }

    if (
      subtitle !== undefined &&
      (existing.subtitle === undefined || compareStrings(subtitle, existing.subtitle) < 0)
    ) {
      existing.subtitle = subtitle;
    }

    return;
  }

  groups.set(key, {
    key,
    name,
    ...(subtitle === undefined ? {} : { subtitle }),
    totalMsPlayed: stream.msPlayed,
    playCount: 1,
  });
}

function rankItems(
  groups: Map<string, RankedItem>,
  sortBy: SortMetric,
  topLimit: number
): RankedItem[] {
  return [...groups.values()]
    .sort((left, right) => {
      const metricDifference =
        sortBy === 'playTime'
          ? right.totalMsPlayed - left.totalMsPlayed
          : right.playCount - left.playCount;
      if (metricDifference !== 0) {
        return metricDifference;
      }

      const nameDifference = compareStrings(left.name, right.name);
      return nameDifference !== 0 ? nameDifference : compareStrings(left.key, right.key);
    })
    .slice(0, topLimit)
    .map((item) => ({ ...item }));
}

function getTrackKey(stream: NormalizedStream): string {
  if (stream.trackUri !== null && stream.trackUri.trim() !== '') {
    return serializeKey(['uri', stream.trackUri]);
  }

  return serializeKey(['metadata', stream.trackName, stream.artistName, stream.albumName]);
}

function getAlbumKey(stream: NormalizedStream): string {
  return serializeKey([stream.artistName, stream.albumName]);
}

export function computeWrappedStats(
  streams: readonly NormalizedStream[],
  options?: { sortBy?: SortMetric; topLimit?: number }
): WrappedStats {
  const sortBy = options?.sortBy ?? 'playTime';
  const requestedTopLimit = options?.topLimit;
  const topLimit =
    requestedTopLimit === undefined || Number.isNaN(requestedTopLimit)
      ? 10
      : Math.max(0, Math.floor(requestedTopLimit));

  const artists = new Map<string, RankedItem>();
  const tracks = new Map<string, RankedItem>();
  const albums = new Map<string, RankedItem>();
  const hourlyDistribution = Array<number>(24).fill(0);
  const weekdayDistribution = Array<number>(7).fill(0);
  const monthlyDistribution = Array<number>(12).fill(0);
  let totalMsPlayed = 0;
  let skipKnownCount = 0;
  let skippedCount = 0;
  let shuffleKnownCount = 0;
  let shuffledCount = 0;

  for (const stream of streams) {
    totalMsPlayed += stream.msPlayed;

    addRankedItem(artists, stream.artistName, stream.artistName, undefined, stream);
    addRankedItem(tracks, getTrackKey(stream), stream.trackName, stream.artistName, stream);
    addRankedItem(albums, getAlbumKey(stream), stream.albumName, stream.artistName, stream);

    if (stream.skipped !== undefined) {
      skipKnownCount += 1;
      if (stream.skipped) {
        skippedCount += 1;
      }
    }

    if (stream.shuffle !== undefined) {
      shuffleKnownCount += 1;
      if (stream.shuffle) {
        shuffledCount += 1;
      }
    }

    if (!Number.isFinite(stream.timestamp)) {
      continue;
    }

    const date = new Date(stream.timestamp);
    if (!Number.isFinite(date.getTime())) {
      continue;
    }

    hourlyDistribution[date.getUTCHours()] += 1;
    weekdayDistribution[(date.getUTCDay() + 6) % 7] += 1;
    monthlyDistribution[date.getUTCMonth()] += 1;
  }

  return {
    totalMsPlayed,
    totalPlayCount: streams.length,
    uniqueTrackCount: tracks.size,
    uniqueArtistCount: artists.size,
    uniqueAlbumCount: albums.size,
    topArtists: rankItems(artists, sortBy, topLimit),
    topTracks: rankItems(tracks, sortBy, topLimit),
    topAlbums: rankItems(albums, sortBy, topLimit),
    hourlyDistribution,
    weekdayDistribution,
    monthlyDistribution,
    skipRate: skipKnownCount === 0 ? 0 : skippedCount / skipKnownCount,
    shuffleRate: shuffleKnownCount === 0 ? 0 : shuffledCount / shuffleKnownCount,
  };
}
