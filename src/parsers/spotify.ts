import type { IngestionReport, NormalizedStream, SpotifyRawStream } from '../types/stream.js';

export interface SpotifyInputFile {
  name: string;
  content: string;
}

const audioHistoryFilename = /^Streaming_History_Audio_.*\.json$/i;
const isoTimestamp = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isUnknownArray(value: unknown): value is unknown[] {
  return Array.isArray(value);
}

function isStringOrNull(value: unknown): value is string | null {
  return typeof value === 'string' || value === null;
}

function isBooleanOrNull(value: unknown): value is boolean | null {
  return typeof value === 'boolean' || value === null;
}

function isOptionalStringOrNull(record: Record<string, unknown>, key: string): boolean {
  return !(key in record) || isStringOrNull(record[key]);
}

function isOptionalBooleanOrNull(record: Record<string, unknown>, key: string): boolean {
  return !(key in record) || isBooleanOrNull(record[key]);
}

function isSpotifyRawStream(value: unknown): value is SpotifyRawStream {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value.ts === 'string' &&
    typeof value.ms_played === 'number' &&
    Number.isFinite(value.ms_played) &&
    isOptionalStringOrNull(value, 'master_metadata_track_name') &&
    isStringOrNull(value.master_metadata_album_artist_name) &&
    isStringOrNull(value.master_metadata_album_album_name) &&
    isStringOrNull(value.spotify_track_uri) &&
    isOptionalStringOrNull(value, 'episode_name') &&
    isOptionalStringOrNull(value, 'episode_show_name') &&
    isOptionalStringOrNull(value, 'spotify_episode_uri') &&
    isOptionalStringOrNull(value, 'reason_start') &&
    isOptionalStringOrNull(value, 'reason_end') &&
    isOptionalBooleanOrNull(value, 'shuffle') &&
    isOptionalBooleanOrNull(value, 'skipped') &&
    isOptionalBooleanOrNull(value, 'offline')
  );
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Unknown parsing error';
}

function parseTimestamp(value: string): number | undefined {
  if (!isoTimestamp.test(value)) {
    return undefined;
  }

  const timestamp = Date.parse(value);
  return Number.isFinite(timestamp) ? timestamp : undefined;
}

function nameOrFallback(value: string | null, fallback: string): string {
  return value === null || value.trim() === '' ? fallback : value;
}

function createIdentity(stream: Omit<NormalizedStream, 'id'>): string {
  return (
    JSON.stringify([
      stream.platform,
      stream.timestamp,
      stream.msPlayed,
      stream.trackName,
      stream.artistName,
      stream.albumName,
      stream.trackUri,
      stream.reasonStart ?? null,
      stream.reasonEnd ?? null,
      stream.shuffle ?? null,
      stream.skipped ?? null,
      stream.offline ?? null,
    ]) ?? ''
  );
}

function normalizeStream(raw: SpotifyRawStream, timestamp: number): NormalizedStream {
  const trackName = raw.master_metadata_track_name;
  const stream: Omit<NormalizedStream, 'id'> = {
    platform: 'spotify',
    timestamp,
    msPlayed: raw.ms_played,
    trackName: trackName ?? '',
    artistName: nameOrFallback(raw.master_metadata_album_artist_name, 'Unknown Artist'),
    albumName: nameOrFallback(raw.master_metadata_album_album_name, 'Unknown Album'),
    trackUri: raw.spotify_track_uri,
    ...(raw.reason_start == null ? {} : { reasonStart: raw.reason_start }),
    ...(raw.reason_end == null ? {} : { reasonEnd: raw.reason_end }),
    ...(raw.shuffle == null ? {} : { shuffle: raw.shuffle }),
    ...(raw.skipped == null ? {} : { skipped: raw.skipped }),
    ...(raw.offline == null ? {} : { offline: raw.offline }),
  };
  const identity = createIdentity(stream);

  return { ...stream, id: `spotify:${identity}` };
}

export function parseSpotifyPayload(content: string): SpotifyRawStream[] {
  let parsed: unknown;

  try {
    parsed = JSON.parse(content);
  } catch {
    throw new Error('Malformed JSON payload');
  }

  if (!isUnknownArray(parsed)) {
    throw new Error('Expected a JSON array of Spotify streams');
  }

  const streams: SpotifyRawStream[] = [];
  for (const [index, entry] of parsed.entries()) {
    if (!isSpotifyRawStream(entry)) {
      throw new Error(`Invalid Spotify stream schema at entry ${index}`);
    }

    streams.push(entry);
  }

  return streams;
}

export function ingestSpotifyFiles(files: readonly SpotifyInputFile[]): IngestionReport {
  const report: IngestionReport = {
    streams: [],
    totalRawEntries: 0,
    skippedShortCount: 0,
    skippedNonMusicCount: 0,
    ignoredFiles: [],
    errors: [],
  };
  const seenIds = new Set<string>();

  for (const file of files) {
    if (!audioHistoryFilename.test(file.name)) {
      report.ignoredFiles.push(file.name);
      continue;
    }

    let rawStreams: SpotifyRawStream[];
    try {
      rawStreams = parseSpotifyPayload(file.content);
    } catch (error) {
      report.errors.push(`${file.name}: ${getErrorMessage(error)}`);
      continue;
    }

    report.totalRawEntries += rawStreams.length;

    for (const [index, raw] of rawStreams.entries()) {
      if (raw.master_metadata_track_name == null) {
        report.skippedNonMusicCount += 1;
        continue;
      }

      if (raw.ms_played < 30000) {
        report.skippedShortCount += 1;
        continue;
      }

      const timestamp = parseTimestamp(raw.ts);
      if (timestamp === undefined) {
        report.errors.push(`${file.name}: invalid timestamp at entry ${index}`);
        continue;
      }

      const stream = normalizeStream(raw, timestamp);
      if (seenIds.has(stream.id)) {
        continue;
      }

      seenIds.add(stream.id);
      report.streams.push(stream);
    }
  }

  return report;
}
