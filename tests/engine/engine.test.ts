import { describe, expect, it } from 'vitest';
import type { NormalizedStream } from '../../src/types/index.js';
import {
  computeWrappedStats,
  filterStreamsByTime,
  getAvailableYears,
} from '../../src/engine/index.js';

let streamId = 0;

function makeStream(overrides: Partial<NormalizedStream> = {}): NormalizedStream {
  streamId += 1;

  return {
    id: `stream-${streamId}`,
    platform: 'spotify',
    timestamp: Date.UTC(2020, 0, 1, 12),
    msPlayed: 1000,
    trackName: 'Example Track',
    artistName: 'Example Artist',
    albumName: 'Example Album',
    trackUri: null,
    ...overrides,
  };
}

describe('engine time filtering', () => {
  it('returns sorted unique UTC years and ignores invalid timestamps', () => {
    const streams = [
      makeStream({ timestamp: Date.UTC(2021, 0, 1, 0, 30) }),
      makeStream({ timestamp: Date.UTC(2020, 11, 31, 23, 30) }),
      makeStream({ timestamp: Date.UTC(2021, 5, 1) }),
      makeStream({ timestamp: Number.NaN }),
      makeStream({ timestamp: Number.POSITIVE_INFINITY }),
    ];

    expect(getAvailableYears(streams)).toEqual([2020, 2021]);
  });

  it('returns a shallow copy for the all filter', () => {
    const streams = [makeStream(), makeStream()];
    const filtered = filterStreamsByTime(streams, { type: 'all' });

    expect(filtered).toEqual(streams);
    expect(filtered).not.toBe(streams);
    filtered.pop();
    expect(streams).toHaveLength(2);
  });

  it('filters by UTC calendar year', () => {
    const streams = [
      makeStream({ timestamp: Date.UTC(2020, 11, 31, 23, 59) }),
      makeStream({ timestamp: Date.UTC(2021, 0, 1, 0, 0) }),
    ];

    expect(filterStreamsByTime(streams, { type: 'year', year: 2020 })).toEqual([streams[0]]);
  });

  it('includes both custom range endpoints and returns none for reversed bounds', () => {
    const startTimestamp = Date.UTC(2020, 0, 1);
    const endTimestamp = Date.UTC(2020, 0, 3);
    const streams = [
      makeStream({ timestamp: startTimestamp - 1 }),
      makeStream({ timestamp: startTimestamp }),
      makeStream({ timestamp: Date.UTC(2020, 0, 2) }),
      makeStream({ timestamp: endTimestamp }),
      makeStream({ timestamp: endTimestamp + 1 }),
    ];

    expect(filterStreamsByTime(streams, { type: 'custom', startTimestamp, endTimestamp })).toEqual(
      streams.slice(1, 4)
    );
    expect(
      filterStreamsByTime(streams, {
        type: 'custom',
        startTimestamp: endTimestamp,
        endTimestamp: startTimestamp,
      })
    ).toEqual([]);
  });
});

