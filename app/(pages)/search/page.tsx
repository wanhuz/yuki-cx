import SearchComponent from "@/components/SearchComponent";
import { Suspense } from "react";

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <div className="container mx-auto my-8 px-2 md:px-0">
          <div className="h-10 w-full animate-pulse rounded bg-gray-200" />
        </div>
      }
    >
      <SearchComponent />
    </Suspense>
  );
}