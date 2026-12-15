"use client";

import { useRef, useState } from "react";
import SeriesCardSimple from "./SeriesCardSimple";
import useCardsPerPage from "@/hook/cardsPerPage";
import { Anime } from "@/lib/interface/anime";

// Wrapper: waits until the real cardsPerPage is known
export default function SeriesCardGrid({ contentCards }: { contentCards: Anime[] }) {
  const cardsPerPage = useCardsPerPage();

  if (cardsPerPage === null) {
    return <div className="min-h-48" />;
  }

  return (
    <SeriesCardCarousel
      key={cardsPerPage}
      contentCards={contentCards}
      cardsPerPage={cardsPerPage}
    />
  );
}

function SeriesCardCarousel({
  contentCards,
  cardsPerPage,
}: {
  contentCards: Anime[];
  cardsPerPage: number;
}) {
  const [page, setPage] = useState(1); // current page index (1-based)
  const [isTransitioning, setIsTransitioning] = useState(true);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const deltaRef = useRef(0);

  const translateX = -page * 100;

  const pages = [];
  for (let i = 0; i < contentCards.length; i += cardsPerPage) {
    pages.push(contentCards.slice(i, i + cardsPerPage));
  }
  const totalPages = pages.length;

  const displayPages = [pages[totalPages - 1], ...pages, pages[0]];

  function handleNext() {
    setPage((prev) => prev + 1);
    setIsTransitioning(true);
  }

  function handlePrev() {
    setPage((prev) => prev - 1);
    setIsTransitioning(true);
  }

  function handleTransitionEnd() {
    if (page === 0) {
      setIsTransitioning(false);
      setPage(totalPages);
    } else if (page === totalPages + 1) {
      setIsTransitioning(false);
      setPage(1);
    }
  }

  function handlePointerDown(e: React.PointerEvent) {
    setIsDragging(true);
    setStartX(e.clientX);
  }

  function handlePointerMove(e: React.PointerEvent) {
    if (!isDragging) return;
    deltaRef.current = e.clientX - startX;
  }

  function handlePointerUp() {
    if (!isDragging) return;

    setIsDragging(false);

    if (deltaRef.current >= 8) {
      handlePrev(); // swipe right → prev
    } else if (deltaRef.current <= -8) {
      handleNext(); // swipe left → next
    }

    deltaRef.current = 0;
  }

  return (
    <div className="flex items-center">
      <button onClick={handlePrev} className="p-2 mb-12 hidden lg:block">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-caret-left-fill" viewBox="0 0 16 16">
          <path d="m3.86 8.753 5.482 4.796c.646.566 1.658.106 1.658-.753V3.204a1 1 0 0 0-1.659-.753l-5.48 4.796a1 1 0 0 0 0 1.506z"/>
        </svg>
      </button>

      <div className="overflow-hidden w-full">
        <div
          ref={containerRef}
          className={`flex ${isTransitioning && !isDragging ? "transition-transform duration-500 ease-in-out" : ""}`}
          style={{ transform: `translateX(${translateX}%)` }}
          onTransitionEnd={handleTransitionEnd}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
        >
          {displayPages.map((pageCards, i) => (
            <div
              key={i}
              className="min-w-full grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-10 md:gap-4 sm:px-6 md:px-0"
            >
              {pageCards?.map((entry) => (
                <SeriesCardSimple
                  key={entry.ID}
                  title={entry.SeriesName}
                  poster={entry.Image}
                  id={entry.ID}
                />
              ))}
            </div>
          ))}
        </div>
      </div>

      <button onClick={handleNext} className="p-2 mb-12 hidden lg:block">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-caret-right-fill" viewBox="0 0 16 16">
          <path d="m12.14 8.753-5.482 4.796c-.646.566-1.658.106-1.658-.753V3.204a1 1 0 0 1 1.659-.753l5.48 4.796a1 1 0 0 1 0 1.506z"/>
        </svg>
      </button>
    </div>
  );
}