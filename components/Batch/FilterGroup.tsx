import ChipField from "./ChipField";
import { FILTER_KEYS, FILTER_LABELS, FILTER_OPTIONS, type Filters } from "@/lib/type/Batch";

interface Props {
  title: string;
  tone: "include" | "exclude";
  value: Filters;
  onChange: (v: Filters) => void;
}

export default function FilterGroup({ title, tone, value, onChange }: Props) {
  return (
    <div>
      <div className={`mb-2 text-sm font-medium ${tone === "include" ? "text-emerald-700" : "text-rose-700"}`}>{title}</div>
      <div className="space-y-3">
        {FILTER_KEYS.map((k) => (
          <ChipField
            key={k}
            tone={tone}
            label={FILTER_LABELS[k]}
            options={FILTER_OPTIONS[k]}
            value={value[k]}
            onChange={(v) => onChange({ ...value, [k]: v })}
          />
        ))}
      </div>
    </div>
  );
}