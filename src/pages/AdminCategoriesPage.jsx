import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { createCategory, listCategories, useSongCatalog } from "@/api/songs.js";
import { categoryOptions } from "@/lib/categories.js";

const TYPES = [
  { id: "autores", label: "Autores", singular: "autor" },
  { id: "compositores", label: "Compositores", singular: "compositor" },
  { id: "albuns", label: "Álbuns", singular: "álbum" },
  { id: "anos", label: "Anos", singular: "ano" },
];
const inputClass = "h-11 w-full rounded-xl border border-line bg-paper px-3 text-sm text-ink outline-none ring-pine focus:ring-2";

export default function AdminCategoriesPage() {
  const { songs, status, error: songError } = useSongCatalog();
  const [registered, setRegistered] = useState(null);
  const [error, setError] = useState("");
  const [type, setType] = useState("autores");
  const [name, setName] = useState("");
  const [composer, setComposer] = useState("");
  const [saving, setSaving] = useState(false);
  const selected = TYPES.find((item) => item.id === type);

  useEffect(() => {
    let active = true;
    listCategories().then((data) => {
      if (active) setRegistered(data);
    }).catch((err) => {
      console.error("Falha ao carregar cadastros:", err);
      if (active) setError("Não foi possível carregar os cadastros.");
    });
    return () => { active = false; };
  }, []);

  const options = registered ? categoryOptions(songs, registered) : null;
  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      setRegistered(await createCategory({ tipo: type, nome: name, compositor: composer }));
      setName("");
      setComposer("");
    } catch (err) {
      console.error("Falha ao cadastrar categoria:", err);
      setError(err.message === "categoria_duplicada"
        ? "Este cadastro já existe."
        : err.message === "compositor_invalido"
          ? "Selecione um compositor cadastrado."
          : err.message === "categoria_invalida"
            ? "Informe um nome sem vírgula ou ponto e vírgula, ou um ano com quatro dígitos."
            : "Não foi possível salvar o cadastro.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <header className="sticky top-0 z-10 flex h-14 items-center gap-2 border-b border-pine-dark bg-pine px-4 text-white shadow-sm">
        <Link to="/admin" aria-label="Voltar para Admin" className="-ml-2 inline-flex h-10 w-10 items-center justify-center rounded-full hover:bg-white/15">
          <span aria-hidden className="text-xl">‹</span>
        </Link>
        <h1 className="min-w-0 flex-1 truncate text-lg font-semibold">Cadastro de categorias</h1>
      </header>
      {error || songError ? <p role="alert" className="px-4 py-2 text-sm text-danger">{error || songError}</p> : null}
      {!registered || status === "loading" ? (
        !error ? <p className="p-4 text-sm text-ink-soft">Carregando cadastros...</p> : null
      ) : status === "error" ? null : (
        <div className="space-y-5 p-4">
          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-ink-soft">Tipo de cadastro</span>
            <select className={inputClass} value={type} onChange={(event) => { setType(event.target.value); setName(""); setComposer(""); setError(""); }}>
              {TYPES.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
            </select>
          </label>
          <form onSubmit={submit} className="space-y-3 rounded-xl border border-line p-3">
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-ink-soft">{type === "anos" ? "Ano" : `Nome do ${selected.singular}`}</span>
              <input className={inputClass} value={name} onChange={(event) => setName(event.target.value)} maxLength={type === "anos" ? 4 : 200} inputMode={type === "anos" ? "numeric" : "text"} pattern={type === "anos" ? "[0-9]{4}" : undefined} required />
            </label>
            {type === "albuns" ? (
              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-ink-soft">Compositor</span>
                <select className={inputClass} value={composer} onChange={(event) => setComposer(event.target.value)} required>
                  <option value="">Selecione um compositor</option>
                  {options.compositores.map((item) => <option key={item} value={item}>{item}</option>)}
                </select>
                {!options.compositores.length ? <span className="block text-xs text-ink-soft">Cadastre um compositor primeiro.</span> : null}
              </label>
            ) : null}
            <button type="submit" disabled={saving} className="h-10 rounded-full bg-pine px-4 text-sm font-semibold text-white hover:bg-pine-dark disabled:opacity-50">
              {saving ? "Salvando..." : `Cadastrar ${selected.singular}`}
            </button>
          </form>
          <section>
            <h2 className="mb-2 text-sm font-semibold text-ink">{selected.label} disponíveis</h2>
            {options[type].length ? (
              <ul>
                {options[type].map((item) => (
                  <li key={typeof item === "string" ? item : JSON.stringify(item)} className="border-b border-line/80 py-2 text-sm">
                    {typeof item === "string" ? item : <>{item.nome}{item.compositor ? <span className="block text-xs text-ink-soft">{item.compositor}</span> : null}</>}
                  </li>
                ))}
              </ul>
            ) : <p className="text-sm text-ink-soft">Nenhum cadastro disponível.</p>}
          </section>
        </div>
      )}
    </>
  );
}
