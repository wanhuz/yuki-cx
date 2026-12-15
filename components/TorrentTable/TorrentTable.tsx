"use client";

import { useMemo, useState } from "react";
import type { Torrent } from "@/lib/interface/torrent";
import { TorrentCard } from "../TorrentCard";
import { HeaderFilter, SortHeader } from "./TorrentTableHeader";
import { DEFAULT_FILTERS, Filters, ListKey, Sort, SortDir, SortKey } from "./types";
import { CheckList, SortButtons } from "./TorrentTableFilters";
import { parseSizeToMB, sortValue, uniqueValues } from "./TorrentTableUtils";

export default function TorrentTable({
    torrent_data,
    isOngoing,
}: {
    torrent_data: Torrent[];
    isOngoing: boolean;
}) {
    const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);
    const [sort, setSort] = useState<Sort>(null);

    const toggleValue = (key: ListKey, value: string) =>
        setFilters((f) => ({
            ...f,
            [key]: f[key].includes(value) ? f[key].filter((v) => v !== value) : [...f[key], value],
        }));
    const clearList = (key: ListKey) => setFilters((f) => ({ ...f, [key]: [] }));

    const toggleSort = (key: SortKey) =>
        setSort((s) => (s?.key === key ? { key, dir: s.dir === "asc" ? "desc" : "asc" } : { key, dir: "asc" }));

    const pickSizeSort = (dir: SortDir) =>
        setSort((s) => (s?.key === "Size" && s.dir === dir ? null : { key: "Size", dir }));

    const options = useMemo(
        () => ({
            source: uniqueValues(torrent_data, "Source"),
            resolution: uniqueValues(torrent_data, "Resolution"),
            codec: uniqueValues(torrent_data, "Codec"),
            extension: uniqueValues(torrent_data, "Extension"),
            subtitle: uniqueValues(torrent_data, "Subtitle"),
        }),
        [torrent_data]
    );

    const visible = useMemo(() => {
        const q = filters.group.trim().toLowerCase();
        const has = (list: string[], v: string) => list.length === 0 || list.includes(v);

        const mul = filters.sizeUnit === "GB" ? 1024 : 1;
        const minMB = filters.sizeMin !== "" ? Number(filters.sizeMin) * mul : null;
        const maxMB = filters.sizeMax !== "" ? Number(filters.sizeMax) * mul : null;
        const sizeOk = (s: string) => {
            if (minMB === null && maxMB === null) return true;
            const mb = parseSizeToMB(s);
            if (mb === null) return false;
            return (minMB === null || mb >= minMB) && (maxMB === null || mb <= maxMB);
        };

        const rows = torrent_data.filter(
            (t) =>
                (!q || t.Group.toLowerCase().includes(q)) &&
                has(filters.source, t.Source) &&
                has(filters.resolution, t.Resolution) &&
                has(filters.codec, t.Codec) &&
                has(filters.extension, t.Extension) &&
                has(filters.subtitle, t.Subtitle) &&
                sizeOk(t.Size) &&
                (!filters.freeleechOnly || t.FreeleechStatus)
        );

        if (sort) {
            const sign = sort.dir === "asc" ? 1 : -1;
            rows.sort((a, b) => {
                const av = sortValue(a, sort.key);
                const bv = sortValue(b, sort.key);
                if (av === null && bv === null) return 0;
                if (av === null) return 1; // unparsable values always go last
                if (bv === null) return -1;
                return (av - bv) * sign;
            });
        }
        return rows;
    }, [torrent_data, filters, sort]);

    const filtersActive = JSON.stringify(filters) !== JSON.stringify(DEFAULT_FILTERS);
    const anyActive = filtersActive || sort !== null;
    const clearAll = () => {
        setFilters(DEFAULT_FILTERS);
        setSort(null);
    };

    // helper to render a standard checkbox-list header
    const listHeader = (key: ListKey, label: string, className = "") => (
        <HeaderFilter label={label} active={filters[key].length > 0} className={className}>
            <CheckList
                options={options[key]}
                selected={filters[key]}
                onToggle={(v) => toggleValue(key, v)}
                onClear={() => clearList(key)}
            />
        </HeaderFilter>
    );

    const sizeSortDir = sort?.key === "Size" ? sort.dir : null;
    const sizeArrow = sizeSortDir === "asc" ? " ▲" : sizeSortDir === "desc" ? " ▼" : "";

    return (
        <div className="flex flex-col mt-10 sm:px-4 lg:px-4">
            <div className="flex items-baseline justify-between">
                <b>Downloads</b>
                {anyActive && (
                    <span className="text-xs">
                        {filtersActive && `${visible.length} of ${torrent_data.length} shown · `}
                        <button className="text-sky-600 hover:underline" onClick={clearAll}>
                            Clear all
                        </button>
                    </span>
                )}
            </div>
            <hr />

            <div className="overflow-x-auto">
                <table className="bg-sky-500 py-3 mt-3 text-sm w-full">
                    <thead>
                        <tr className="text-white text-xs sm:text-md text-center">
                            {listHeader("source", "Source", "py-3 hidden sm:table-cell")}

                            <HeaderFilter
                                label="Name"
                                active={filters.group !== ""}
                                className="py-3 sm:py-0 sm:ps-4 text-center sm:text-start"
                            >
                                <input
                                    autoFocus
                                    placeholder="Search group..."
                                    className="w-full rounded border px-2 py-1"
                                    value={filters.group}
                                    onChange={(e) => setFilters((f) => ({ ...f, group: e.target.value }))}
                                />
                            </HeaderFilter>

                            {isOngoing && (
                                <SortHeader label="Episode" sortKey="EpisodeNo" sort={sort} onToggle={toggleSort} />
                            )}

                            {listHeader("codec", "Codec", "hidden sm:table-cell text-start sm:hidden lg:table-cell")}
                            {listHeader("resolution", "Resolution", "hidden sm:table-cell")}

                            {/* Size: filter by min/max (MB or GB) and sort */}
                            <HeaderFilter
                                label={`Size${sizeArrow}`}
                                active={filters.sizeMin !== "" || filters.sizeMax !== "" || sizeSortDir !== null}
                            >
                                <div className="flex flex-col gap-2">
                                    <SortButtons
                                        active={sizeSortDir}
                                        onPick={pickSizeSort}
                                        ascLabel="Smallest"
                                        descLabel="Largest"
                                    />
                                    <div className="flex items-center gap-2">
                                        <input
                                            type="number"
                                            min={0}
                                            step="any"
                                            placeholder="Min"
                                            className="w-full rounded border px-2 py-1"
                                            value={filters.sizeMin}
                                            onChange={(e) => setFilters((f) => ({ ...f, sizeMin: e.target.value }))}
                                        />
                                        <span>to</span>
                                        <input
                                            type="number"
                                            min={0}
                                            step="any"
                                            placeholder="Max"
                                            className="w-full rounded border px-2 py-1"
                                            value={filters.sizeMax}
                                            onChange={(e) => setFilters((f) => ({ ...f, sizeMax: e.target.value }))}
                                        />
                                    </div>
                                    <select
                                        className="rounded border px-2 py-1"
                                        value={filters.sizeUnit}
                                        onChange={(e) =>
                                            setFilters((f) => ({ ...f, sizeUnit: e.target.value as "MB" | "GB" }))
                                        }
                                    >
                                        <option value="MB">MB</option>
                                        <option value="GB">GB</option>
                                    </select>
                                    <button
                                        onClick={() => {
                                            setFilters((f) => ({ ...f, sizeMin: "", sizeMax: "" }));
                                            setSort((s) => (s?.key === "Size" ? null : s));
                                        }}
                                        className="w-full rounded px-1 py-1 text-xs text-sky-600 hover:bg-gray-100"
                                    >
                                        Clear
                                    </button>
                                </div>
                            </HeaderFilter>

                            {listHeader("subtitle", "Subtitle", "hidden sm:table-cell")}
                            {listHeader("extension", "Extension", "hidden sm:table-cell")}

                            <SortHeader
                                label="Seeders"
                                sortKey="Seeders"
                                sort={sort}
                                onToggle={toggleSort}
                                className="px-3 sm:px-0"
                            />
                            <SortHeader
                                label="Leechers"
                                sortKey="Leechers"
                                sort={sort}
                                onToggle={toggleSort}
                                className="hidden sm:table-cell"
                            />

                            <HeaderFilter
                                label="Action"
                                active={filters.freeleechOnly}
                                className="pe-2 sm:px-0 sm:hidden lg:table-cell"
                            >
                                <label className="flex cursor-pointer items-center gap-2">
                                    <input
                                        type="checkbox"
                                        checked={filters.freeleechOnly}
                                        onChange={(e) => setFilters((f) => ({ ...f, freeleechOnly: e.target.checked }))}
                                    />
                                    Freeleech only
                                </label>
                            </HeaderFilter>
                        </tr>
                    </thead>
                    <tbody>
                        {visible.length === 0 ? (
                            <tr>
                                <td colSpan={11} className="py-6 text-center text-white">
                                    No torrents match these filters.
                                </td>
                            </tr>
                        ) : (
                            visible.map((entry) => <TorrentCard torrent={entry} key={entry.ID} />)
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}