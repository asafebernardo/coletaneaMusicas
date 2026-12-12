import { useEffect, useMemo, useState } from "react";
import { APP_DESCRIPTION } from "@/data/appDescription.js";
import PageHeader from "@/components/PageHeader.jsx";
import ReleaseNotes from "@/components/ReleaseNotes.jsx";
import { useWebApp } from "@/lib/webLayout.js";
import {
  looksLikeCommunityAboutHtml,
  sanitizeCommunityAboutHtml,
} from "@/lib/communityAbout.js";
import {
  COMMUNITY_EVENT,
  DEFAULT_COMMUNITY_ID,
  communityMarkSrc,
  getActiveCommunity,
} from "@/lib/communities.js";
import { COMMUNITY_VERSION_EVENT, readCommunityRelease } from "@/lib/communityVersions.js";
import { useShowVersionNotes } from "@/lib/versionsPreference.js";

/**
 * Sobre da comunidade aberta.
 * O texto da Coletânea de Louvor fica ligado ao id padrao.
 * Outra comunidade mostra o próprio nome e a própria descrição.
 */
export default function AppInfoPage() {
  const web = useWebApp();
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const refresh = () => setTick((value) => value + 1);
    window.addEventListener(COMMUNITY_EVENT, refresh);
    window.addEventListener(COMMUNITY_VERSION_EVENT, refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener(COMMUNITY_EVENT, refresh);
      window.removeEventListener(COMMUNITY_VERSION_EVENT, refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);

  const community = useMemo(() => getActiveCommunity(), [tick]);
  const description = useMemo(() => descriptionFor(community), [community]);
  const base = import.meta.env.BASE_URL || "/";
  const mark = communityMarkSrc(community.id);
  const logoSrc = mark || `${base}logo.jpeg`;
  const logoAlt = mark ? community.nome : "Logo Cantavi";
  const showVersionNotes = useShowVersionNotes();

  return (
    <>
      <PageHeader
        title="Sobre a comunidade"
        subtitle={community.nome}
        backTo="/"
        backLabel="Voltar à home"
      />
      {web ? (
        description.versiculo ? (
          <DesktopAbout description={description} logoSrc={logoSrc} logoAlt={logoAlt} />
        ) : (
          <DesktopShort description={description} logoSrc={logoSrc} logoAlt={logoAlt} />
        )
      ) : (
        <PhoneAbout description={description} logoSrc={logoSrc} logoAlt={logoAlt} />
      )}
      {showVersionNotes ? (
        community.id === DEFAULT_COMMUNITY_ID ? (
          <ReleaseNotes field="comunidade" />
        ) : (
          <CommunityVersionNotes communityId={community.id} tick={tick} />
        )
      ) : null}
    </>
  );
}

function descriptionFor(community) {
  if (community.id === DEFAULT_COMMUNITY_ID) {
    return { ...APP_DESCRIPTION, versao: "" };
  }
  const descricao = String(community.descricao ?? "").replace(/\s+/g, " ").trim();
  const sobre = String(community.sobre ?? "").trim();
  if (looksLikeCommunityAboutHtml(sobre)) {
    return {
      titulo: community.nome,
      versao: "",
      subtitulo: "Sobre a comunidade",
      boasVindas: "",
      introducao: "",
      aboutHtml: sanitizeCommunityAboutHtml(sobre),
      versiculo: null,
      mensagem: [],
      direitosAutorais: null,
    };
  }
  const paragraphs = [descricao, sobre.replace(/\s+/g, " ").trim()].filter(Boolean);
  return {
    titulo: community.nome,
    versao: "",
    subtitulo: "Sobre a comunidade",
    boasVindas: "",
    introducao: paragraphs[0] || "",
    aboutHtml: "",
    versiculo: null,
    mensagem: paragraphs.slice(1),
    direitosAutorais: null,
  };
}

function PhoneAbout({ description, logoSrc, logoAlt }) {
  const { titulo, versao, subtitulo, boasVindas, introducao, aboutHtml, versiculo, mensagem, direitosAutorais } = description;

  return (
    <div className="flex flex-col items-center px-5 py-8 text-center">
      <img
        src={logoSrc}
        alt={logoAlt}
        className="h-20 w-20 shrink-0 rounded-2xl border border-line bg-white object-cover shadow-sm"
      />
      <h2 className="mt-4 text-xl font-semibold text-ink">{titulo}</h2>
      {versao ? <p className="mt-1 text-xs font-medium text-ink-soft">Versão {versao}</p> : null}

      <div className="mt-8 w-full max-w-sm space-y-4">
        <section className="space-y-4 text-center">
          {subtitulo ? (
            <h3 className="text-xs font-semibold uppercase tracking-wider text-pine">{subtitulo}</h3>
          ) : null}
          {boasVindas ? <p className="text-base font-semibold text-ink">{boasVindas}</p> : null}
          {aboutHtml ? <AboutHtml html={aboutHtml} /> : null}
          {!aboutHtml && introducao ? <p className="text-sm leading-relaxed text-ink-soft">{introducao}</p> : null}
          <Verse versiculo={versiculo} />
          {!aboutHtml ? <Message paragraphs={mensagem} /> : null}
        </section>
        <Copyright note={direitosAutorais} />
      </div>
    </div>
  );
}

function DesktopAbout({ description, logoSrc, logoAlt }) {
  const { titulo, versao, subtitulo, boasVindas, introducao, aboutHtml, versiculo, mensagem, direitosAutorais } = description;

  return (
    <div className="mx-auto w-full max-w-5xl px-8 py-8">
      <header className="flex items-center gap-6 border-b border-line pb-8">
        <img
          src={logoSrc}
          alt={logoAlt}
          className="h-24 w-24 shrink-0 rounded-3xl border border-line bg-white object-cover shadow-sm"
        />
        <div className="min-w-0 text-left">
          {subtitulo ? (
            <p className="text-xs font-semibold uppercase tracking-wider text-pine">{subtitulo}</p>
          ) : null}
          <h2 className="mt-1 text-3xl font-semibold tracking-tight text-ink">{titulo}</h2>
          {versao ? <p className="mt-1 text-sm text-ink-soft">Versão {versao}</p> : null}
        </div>
      </header>

      <div className="mt-8 grid grid-cols-[minmax(16rem,0.85fr)_minmax(0,1.15fr)] items-start gap-6">
        <section className="rounded-2xl border border-line bg-paper/50 px-6 py-5 text-left">
          {boasVindas ? <h3 className="text-lg font-semibold text-ink">{boasVindas}</h3> : null}
          {aboutHtml ? <div className="mt-2"><AboutHtml html={aboutHtml} /></div> : null}
          {!aboutHtml && introducao ? <p className="mt-2 text-sm leading-relaxed text-ink-soft">{introducao}</p> : null}
          <div className="mt-5">
            <Verse versiculo={versiculo} align="left" />
          </div>
        </section>

        <section className="space-y-4 px-1 pt-1 text-left">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-pine">O louvor</h3>
          <Message paragraphs={mensagem} />
        </section>
      </div>

      <div className="mt-6">
        <Copyright note={direitosAutorais} align="left" />
      </div>
    </div>
  );
}

function DesktopShort({ description, logoSrc, logoAlt }) {
  const { titulo, subtitulo, introducao, aboutHtml, mensagem } = description;
  const extra = Array.isArray(mensagem) ? mensagem.filter(Boolean) : [];

  return (
    <div className="mx-auto w-full max-w-5xl px-8 py-8">
      <header className="flex items-center gap-6 border-b border-line pb-8">
        <img
          src={logoSrc}
          alt={logoAlt}
          className="h-24 w-24 shrink-0 rounded-3xl border border-line bg-white object-cover shadow-sm"
        />
        <div className="min-w-0 text-left">
          {subtitulo ? (
            <p className="text-xs font-semibold uppercase tracking-wider text-pine">{subtitulo}</p>
          ) : null}
          <h2 className="mt-1 text-3xl font-semibold tracking-tight text-ink">{titulo}</h2>
        </div>
      </header>

      {aboutHtml || introducao || extra.length ? (
        <div className="mt-8 grid items-start gap-6 md:grid-cols-2">
          {aboutHtml ? (
            <section className="rounded-2xl border border-line bg-paper/50 px-6 py-5 text-left">
              <h3 className="text-lg font-semibold text-ink">{titulo}</h3>
              <div className="mt-2"><AboutHtml html={aboutHtml} /></div>
            </section>
          ) : introducao ? (
            <section className="rounded-2xl border border-line bg-paper/50 px-6 py-5 text-left">
              <h3 className="text-lg font-semibold text-ink">{titulo}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">{introducao}</p>
            </section>
          ) : null}
          {extra.length ? (
            <section className="space-y-4 px-1 pt-1 text-left">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-pine">Apresentação</h3>
              <Message paragraphs={extra} />
            </section>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

function CommunityVersionNotes({ communityId, tick }) {
  const release = useMemo(() => readCommunityRelease(communityId), [communityId, tick]);
  const versions = [...release.versoes].reverse();
  return (
    <section aria-labelledby="notas-comunidade-local" className="mx-auto w-full max-w-lg space-y-3 px-5 py-6">
      <h2 id="notas-comunidade-local" className="text-base font-semibold text-ink">
        Notas de versão
      </h2>
      {versions.length ? (
        versions.map((version) => (
          <article key={version.versao} aria-label={`Versão ${version.versao}`} className="rounded-2xl border border-line bg-paper/60 p-4 text-left">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base font-semibold text-ink">Versão {version.versao}</h3>
              <span className="ml-auto text-xs text-ink-soft">{formatPublished(version.publicadaEm)}</span>
            </div>
            {version.notas ? <p className="mt-2 text-sm leading-relaxed text-ink-soft">{version.notas}</p> : null}
          </article>
        ))
      ) : (
        <p className="text-sm leading-relaxed text-ink-soft">Esta comunidade ainda não tem notas de versão.</p>
      )}
    </section>
  );
}

function formatPublished(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("pt-BR");
}

function Verse({ versiculo, align = "center" }) {
  if (!versiculo) return null;
  const aligned = align === "left" ? "text-left" : "text-center";
  return (
    <blockquote className={`rounded-xl border border-pine/20 bg-card/80 px-4 py-3.5 ${aligned}`}>
      {versiculo.introducao ? <p className="text-xs text-ink-soft">{versiculo.introducao}</p> : null}
      <p className="mt-1 font-lyric text-sm font-semibold italic leading-relaxed text-ink">{versiculo.citacao}</p>
      {versiculo.referencia ? (
        <footer className="mt-1 text-xs font-semibold text-pine">({versiculo.referencia})</footer>
      ) : null}
    </blockquote>
  );
}

function AboutHtml({ html }) {
  if (!html) return null;
  return (
    <div
      className="community-about-html w-full text-left text-sm leading-relaxed text-ink-soft"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

function Message({ paragraphs }) {
  if (!Array.isArray(paragraphs)) return null;
  return paragraphs.map((paragrafo, index) => (
    <p key={index} className="text-sm leading-relaxed text-ink-soft">{paragrafo}</p>
  ));
}

function Copyright({ note, align = "center" }) {
  if (!note) return null;
  return (
    <section className={`rounded-2xl border border-line bg-paper/40 px-5 py-4 ${align === "left" ? "text-left" : "text-center"}`}>
      <h3 className="text-xs font-semibold text-ink">{note.titulo}</h3>
      <p className="mt-1 text-xs leading-relaxed text-ink-soft">{note.texto}</p>
    </section>
  );
}
