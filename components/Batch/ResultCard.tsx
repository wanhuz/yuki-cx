"use client";
import { generateSeriesLink } from "@/lib/app/series";
import type { Candidate } from "@/lib/type/Batch";
import Link from "next/link";


export type RowStatus = "loading" | "queued" | "matched" | "review" | "no_torrent" | "not_found" | "error";

export interface Row {
  title: string;
  loading: boolean;
  queued: boolean;
  error?: string;
  candidates: Candidate[];
  selected: number;
  confirmed: boolean;
  include: boolean;
  added?: { ok: boolean; error?: string };
}

const BADGE: Record<RowStatus, [string, string]> = {
  loading: ["Searching…", "bg-sky-100 text-sky-700"],
  queued: ["Waiting", "bg-gray-100 text-gray-500"],
  matched: ["Matched", "bg-emerald-100 text-emerald-700"],
  review: ["Review", "bg-amber-100 text-amber-700"],
  no_torrent: ["Selected torrent does not pass filter", "bg-rose-100 text-rose-700"],
  not_found: ["Not found", "bg-rose-100 text-rose-700"],
  error: ["Search failed", "bg-rose-100 text-rose-700"],
};

export function statusOf(r: Row, threshold: number): RowStatus {
  if (r.queued) return "queued";
  if (r.loading) return "loading";
  if (r.error) return "error";
  if (!r.candidates.length) return "not_found";
  const c = r.candidates[r.selected];
  if (!c.torrent) return "no_torrent";
  if (c.score < threshold && !r.confirmed) return "review";
  return "matched";
}

const chip = "rounded border border-emerald-400 px-2 py-0.5 text-xs text-emerald-600";

export default function ResultCard({
  row, status, onSelect, onToggle,
}: {
  row: Row;
  status: RowStatus;
  onSelect: (i: number) => void;
  onToggle: (v: boolean) => void;
}) {
  const cand = row.candidates[row.selected];
  const t = cand?.torrent;
  const href = cand ? generateSeriesLink(cand.seriesName, cand.id) : null;
  const [label, tone] = row.added ? (row.added.ok ? ["Added", "bg-emerald-100 text-emerald-700"] : ["Failed", "bg-rose-100 text-rose-700"]) : BADGE[status];
  const selectable = status === "matched" || status === "review";

  return (
    <div className="flex gap-3 rounded-lg bg-white p-3 shadow-[0_1px_6px_rgba(0,0,0,0.08)]">
      {(() => {
        const poster = (
          <div className="h-24 w-16 shrink-0 overflow-hidden rounded bg-gray-100">
            {cand?.image && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={cand.image} alt="" referrerPolicy="no-referrer" className="h-full w-full object-cover" />
            )}
          </div>
        );
        return href ? (
          <Link href={href} target="_blank" rel="noopener" aria-label={`Open ${cand.seriesName}`} className="shrink-0 hover:opacity-80">
            {poster}
          </Link>
        ) : (
          poster
        );
      })()}

      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="truncate font-semibold text-gray-900">{row.title}</div>
            <div className="text-xs text-gray-500">
              {cand ? <>Score {cand.score}{cand.year ? `, ${cand.year}` : ""}</> : row.error ?? "Waiting for a result"}
            </div>
          </div>
          <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${tone}`}>{label}</span>
        </div>

        {row.candidates.length > 0 && (
          <select
            value={row.selected}
            onChange={(e) => onSelect(Number(e.target.value))}
            disabled={!!row.added}
            aria-label={`Match for ${row.title}`}
            className="mt-2 w-full rounded-lg border border-gray-300 bg-white px-2 py-1.5 text-sm outline-none focus:border-sky-400"
          >
            {row.candidates.map((c, i) => (
              <option key={c.id} value={i}>
                {c.name} ({c.score}){c.torrent ? "" : " – no torrent"}
              </option>
            ))}
          </select>
        )}

        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          {t && [t.group, t.media_type, t.file_type, t.resolution, t.dual_audio === "Dual Audio" ? "Dual Audio" : null, `${(t.size / 1e9).toFixed(1)} GB`, t.seeders != null ? `${t.seeders} seeds` : null]
            .filter(Boolean)
            .map((v) => <span key={v} className={chip}>{v}</span>)}
          {t && (
            <label className="ml-auto flex items-center gap-1.5 text-sm text-gray-600">
              <input
                type="checkbox"
                checked={row.include}
                disabled={!!row.added || !selectable}
                onChange={(e) => onToggle(e.target.checked)}
                className="accent-sky-600"
              />
              Select
            </label>
          )}
        </div>
        {row.added && !row.added.ok && <div className="mt-1 text-xs text-rose-600">{row.added.error}</div>}
      </div>
    </div>
  );
}
