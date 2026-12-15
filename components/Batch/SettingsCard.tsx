import Card from "./Card";
import { input } from "./styles";
import { ANIME_TYPES, type AnimeType, type BatchSettings } from "@/lib/type/Batch";

interface Props {
  settings: BatchSettings;
  onChange: (s: BatchSettings) => void;
}

export default function SettingsCard({ settings, onChange }: Props) {
  const set = <K extends keyof BatchSettings>(key: K, value: BatchSettings[K]) =>
    onChange({ ...settings, [key]: value });

  return (
    <Card className="space-y-3">
      <h2 className="font-semibold">Settings</h2>

      <label className="block text-xs font-medium text-gray-600">
        Type
        <select
          value={settings.type}
          onChange={(e) => set("type", e.target.value as AnimeType)}
          className={`${input} mt-1`}
        >
          {ANIME_TYPES.map((t) => (
            <option key={t.value} value={t.value}>
              {t.label}
            </option>
          ))}
        </select>
      </label>

      <label className="block text-xs font-medium text-gray-600">
        Size limit (GB)
        <input
          type="number"
          min={1}
          value={settings.sizeLimitGb}
          onChange={(e) => set("sizeLimitGb", Number(e.target.value))}
          className={`${input} mt-1`}
        />
      </label>

      <label className="block text-xs font-medium text-gray-600">
        Minimum seeds
        <input
          type="number"
          min={0}
          value={settings.minSeeders}
          onChange={(e) => set("minSeeders", Math.max(0, Number(e.target.value)))}
          className={`${input} mt-1`}
        />
      </label>

      <label className="block text-xs font-medium text-gray-600">
        Torrent category
        <input
          value={settings.category}
          onChange={(e) => set("category", e.target.value)}
          className={`${input} mt-1`}
        />
      </label>

      <label className="flex items-center gap-2 text-sm text-gray-700">
        <input
          type="checkbox"
          checked={settings.paused}
          onChange={(e) => set("paused", e.target.checked)}
          className="accent-sky-600"
        />
        Add to queue paused
      </label>
    </Card>
  );
}
