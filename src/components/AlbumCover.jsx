import { useEffect, useState } from "react";

export default function AlbumCover({ src, title, alt, className = "", loading }) {
  const [failedSrc, setFailedSrc] = useState("");
  const showImage = Boolean(src) && failedSrc !== src;

  useEffect(() => {
    setFailedSrc("");
  }, [src]);

  if (showImage) {
    return (
      <img
        src={src}
        alt={alt || `Capa do álbum: ${title || "música"}`}
        loading={loading}
        onError={() => setFailedSrc(src)}
        className={`aspect-square object-cover ${className}`}
      />
    );
  }

  return (
    <div
      role="img"
      aria-label={`Capa genérica: ${title || "música"}`}
      className={`flex aspect-square items-center justify-center bg-gradient-to-br from-pine to-pine-dark text-white ${className}`}
    >
      <svg
        viewBox="0 0 24 24"
        aria-hidden
        className="h-1/3 w-1/3"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M9 18V5l12-2v13" />
        <circle cx="6" cy="18" r="3" />
        <circle cx="18" cy="16" r="3" />
      </svg>
    </div>
  );
}
