"use client";

import Image from "next/image";
import { useState } from "react";

export default function SeriesBackground({ imgUrl }: { imgUrl: string }) {
    const [loaded, setLoaded] = useState(false);

    return (
        <div className="-z-50 h-96 w-full absolute">
            <div>
                {!loaded && (
                    <div className="absolute inset-0 bg-gray-300 dark:bg-gray-700 animate-pulse"></div>
                )}

                {imgUrl && (
                    <Image
                        fill
                        priority
                        src={imgUrl}
                        alt=""
                        className={`object-cover object-half-top transition-opacity duration-500 ${
                            loaded ? "opacity-100" : "opacity-0"
                        }`}
                        onLoad={() => setLoaded(true)}
                        ref={(img) => {
                            if (img?.complete) setLoaded(true);
                        }}
                    />
                )}

                <div className="absolute inset-0 bg-black/30 backdrop-blur-sm"></div>
            </div>
        </div>
    );
}