import { getAudioUrl } from "@/api/songs.js";
import { getSongLyricAuthor, getSongPerformer } from "@/lib/songs.js";

const dash = (value) => String(value ?? "").trim() || "—";

export default function SongDetailsFull({ song, showHeading = true }) {
  const sections = [
    {
      title: "Letra e composição",
      rows: [
        ["Autor da letra", dash(getSongLyricAuthor(song))],
        ["Ano", dash(song.ano)],
      ],
    },
    {
      title: "Gravação e prévia",
      rows: [
        ["Grupo/Banda", dash(getSongPerformer(song))],
        ["Ano da prévia", dash(song.anoPrevia)],
        ["Prévia", dash(getAudioUrl(song.audioArquivo) ? (song.audioNome || "Disponível") : "")],
      ],
    },
    {
      title: "Outras informações",
      rows: [
        ["Observações", dash(song.observacoes)],
      ],
    },
  ];

  return (
    <section aria-label="Informações da música" className="view-fade px-4 py-4">
      {showHeading ? <h2 className="mb-3 text-base font-semibold text-ink">Informações da música</h2> : null}
      <div className="space-y-4">
        {sections.map(({ title, rows }) => (
          <div key={title}>
            <h3 className="mb-2 text-sm font-semibold text-ink">{title}</h3>
            <dl className="divide-y divide-line rounded-xl border border-line bg-card">
              {rows.map(([label, value]) => (
                <div key={label} className="flex items-start justify-between gap-4 px-4 py-2.5 text-sm">
                  <dt className="shrink-0 text-ink-soft">{label}</dt>
                  <dd className="min-w-0 whitespace-pre-line break-words text-right font-medium text-ink">
                    {value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </div>
    </section>
  );
}
