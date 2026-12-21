export const THEME_COLOR_OPTIONS = [
  { id: "laranja", label: "Laranja", value: "text-orange-500" },
  { id: "azul", label: "Azul", value: "text-blue-600" },
  { id: "verde", label: "Verde", value: "text-emerald-600" },
  { id: "roxo", label: "Roxo", value: "text-violet-600" },
  { id: "rosa", label: "Rosa", value: "text-pink-600" },
  { id: "vermelho", label: "Vermelho", value: "text-red-600" },
  { id: "amarelo", label: "Amarelo", value: "text-amber-500" },
  { id: "cinza", label: "Cinza", value: "text-slate-600" },
];

const COLOR_IDS = new Set(THEME_COLOR_OPTIONS.map((item) => item.id));

function hash(value) {
  let result = 0;
  for (const char of String(value ?? "")) {
    result = (result * 31 + char.codePointAt(0)) >>> 0;
  }
  return result;
}

export function normalizeThemeColor(color) {
  return COLOR_IDS.has(color) ? color : null;
}


export function resolveThemeColors(themes) {
  const list = Array.isArray(themes) ? themes : [];
  const colors = new Map();
  const used = new Set();

  for (const theme of list) {
    const explicit = normalizeThemeColor(theme?.color);
    if (!explicit || used.has(explicit)) continue;
    colors.set(theme?.id, explicit);
    used.add(explicit);
  }

  const available = THEME_COLOR_OPTIONS.map((option) => option.id).filter((id) => !used.has(id));
  let position = 0;
  for (const theme of list) {
    if (colors.has(theme?.id)) continue;
    const color = available.shift() || THEME_COLOR_OPTIONS[position % THEME_COLOR_OPTIONS.length].id;
    colors.set(theme?.id, color);
    position += 1;
  }

  return colors;
}

export function resolveThemeColor(theme, index = 0, themes = []) {
  const resolved = resolveThemeColors(themes).get(theme?.id);
  if (resolved) return resolved;
  return (
    normalizeThemeColor(theme?.color) ||
    THEME_COLOR_OPTIONS[(hash(theme?.id ?? theme?.name) + index + 3) % THEME_COLOR_OPTIONS.length].id
  );
}

export function themeColorClass(color) {
  return (
    THEME_COLOR_OPTIONS.find((item) => item.id === color)?.value ||
    THEME_COLOR_OPTIONS[0].value
  );
}
