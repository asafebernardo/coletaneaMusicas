export default function HomeEntryIcon({ id, className = "h-5 w-5 shrink-0" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {id === "letras" ? (
        <>
          <path d="M5 4h14v16H5z" />
          <path d="M8 8h8M8 12h8M8 16h5" />
        </>
      ) : null}
      {id === "cifras" ? (
        <>
          <path d="M5 4v16M19 4v16M3 9h18M3 15h18" />
        </>
      ) : null}
      {id === "projecao" ? (
        <>
          <rect x="3" y="4" width="18" height="11" rx="1.5" />
          <path d="M12 15v3.5" />
          <path d="M8 18.5h8" />
        </>
      ) : null}
      {id === "playlists" ? (
        <>
          <path d="M4 6h10M4 10h10M4 14h6M18 9v9" />
          <circle cx="15" cy="18" r="3" />
        </>
      ) : null}
      {id !== "letras" && id !== "cifras" && id !== "projecao" && id !== "playlists" ? (
        <>
          <path d="M9 18V5l12-2v13" />
          <circle cx="6" cy="18" r="3" />
          <circle cx="18" cy="16" r="3" />
        </>
      ) : null}
    </svg>
  );
}
