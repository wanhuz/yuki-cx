"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import SearchBar from "@/components/SearchBar";
import SearchContent from "@/components/SearchContent";
import { Anime } from "@/lib/interface/anime";
import SearchFiltersComponent from "./SearchFilterComponent";
import { SearchFiltersState } from "@/lib/interface/search-filter";
import { searchAnimePage } from "@/lib/app/search";

const DEFAULT_FILTERS: SearchFiltersState = {
  type: "All",
  status: "Any",
  count: "25",
  sort: "Relevance",
  direction: "Descending",
};

export default function SearchComponent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [contentCard, setContentCard] = useState<Anime[]>([]);
  const [isSearch, setIsSearch] = useState<boolean>(true); // "loading" flag, as before

  // Everything is derived from the URL
  const query = searchParams.get("q") ?? "";
  const filters = useMemo(
    () =>
      ({
        type: searchParams.get("type") ?? DEFAULT_FILTERS.type,
        status: searchParams.get("status") ?? DEFAULT_FILTERS.status,
        count: searchParams.get("count") ?? DEFAULT_FILTERS.count,
        sort: searchParams.get("sort") ?? DEFAULT_FILTERS.sort,
        direction: searchParams.get("direction") ?? DEFAULT_FILTERS.direction,
      }) as SearchFiltersState,
    [searchParams]
  );

  const pushSearch = useCallback(
    (q: string, f: SearchFiltersState) => {
      const params = new URLSearchParams({ q, ...f });
      router.push(`${pathname}?${params.toString()}`);
    },
    [router, pathname]
  );

  const handleTextSearch = useCallback(
    (text: string) => pushSearch(text, filters),
    [pushSearch, filters]
  );

  // Fetch whenever the URL changes (typing, filters, back/forward)
  useEffect(() => {
    let cancelled = false;
    setContentCard([]);
    setIsSearch(true);

    searchAnimePage(query, filters).then((result) => {
      if (cancelled) return; // ignore stale responses
      setContentCard(result ?? []);
      setIsSearch(false);
    });

    return () => {
      cancelled = true;
    };
  }, [query, filters]);

  return (
    <>
      <div className="container mx-auto my-8 px-2 md:px-0">
        <div className="flex items-center justify-center">
          <SearchBar query={query} onSearch={handleTextSearch} />
          <SearchFiltersComponent
            initialFilters={filters}
            onApply={(f) => pushSearch(query, f)}
            onCancel={() => pushSearch(query, DEFAULT_FILTERS)}
          />
        </div>
      </div>
      <SearchContent contentCard={contentCard} isSearch={isSearch} />
    </>
  );
}