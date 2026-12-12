import JSZip from "jszip";

function escapeXml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function paragraph(text, { bold = false, align = "center" } = {}) {
  const style = bold ? '<text:span text:style-name="T2">' : "";
  const styleEnd = bold ? "</text:span>" : "";
  return `<text:p text:style-name="P1" fo:text-align="${align}">${style}${escapeXml(text)}${styleEnd}</text:p>`;
}

export async function createSingleSongOdtBlob(model) {
  const align = model.mode === "cifra" ? "start" : "center";
  const body = [paragraph(model.title, { bold: true })];
  if (model.authorLine) {
    body.push(paragraph(model.authorLine, { align }));
  }

  model.blocks.forEach((block) => {
    if (block.type === "chorus") {
      body.push(paragraph("Refrão", { bold: true, align }));
    }
    block.lines.forEach((line) => {
      if (model.mode === "cifra" && line.chord?.trim()) {
        body.push(paragraph(line.chord, { bold: true, align: "start" }));
      }
      const text =
        model.mode === "cifra"
          ? line.text
          : line.segments?.map((segment) => segment.text).join("") || line.text || "";
      if (String(text).trim()) body.push(paragraph(text, { align }));
    });
  });

  const contentXml = `<?xml version="1.0" encoding="UTF-8"?>
<office:document-content xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0" xmlns:style="urn:oasis:names:tc:opendocument:xmlns:style:1.0" xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0" xmlns:fo="urn:oasis:names:tc:opendocument:xmlns:xsl-fo-compatible:1.0" office:version="1.3">
  <office:body>
    <office:text>
      ${body.join("\n      ")}
    </office:text>
  </office:body>
</office:document-content>`;

  const stylesXml = `<?xml version="1.0" encoding="UTF-8"?>
<office:document-styles xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0" xmlns:style="urn:oasis:names:tc:opendocument:xmlns:style:1.0" xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0" xmlns:fo="urn:oasis:names:tc:opendocument:xmlns:xsl-fo-compatible:1.0" office:version="1.3">
  <office:styles>
    <style:style style:name="P1" style:family="paragraph">
      <style:paragraph-properties fo:text-align="center"/>
    </style:style>
    <style:style style:name="T2" style:family="text">
      <style:text-properties fo:font-weight="bold"/>
    </style:style>
  </office:styles>
</office:document-styles>`;

  const manifestXml = `<?xml version="1.0" encoding="UTF-8"?>
<manifest:manifest xmlns:manifest="urn:oasis:names:tc:opendocument:xmlns:manifest:1.0">
  <manifest:file-entry manifest:media-type="application/vnd.oasis.opendocument.text" manifest:full-path="/"/>
  <manifest:file-entry manifest:media-type="text/xml" manifest:full-path="content.xml"/>
  <manifest:file-entry manifest:media-type="text/xml" manifest:full-path="styles.xml"/>
</manifest:manifest>`;

  const zip = new JSZip();
  zip.file("mimetype", "application/vnd.oasis.opendocument.text", { compression: "STORE" });
  zip.folder("META-INF")?.file("manifest.xml", manifestXml);
  zip.file("content.xml", contentXml);
  zip.file("styles.xml", stylesXml);
  return zip.generateAsync({ type: "blob", mimeType: "application/vnd.oasis.opendocument.text" });
}