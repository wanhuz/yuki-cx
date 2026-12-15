import { Torrent } from "@/lib/interface/torrent"
import { SortKey } from "./types";

export function parseSizeToMB(size: string): number | null {
    const m = size.replace(/,/g, "").match(/([\d.]+)\s*(B|KB|KIB|MB|MIB|GB|GIB|TB|TIB)/i);
    if (!m) return null;
    const n = parseFloat(m[1]);
    switch (m[2].toUpperCase()) {
        case "B": return n / 1024 / 1024;
        case "KB": case "KIB": return n / 1024;
        case "MB": case "MIB": return n;
        case "GB": case "GIB": return n * 1024;
        case "TB": case "TIB": return n * 1024 * 1024;
        default: return null;
    }
}

export function uniqueValues(data: Torrent[], key: "Source" | "Resolution" | "Codec" | "Extension" | "Subtitle") {
    return [...new Set(data.map((t) => t[key]).filter(Boolean))].sort();
}

export function sortValue(t: Torrent, key: SortKey): number | null {
    return key === "Size" ? parseSizeToMB(t.Size) : t[key];
}