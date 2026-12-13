"use client";
import { useMemo, useState } from "react";
import { useBatchMatch } from "@/hook/useBatchMatch";
import { useSubgroups } from "@/hook/useSubgroups";
import ResultCard, { statusOf } from "@/components/Batch/ResultCard";
import TitleInput from "@/components/Batch/TitleInput";
import SettingsCard from "@/components/Batch/SettingsCard";
import FiltersCard from "@/components/Batch/FiltersCard";
import SubgroupsCard from "@/components/Batch/SubgroupsCard";
import { DEFAULT_SETTINGS, REVIEW_THRESHOLD } from "@/lib/type/Batch";

const parseTitles = (text: string) => [...new Set(text.split("\n").map((t) => t.trim()).filter(Boolean))];

export default function BatchPage() {
  const [text, setText] = useState("");
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const subgroups = useSubgroups();
  const batch = useBatchMatch(settings);
  const titles = useMemo(() => parseTitles(text), [text]);

  async function onFind() {
    if (subgroups.dirty) await subgroups.save();
    await batch.findMatches(titles);
  }

  return (
    <main className="container-md px-0 md:px-3 lg:px-3">
      <div className="container mx-auto my-3 px-3 sm:px-1 md:px-0 flex flex-row md:gap-3">
        <div className="flex flex-col w-full">
          <h1 className="text-2xl text-gray-800 whitespace-nowrap py-5 mb-3">Batch download</h1>

          <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
            <section className="space-y-4">
              <TitleInput
                text={text} onChange={setText} count={titles.length}
                searching={batch.searching} progress={`${batch.doneCount}/${batch.rows.length}`}
                onFind={onFind} onStop={batch.stop}
              />
              <div className="space-y-3">
                {batch.rows.map((r, i) => (
                  <ResultCard
                    key={r.title} row={r} status={statusOf(r, REVIEW_THRESHOLD)}
                    onSelect={(s) => batch.selectCandidate(i, s)}
                    onToggle={(v) => batch.toggleInclude(i, v)}
                  />
                ))}
                {batch.reviewCount > 0 && !batch.searching && (
                  <p className="text-sm text-amber-700">
                    {batch.reviewCount} {batch.reviewCount === 1 ? "title needs" : "titles need"} review. Pick the right match from its dropdown to include it.
                  </p>
                )}
              </div>
            </section>

            <aside className="space-y-4 lg:sticky lg:top-4 lg:self-start">
              <SettingsCard settings={settings} onChange={setSettings} />
              <FiltersCard settings={settings} onChange={setSettings} />
              <SubgroupsCard {...subgroups} />
              <button
                onClick={batch.download}
                disabled={!batch.toDownload.length || batch.downloading || batch.searching}
                className={`rounded-lg bg-sky-500 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-sky-600 disabled:cursor-not-allowed disabled:bg-sky-300 w-full py-3`}
              >
                {batch.downloading ? "Adding…" : `Start download (${batch.toDownload.length})`}
              </button>
              {batch.message && <p role="status" className="text-sm text-gray-700">{batch.message}</p>}
            </aside>
          </div>
        </div>
      </div>
    </main>
  );
}