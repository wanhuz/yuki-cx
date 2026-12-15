import { ReactNode, useEffect, useRef, useState } from "react";
import { Sort, SortKey } from "./types";

export function HeaderFilter({
    label,
    active,
    className = "",
    children,
}: {
    label: string;
    active: boolean;
    className?: string;
    children: ReactNode;
}) {
    const [open, setOpen] = useState(false);
    const [pos, setPos] = useState({ top: 0, left: 0 });
    const btnRef = useRef<HTMLButtonElement>(null);
    const popRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!open) return;
        const onDown = (e: MouseEvent) => {
            const t = e.target as Node;
            if (popRef.current?.contains(t) || btnRef.current?.contains(t)) return;
            setOpen(false);
        };
        const onScroll = (e: Event) => {
            if (popRef.current?.contains(e.target as Node)) return; // scrolling inside the list
            setOpen(false);
        };
        const close = () => setOpen(false);
        document.addEventListener("mousedown", onDown);
        window.addEventListener("scroll", onScroll, true);
        window.addEventListener("resize", close);
        return () => {
            document.removeEventListener("mousedown", onDown);
            window.removeEventListener("scroll", onScroll, true);
            window.removeEventListener("resize", close);
        };
    }, [open]);

    const toggle = () => {
        if (!open && btnRef.current) {
            const r = btnRef.current.getBoundingClientRect();
            setPos({ top: r.bottom + 4, left: Math.max(8, Math.min(r.left, window.innerWidth - 232)) });
        }
        setOpen((o) => !o);
    };

    return (
        <td className={className}>
            <button
                ref={btnRef}
                onClick={toggle}
                className={`inline-flex items-center gap-1 font-bold hover:underline ${
                    active ? "text-yellow-300" : "text-white"
                }`}
            >
                {label}
                <span className="text-[10px]">{active ? "●" : "▾"}</span>
            </button>

            {/* fixed positioning so the overflow-x-auto wrapper never clips it */}
            {open && (
                <div
                    ref={popRef}
                    style={{ position: "fixed", top: pos.top, left: pos.left, width: 224 }}
                    className="z-50 rounded-md bg-white p-2 text-left text-sm font-normal text-gray-800 shadow-lg ring-1 ring-black/10"
                >
                    {children}
                </div>
            )}
        </td>
    );
}

export function SortHeader({
    label,
    sortKey,
    sort,
    onToggle,
    className = "",
}: {
    label: string;
    sortKey: SortKey;
    sort: Sort;
    onToggle: (key: SortKey) => void;
    className?: string;
}) {
    const isActive = sort?.key === sortKey;
    const arrow = !isActive ? "↕" : sort.dir === "asc" ? "▲" : "▼";
    return (
        <td className={className}>
            <button
                onClick={() => onToggle(sortKey)}
                className={`inline-flex items-center gap-1 font-bold hover:underline ${
                    isActive ? "text-yellow-300" : "text-white"
                }`}
                aria-label={`Sort by ${label}`}
            >
                {label}
                <span className="text-[10px]">{arrow}</span>
            </button>
        </td>
    );
}
