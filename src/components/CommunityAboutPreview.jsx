import { isCommunityAboutEmpty } from "@/lib/communityAbout.js";
import { useI18n } from "@/lib/i18n.js";

export default function CommunityAboutPreview({
  nome,
  sigla,
  logoSrc,
  aboutHtml,
  compact = false,
}) {
  const { t } = useI18n();
  const title = String(nome || "").trim() || t("Nova comunidade");
  const mark = String(sigla || "").trim() || title.slice(0, 2).toUpperCase();
  const empty = isCommunityAboutEmpty(aboutHtml);

  return (
    <div className={`flex flex-col items-center text-center ${compact ? "px-4 py-5" : "px-5 py-8"}`}>
      {logoSrc ? (
        <img
          src={logoSrc}
          alt={t("Logo de {name}", { name: title })}
          className={`${compact ? "h-16 w-16 rounded-xl" : "h-20 w-20 rounded-2xl"} shrink-0 border border-line bg-white object-cover shadow-sm`}
        />
      ) : (
        <div
          aria-hidden
          className={`${compact ? "h-16 w-16 rounded-xl text-base" : "h-20 w-20 rounded-2xl text-lg"} flex shrink-0 items-center justify-center border border-line bg-paper font-semibold text-ink-soft shadow-sm`}
        >
          {mark.slice(0, 3)}
        </div>
      )}
      <h2 className={`${compact ? "mt-3 text-lg" : "mt-4 text-xl"} font-semibold text-ink`}>{title}</h2>
      <div className={`mt-5 w-full max-w-sm space-y-3 ${compact ? "mt-4" : "mt-8"}`}>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-pine">{t("Sobre a comunidade")}</h3>
        {empty ? (
          <p className="text-sm leading-relaxed text-ink-soft">
            {t("A apresentação aparece aqui, com a logo e o nome desta comunidade.")}
          </p>
        ) : (
          <div
            className="community-about-html w-full text-left text-sm leading-relaxed text-ink-soft"
            dangerouslySetInnerHTML={{ __html: aboutHtml }}
          />
        )}
      </div>
    </div>
  );
}
