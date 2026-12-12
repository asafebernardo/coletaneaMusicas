import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { applySongCatalog, loadCommunitySource, useSongCatalog } from "@/api/songs.js";
import { lookupCommunityByCode as lookupRemoteCommunity } from "@/api/communitiesApi.js";
import { isDynamicCatalogEnabled } from "@/lib/apiBase.js";
import {
  COMMUNITY_EVENT,
  activateCommunity,
  countSongContent,
  DEFAULT_COMMUNITY_ID,
  downloadCommunity,
  ensureCatalogCommunityReady,
  findCommunityByCode,
  getActiveCommunity,
  getPersonalEnvironmentCommunity,
  isCommunityReady,
  listCommunities,
  parseCommunityCode,
  readCommunitySummary,
  rememberOpenCatalog,
  rememberServerCommunity,
} from "@/lib/communities.js";
import { isCommunitySharingVisible, readCommunityRelease } from "@/lib/communityVersions.js";
import { applyCommunityHomePadrao } from "@/lib/experimentalHome.js";

const CAMERA_ERROR = "Não foi possível usar a câmera neste dispositivo.";
const CAMERA_CONSTRAINTS = {
  audio: false,
  video: { facingMode: { ideal: "environment" } },
};

export async function requestCameraStream() {
  if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
    return null;
  }
  try {
    return await navigator.mediaDevices.getUserMedia(CAMERA_CONSTRAINTS);
  } catch {
    return null;
  }
}

export function useCommunitySwitcher({ navigateHomeAfterPersonal = false } = {}) {
  const navigate = useNavigate();
  const { songs, status } = useSongCatalog();
  const [tick, setTick] = useState(0);
  const [query, setQuery] = useState("");
  const [searchError, setSearchError] = useState("");
  const [searchMessage, setSearchMessage] = useState("");
  const [downloadError, setDownloadError] = useState("");
  const [download, setDownload] = useState(null);
  const [scanning, setScanning] = useState(false);
  const [cameraError, setCameraError] = useState("");
  const abortRef = useRef(null);
  const videoRef = useRef(null);
  const cameraStreamRef = useRef(null);
  const startingCameraRef = useRef(false);
  const lookupRef = useRef(() => {});

  useEffect(() => {
    const refresh = () => setTick((value) => value + 1);
    window.addEventListener(COMMUNITY_EVENT, refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener(COMMUNITY_EVENT, refresh);
      window.removeEventListener("storage", refresh);
      abortRef.current?.abort();
      cameraStreamRef.current?.getTracks().forEach((track) => track.stop());
      cameraStreamRef.current = null;
    };
  }, []);

  const communities = useMemo(() => listCommunities(), [tick]);
  const active = useMemo(() => getActiveCommunity(), [tick]);
  const summary = useMemo(() => readCommunitySummary(active.id), [active.id, tick]);
  const counts = status === "ready" ? countSongContent(songs) : summary?.counts || null;
  const release = useMemo(() => readCommunityRelease(active.id), [active.id, tick]);
  const sharingVisible = useMemo(
    () => isCommunitySharingVisible(active, release),
    [active, release],
  );
  const personalEnvironment = useMemo(() => getPersonalEnvironmentCommunity(), [tick]);
  const showPersonalEnvironment = active.id !== personalEnvironment.id;
  const personalUsesCatalog = personalEnvironment.id === DEFAULT_COMMUNITY_ID;

  useEffect(() => {
    if (status !== "ready") return;
    if (rememberOpenCatalog(songs)) setTick((value) => value + 1);
  }, [songs, status]);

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
      const opened = activateCommunity(community.id);
      applyCommunityHomePadrao(opened, localStorage);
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

  const lookupCode = async (raw) => {
    const codigo = parseCommunityCode(raw);
    setQuery(codigo);
    let community = findCommunityByCode(codigo);
    if (!community && codigo && isDynamicCatalogEnabled()) {
      try {
        const remote = await lookupRemoteCommunity(codigo);
        community = rememberServerCommunity(remote.community);
      } catch {
        community = null;
      }
    }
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
    await openCommunity(community);
  };
  lookupRef.current = lookupCode;

  useEffect(() => {
    if (!scanning) return undefined;
    const video = videoRef.current;
    let stopped = false;
    let stream = cameraStreamRef.current;
    cameraStreamRef.current = null;
    let frame = 0;

    const stopTracks = () => {
      stream?.getTracks().forEach((track) => track.stop());
    };

    if (!stream || !video) {
      stopTracks();
      setScanning(false);
      setCameraError(CAMERA_ERROR);
      return undefined;
    }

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

    video.srcObject = stream;
    Promise.resolve(video.play())
      .then(() => {
        if (!stopped) return readFrames();
        return undefined;
      })
      .catch(() => {
        if (stopped) return;
        setScanning(false);
        setSearchMessage("");
        setCameraError(CAMERA_ERROR);
      });

    return () => {
      stopped = true;
      cancelAnimationFrame(frame);
      stopTracks();
    };
  }, [scanning]);

  const openPersonalEnvironment = async () => {
    if (download || !showPersonalEnvironment) return;
    if (personalUsesCatalog) ensureCatalogCommunityReady();
    if (isCommunityReady(personalEnvironment.id)) {
      try {
        activateCommunity(personalEnvironment.id);
        const catalogSongs = await loadCommunitySource(personalEnvironment);
        applySongCatalog(catalogSongs);
        if (navigateHomeAfterPersonal) navigate("/");
        return;
      } catch {
        setDownloadError("Não foi possível abrir o seu ambiente.");
        return;
      }
    }
    await openCommunity(personalEnvironment);
    if (navigateHomeAfterPersonal) navigate("/");
  };

  const cancelDownload = () => {
    abortRef.current?.abort();
  };

  const onSearch = (event) => {
    event.preventDefault();
    void lookupCode(query);
  };

  const startQrScan = async () => {
    if (download || scanning || startingCameraRef.current) return;
    startingCameraRef.current = true;
    setSearchError("");
    setSearchMessage("");
    const stream = await requestCameraStream();
    startingCameraRef.current = false;
    if (!stream) {
      setCameraError(CAMERA_ERROR);
      return;
    }
    cameraStreamRef.current = stream;
    setCameraError("");
    setScanning(true);
  };

  return {
    communities,
    active,
    summary,
    counts,
    sharingVisible,
    personalEnvironment,
    showPersonalEnvironment,
    personalUsesCatalog,
    query,
    setQuery,
    searchError,
    searchMessage,
    downloadError,
    download,
    scanning,
    setScanning,
    cameraError,
    setCameraError,
    startQrScan,
    setSearchError,
    setSearchMessage,
    videoRef,
    openCommunity,
    openPersonalEnvironment,
    cancelDownload,
    onSearch,
  };
}

export function formatCommunityWhen(iso) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" });
}