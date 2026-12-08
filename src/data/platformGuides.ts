export interface PlatformGuide {
  id: string;
  name: string;
  expectedFiles: readonly string[];
  estimatedWait: string;
  steps: readonly string[];
  notes: readonly string[];
  privacyUrl?: string;
}

export const platformGuides: readonly PlatformGuide[] = [
  {
    id: 'spotify',
    name: 'Spotify',
    privacyUrl: 'https://www.spotify.com/account/privacy/',
    expectedFiles: ['Streaming_History_Audio_*.json'],
    estimatedWait: 'A few days; Spotify may take up to 30 days to prepare the archive.',
    steps: [
      'Open Spotify Account Privacy settings.',
      'Choose the option to request your Extended streaming history.',
      'Wait for Spotify to email you when the download is ready.',
      'Download and extract the archive, then select every Streaming_History_Audio_*.json file.',
    ],
    notes: [
      'Request Extended streaming history, not basic Account Data.',
      'Do not request Technical log information; it is not your extended listening history.',
      'Import all numbered audio-history files together to include your full available history.',
    ],
  },
];
