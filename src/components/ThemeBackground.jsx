import SongScroll from "@/components/SongScroll.jsx";
import { svgDataUri, useActiveVisualTheme } from "@/lib/appThemes.js";
import { useAccessibilityPrefs } from "@/lib/accessibilityPrefs.js";

function channels(hex) {
  return [
    Number.parseInt(hex.slice(1, 3), 16),
    Number.parseInt(hex.slice(3, 5), 16),
    Number.parseInt(hex.slice(5, 7), 16),
  ].join(" ");
}

function textStyle(hex, colorblind = false) {
  const ink = channels(hex);
  const [red, green, blue] = ink.split(" ").map(Number);
  const light = (0.2126 * red + 0.7152 * green + 0.0722 * blue) / 255 >= 0.55;
  return {
    color: `rgb(${ink})`,
    "--ink": ink,
    "--ink-soft": light ? "214 214 214" : "90 84 74",
    ...(colorblind || light
      ? {
          "--pine": "167 214 184",
          "--voice-men": "147 197 253",
          "--voice-women": "249 168 212",
        }
      : null),
  };
}

export default function ThemeBackground({ children }) {
  const theme = useActiveVisualTheme();
  const { colorblindType } = useAccessibilityPrefs();
  const colorblind = colorblindType && colorblindType !== "off";

  if (!theme) {
    return (
      <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden">
        <SongScroll>{children}</SongScroll>
      </div>
    );
  }

  return (
    <div
      className="relative flex min-h-0 flex-1 flex-col overflow-hidden"
      style={{ backgroundColor: theme.pageBgColor, ...textStyle(theme.textColor || "#ffffff", colorblind) }}
    >
      {theme.patternSvg ? (
        <div
          aria-hidden
          className="visual-theme-pattern pointer-events-none absolute inset-0"
          style={{
            backgroundImage: `url("${svgDataUri(theme.patternSvg)}")`,
            backgroundRepeat: "repeat",
            opacity: theme.patternOpacity ?? 0.05,
          }}
        />
      ) : null}
      {theme.customImageUrl ? (
        <>
          <img
            alt=""
            src={theme.customImageUrl}
            className="pointer-events-none absolute inset-0 h-full w-full object-cover"
            style={{ opacity: theme.customImageOpacity ?? 0.15 }}
          />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0"
            style={{ background: "linear-gradient(to bottom, rgba(18,18,18,0.75), rgba(18,18,18,0.88))" }}
          />
        </>
      ) : null}
      {theme.footerOrnamentSvg ? (
        <div
          aria-hidden
          className="visual-theme-ornament pointer-events-none absolute inset-x-0 bottom-0 z-[5] h-24 bg-bottom bg-no-repeat"
          style={{
            backgroundImage: `url("${svgDataUri(theme.footerOrnamentSvg)}")`,
            backgroundSize: "100% auto",
            opacity: 0.35,
          }}
        />
      ) : null}
      <SongScroll>{children}</SongScroll>
    </div>
  );
}