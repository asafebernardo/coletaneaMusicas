import pdfMake from "pdfmake/build/pdfmake.js";
import pdfFonts from "pdfmake/build/vfs_fonts.js";

pdfMake.addVirtualFileSystem(pdfFonts);

function pdfLineRuns(line, mode) {
  if (mode === "cifra") return [{ text: line.text }];
  return line.segments.map((segment) => ({
    text: segment.text,
    bold: mode === "vozes" && Boolean(segment.voice),
  }));
}

function addPdfSongContent(content, model, includeIndex, pageBreak) {
  content.push({
    text: model.title,
    style: "songTitle",
    ...(includeIndex ? { tocItem: "song-index" } : {}),
    ...(pageBreak ? { pageBreak: "before" } : {}),
  });
  if (model.authorLine) {
    content.push({
      text: model.authorLine,
      style: "songAuthor",
      alignment: model.mode === "cifra" ? "left" : "center",
      margin: [0, 0, 0, 16],
    });
  }

  const alignment = model.mode === "cifra" ? "left" : "center";
  model.blocks.forEach((block) => {
    if (block.type === "chorus") {
      content.push({
        text: "Refrão",
        style: "refrainLabel",
        alignment,
      });
    }

    block.lines.forEach((line, index) => {
      if (model.mode === "cifra" && line.chord.trim()) {
        content.push({
          text: line.chord,
          style: "chordLine",
          alignment,
        });
      }

      content.push({
        text: pdfLineRuns(line, model.mode),
        style: "lyricLine",
        alignment,
        margin: [0, 0, 0, index === block.lines.length - 1 ? 12 : 2],
      });
    });
  });
}

function pdfDefinition(content, title, fontSize) {
  return {
    info: { title },
    pageSize: "A4",
    pageMargins: [48, 48, 48, 48],
    background: () => "#ffffff",
    footer: (currentPage, pageCount) => ({
      text: `Página ${currentPage} de ${pageCount}`,
      alignment: "center",
      color: "#000000",
      fontSize: 8,
      margin: [0, 0, 0, 16],
    }),
    content,
    defaultStyle: {
      font: "Roboto",
      fontSize: Math.max(10, Math.round(fontSize * 0.75)),
      color: "#000000",
    },
    styles: {
      bookTitle: {
        alignment: "center",
        bold: true,
        fontSize: 20,
        margin: [0, 0, 0, 24],
      },
      indexTitle: {
        bold: true,
        fontSize: 16,
        margin: [0, 0, 0, 12],
      },
      songTitle: {
        alignment: "center",
        bold: true,
        fontSize: 15,
        margin: [0, 0, 0, 20],
      },
      songAuthor: {
        alignment: "center",
        fontSize: 11,
        italics: true,
      },
      refrainLabel: {
        alignment: "center",
        bold: true,
        fontSize: 9,
        margin: [0, 8, 0, 3],
      },
      chordLine: {
        bold: true,
        fontSize: Math.max(8, Math.round(fontSize * 0.62)),
      },
      lyricLine: {
        lineHeight: 1.2,
      },
    },
  };
}

export function createSingleSongPdfDefinition(model) {
  const content = [];
  addPdfSongContent(content, model, false, false);
  return pdfDefinition(content, model.title, model.fontSize);
}

export function createCollectionPdfDefinition(models) {
  const content = [
    { text: "Cantavi", style: "bookTitle" },
    {
      toc: {
        id: "song-index",
        title: { text: "Índice", style: "indexTitle" },
        textStyle: { fontSize: 10 },
        numberStyle: { bold: true },
      },
    },
  ];

  models.forEach((model) => {
    addPdfSongContent(content, model, true, true);
  });

  return pdfDefinition(content, "Cantavi", models[0]?.fontSize ?? 18);
}

export function createPdfBlob(definition) {
  return pdfMake.createPdf(definition).getBlob();
}
