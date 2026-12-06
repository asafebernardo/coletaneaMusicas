import { useEffect, useState } from "react";

export const BETA_FEATURES_KEY = "coletanea-show-beta-features";
export const BETA_SELECTION_KEY = "coletanea-beta-selection";
export const BETA_FEATURES = [
  { id: "categorias", label: "Categorias", description: "Encontre músicas por autor, álbum ou ano." },
  { id: "compartilhamento", label: "Compartilhamento", description: "Envie o aplicativo e compartilhe favoritos e configurações." },
  { id: "previsualizacao", label: "Playlists", description: "Ouça as músicas e suas melodias." },
  { id: "temas", label: "Temas", description: "Organize músicas em listas próprias." },
];

export const ADMIN_PLACEHOLDER_FEATURES = [
  { id: "projecao", label: "Projeção" },
  { id: "cifras", label: "Cifras" },
  { id: "notificacoes", label: "Notificações" },
  { id: "cronologia", label: "Cronologia" },
  { id: "modo-admin", label: "Modo Admin" },
];

export function parseBetaSelection(value) {
  const parsed = value === null ? {} : JSON.parse(value);
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed) ||
      Object.entries(parsed).some(([id, enabled]) =>
        !BETA_FEATURES.some((feature) => feature.id === id) || typeof enabled !== "boolean")) {
    throw new Error("Preferências beta inválidas.");
  }
  return Object.fromEntries(BETA_FEATURES.map(({ id }) => [id, parsed[id] === true]));
}

export function readBetaPreferences(storage) {
  const visibility = storage.getItem(BETA_FEATURES_KEY);
  const selection = storage.getItem(BETA_SELECTION_KEY);
  return {
    visible: visibility === null || visibility === "1",
    features: parseBetaSelection(
      visibility === null && selection === null ? '{"previsualizacao":true}' : selection,
    ),
  };
}

export function writeBetaVisibility(storage, visible) {
  const previous = storage.getItem(BETA_SELECTION_KEY);
  storage.setItem(BETA_SELECTION_KEY, "{}");
  try {
    storage.setItem(BETA_FEATURES_KEY, visible ? "1" : "0");
  } catch (error) {
    try {
      if (previous === null) storage.removeItem(BETA_SELECTION_KEY);
      else storage.setItem(BETA_SELECTION_KEY, previous);
    } catch (restoreError) {
      console.error("Falha ao restaurar seleção beta:", restoreError);
      throw new Error("Não foi possível salvar nem restaurar a seleção beta.");
    }
    throw error;
  }
}

export function writeBetaFeature(storage, id, enabled) {
  const preference = readBetaPreferences(storage);
  if (!preference.visible || !Object.hasOwn(preference.features, id)) {
    throw new Error("Não foi possível alterar esta funcionalidade beta.");
  }
  storage.setItem(BETA_SELECTION_KEY, JSON.stringify({ ...preference.features, [id]: enabled }));
}

function readPreference() {
  try {
    return { ...readBetaPreferences(localStorage), error: "" };
  } catch (error) {
    console.error("Falha ao ler preferências beta:", error);
    return {
      visible: false,
      features: Object.fromEntries(BETA_FEATURES.map(({ id }) => [id, false])),
      error: "Não foi possível ler as preferências de funcionalidades beta.",
    };
  }
}

export function useBetaFeatures() {
  const [preference, setPreference] = useState(readPreference);

  useEffect(() => {
    const syncPreference = (event) => {
      if (event.key === BETA_FEATURES_KEY || event.key === BETA_SELECTION_KEY || event.key === null) {
        setPreference(readPreference());
      }
    };
    window.addEventListener("storage", syncPreference);
    return () => window.removeEventListener("storage", syncPreference);
  }, []);

  const update = (operation) => {
    try {
      operation();
      setPreference(readPreference());
    } catch (error) {
      console.error("Falha ao salvar preferências beta:", error);
      setPreference((current) => ({
        ...current,
        error: "Não foi possível salvar as preferências de funcionalidades beta.",
      }));
    }
  };

  return {
    ...preference,
    setVisible: (visible) => update(() => writeBetaVisibility(localStorage, visible)),
    setFeature: (id, enabled) => update(() => writeBetaFeature(localStorage, id, enabled)),
  };
}
