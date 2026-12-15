"use client";
import { useMemo, useRef, useState } from "react";
import { statusOf, type Row } from "@/components/Batch/ResultCard";
import { REVIEW_THRESHOLD, type BatchSettings, type Candidate } from "@/lib/type/Batch";

const REQUEST_DELAY_MS = 4000; // AnimeBytes rate limit
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data?.error) throw new Error(data?.error ?? `Request failed (${res.status})`);
  return data;
}

export function useBatchMatch(settings: BatchSettings) {
  const [rows, setRows] = useState<Row[]>([]);
  const [searching, setSearching] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const cancel = useRef(false);

  const patch = (i: number, p: Partial<Row>) =>
    setRows((rs) => rs.map((r, j) => (j === i ? { ...r, ...p } : r)));

  async function findMatches(titles: string[]) {
    setMessage(null);
    cancel.current = false;
    setSearching(true);
    setRows(titles.map((title) => ({ title, loading: false, queued: true, candidates: [], selected: 0, confirmed: false, include: false })));

    for (let i = 0; i < titles.length; i++) {
      if (cancel.current) break;
      patch(i, { queued: false, loading: true });
      try {
        const { candidates } = await postJson<{ candidates: Candidate[] }>("/api/match", {
          title: titles[i],
          type: settings.type,
          positive: settings.positive,
          negative: settings.negative,
          sizeLimitGb: settings.sizeLimitGb,
          minSeeders: settings.minSeeders,
        });
        const top = candidates[0];
        patch(i, { loading: false, candidates, selected: 0, include: !!top?.torrent && top.score >= REVIEW_THRESHOLD });
      } catch (e) {
        patch(i, { loading: false, error: (e as Error).message });
      }
      if (i < titles.length - 1) await sleep(REQUEST_DELAY_MS);
    }
    setSearching(false);
  }

  const selectCandidate = (i: number, selected: number) =>
    patch(i, { selected, confirmed: true, include: !!rows[i].candidates[selected].torrent });

  const toDownload = useMemo(
    () => rows.filter((r) => !r.added && r.include && r.candidates[r.selected]?.torrent),
    [rows]
  );
  const reviewCount = rows.filter((r) => statusOf(r, REVIEW_THRESHOLD) === "review").length;
  const doneCount = rows.filter((r) => !r.queued && !r.loading).length;

  async function download() {
    setDownloading(true);
    setMessage(null);
    let ok = 0;

    for (const r of toDownload) {
      const cand = r.candidates[r.selected];
      let added: Row["added"];
      try {
        await postJson("/api/torrent/batch_add", {
          torrentLink: cand.torrent!.link,
          torrentName: cand.name,
          paused: settings.paused,
          category: settings.category,
        });
        added = { ok: true };
        ok++;
      } catch (e) {
        added = { ok: false, error: (e as Error).message };
      }
      setRows((rs) => rs.map((x) => (x.title === r.title ? { ...x, added } : x)));
    }

    setMessage(`Added ${ok} of ${toDownload.length} torrents to qBittorrent.`);
    setDownloading(false);
  }

  return {
    rows, searching, downloading, message, toDownload, reviewCount, doneCount,
    findMatches, selectCandidate, download,
    stop: () => (cancel.current = true),
    toggleInclude: (i: number, v: boolean) => patch(i, { include: v }),
  };
}