describe('engine statistics aggregation', () => {
  it('returns zero metrics, zero rates, and zero-filled distributions for empty input', () => {
    const stats = computeWrappedStats([]);

    expect(stats).toMatchObject({
      totalMsPlayed: 0,
      totalPlayCount: 0,
      uniqueTrackCount: 0,
      uniqueArtistCount: 0,
      uniqueAlbumCount: 0,
      topArtists: [],
      topTracks: [],
      topAlbums: [],
      skipRate: 0,
      shuffleRate: 0,
    });
    expect(stats.hourlyDistribution).toEqual(Array<number>(24).fill(0));
    expect(stats.weekdayDistribution).toEqual(Array<number>(7).fill(0));
    expect(stats.monthlyDistribution).toEqual(Array<number>(12).fill(0));
  });

  it('computes totals, unique counts, grouping keys, and artist subtitles', () => {
    const streams = [
      makeStream({
        artistName: 'Artist A',
        trackName: 'Track One',
        albumName: 'Album One',
        trackUri: 'spotify:track:one',
        msPlayed: 100,
      }),
      makeStream({
        artistName: 'Artist A',
        trackName: 'Track One',
        albumName: 'Album One',
        trackUri: 'spotify:track:one',
        msPlayed: 200,
      }),
      makeStream({
        artistName: 'Artist A',
        trackName: 'Track Two',
        albumName: 'Album Two',
        trackUri: 'spotify:track:two',
        msPlayed: 300,
      }),
      makeStream({
        artistName: 'Artist B',
        trackName: 'Fallback Track',
        albumName: 'Shared Album',
        trackUri: null,
        msPlayed: 400,
      }),
      makeStream({
        artistName: 'Artist B',
        trackName: 'Fallback Track',
        albumName: 'Shared Album',
        trackUri: null,
        msPlayed: 500,
      }),
    ];
    const stats = computeWrappedStats(streams);

    expect(stats.totalMsPlayed).toBe(1500);
    expect(stats.totalPlayCount).toBe(5);
    expect(stats.uniqueTrackCount).toBe(3);
    expect(stats.uniqueArtistCount).toBe(2);
    expect(stats.uniqueAlbumCount).toBe(3);
    expect(stats.topTracks.find(({ name }) => name === 'Track One')).toMatchObject({
      subtitle: 'Artist A',
      totalMsPlayed: 300,
      playCount: 2,
    });
    expect(stats.topAlbums.find(({ name }) => name === 'Album One')?.subtitle).toBe('Artist A');
    expect(stats.topArtists.some(({ subtitle }) => subtitle !== undefined)).toBe(false);
  });

  it('sorts rankings by play time by default and by play count when requested', () => {
    const streams = [
      makeStream({ artistName: 'Gamma', trackUri: 'track:gamma-1', msPlayed: 100 }),
      makeStream({ artistName: 'Beta', trackUri: 'track:beta-1', msPlayed: 300 }),
      makeStream({ artistName: 'Alpha', trackUri: 'track:alpha-1', msPlayed: 1000 }),
      makeStream({ artistName: 'Gamma', trackUri: 'track:gamma-2', msPlayed: 100 }),
      makeStream({ artistName: 'Beta', trackUri: 'track:beta-2', msPlayed: 300 }),
    ];

    expect(computeWrappedStats(streams).topArtists.map(({ name }) => name)).toEqual([
      'Alpha',
      'Beta',
      'Gamma',
    ]);
    expect(
      computeWrappedStats(streams, { sortBy: 'playCount', topLimit: 2 }).topArtists.map(
        ({ name }) => name
      )
    ).toEqual(['Beta', 'Gamma']);
  });

  it('breaks equal ranking ties deterministically by name and key', () => {
    const streams = [
      makeStream({ artistName: 'Zeta', trackUri: 'track:z' }),
      makeStream({ artistName: 'Alpha', trackUri: 'track:z2' }),
      makeStream({ artistName: 'Beta', trackUri: 'track:b' }),
    ];

    expect(
      computeWrappedStats(streams, { sortBy: 'playCount' }).topArtists.map(({ name }) => name)
    ).toEqual(['Alpha', 'Beta', 'Zeta']);

    const sameNameTracks = [
      makeStream({ trackName: 'Same Track', trackUri: 'track:z' }),
      makeStream({ trackName: 'Same Track', trackUri: 'track:a' }),
    ];
    const trackKeys = computeWrappedStats(sameNameTracks).topTracks.map(({ key }) => key);

    expect(trackKeys[0] < trackKeys[1]).toBe(true);
  });

  it('applies top limits, clamps negative values, and defaults NaN to ten', () => {
    const streams = Array.from({ length: 12 }, (_, index) =>
      makeStream({ artistName: `Artist ${index.toString().padStart(2, '0')}` })
    );

    expect(computeWrappedStats(streams).topArtists).toHaveLength(10);
    expect(computeWrappedStats(streams, { topLimit: Number.NaN }).topArtists).toHaveLength(10);
    expect(computeWrappedStats(streams, { topLimit: 0 }).topArtists).toEqual([]);
    expect(computeWrappedStats(streams, { topLimit: -3 }).topArtists).toEqual([]);
    expect(computeWrappedStats(streams, { topLimit: 2.9 }).topArtists).toHaveLength(2);
  });

  it('builds UTC hourly, Monday-first weekday, and monthly distributions', () => {
    const streams = [
      makeStream({ timestamp: Date.parse('2024-01-01T00:05:00Z') }),
      makeStream({ timestamp: Date.parse('2024-01-07T23:00:00Z') }),
      makeStream({ timestamp: Number.NaN }),
    ];
    const stats = computeWrappedStats(streams);

    expect(stats.hourlyDistribution[0]).toBe(1);
    expect(stats.hourlyDistribution[23]).toBe(1);
    expect(stats.hourlyDistribution.reduce((total, count) => total + count, 0)).toBe(2);
    expect(stats.weekdayDistribution[0]).toBe(1);
    expect(stats.weekdayDistribution[6]).toBe(1);
    expect(stats.weekdayDistribution.reduce((total, count) => total + count, 0)).toBe(2);
    expect(stats.monthlyDistribution[0]).toBe(2);
    expect(stats.monthlyDistribution.reduce((total, count) => total + count, 0)).toBe(2);
  });

  it('calculates skip and shuffle rates from records with known flags', () => {
    const stats = computeWrappedStats([
      makeStream({ skipped: true, shuffle: false }),
      makeStream({ skipped: false, shuffle: true }),
      makeStream({ skipped: true }),
      makeStream(),
    ]);

    expect(stats.skipRate).toBeCloseTo(2 / 3);
    expect(stats.shuffleRate).toBe(1 / 2);
  });
});
