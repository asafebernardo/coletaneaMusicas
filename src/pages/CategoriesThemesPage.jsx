import { Link } from "react-router-dom";
import PageHeader from "@/components/PageHeader.jsx";
import { useI18n } from "@/lib/i18n.js";
import { CATEGORY_TYPES } from "@/lib/categories.js";
import { useStandardThemes } from "@/lib/standardThemes.js";

const METADATA_DESCRIPTIONS = {
  autor: "Músicas do mesmo autor",
  album: "Músicas do mesmo álbum",
  ano: "Músicas do mesmo ano de lançamento",
};

const rowClass = "flex min-h-14 w-full min-w-0 items-stretch gap-3 border-b border-line/80 px-4 py-3 text-left last:border-b-0 hover:bg-paper";

export default function CategoriesThemesPage() {
  const { t } = useI18n();
  const { themes, canManage, isReady } = useStandardThemes();

  return (
    <>
      <PageHeader title="Categorias" subtitle="Dados da música e listas da comunidade" backTo="/more" backLabel="Voltar para Mais+" />

      <SectionHeading title={t("Por dados da música")} description={t("Agrupamento automático a partir da ficha de cada música")} />
      <ul className="border-b border-line/80">
        {CATEGORY_TYPES.map((item) => (
          <li key={item.id}>
            <Link to={`/categories/${item.id}`} className={rowClass}>
              <span className="flex w-[3ch] shrink-0 items-center justify-center self-center text-violet-500"><MetadataIcon type={item.id} /></span>
              <span aria-hidden className="w-px shrink-0 bg-ink-soft/35" />
              <span className="flex min-w-0 flex-1 items-center justify-between gap-3">
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[0.9375rem] font-medium text-ink">{t(item.label)}</span>
                  <span className="mt-0.5 block truncate text-xs leading-snug text-ink-soft">{t(METADATA_DESCRIPTIONS[item.id])}</span>
                </span>
                <span aria-hidden className="text-lg leading-none text-ink-soft">›</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>

      <SectionHeading title={t("Listas da comunidade")} description={t("Definidas pela administração para todos")} />
      <ul>
        {themes.map((theme) => (
          <li key={theme.id}>
            <Link to={`/standard-themes/${encodeURIComponent(theme.id)}`} className={rowClass}>
              <span className="flex w-[3ch] shrink-0 items-center justify-center self-center text-pine"><ListIcon /></span>
              <span aria-hidden className="w-px shrink-0 bg-ink-soft/35" />
              <span className="flex min-w-0 flex-1 items-center justify-between gap-3">
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[0.9375rem] font-medium text-ink">{theme.name}</span>
                  <span className="mt-0.5 block truncate text-xs leading-snug text-ink-soft">{theme.songIds.length} {theme.songIds.length === 1 ? "música" : "músicas"}</span>
                </span>
                <span aria-hidden className="text-lg leading-none text-ink-soft">›</span>
              </span>
            </Link>
          </li>
        ))}
        {canManage ? (
          <li>
            <Link to="/standard-themes" className={rowClass}>
              <span className="flex w-[3ch] shrink-0 items-center justify-center self-center text-pine"><ListIcon /></span>
              <span aria-hidden className="w-px shrink-0 bg-ink-soft/35" />
              <span className="flex min-w-0 flex-1 items-center justify-between gap-3">
                <span className="text-[0.9375rem] font-medium text-ink">Gerenciar listas da comunidade</span>
                <span aria-hidden className="text-lg leading-none text-ink-soft">›</span>
              </span>
            </Link>
          </li>
        ) : null}
        {isReady && themes.length === 0 && !canManage ? (
          <li className="px-4 py-3 text-sm text-ink-soft">Nenhuma lista foi adicionada pela administração.</li>
        ) : null}
      </ul>
    </>
  );
}

function SectionHeading({ title, description }) {
  return <div className="px-4 pb-1 pt-4"><h2 className="text-xs font-semibold uppercase tracking-wide text-ink-soft">{title}</h2>{description ? <p className="mt-0.5 text-xs text-ink-soft">{description}</p> : null}</div>;
}

function ListIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden className="h-5 w-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d="M4 5.5h16M4 12h16M4 18.5h16" /><circle cx="7" cy="5.5" r="1" fill="currentColor" /><circle cx="7" cy="12" r="1" fill="currentColor" /><circle cx="7" cy="18.5" r="1" fill="currentColor" /></svg>;
}

function MetadataIcon({ type }) {
  return <svg viewBox="0 0 24 24" aria-hidden className="h-5 w-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">{type === "autor" ? <><path d="M5 19 16.5 7.5l2 2L7 21l-3 .5L5 19Z" /><path d="m15 9 2 2M14 4H5v12" /></> : type === "album" ? <><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="12" cy="12" r="6" /><circle cx="12" cy="12" r="1" /></> : <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M7 3v4M17 3v4M3 10h18M8 14h.01M12 14h.01M16 14h.01M8 17h.01M12 17h.01" /></>}</svg>;
}
