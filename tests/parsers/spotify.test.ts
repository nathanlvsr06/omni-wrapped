import { describe, expect, it } from 'vitest';
import type { SpotifyRawStream } from '../../src/types/index.js';
import { ingestSpotifyFiles, parseSpotifyPayload } from '../../src/parsers/spotify.js';

const baseRecord: SpotifyRawStream = {
  ts: '2021-06-08T10:00:00Z',
  ms_played: 45000,
  master_metadata_track_name: 'Example Track',
  master_metadata_album_artist_name: 'Example Artist',
  master_metadata_album_album_name: 'Example Album',
  spotify_track_uri: 'spotify:track:example',
};

function makeRecord(overrides: Partial<SpotifyRawStream> = {}): SpotifyRawStream {
  return { ...baseRecord, ...overrides };
}

function makePayload(...records: unknown[]): string {
  return JSON.stringify(records) ?? '';
}

describe('Spotify Extended Streaming History parser', () => {
  it('parses valid audio history and normalizes its timestamp', () => {
    const report = ingestSpotifyFiles([
      {
        name: 'Streaming_History_Audio_2020-2021_0.json',
        content: makePayload(makeRecord()),
      },
    ]);
    const stream = report.streams.at(0);

    expect(report.totalRawEntries).toBe(1);
    expect(report.errors).toEqual([]);
    expect(stream).toMatchObject({
      platform: 'spotify',
      timestamp: Date.parse(baseRecord.ts),
      msPlayed: 45000,
      trackName: 'Example Track',
      artistName: 'Example Artist',
      albumName: 'Example Album',
      trackUri: 'spotify:track:example',
    });
    expect(stream?.id).toMatch(/^spotify:/);
  });

  it('parses one JSON payload and rejects malformed JSON', () => {
    expect(parseSpotifyPayload(makePayload(makeRecord()))).toHaveLength(1);
    expect(() => parseSpotifyPayload('{')).toThrow('Malformed JSON payload');
  });

  it('filters plays shorter than 30 seconds but keeps the 30-second boundary', () => {
    const report = ingestSpotifyFiles([
      {
        name: 'Streaming_History_Audio_2020-2021_0.json',
        content: makePayload(makeRecord({ ms_played: 29999 }), makeRecord({ ms_played: 30000 })),
      },
    ]);

    expect(report.totalRawEntries).toBe(2);
    expect(report.skippedShortCount).toBe(1);
    expect(report.streams).toHaveLength(1);
    expect(report.streams.at(0)?.msPlayed).toBe(30000);
  });

  it('filters podcast records with null or missing track names as non-music', () => {
    const missingTrack = makeRecord();
    delete missingTrack.master_metadata_track_name;

    const report = ingestSpotifyFiles([
      {
        name: 'Streaming_History_Audio_2020-2021_0.json',
        content: makePayload(
          makeRecord({
            master_metadata_track_name: null,
            episode_name: 'Example Episode',
            episode_show_name: 'Example Podcast',
          }),
          missingTrack,
          makeRecord()
        ),
      },
    ]);

    expect(report.totalRawEntries).toBe(3);
    expect(report.skippedNonMusicCount).toBe(2);
    expect(report.streams).toHaveLength(1);
  });

  it('ignores non-audio filenames and matches audio filenames case-insensitively', () => {
    const report = ingestSpotifyFiles([
      { name: 'Streaming_History_Video_2020-2021.json', content: 'not json' },
      { name: 'Other_Data.json', content: 'not json' },
      {
        name: 'streaming_history_audio_2020-2021_0.JSON',
        content: makePayload(makeRecord()),
      },
    ]);

    expect(report.ignoredFiles).toEqual([
      'Streaming_History_Video_2020-2021.json',
      'Other_Data.json',
    ]);
    expect(report.streams).toHaveLength(1);
    expect(report.errors).toEqual([]);
  });

  it('deduplicates identical streams across files with deterministic IDs', () => {
    const content = makePayload(makeRecord());
    const report = ingestSpotifyFiles([
      { name: 'Streaming_History_Audio_2020-2021_0.json', content },
      { name: 'Streaming_History_Audio_2020-2021_1.json', content },
    ]);

    expect(report.totalRawEntries).toBe(2);
    expect(report.streams).toHaveLength(1);
    expect(report.streams.at(0)?.id).toBe(
      ingestSpotifyFiles([
        { name: 'Streaming_History_Audio_2020-2021_1.json', content },
      ]).streams.at(0)?.id
    );
  });

  it('records malformed JSON and continues ingesting valid files', () => {
    const report = ingestSpotifyFiles([
      { name: 'Streaming_History_Audio_2020-2021_0.json', content: '{' },
      {
        name: 'Streaming_History_Audio_2020-2021_1.json',
        content: makePayload(makeRecord()),
      },
    ]);

    expect(report.errors).toEqual([
      'Streaming_History_Audio_2020-2021_0.json: Malformed JSON payload',
    ]);
    expect(report.totalRawEntries).toBe(1);
    expect(report.streams).toHaveLength(1);
  });

  it('rejects invalid record schemas for that file without stopping the batch', () => {
    const invalidRecord = { ...baseRecord, ms_played: '45000' };
    const report = ingestSpotifyFiles([
      {
        name: 'Streaming_History_Audio_2020-2021_0.json',
        content: makePayload(invalidRecord),
      },
      {
        name: 'Streaming_History_Audio_2020-2021_1.json',
        content: makePayload(makeRecord()),
      },
    ]);

    expect(report.errors).toEqual([
      'Streaming_History_Audio_2020-2021_0.json: Invalid Spotify stream schema at entry 0',
    ]);
    expect(report.totalRawEntries).toBe(1);
    expect(report.streams).toHaveLength(1);
  });

  it('skips invalid timestamps safely while keeping valid records in the file', () => {
    const report = ingestSpotifyFiles([
      {
        name: 'Streaming_History_Audio_2020-2021_0.json',
        content: makePayload(makeRecord({ ts: 'not-a-timestamp' }), makeRecord()),
      },
    ]);

    expect(report.totalRawEntries).toBe(2);
    expect(report.errors).toEqual([
      'Streaming_History_Audio_2020-2021_0.json: invalid timestamp at entry 0',
    ]);
    expect(report.streams).toHaveLength(1);
  });

  it('accepts older records without optional context fields', () => {
    const report = ingestSpotifyFiles([
      {
        name: 'Streaming_History_Audio_2015-2021_0.json',
        content: makePayload(makeRecord()),
      },
    ]);
    const stream = report.streams.at(0);

    expect(report.errors).toEqual([]);
    expect(stream?.reasonStart).toBeUndefined();
    expect(stream?.reasonEnd).toBeUndefined();
    expect(stream?.shuffle).toBeUndefined();
    expect(stream?.skipped).toBeUndefined();
    expect(stream?.offline).toBeUndefined();
  });

  it('uses fallback names for null or empty artist and album metadata', () => {
    const report = ingestSpotifyFiles([
      {
        name: 'Streaming_History_Audio_2020-2021_0.json',
        content: makePayload(
          makeRecord({
            master_metadata_track_name: 'Null Metadata Track',
            master_metadata_album_artist_name: null,
            master_metadata_album_album_name: null,
          }),
          makeRecord({
            master_metadata_track_name: 'Empty Metadata Track',
            master_metadata_album_artist_name: '',
            master_metadata_album_album_name: '',
          })
        ),
      },
    ]);

    expect(report.streams).toHaveLength(2);
    expect(report.streams.map(({ artistName, albumName }) => [artistName, albumName])).toEqual([
      ['Unknown Artist', 'Unknown Album'],
      ['Unknown Artist', 'Unknown Album'],
    ]);
  });
});
