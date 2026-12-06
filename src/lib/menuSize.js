import { useSyncExternalStore } from "react";

export const MENU_SIZE_KEY = "coletanea-menu-size";
export const MENU_SIZES = [
  { value: "normal", label: "Padrão" },
  { value: "large", label: "Grande" },
  { value: "extra-large", label: "Muito grande" },
];

const listeners = new Set();
let preference = { size: "normal", error: "" };

export function isValidMenuSize(value) {
  return MENU_SIZES.some((option) => option.value === value);
}

export function readMenuSize(storage) {
  const value = storage.getItem(MENU_SIZE_KEY);
  if (value === null) return "normal";
  if (!isValidMenuSize(value)) throw new Error("Tamanho de menus inválido.");
  return value;
}

function updatePreference(next) {
  preference = next;
  document.documentElement.dataset.menuSize = next.size;
  listeners.forEach((listener) => listener());
}

function loadPreference() {
  try {
    updatePreference({ size: readMenuSize(localStorage), error: "" });
  } catch (error) {
    console.error("Falha ao ler tamanho dos menus:", error);
    updatePreference({ size: "normal", error: "Não foi possível ler o tamanho dos menus." });
  }
}

export function initMenuSize() {
  loadPreference();
  window.addEventListener("storage", (event) => {
    if (event.key === MENU_SIZE_KEY || event.key === null) loadPreference();
  });
}

export function setMenuSize(size) {
  if (!isValidMenuSize(size)) throw new Error("Tamanho de menus inválido.");
  try {
    localStorage.setItem(MENU_SIZE_KEY, size);
    updatePreference({ size, error: "" });
  } catch (error) {
    console.error("Falha ao salvar tamanho dos menus:", error);
    updatePreference({ ...preference, error: "Não foi possível salvar o tamanho dos menus." });
  }
}

function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useMenuSize() {
  return useSyncExternalStore(subscribe, () => preference, () => preference);
}
