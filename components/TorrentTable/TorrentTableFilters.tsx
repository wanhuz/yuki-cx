import { SortDir } from "./types";


export function CheckList({
    options,
    selected,
    onToggle,
    onClear,
}: {
    options: string[];
    selected: string[];
    onToggle: (v: string) => void;
    onClear: () => void;
}) {
    return (
        <>
            <div className="max-h-56 overflow-y-auto">
                {options.map((o) => (
                    <label key={o} className="flex cursor-pointer items-center gap-2 rounded px-1 py-1 hover:bg-gray-100">
                        <input type="checkbox" checked={selected.includes(o)} onChange={() => onToggle(o)} />
                        {o}
                    </label>
                ))}
            </div>
            <button onClick={onClear} className="mt-1 w-full rounded px-1 py-1 text-xs text-sky-600 hover:bg-gray-100">
                Clear
            </button>
        </>
    );
}

export function SortButtons({
    active,
    onPick,
    ascLabel,
    descLabel,
}: {
    active: SortDir | null;
    onPick: (dir: SortDir) => void;
    ascLabel: string;
    descLabel: string;
}) {
    const base = "flex-1 rounded border px-2 py-1 text-xs";
    const on = "border-sky-500 bg-sky-500 text-white";
    const off = "hover:bg-gray-100";
    return (
        <div className="flex gap-1">
            <button className={`${base} ${active === "asc" ? on : off}`} onClick={() => onPick("asc")}>
                ▲ {ascLabel}
            </button>
            <button className={`${base} ${active === "desc" ? on : off}`} onClick={() => onPick("desc")}>
                ▼ {descLabel}
            </button>
        </div>
    );
}
