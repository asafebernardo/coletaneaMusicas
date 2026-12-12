const staffPattern = `
<svg xmlns="http://www.w3.org/2000/svg" width="140" height="36" viewBox="0 0 140 36">
  <g fill="none" stroke="#ffffff" stroke-width="0.7">
    <path d="M0 6h140M0 12h140M0 18h140M0 24h140M0 30h140"/>
  </g>
</svg>`.trim();

const wavePattern = `
<svg xmlns="http://www.w3.org/2000/svg" width="180" height="48" viewBox="0 0 180 48">
  <path d="M0 30c22-14 44-14 66 0s44 14 66 0 22-14 48 0" fill="none" stroke="#D4AF37" stroke-width="0.9"/>
  <path d="M0 16c22-10 44-10 66 0s44 10 66 0 22-10 48 0" fill="none" stroke="#D4AF37" stroke-width="0.6" opacity="0.7"/>
</svg>`.trim();

const organicPattern = `
<svg xmlns="http://www.w3.org/2000/svg" width="160" height="72" viewBox="0 0 160 72">
  <g fill="none" stroke="#e7c7a1" stroke-width="0.8">
    <path d="M0 22c28 12 42-18 74-6s38 16 86 2"/>
    <path d="M0 48c24-10 46 16 78 4s36-12 82 4"/>
  </g>
</svg>`.trim();

const goldOrnament = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 72" width="100%" height="72" aria-hidden="true">
  <g fill="#D4AF37">
    <circle cx="78" cy="46" r="5.5"/>
    <rect x="82.2" y="18" width="1.7" height="28" rx="0.6"/>
    <path d="M84 20c8-1 12 4 12 4" fill="none" stroke="#D4AF37" stroke-width="1.4"/>
    <circle cx="112" cy="42" r="5.5"/>
    <rect x="116.2" y="14" width="1.7" height="28" rx="0.6"/>
    <path d="M248 40c10-16 34-14 40-2 4 8-4 14-14 12-1 8-12 12-20 6-10 3-18-4-16-12 2-2 6-4 10-4z"/>
    <path d="M286 34c10 0 16 6 16 6" fill="none" stroke="#D4AF37" stroke-width="1.5" stroke-linecap="round"/>
    <circle cx="292" cy="30" r="1.4"/>
  </g>
</svg>`.trim();

const horizonOrnament = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 80" width="100%" height="80" aria-hidden="true">
  <path d="M0 46 48 28 96 44 150 18 210 42 268 16 320 38 360 24v56H0Z" fill="#1D4ED8" opacity="0.45"/>
  <path d="M0 58c48-16 96 14 160-2s112-8 200 8v16H0Z" fill="#60a5fa" opacity="0.28"/>
</svg>`.trim();

export const OFFICIAL_THEMES = [
  {
    id: "padrao-noturno",
    name: "Padrão Noturno",
    category: "free",
    headerBgColor: "#2563EB",
    pageBgColor: "#121212",
    textColor: "#FFFFFF",
  },
  {
    id: "pauta-sutil",
    name: "Pauta Sutil",
    category: "free",
    headerBgColor: "#2563EB",
    pageBgColor: "#121212",
    textColor: "#FFFFFF",
    patternSvg: staffPattern,
    patternOpacity: 0.04,
  },
  {
    id: "classico-dourado",
    name: "Clássico Dourado",
    category: "premium",
    headerBgColor: "#3f3420",
    pageBgColor: "#0F1115",
    textColor: "#FFFFFF",
    patternSvg: wavePattern,
    patternOpacity: 0.05,
    footerOrnamentSvg: goldOrnament,
  },
  {
    id: "acustico-quente",
    name: "Acústico Quente",
    category: "premium",
    headerBgColor: "#78350F",
    pageBgColor: "#181311",
    textColor: "#FFFFFF",
    patternSvg: organicPattern,
    patternOpacity: 0.06,
  },
  {
    id: "horizonte-azul",
    name: "Horizonte Azul",
    category: "premium",
    headerBgColor: "#1D4ED8",
    pageBgColor: "#0B132B",
    textColor: "#FFFFFF",
    footerOrnamentSvg: horizonOrnament,
  },
  {
    id: "aurora-suave",
    name: "Aurora Suave",
    category: "free",
    headerBgColor: "#5B21B6",
    pageBgColor: "#140f1f",
    textColor: "#F5F3FF",
    patternSvg: wavePattern,
    patternOpacity: 0.035,
  },
  {
    id: "pergaminho",
    name: "Pergaminho",
    category: "free",
    headerBgColor: "#92400E",
    pageBgColor: "#1c1610",
    textColor: "#FFF7ED",
    patternSvg: organicPattern,
    patternOpacity: 0.04,
  },
  {
    id: "noite-profunda",
    name: "Noite Profunda",
    category: "premium",
    headerBgColor: "#0F172A",
    pageBgColor: "#020617",
    textColor: "#E2E8F0",
    patternSvg: staffPattern,
    patternOpacity: 0.03,
  },
];
