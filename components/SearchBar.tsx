"use client";

import { useEffect, useRef, useState } from "react";

export default function SearchBar({
  query,
  onSearch,
}: {
  query: string; // current ?q= from the URL
  onSearch: (text: string) => void; // called after the 1s debounce
}) {
  const [searchText, setSearchText] = useState(query);
  // The last value that came from (or went to) the URL
  const lastSynced = useRef(query);

  // URL changed from outside (back/forward) → update the input
  useEffect(() => {
    if (query !== lastSynced.current) {
      lastSynced.current = query;
      setSearchText(query);
    }
  }, [query]);

  // Debounced: user typed something new → push it to the URL
  useEffect(() => {
    if (searchText === lastSynced.current) return;
    const t = setTimeout(() => {
      lastSynced.current = searchText;
      onSearch(searchText);
    }, 1000);
    return () => clearTimeout(t);
  }, [searchText, onSearch]);

  return (
    <div className="relative w-11/12 mx-auto sm:w-full">
      <input
        type="text"
        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        value={searchText}
        placeholder="Search..."
        onChange={(e) => setSearchText(e.target.value)}
      />
    </div>
  );
}