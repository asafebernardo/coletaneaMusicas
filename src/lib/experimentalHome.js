import { useEffect, useState } from "react";
import { songHasVoices } from "./voices.js";

export const EXPERIMENTAL_HOME_KEY = "coletanea-experimental-home";
const CHANGE_EVENT = "coletanea-experimental-home-change";

export function readExperimentalHome(storage) {
  return storage.getItem(EXPERIMENTAL_HOME_KEY) === "1";
}

export function filterExperimentalSongs(songs, mode) {
  if (mode === "vozes") return songs.filter(songHasVoices);
  if (mode === "letras") {
    return songs.filter((song) => Boolean(String(song.letra ?? "").trim() || String(song.refrao ?? "").trim()));
  }
  throw new Error("Lista experimental inválida.");
}

function readPreference() {
  try {
    return { visible: readExperimentalHome(localStorage), error: "" };
  } catch (error) {
    console.error("Falha ao ler preferência da home experimental:", error);
    return { visible: false, error: "Não foi possível ler a preferência da home experimental." };
  }
}

export function useExperimentalHome() {
  const [preference, setPreference] = useState(readPreference);

  useEffect(() => {
    const sync = (event) => {
      if (event.type === CHANGE_EVENT || event.key === EXPERIMENTAL_HOME_KEY || event.key === null) {
        setPreference(readPreference());
      }
    };
    window.addEventListener("storage", sync);
    window.addEventListener(CHANGE_EVENT, sync);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener(CHANGE_EVENT, sync);
    };
  }, []);

  const setVisible = (visible) => {
    try {
      localStorage.setItem(EXPERIMENTAL_HOME_KEY, visible ? "1" : "0");
      window.dispatchEvent(new Event(CHANGE_EVENT));
    } catch (error) {
      console.error("Falha ao salvar preferência da home experimental:", error);
      setPreference((current) => ({ ...current, error: "Não foi possível salvar a preferência da home experimental." }));
    }
  };

  return { ...preference, setVisible };
}
