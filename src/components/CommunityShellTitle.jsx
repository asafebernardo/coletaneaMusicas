import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useI18n } from "@/lib/i18n.js";
import { resolveCommunitySigla } from "@/lib/communities.js";
import { paths } from "@/lib/routes.js";

/**
 * Título da comunidade no cabeçalho do repertório: nome completo ou sigla se não couber.
 * Toque abre Sobre a comunidade (entrada principal; item oculto no Mais+).
 */
export default function CommunityShellTitle({
  community,
  className = "",
  tone = "pine",
  align = "center",
  emphasis = "muted",
}) {
  const { t } = useI18n();
  const nome = String(community?.nome ?? "").trim();
  const sigla = resolveCommunitySigla(community);
  const boxRef = useRef(null);
  const probeRef = useRef(null);
  const [useSigla, setUseSigla] = useState(false);
  const asTitle = emphasis === "title";

  const textTone = tone === "paper"
    ? "text-ink-soft landscape-mobile:text-ink-soft"
    : "text-white/60 landscape-mobile:text-white/55";

  const labelClass = asTitle
    ? "text-lg font-semibold leading-tight text-white landscape-mobile:text-base"
    : `text-sm font-normal leading-tight ${textTone} landscape-mobile:text-xs`;

  const focusRing = tone === "paper"
    ? "focus-visible:ring-pine"
    : "focus-visible:ring-white";

  useEffect(() => {
    const box = boxRef.current;
    const probe = probeRef.current;
    if (!box || !probe) return undefined;

    const measure = () => {
      probe.textContent = nome;
      setUseSigla(probe.scrollWidth > box.clientWidth + 1);
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(box);
    return () => observer.disconnect();
  }, [nome, labelClass]);

  const shown = useSigla ? sigla : nome;
  const aboutLabel = t("Sobre a {name}", { name: nome || t("comunidade") });

  return (
    <div ref={boxRef} className={`relative min-w-0 ${className}`}>
      <span
        ref={probeRef}
        className={`pointer-events-none absolute left-0 top-0 whitespace-nowrap opacity-0 ${labelClass}`}
        aria-hidden
      />
      <Link
        to={paths.aboutCommunity}
        aria-label={aboutLabel}
        title={aboutLabel}
        className={`block min-w-0 rounded-md py-0.5 transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 ${focusRing} ${
          align === "start" ? "px-0 text-left" : "px-1 text-center"
        }`}
      >
        <span className={`block truncate ${labelClass}`}>
          {shown}
        </span>
      </Link>
    </div>
  );
}