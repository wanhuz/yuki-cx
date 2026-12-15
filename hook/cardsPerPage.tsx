"use client";

import { useEffect, useState } from "react";

export default function useCardsPerPage() {
  const [cardsPerPage, setCardsPerPage] = useState<number | null>(null);

  useEffect(() => {
    function update() {
      const width = window.innerWidth;

      if (width >= 1024) setCardsPerPage(10);      // lg
      else if (width >= 568) setCardsPerPage(4);   // md
      else setCardsPerPage(3);                     // sm
    }

    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  return cardsPerPage;
}