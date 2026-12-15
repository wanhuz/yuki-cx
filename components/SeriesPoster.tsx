"use client";

import Image from "next/image";
import { useState } from "react";

export default function SeriesPoster({ posterURL }: { posterURL: string }) {
    const [loaded, setLoaded] = useState(false);

    return (
        <div className="relative w-[230px] h-[320px] border-2 border-white">
            {!loaded && (
                <div className="absolute inset-0 bg-gray-300 dark:bg-gray-700 animate-pulse"></div>
            )}
            <Image
                fill
                priority
                src={posterURL}
                alt={posterURL}
                className={`transition-opacity duration-500 ${loaded ? "opacity-100" : "opacity-0"}`}
                onLoad={() => setLoaded(true)}
                ref={(img) => {
                    if (img?.complete) setLoaded(true);
                }}
            />
        </div>
    );
}