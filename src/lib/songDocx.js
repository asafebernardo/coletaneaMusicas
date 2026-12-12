import { AlignmentType, Document, Paragraph, Packer, TextRun } from "docx";

function docxRuns(line, mode, fontSize) {
  const runs =
    mode === "cifra"
      ? [{ text: line.text, bold: false }]
      : line.segments.map((segment) => ({
          text: segment.text,
          bold: mode === "vozes" && Boolean(segment.voice),
        }));

  return runs.map(
    (run) =>
      new TextRun({
        text: run.text,
        bold: run.bold,
        color: "000000",
        font: "Arial",
        size: Math.max(20, Math.round(fontSize * 1.5)),
      }),
  );
}

export function createSingleSongDocxBlob(model) {
  const alignment = model.mode === "cifra" ? AlignmentType.LEFT : AlignmentType.CENTER;
  const children = [
    new Paragraph({
      children: [
        new TextRun({
          text: model.title,
          bold: true,
          color: "000000",
          font: "Arial",
          size: 32,
        }),
      ],
      alignment: AlignmentType.CENTER,
      spacing: { after: model.authorLine ? 120 : 360 },
    }),
  ];
  if (model.authorLine) {
    children.push(
      new Paragraph({
        children: [
          new TextRun({
            text: model.authorLine,
            color: "000000",
            font: "Arial",
            size: 24,
          }),
        ],
        alignment: AlignmentType.CENTER,
        spacing: { after: 360 },
      }),
    );
  }

  model.blocks.forEach((block) => {
    if (block.type === "chorus") {
      children.push(
        new Paragraph({
          children: [
            new TextRun({
              text: "Refrão",
              bold: true,
              color: "000000",
              font: "Arial",
              size: 20,
            }),
          ],
          alignment,
          spacing: { before: 160, after: 60 },
        }),
      );
    }

    block.lines.forEach((line, index) => {
      if (model.mode === "cifra" && line.chord.trim()) {
        children.push(
          new Paragraph({
            children: [
              new TextRun({
                text: line.chord,
                bold: true,
                color: "000000",
                font: "Arial",
                size: Math.max(16, Math.round(model.fontSize * 1.1)),
              }),
            ],
            alignment,
            spacing: { after: 20 },
          }),
        );
      }

      children.push(
        new Paragraph({
          children: docxRuns(line, model.mode, model.fontSize),
          alignment,
          spacing: {
            after: index === block.lines.length - 1 ? 240 : 40,
          },
        }),
      );
    });
  });

  const document = new Document({
    creator: "Cantavi",
    title: model.title,
    sections: [
      {
        properties: {
          page: {
            size: { width: 11906, height: 16838 },
            margin: { top: 850, right: 850, bottom: 850, left: 850 },
          },
        },
        children,
      },
    ],
  });

  return Packer.toBlob(document);
}
