export const REVIEW_THRESHOLD = 50;

export const ANIME_TYPES = [
  { value: "DEFAULT", label: "Any type" },
  { value: "TV_SERIES", label: "TV Series" },
  { value: "MOVIE", label: "Movie" },
  { value: "OVA", label: "OVA" },
  { value: "ONA", label: "ONA" },
  { value: "SPECIAL", label: "Specials" },
] as const;

export type AnimeType = (typeof ANIME_TYPES)[number]["value"];

export const FILTER_KEYS = [
  "media_type",
  "file_type",
  "resolution",
  "file_codec",
  "audio_codec",
  "dual_audio",
] as const;
export type FilterKey = (typeof FILTER_KEYS)[number];
export type Filters = Record<FilterKey, string[]>;

export const FILTER_LABELS: Record<FilterKey, string> = {
  media_type: "Media",
  file_type: "File type",
  resolution: "Resolution",
  file_codec: "Video codec",
  audio_codec: "Audio codec",
  dual_audio: "Audio tracks",
};

// Suggestions shown as toggle chips. Users can also type their own value.
export const FILTER_OPTIONS: Record<FilterKey, string[]> = {
  media_type: ["Blu-ray", "Web", "DVD", "TV"],
  file_type: ["MKV", "MP4", "AVI", "M2TS", "ISO"],
  resolution: ["480p", "720p", "1080p", "2160p"],
  file_codec: ["h264", "h265", "AV1"],
  audio_codec: ["FLAC", "AAC", "AC3", "DTS"],
  dual_audio: ["Dual Audio", "Single Audio"],
};

export type TorrentMeta = Record<FilterKey, string> & {
  link: string;
  group: string;
  size: number;
  seeders?: number;
};

export interface Candidate {
  id: number;
  seriesName: string;
  name: string;
  year?: number;
  image?: string;
  score: number;
  torrent: TorrentMeta | null;
}

export interface MatchRequest {
  title: string;
  type: AnimeType;
  positive: Filters;
  negative: Filters;
  sizeLimitGb: number;
  minSeeders: number;
}

export interface BatchSettings {
  type: AnimeType;
  sizeLimitGb: number;
  category: string;
  paused: boolean;
  positive: Filters;
  negative: Filters;
  minSeeders: number,
}

const empty = (): Filters => ({ media_type: [], file_type: [], resolution: [], file_codec: [], audio_codec: [], dual_audio: [] });

export const DEFAULT_SETTINGS: BatchSettings = {
  type: "DEFAULT",
  sizeLimitGb: 50,
  category: "Anime",
  paused: false,
  positive: { ...empty(), media_type: ["Blu-ray"], file_type: ["MKV"], resolution: ["720p", "1080p"] },
  negative: { ...empty(), media_type: ["Web", "DVD"], file_type: ["AVI", "M2TS"] },
  minSeeders: 0,
};