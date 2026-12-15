"use client";
import { useState } from "react";

interface Props {
  label: string;
  options: string[];
  value: string[];
  onChange: (v: string[]) => void;
  tone: "include" | "exclude";
}

export default function ChipField({ label, options, value, onChange, tone }: Props) {
  const [draft, setDraft] = useState("");
  const all = [...options, ...value.filter((v) => !options.includes(v))];
  const on = tone === "include" ? "border-emerald-500 bg-emerald-50 text-emerald-700" : "border-rose-500 bg-rose-50 text-rose-700";

  const toggle = (v: string) => onChange(value.includes(v) ? value.filter((x) => x !== v) : [...value, v]);

  return (
    <div>
      <div className="mb-1 text-xs font-medium text-gray-600">{label}</div>
      <div className="flex flex-wrap gap-1.5">
        {all.map((v) => (
          <button
            key={v}
            type="button"
            onClick={() => toggle(v)}
            aria-pressed={value.includes(v)}
            className={`rounded border px-2 py-0.5 text-xs transition-colors ${
              value.includes(v) ? on : "border-gray-300 text-gray-500 hover:border-gray-400"
            }`}
          >
            {v}
          </button>
        ))}
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && draft.trim()) {
              e.preventDefault();
              if (!value.includes(draft.trim())) onChange([...value, draft.trim()]);
              setDraft("");
            }
          }}
          placeholder="Add…"
          className="w-16 rounded border border-dashed border-gray-300 px-2 py-0.5 text-xs outline-none focus:border-sky-400"
        />
      </div>
    </div>
  );
}
