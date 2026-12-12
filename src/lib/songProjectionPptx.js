import pptxgen from "pptxgenjs";
import { readSongDownloadMeta } from "@/lib/songDownloadPreference.js";
import { buildDefaultProjectionSlides } from "@/lib/songProjectionSlides.js";
import { buildSongDocumentTitle } from "@/lib/songDocumentModel.js";
import { getSongLyricAuthor } from "@/lib/songs.js";

function safeFilePart(value) {
  return String(value ?? "musica")
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/[<>:"/\\|?*]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}

export async function createProjectionPptxBlob(song, meta) {
  const options = { ...readSongDownloadMeta(), ...meta };
  const slides = buildDefaultProjectionSlides(song);
  const capa = slides.find((slide) => slide.kind === "capa");
  if (capa) {
    capa.text = buildSongDocumentTitle(song, { includeSongNumber: options.includeSongNumber });
    const grupo = String(song.grupo ?? "").trim();
    const autor = options.includeAuthor ? getSongLyricAuthor(song) : "";
    capa.subtitle = [grupo, autor].filter(Boolean).join(" · ");
  }
  const pptx = new pptxgen();
  pptx.layout = "LAYOUT_16x9";
  pptx.author = "Cantavi";
  pptx.title = song.titulo || "Projeção";

  slides.forEach((slide) => {
    const page = pptx.addSlide();
    page.background = { color: "FFFFFF" };
    if (slide.kind === "capa") {
      page.addText(slide.text || "", {
        x: 0.6,
        y: 1.6,
        w: 8.8,
        h: 1.6,
        fontSize: 40,
        bold: true,
        color: "000000",
        align: "center",
        valign: "middle",
      });
      if (slide.subtitle) {
        page.addText(slide.subtitle, {
          x: 0.6,
          y: 3.3,
          w: 8.8,
          h: 0.8,
          fontSize: 18,
          color: "333333",
          align: "center",
        });
      }
      return;
    }
    page.addText(slide.text || "", {
      x: 0.6,
      y: 0.7,
      w: 8.8,
      h: 4.2,
      fontSize: 28,
      color: "000000",
      align: "center",
      valign: "middle",
    });
  });

  const blob = await pptx.write({ outputType: "blob" });
  const fileTitle = buildSongDocumentTitle(song, { includeSongNumber: options.includeSongNumber });
  return { blob, filename: `${safeFilePart(`${fileTitle}-projecao`)}.pptx` };
}