import { FILTER_KEYS, type Filters, type TorrentMeta } from "../../type/Batch";

export type ParsedProperty = Omit<TorrentMeta, "link" | "size">;

const eq = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();

/** "Blu-ray | MKV | h264 | 1080p | FLAC | Dual Audio | Softsubs (UTW)" -> fields */
export function parseProperty(raw: string): ParsedProperty | null {
  const p = raw.split("|").map((s) => s.trim());
  if (p.length < 6) return null;
  const dual = /dual audio/i.test(p[5]);
  const sub = p[dual ? 6 : 5] ?? "";
  const m = sub.match(/\(([^)]*)\)/);
  return {
    media_type: p[0],
    file_type: p[1],
    file_codec: p[2],
    resolution: p[3],
    audio_codec: p[4],
    dual_audio: dual ? "Dual Audio" : "Single Audio",
    group: (m ? m[1] : sub).trim().toLowerCase(),
  };
}

/** Empty filter list = ignore that field. Exact (case-insensitive) comparison. */
export function passesFilters(meta: ParsedProperty, pos: Filters, neg: Filters) {
  for (const key of FILTER_KEYS) {
    if (pos[key].length && !pos[key].some((v) => eq(v, meta[key]))) return false;
    if (neg[key].length && neg[key].some((v) => eq(v, meta[key]))) return false;
  }
  return true;
}

interface RawTorrent {
  Property: string;
  Link: string;
  Size: number;
  Seeders?: number;
}

/** Best torrent = passes filters + under size limit + highest-priority subgroup. */
export function pickTorrent(
  torrents: RawTorrent[],
  subgroups: string[],
  pos: Filters,
  neg: Filters,
  sizeLimitBytes: number,
  minSeeders = 0
): TorrentMeta | null {
  let best: TorrentMeta | null = null;
  let bestRank = Infinity;

  for (const t of torrents) {
    if (t.Size > sizeLimitBytes) continue;
    if (typeof t.Seeders === "number" && t.Seeders < minSeeders) continue;
    const meta = parseProperty(t.Property);
    if (!meta) continue;
    const rank = subgroups.indexOf(meta.group);
    if (rank < 0 || rank >= bestRank) continue;
    if (!passesFilters(meta, pos, neg)) continue;
    best = { ...meta, link: t.Link, size: t.Size, seeders: t.Seeders };
    bestRank = rank;
  }
  return best;
}
