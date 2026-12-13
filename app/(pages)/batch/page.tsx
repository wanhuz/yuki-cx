"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import ChipField from "@/components/Batch/ChipField";
import ResultCard, { statusOf, type Row } from "@/components/Batch/ResultCard";
import {
  ANIME_TYPES, FILTER_KEYS, FILTER_LABELS, FILTER_OPTIONS, REVIEW_THRESHOLD,
  type AnimeType, type Candidate, type Filters,
} from "@/lib/type/Batch";

const empty = (): Filters => ({ media_type: [], file_type: [], resolution: [], file_codec: [], audio_codec: [], dual_audio: [] });
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const REQUEST_DELAY_MS = 4000; // AnimeBytes rate limit, same as the Python script

const input = "w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-sky-400";
const btn = "rounded-lg bg-sky-500 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-sky-600 disabled:cursor-not-allowed disabled:bg-sky-300";

export default function BatchPage() {
  const [text, setText] = useState("");
  const [type, setType] = useState<AnimeType>("TV_SERIES");
  const [sizeLimitGb, setSizeLimitGb] = useState(20);
  const [category, setCategory] = useState("Anime");
  const [paused, setPaused] = useState(false);
  const [positive, setPositive] = useState<Filters>({ ...empty(), media_type: ["Blu-ray"], file_type: ["MKV"], resolution: ["720p", "1080p"] });
  const [negative, setNegative] = useState<Filters>({ ...empty(), media_type: ["Web", "DVD"], file_type: ["AVI", "M2TS"] });

  const [subgroupText, setSubgroupText] = useState("");
  const [subgroupDirty, setSubgroupDirty] = useState(false);

  const [rows, setRows] = useState<Row[]>([]);
  const [searching, setSearching] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const cancel = useRef(false);

  const titles = useMemo(() => [...new Set(text.split("\n").map((t) => t.trim()).filter(Boolean))], [text]);

  useEffect(() => {
    fetch("/api/subgroups").then((r) => r.json()).then((d) => setSubgroupText(d.names.join("\n")));
  }, []);

  const patch = (i: number, p: Partial<Row>) => setRows((rs) => rs.map((r, j) => (j === i ? { ...r, ...p } : r)));

  async function saveSubgroups() {
    const names = subgroupText.split("\n");
    const res = await fetch("/api/subgroups", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ names }) });
    const d = await res.json();
    setSubgroupText(d.names.join("\n"));
    setSubgroupDirty(false);
  }

  async function findMatches() {
    setMessage(null);
    if (subgroupDirty) await saveSubgroups();
    cancel.current = false;
    setSearching(true);
    setRows(titles.map((title) => ({ title, loading: false, queued: true, candidates: [], selected: 0, confirmed: false, include: false })));

    for (let i = 0; i < titles.length; i++) {
      if (cancel.current) break;
      patch(i, { queued: false, loading: true });
      try {
        const res = await fetch("/api/match", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title: titles[i], type, positive, negative, sizeLimitGb }),
        });
        const d = await res.json();
        if (!res.ok) throw new Error(d.error);
        const candidates: Candidate[] = d.candidates;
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

  const toDownload = rows.filter((r) => !r.added && r.include && r.candidates[r.selected]?.torrent);
  const reviewCount = rows.filter((r) => statusOf(r, REVIEW_THRESHOLD) === "review").length;

  async function startDownload() {
    setDownloading(true);
    setMessage(null);
    let ok = 0;

    for (const r of toDownload) {
      const cand = r.candidates[r.selected];
      let added: Row["added"];
      try {
        const res = await fetch("/api/torrent/batch_add", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            torrentLink: cand.torrent!.link,
            torrentName: cand.name,
            paused,
            category,
          }),
        });

        const d = await res.json().catch(() => ({}));

        if (!res.ok || d?.error) {
          throw new Error(d?.error ?? `Request failed (${res.status})`);
        }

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

  const doneCount = rows.filter((r) => !r.queued && !r.loading).length;

  return (
    <main className="container-md px-0 md:px-3 lg:px-3">
      <div className="container mx-auto my-3 px-3 sm:px-1  md:px-0 flex flex-row md:gap-3">
        <div className="flex flex-col w-full">
          <h1 className="text-2xl text-gray-800 whitespace-nowrap py-5 mb-3">Batch download</h1>

          <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
            <section className="space-y-4">
              <div className="rounded-lg bg-white p-4 shadow-[0_1px_6px_rgba(0,0,0,0.08)]">
                <textarea
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  rows={6}
                  placeholder={"Frieren\nSpy x Family\nBocchi the Rock!"}
                  className={`${input} resize-y`}
                  aria-label="Anime titles, one per line"
                />
                <div className="mt-3 flex items-center justify-between gap-3">
                  <span className="text-sm text-gray-500">{titles.length} {titles.length === 1 ? "title" : "titles"}</span>
                  <div className="flex gap-2">
                    {searching && (
                      <button onClick={() => (cancel.current = true)} className="rounded-lg border border-gray-300 px-4 py-2 text-sm hover:bg-gray-50">Stop</button>
                    )}
                    <button onClick={findMatches} disabled={!titles.length || searching} className={btn}>
                      {searching ? `Searching ${doneCount}/${rows.length}` : "Find matches"}
                    </button>
                  </div>
                </div>
              </div>

              {rows.length > 0 && (
                <div className="space-y-3">
                  {rows.map((r, i) => (
                    <ResultCard
                      key={r.title}
                      row={r}
                      status={statusOf(r, REVIEW_THRESHOLD)}
                      onSelect={(s) => selectCandidate(i, s)}
                      onToggle={(v) => patch(i, { include: v })}
                    />
                  ))}
                  {reviewCount > 0 && !searching && (
                    <p className="text-sm text-amber-700">{reviewCount} {reviewCount === 1 ? "title needs" : "titles need"} review. Pick the right match from its dropdown to include it.</p>
                  )}
                </div>
              )}
            </section>

            <aside className="space-y-4 lg:sticky lg:top-4 lg:self-start">
              <div className="space-y-3 rounded-lg bg-white p-4 shadow-[0_1px_6px_rgba(0,0,0,0.08)]">
                <h2 className="font-semibold">Settings</h2>
                <label className="block text-xs font-medium text-gray-600">Type
                  <select value={type} onChange={(e) => setType(e.target.value as AnimeType)} className={`${input} mt-1`}>
                    {ANIME_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
                  </select>
                </label>
                <label className="block text-xs font-medium text-gray-600">Size limit (GB)
                  <input type="number" min={1} value={sizeLimitGb} onChange={(e) => setSizeLimitGb(Number(e.target.value))} className={`${input} mt-1`} />
                </label>
                <label className="block text-xs font-medium text-gray-600">qBittorrent category
                  <input value={category} onChange={(e) => setCategory(e.target.value)} className={`${input} mt-1`} />
                </label>
                <label className="flex items-center gap-2 text-sm text-gray-700">
                  <input type="checkbox" checked={paused} onChange={(e) => setPaused(e.target.checked)} className="accent-sky-500" />
                  Add paused
                </label>
              </div>

              <details className="rounded-lg bg-white p-4 shadow-[0_1px_6px_rgba(0,0,0,0.08)]">
                <summary className="cursor-pointer font-semibold">Filters</summary>
                <div className="mt-3 space-y-4">
                  <div>
                    <div className="mb-2 text-sm font-medium text-emerald-700">Must match</div>
                    <div className="space-y-3">
                      {FILTER_KEYS.map((k) => (
                        <ChipField key={k} tone="include" label={FILTER_LABELS[k]} options={FILTER_OPTIONS[k]} value={positive[k]} onChange={(v) => setPositive({ ...positive, [k]: v })} />
                      ))}
                    </div>
                  </div>
                  <div>
                    <div className="mb-2 text-sm font-medium text-rose-700">Must not match</div>
                    <div className="space-y-3">
                      {FILTER_KEYS.map((k) => (
                        <ChipField key={k} tone="exclude" label={FILTER_LABELS[k]} options={FILTER_OPTIONS[k]} value={negative[k]} onChange={(v) => setNegative({ ...negative, [k]: v })} />
                      ))}
                    </div>
                  </div>
                  <p className="text-xs text-gray-500">No chips selected means that field is ignored.</p>
                </div>
              </details>

              <details open className="rounded-lg bg-white p-4 shadow-[0_1px_6px_rgba(0,0,0,0.08)]">
                <summary className="cursor-pointer font-semibold">Subgroup priority</summary>
                <p className="mt-2 text-xs text-gray-500">One per line. Higher is better. Only these groups are downloaded.</p>
                <textarea
                  value={subgroupText}
                  onChange={(e) => { setSubgroupText(e.target.value); setSubgroupDirty(true); }}
                  rows={6}
                  className={`${input} mt-2 font-mono`}
                  aria-label="Subgroup priority list"
                />
                {subgroupDirty && (
                  <button
                    onClick={saveSubgroups}
                    className={`${btn} ml-auto mt-2 block`}
                  >
                    Save subgroups
                  </button>
                )}
              </details>

              <button onClick={startDownload} disabled={!toDownload.length || downloading || searching} className={`${btn} w-full py-3`}>
                {downloading ? "Adding…" : `Start download (${toDownload.length})`}
              </button>
              {message && <p role="status" className="text-sm text-gray-700">{message}</p>}
            </aside>
          </div>
        </div>
      </div>
    </main>
  );
}