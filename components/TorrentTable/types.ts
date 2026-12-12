export type SortDir = "asc" | "desc";
export type ListKey = "source" | "resolution" | "codec" | "extension" | "subtitle";

export type SortKey = "EpisodeNo" | "Seeders" | "Leechers" | "Size";

export type Sort = { key: SortKey; dir: SortDir } | null;

export type Filters = Record<ListKey, string[]> & {
    group: string;
    freeleechOnly: boolean;
    sizeMin: string;
    sizeMax: string;
    sizeUnit: "MB" | "GB";
};

export const DEFAULT_FILTERS: Filters = {
    source: [],
    resolution: [],
    codec: [],
    extension: [],
    subtitle: [],
    group: "",
    freeleechOnly: false,
    sizeMin: "",
    sizeMax: "",
    sizeUnit: "GB",
};