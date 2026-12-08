import { APP_DESCRIPTION } from "@/data/appDescription.js";
import PageHeader from "@/components/PageHeader.jsx";

/**
 * Página "Informações" (em Mais+).
 * Exibe centralizados: logo, nome do aplicativo, versão (DD.MM.AA),
 * mensagem de boas-vindas, versículo em destaque e nota de direitos autorais.
 */
export default function AppInfoPage() {
  const {
    titulo,
    versao,
    subtitulo,
    boasVindas,
    introducao,
    versiculo,
    mensagem,
    direitosAutorais,
  } = APP_DESCRIPTION;
  const logoSrc = `${import.meta.env.BASE_URL || "/"}logo.jpeg`;

  return (
    <>
      <PageHeader title="Informações" subtitle="Sobre a coletânea e o aplicativo" backTo="/mais" backLabel="Voltar para Mais+" />

      <div className="flex flex-col items-center px-5 py-8 text-center">
        {/* Identidade e versão */}
        <img
          src={logoSrc}
          alt={`Logo ${titulo}`}
          className="h-20 w-20 shrink-0 rounded-2xl border border-line bg-white object-cover shadow-sm"
        />

        <h2 className="mt-4 text-xl font-semibold text-ink">{titulo}</h2>

        {versao ? (
          <p className="mt-1 text-xs font-medium text-ink-soft">Versão {versao}</p>
        ) : null}

        {/* Espaço entre cabeçalho de identidade e seção Sobre */}
        <div className="mt-8 w-full max-w-sm space-y-4">
          <section className="space-y-4 text-center">
            {subtitulo ? (
              <h3 className="text-xs font-semibold uppercase tracking-wider text-pine">
                {subtitulo}
              </h3>
            ) : null}

            {boasVindas ? (
              <p className="text-base font-semibold text-ink">{boasVindas}</p>
            ) : null}

            {introducao ? (
              <p className="text-sm leading-relaxed text-ink-soft">{introducao}</p>
            ) : null}

            {versiculo ? (
              <blockquote className="rounded-xl border border-pine/20 bg-card/80 px-4 py-3.5 text-center">
                {versiculo.introducao ? (
                  <p className="text-xs text-ink-soft">{versiculo.introducao}</p>
                ) : null}
                <p className="mt-1 font-lyric text-sm font-semibold italic leading-relaxed text-ink">
                  {versiculo.citacao}
                </p>
                {versiculo.referencia ? (
                  <footer className="mt-1 text-xs font-semibold text-pine">
                    ({versiculo.referencia})
                  </footer>
                ) : null}
              </blockquote>
            ) : null}

            {Array.isArray(mensagem)
              ? mensagem.map((paragrafo, index) => (
                  <p key={index} className="text-sm leading-relaxed text-ink-soft">
                    {paragrafo}
                  </p>
                ))
              : null}
          </section>

          {direitosAutorais ? (
            <section className="rounded-2xl border border-line bg-paper/40 px-4 py-3.5 text-center">
              <p className="text-xs leading-relaxed text-ink-soft">
                <strong className="font-semibold text-ink">{direitosAutorais.titulo}</strong>{" "}
                {direitosAutorais.texto}
              </p>
            </section>
          ) : null}
        </div>
      </div>
    </>
  );
}
