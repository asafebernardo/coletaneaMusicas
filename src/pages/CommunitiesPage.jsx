import { useEffect, useMemo, useRef, useState } from "react";
import AppQrCode from "@/components/AppQrCode.jsx";
import CommunityUpdateNotice from "@/components/CommunityUpdateNotice.jsx";
import PageHeader from "@/components/PageHeader.jsx";
import { useSongCatalog, applySongCatalog, loadCommunitySource } from "@/api/songs.js";
import {
  COMMUNITY_EVENT,
  activateCommunity,
  communityMarkSrc,
  communityQrValue,
  countSongContent,
  createCommunity,
  downloadCommunity,
  findCommunityByCode,
  getActiveCommunity,
  listCommunities,
  messageForCommunityError,
  parseCommunityCode,
  readCommunitySummary,
  rememberOpenCatalog,
} from "@/lib/communities.js";
import {
  readCommunityRelease,
  setCommunityUpdateMode,
} from "@/lib/communityVersions.js";
import { clearOfflineAudio, syncOfflineAudio } from "@/lib/pwa.js";

export default function CommunitiesPage() {
  const { songs, status } = useSongCatalog();
  const [tick, setTick] = useState(0);
  const [query, setQuery] = useState("");
  const [nome, setNome] = useState("");
  const [descricao, setDescricao] = useState("");
  const [formError, setFormError] = useState("");
  const [searchError, setSearchError] = useState("");
  const [searchMessage, setSearchMessage] = useState("");
  const [downloadError, setDownloadError] = useState("");
  const [download, setDownload] = useState(null);
  const [scanning, setScanning] = useState(false);
  const abortRef = useRef(null);
  const videoRef = useRef(null);
  const lookupRef = useRef(() => {});

  useEffect(() => {
    const refresh = () => setTick((value) => value + 1);
    window.addEventListener(COMMUNITY_EVENT, refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener(COMMUNITY_EVENT, refresh);
      window.removeEventListener("storage", refresh);
      abortRef.current?.abort();
    };
  }, []);

  const communities = useMemo(() => listCommunities(), [tick]);
  const active = useMemo(() => getActiveCommunity(), [tick]);
  const summary = useMemo(() => readCommunitySummary(active.id), [active.id, tick]);
  const counts = status === "ready" ? countSongContent(songs) : summary?.counts || null;
  const communityLogo = useMemo(() => communityMarkSrc(active.id), [active.id, tick]);
  const release = useMemo(() => readCommunityRelease(active.id), [active.id, tick]);
  const others = useMemo(
    () => communities.filter((community) => community.id !== active.id),
    [active.id, communities],
  );
  const canSwitch = communities.length > 1;

  useEffect(() => {
    if (status !== "ready") return;
    if (rememberOpenCatalog(songs)) setTick((value) => value + 1);
  }, [songs, status]);

  const lookupCode = (raw) => {
    const codigo = parseCommunityCode(raw);
    setQuery(codigo);
    const community = findCommunityByCode(codigo);
    if (!community) {
      setSearchMessage("");
      setSearchError(codigo ? "Nenhuma comunidade com este código." : "Informe o código da comunidade.");
      return;
    }
    if (community.id === active.id) {
      setSearchError("");
      setSearchMessage("Esta comunidade já está aberta.");
      return;
    }
    setSearchError("");
    setSearchMessage("");
    openCommunity(community);
  };
  lookupRef.current = lookupCode;

  useEffect(() => {
    if (!scanning) return undefined;
    const video = videoRef.current;
    let stopped = false;
    let stream;
    let frame = 0;

    const stopTracks = () => {
      stream?.getTracks().forEach((track) => track.stop());
    };

    async function readFrames() {
      const { default: jsQR } = await import("jsqr");
      if (stopped) return;
      const canvas = document.createElement("canvas");
      const context = canvas.getContext("2d", { willReadFrequently: true });
      const tickFrame = () => {
        if (stopped) return;
        if (!video || video.readyState < 2 || !context || !video.videoWidth || !video.videoHeight) {
          frame = requestAnimationFrame(tickFrame);
          return;
        }
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        const image = context.getImageData(0, 0, canvas.width, canvas.height);
        const found = jsQR(image.data, image.width, image.height);
        if (found?.data) {
          stopped = true;
          stopTracks();
          setScanning(false);
          lookupRef.current(found.data);
          return;
        }
        frame = requestAnimationFrame(tickFrame);
      };
      frame = requestAnimationFrame(tickFrame);
    }

    if (!navigator.mediaDevices?.getUserMedia) {
      setScanning(false);
      setSearchMessage("");
      setSearchError("Não foi possível usar a câmera. Digite o código da comunidade.");
      return undefined;
    }

    navigator.mediaDevices.getUserMedia({
      audio: false,
      video: { facingMode: { ideal: "environment" } },
    }).then((next) => {
      if (stopped) {
        next.getTracks().forEach((track) => track.stop());
        return undefined;
      }
      stream = next;
      video.srcObject = next;
      return video.play();
    }).then(() => {
      if (!stopped) return readFrames();
      return undefined;
    }).catch(() => {
      if (stopped) return;
      setScanning(false);
      setSearchMessage("");
      setSearchError("Não foi possível usar a câmera. Digite o código da comunidade.");
    });

    return () => {
      stopped = true;
      cancelAnimationFrame(frame);
      stopTracks();
    };
  }, [scanning]);

  const onCreate = (event) => {
    event.preventDefault();
    try {
      createCommunity({ nome, descricao });
      setNome("");
      setDescricao("");
      setFormError("");
    } catch (error) {
      setFormError(messageForCommunityError(error));
    }
  };

  const openCommunity = async (community) => {
    if (download || community.id === active.id) return;
    const controller = new AbortController();
    abortRef.current = controller;
    setDownloadError("");
    setDownload({ nome: community.nome, progress: 0, label: "Baixando músicas" });
    try {
      const result = await downloadCommunity(community, {
        signal: controller.signal,
        minPhaseMs: 240,
        onProgress: (update) => {
          setDownload({ nome: community.nome, progress: update.progress, label: update.label });
        },
        loadSongs: (onBytes) => loadCommunitySource(community, { signal: controller.signal, onBytes }),
      });
      activateCommunity(community.id);
      applySongCatalog(result.songs);
      setDownload(null);
    } catch (error) {
      if (error?.name === "AbortError") {
        setDownload(null);
        return;
      }
      setDownload(null);
      setDownloadError("Não foi possível baixar as músicas, letras e cifras desta comunidade.");
    } finally {
      if (abortRef.current === controller) abortRef.current = null;
    }
  };

  const cancelDownload = () => {
    abortRef.current?.abort();
  };

  const onSearch = (event) => {
    event.preventDefault();
    lookupCode(query);
  };

  return (
    <>
      <PageHeader
        title="Comunidades"
        subtitle="Buscar, criar e trocar de comunidade"
        backTo="/more"
        backLabel="Voltar para Mais+"
      />
      <CommunityUpdateNotice />

      {download ? (
        <section
          className="sticky top-14 z-10 border-b border-line bg-paper px-4 py-3 landscape-mobile:top-11"
          aria-live="polite"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-ink">Abrindo {download.nome}</p>
              <p className="mt-0.5 text-xs text-ink-soft">{download.label}</p>
            </div>
            <button
              type="button"
              onClick={cancelDownload}
              className="shrink-0 rounded-full px-2 py-1 text-xs font-medium text-ink-soft hover:bg-card hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine"
            >
              Cancelar
            </button>
          </div>
          <div
            className="mt-3 h-2 overflow-hidden rounded-full bg-card"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={download.progress}
            aria-valuetext={`${download.label}, ${download.progress}%`}
            aria-label={download.label}
          >
            <div
              className="h-full rounded-full bg-pine transition-[width] duration-200 ease-out"
              style={{ width: `${download.progress}%` }}
            />
          </div>
          <p className="mt-1.5 text-xs tabular-nums text-ink-soft">{download.progress}%</p>
          <p className="mt-1 text-xs text-ink-soft">
            A comunidade abre quando músicas, letras e cifras terminarem de baixar.
          </p>
        </section>
      ) : null}

      {downloadError ? <p role="alert" className="px-4 py-2 text-sm text-danger">{downloadError}</p> : null}

      <section className="border-b border-line px-4 py-4">
        <h2 className="text-xs font-semibold uppercase tracking-wide text-ink-soft">Comunidade atual</h2>
        <p className="mt-2 text-base font-semibold text-ink">{active.nome}</p>
        <p className="mt-1 text-sm text-ink-soft">{active.descricao || "Sem descrição"}</p>
        <dl className="mt-3 grid grid-cols-3 gap-2">
          <Stat label="Músicas" value={counts ? counts.musicas : "—"} />
          <Stat label="Letras" value={counts ? counts.letras : "—"} />
          <Stat label="Cifras" value={counts ? counts.cifras : "—"} />
        </dl>
        <div className="mt-4 flex items-center gap-4">
          <div className="shrink-0 rounded-xl bg-white p-2">
            <AppQrCode
              value={communityQrValue(active.codigo)}
              size={112}
              marginSize={2}
              title={`QR Code da comunidade ${active.nome}`}
              logoSrc={communityLogo}
            />
          </div>
          <div className="min-w-0">
            <p className="text-xs text-ink-soft">Código da comunidade</p>
            <p className="mt-1 font-mono text-lg font-semibold tracking-[0.18em] text-ink">{active.codigo}</p>
            <p className="mt-2 text-xs leading-relaxed text-ink-soft">
              Outro aparelho encontra esta comunidade por este código ou pelo QR Code.
            </p>
          </div>
        </div>
        <p className="mt-3 text-xs text-ink-soft">
          {summary?.downloadedAt && !summary.inferred
            ? `Dados baixados em ${formatWhen(summary.downloadedAt)}.`
            : "Aberta neste dispositivo."}
          {active.origem === "local" ? " Os louvores desta comunidade ficam salvos neste aparelho." : ""}
        </p>
        <div className="mt-4">
          <p className="text-sm font-medium text-ink">Atualização da comunidade</p>
          <p className="mt-0.5 text-xs text-ink-soft">
            Automática aplica a versão publicada neste aparelho. Manual espera a confirmação.
          </p>
          <div className="mt-2 inline-flex h-9 items-center rounded-full border border-line bg-card p-0.5" role="group" aria-label="Atualização da comunidade">
            {[
              { value: "automatica", label: "Automática" },
              { value: "manual", label: "Manual" },
            ].map((option) => (
              <button
                key={option.value}
                type="button"
                aria-pressed={release.atualizacao === option.value}
                onClick={() => {
                  const result = setCommunityUpdateMode(active.id, option.value);
                  if (result?.songs) {
                    applySongCatalog(result.songs);
                    if (result.incluiAudio) syncOfflineAudio();
                    else clearOfflineAudio();
                  }
                }}
                className={`inline-flex h-8 items-center rounded-full px-3.5 text-xs font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine ${
                  release.atualizacao === option.value ? "bg-pine text-white shadow-sm" : "text-ink-soft hover:text-ink"
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="border-b border-line px-4 py-4">
        <h2 className="text-xs font-semibold uppercase tracking-wide text-ink-soft">Buscar comunidade</h2>
        <p className="mt-1 text-xs leading-relaxed text-ink-soft">
          Escreva o código ou leia o QR Code da comunidade.
        </p>
        <form onSubmit={onSearch} className="mt-3 space-y-2">
          <label htmlFor="busca-comunidade" className="sr-only">Código da comunidade</label>
          <input
            id="busca-comunidade"
            className="h-10 w-full rounded-xl border border-line bg-paper px-3 font-mono text-sm uppercase tracking-[0.14em] text-ink placeholder:normal-case placeholder:tracking-normal placeholder:text-ink-soft outline-none ring-pine focus:ring-2"
            value={query}
            onChange={(event) => setQuery(event.target.value.toUpperCase())}
            placeholder="Código da comunidade"
            autoCapitalize="characters"
            autoComplete="off"
            spellCheck={false}
            maxLength={40}
          />
          <div className="flex flex-wrap gap-2">
            <button
              type="submit"
              disabled={Boolean(download) || scanning}
              className="inline-flex h-10 items-center justify-center rounded-xl bg-pine px-4 text-sm font-medium text-white hover:bg-pine-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine disabled:opacity-60"
            >
              Buscar
            </button>
            <button
              type="button"
              onClick={() => {
                setSearchError("");
                setSearchMessage("");
                setScanning(true);
              }}
              disabled={Boolean(download) || scanning}
              className="inline-flex h-10 items-center justify-center rounded-xl border border-line bg-card px-4 text-sm font-medium text-ink hover:bg-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine disabled:opacity-60"
            >
              Ler QR Code
            </button>
          </div>
        </form>
        {searchError ? <p role="alert" className="mt-2 text-sm text-danger">{searchError}</p> : null}
        {searchMessage ? <p role="status" className="mt-2 text-sm text-ink">{searchMessage}</p> : null}
      </section>

      <section className="border-b border-line px-4 py-4">
        <h2 className="text-xs font-semibold uppercase tracking-wide text-ink-soft">Criar comunidade</h2>
        <p className="mt-1 text-xs leading-relaxed text-ink-soft">
          A comunidade nova fica neste dispositivo. Ela só passa a valer depois que você a selecionar e o download terminar.
        </p>
        <form onSubmit={onCreate} className="mt-3 space-y-2">
          <input
            className="h-10 w-full rounded-xl border border-line bg-paper px-3 text-sm text-ink placeholder:text-ink-soft outline-none ring-pine focus:ring-2"
            value={nome}
            onChange={(event) => setNome(event.target.value)}
            placeholder="Nome da comunidade"
            aria-label="Nome da comunidade"
            maxLength={80}
            required
          />
          <textarea
            className="min-h-20 w-full rounded-xl border border-line bg-paper px-3 py-2 text-sm text-ink placeholder:text-ink-soft outline-none ring-pine focus:ring-2"
            value={descricao}
            onChange={(event) => setDescricao(event.target.value)}
            placeholder="Descrição (opcional)"
            aria-label="Descrição da comunidade"
            maxLength={280}
          />
          {formError ? <p role="alert" className="text-sm text-danger">{formError}</p> : null}
          <button
            type="submit"
            disabled={Boolean(download)}
            className="inline-flex h-10 items-center justify-center rounded-xl bg-pine px-4 text-sm font-medium text-white hover:bg-pine-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine disabled:opacity-60"
          >
            Criar comunidade
          </button>
        </form>
      </section>

      {canSwitch ? (
        <section className="px-4 py-4">
          <h2 className="text-xs font-semibold uppercase tracking-wide text-ink-soft">Trocar comunidade</h2>
          <p className="mt-1 text-xs leading-relaxed text-ink-soft">
            A troca só conclui quando músicas, letras e cifras estiverem baixadas.
          </p>
          {others.length === 0 ? (
            <p className="mt-3 text-sm text-ink-soft">Nenhuma outra comunidade encontrada.</p>
          ) : (
            <ul className="mt-2">
              {others.map((community) => (
                <li key={community.id} className="border-b border-line/80 last:border-b-0">
                  <button
                    type="button"
                    onClick={() => openCommunity(community)}
                    disabled={Boolean(download)}
                    className="flex min-h-14 w-full items-center justify-between gap-3 py-3 text-left hover:bg-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine disabled:opacity-60"
                  >
                    <span className="min-w-0">
                      <span className="block truncate text-[0.9375rem] font-medium text-ink">{community.nome}</span>
                      <span className="mt-0.5 block truncate text-xs text-ink-soft">
                        Código {community.codigo}
                        {community.descricao ? ` · ${community.descricao}` : ""}
                      </span>
                    </span>
                    <span className="shrink-0 text-xs font-medium text-pine">Abrir</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      ) : (
        <p className="px-4 py-4 text-sm text-ink-soft">
          Crie outra comunidade para poder trocar. A nova só abre depois do download.
        </p>
      )}
      {scanning ? (
        <div className="fixed inset-0 z-40 flex items-end justify-center bg-black/70 p-4 sm:items-center">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="ler-qr-titulo"
            className="w-full max-w-sm rounded-2xl bg-card p-4 text-ink shadow-xl"
          >
            <h2 id="ler-qr-titulo" className="text-sm font-semibold">Ler QR Code</h2>
            <p className="mt-1 text-xs text-ink-soft">Aponte a câmera para o QR Code da comunidade.</p>
            <video
              ref={videoRef}
              className="mt-3 aspect-square w-full rounded-xl bg-black object-cover"
              autoPlay
              muted
              playsInline
            />
            <button
              type="button"
              onClick={() => setScanning(false)}
              className="mt-3 inline-flex h-10 items-center justify-center rounded-xl border border-line px-4 text-sm font-medium text-ink hover:bg-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine"
            >
              Fechar
            </button>
          </div>
        </div>
      ) : null}
    </>
  );
}

function Stat({ label, value }) {
  return (
    <div className="rounded-xl bg-paper px-2 py-2 text-center">
      <dt className="text-[0.6875rem] text-ink-soft">{label}</dt>
      <dd className="mt-0.5 text-sm font-semibold tabular-nums text-ink">{value}</dd>
    </div>
  );
}

function formatWhen(iso) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" });
}
