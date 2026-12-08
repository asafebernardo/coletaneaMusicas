import backgrounds from "@/data/slideBackgrounds.json";

export function slideBackgroundFor(songId) {
  const item = backgrounds[String(songId)];
  if (!item?.file) return null;
  return item;
}
