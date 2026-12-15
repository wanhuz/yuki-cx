"use client";

import Image from "next/image";
import { useState } from "react";

export default function PosterImage({
  src,
  alt,
}: {
  src: string;
  alt: string;
}) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  return (
    <div className="relative flex-shrink-0 w-32 h-48 rounded-md overflow-hidden bg-gray-300">
      {/* Pulsing gray placeholder, removed once the image is ready */}
      {!loaded && !failed && (
        <div className="absolute inset-0 bg-gray-300 animate-pulse" />
      )}

      {!failed && (
        <Image
          className={`object-cover transition-opacity duration-300 ${
            loaded ? "opacity-100" : "opacity-0"
          }`}
          src={src}
          alt={alt}
          fill
          sizes="128px"
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
        />
      )}
    </div>
  );
}