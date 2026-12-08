export type TimeFilter =
  | { type: 'all' }
  | { type: 'year'; year: number }
  | { type: 'custom'; startTimestamp: number; endTimestamp: number };

export type SortMetric = 'playTime' | 'playCount';

export interface RankedItem {
  key: string;
  name: string;
  subtitle?: string;
  totalMsPlayed: number;
  playCount: number;
}

export interface WrappedStats {
  totalMsPlayed: number;
  totalPlayCount: number;
  uniqueTrackCount: number;
  uniqueArtistCount: number;
  uniqueAlbumCount: number;
  topArtists: RankedItem[];
  topTracks: RankedItem[];
  topAlbums: RankedItem[];
  hourlyDistribution: number[];
  weekdayDistribution: number[]; // UTC weekdays: Monday at index 0 through Sunday at index 6.
  monthlyDistribution: number[];
  skipRate: number;
  shuffleRate: number;
}
