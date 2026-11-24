import { escapeXml, zip } from "./zip.js";

// Document Word (.docx) minimal, généré sans dépendance : un titre, puis une suite de blocs.

export interface DocumentBlock {
  heading: string;
  /** Lignes « libellé : valeur » affichées sous le titre du bloc. */
  details: [label: string, value: string][];
  /** Texte libre ; chaque retour à la ligne devient un nouveau paragraphe. */
  body: string;
}

const XML_HEADER = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';

// Tailles en demi-points : 32 = 16 pt.
function run(text: string, options: { bold?: boolean; size?: number; color?: string } = {}): string {
  const properties = [
    options.bold ? "<w:b/>" : "",
    options.color ? `<w:color w:val="${options.color}"/>` : "",
    options.size ? `<w:sz w:val="${options.size}"/>` : "",
  ].join("");
  return `<w:r>${properties ? `<w:rPr>${properties}</w:rPr>` : ""}<w:t xml:space="preserve">${escapeXml(text)}</w:t></w:r>`;
}

function paragraph(runs: string, spacingAfter = 120): string {
  return `<w:p><w:pPr><w:spacing w:after="${spacingAfter}"/></w:pPr>${runs}</w:p>`;
}

/** Document Word : `title` et `subtitle` en tête, puis un bloc par élément, séparés par un filet. */
export function buildDocx(title: string, subtitle: string, blocks: DocumentBlock[]): Buffer {
  const body = [
    paragraph(run(title, { bold: true, size: 36, color: "00313C" }), 60),
    paragraph(run(subtitle, { size: 20, color: "62748E" }), 360),
    ...blocks.flatMap((block) => [
      paragraph(run(block.heading, { bold: true, size: 26, color: "00313C" }), 80),
      ...block.details.map(([label, value]) =>
        paragraph(run(`${label} : `, { bold: true, size: 20 }) + run(value, { size: 20 }), 20),
      ),
      ...block.body.split(/\r?\n/).map((line, index) => paragraph(run(line, { size: 22 }), index === 0 ? 120 : 120)),
      // Filet de séparation sous le bloc.
      `<w:p><w:pPr><w:pBdr><w:bottom w:val="single" w:sz="6" w:space="1" w:color="E2E8F0"/></w:pBdr><w:spacing w:after="240"/></w:pPr></w:p>`,
    ]),
  ].join("");

  const files: [string, string][] = [
    [
      "[Content_Types].xml",
      `${XML_HEADER}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>`,
    ],
    [
      "_rels/.rels",
      `${XML_HEADER}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>`,
    ],
    [
      "word/document.xml",
      `${XML_HEADER}<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${body}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134" w:header="708" w:footer="708" w:gutter="0"/></w:sectPr></w:body></w:document>`,
    ],
  ];

  return zip(files.map(([name, content]) => ({ name, data: Buffer.from(content, "utf8") })));
}
