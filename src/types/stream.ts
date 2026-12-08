export type Platform = 'spotify';

export interface SpotifyRawStream {
  ts: string;
  ms_played: number;
  master_metadata_track_name?: string | null;
  master_metadata_album_artist_name: string | null;
  master_metadata_album_album_name: string | null;
  spotify_track_uri: string | null;
  episode_name?: string | null;
  episode_show_name?: string | null;
  spotify_episode_uri?: string | null;
  reason_start?: string | null;
  reason_end?: string | null;
  shuffle?: boolean | null;
  skipped?: boolean | null;
  offline?: boolean | null;
}

export interface NormalizedStream {
  id: string;
  platform: Platform;
  timestamp: number;
  msPlayed: number;
  trackName: string;
  artistName: string;
  albumName: string;
  trackUri: string | null;
  reasonStart?: string;
  reasonEnd?: string;
  shuffle?: boolean;
  skipped?: boolean;
  offline?: boolean;
}

export interface IngestionReport {
  streams: NormalizedStream[];
  totalRawEntries: number;
  skippedShortCount: number;
  skippedNonMusicCount: number;
  ignoredFiles: string[];
  errors: string[];
}
