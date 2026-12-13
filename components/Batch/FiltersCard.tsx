import Card from "./Card";
import FilterGroup from "./FilterGroup";
import type { BatchSettings } from "@/lib/type/Batch";

interface Props {
  settings: BatchSettings;
  onChange: (s: BatchSettings) => void;
}

export default function FiltersCard({ settings, onChange }: Props) {
  return (
    <Card>
      <details>
        <summary className="cursor-pointer font-semibold">Filters</summary>
        <div className="mt-3 space-y-4">
          <FilterGroup
            title="Must match"
            tone="include"
            value={settings.positive}
            onChange={(positive) => onChange({ ...settings, positive })}
          />
          <FilterGroup
            title="Must not match"
            tone="exclude"
            value={settings.negative}
            onChange={(negative) => onChange({ ...settings, negative })}
          />
          <p className="text-xs text-gray-500">No chips selected means that field is ignored.</p>
        </div>
      </details>
    </Card>
  );
}
