import { useEffect, useState } from "react";

export const SHOW_CREDITS_KEY = "coletanea-show-credits";

export function readCreditsVisibility(storage) {
  return storage.getItem(SHOW_CREDITS_KEY) === "1";
}

function readPreference() {
  try {
    return { visible: readCreditsVisibility(localStorage), error: "" };
  } catch (error) {
    console.error("Falha ao ler preferência de créditos:", error);
    return { visible: false, error: "Não foi possível ler a preferência de autor, banda e ano." };
  }
}

export function useCreditsPreference() {
  const [preference, setPreference] = useState(readPreference);

  useEffect(() => {
    const syncPreference = (event) => {
      if (event.key === SHOW_CREDITS_KEY || event.key === null) {
        setPreference(readPreference());
      }
    };
    window.addEventListener("storage", syncPreference);
    return () => window.removeEventListener("storage", syncPreference);
  }, []);

  const setVisible = (visible) => {
    try {
      localStorage.setItem(SHOW_CREDITS_KEY, visible ? "1" : "0");
      setPreference({ visible, error: "" });
    } catch (error) {
      console.error("Falha ao salvar preferência de créditos:", error);
      setPreference((current) => ({ ...current, error: "Não foi possível salvar a preferência de autor, banda e ano." }));
    }
  };

  return { ...preference, setVisible };
}
