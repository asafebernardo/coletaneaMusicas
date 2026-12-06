import { useEffect, useState } from "react";

export const SHOW_VERSIONS_KEY = "coletanea-show-versions";

export function readVersionsVisibility(storage) {
  return storage.getItem(SHOW_VERSIONS_KEY) === "1";
}

function readPreference() {
  try {
    return { visible: readVersionsVisibility(localStorage), error: "" };
  } catch (error) {
    console.error("Falha ao ler preferência do menu Versões:", error);
    return { visible: false, error: "Não foi possível ler a preferência do menu Versões." };
  }
}

export function useVersionsPreference() {
  const [preference, setPreference] = useState(readPreference);

  useEffect(() => {
    const syncPreference = (event) => {
      if (event.key === SHOW_VERSIONS_KEY || event.key === null) {
        setPreference(readPreference());
      }
    };
    window.addEventListener("storage", syncPreference);
    return () => window.removeEventListener("storage", syncPreference);
  }, []);

  const setVisible = (visible) => {
    try {
      localStorage.setItem(SHOW_VERSIONS_KEY, visible ? "1" : "0");
      setPreference({ visible, error: "" });
    } catch (error) {
      console.error("Falha ao salvar preferência do menu Versões:", error);
      setPreference((current) => ({ ...current, error: "Não foi possível salvar a preferência do menu Versões." }));
    }
  };

  return { ...preference, setVisible };
}
