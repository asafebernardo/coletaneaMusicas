const dash = (value) => String(value ?? "").trim() || "—";

function rowsFor(song) {
  return [
    ["Título", dash(song.titulo)],
    ["Compositor", dash(song.compositor)],
    ["Autor da letra", dash(song.autor)],
    ["Intérprete", dash(song.interprete)],
    ["Álbum", dash(song.album)],
    ["Ano", dash(song.ano)],
    ["Demonstração", dash(song.audioNome || (song.audioArquivo ? "Disponível" : ""))],
    ["Observações", dash(song.observacoes)],
  ];
}

export default function SongDetailsFull({ song }) {
  return (
    <section aria-label="Informações da música" className="view-fade px-4 py-4">
      <h2 className="mb-3 text-base font-semibold text-ink">Informações da música</h2>
      <dl className="divide-y divide-line rounded-xl border border-line bg-card">
        {rowsFor(song).map(([label, value]) => (
          <div key={label} className="flex items-start justify-between gap-4 px-4 py-2.5 text-sm">
            <dt className="shrink-0 text-ink-soft">{label}</dt>
            <dd className="min-w-0 whitespace-pre-line break-words text-right font-medium text-ink">
              {value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
