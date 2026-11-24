import { escapeXml, zip } from "./zip.js";

// Fichiers de tableur générés sans dépendance : un CSV lisible par Excel, et un classeur .xlsx minimal.
// Toutes les cellules sont du texte.

type Rows = string[][];

/**
 * CSV pour Excel : séparateur point-virgule (celui d'Excel en français), fins de ligne CRLF et marque
 * d'ordre d'octets UTF-8 pour que les accents s'affichent correctement.
 */
export function buildCsv(rows: Rows): Buffer {
  const lines = rows.map((row) => row.map(toCsvCell).join(";"));
  return Buffer.from(`﻿${lines.join("\r\n")}\r\n`, "utf8");
}

function toCsvCell(value: string): string {
  // Un tableur exécute comme une formule une cellule qui commence par l'un de ces caractères : une
  // apostrophe en tête la force à rester du texte (une adresse e-mail peut légitimement commencer par « + »).
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return `"${safe.replaceAll('"', '""')}"`;
}

// ---------------------------------------------------------------------------------------------
// .xlsx : une archive ZIP de fichiers XML. Les entrées sont stockées sans compression, ce qui
// évite toute dépendance ; la liste des inscrits reste un petit fichier.

// « A », « B », … « Z », « AA » : nom de la colonne d'indice `index` (0 pour la première).
function columnName(index: number): string {
  let name = "";
  for (let n = index + 1; n > 0; n = Math.floor((n - 1) / 26)) {
    name = String.fromCharCode(65 + ((n - 1) % 26)) + name;
  }
  return name;
}

function sheetXml(rows: Rows): string {
  const columnCount = Math.max(1, ...rows.map((row) => row.length));
  // Largeur de chaque colonne d'après son contenu le plus long, bornée pour rester lisible.
  const widths = Array.from({ length: columnCount }, (_, column) =>
    Math.min(60, Math.max(10, ...rows.map((row) => (row[column] ?? "").length + 2))),
  );
  const cols = widths
    .map((width, index) => `<col min="${index + 1}" max="${index + 1}" width="${width}" customWidth="1"/>`)
    .join("");
  const data = rows
    .map((row, rowIndex) => {
      // La première ligne (les en-têtes) utilise le style 1 : en gras.
      const style = rowIndex === 0 ? ' s="1"' : "";
      const cells = row
        .map(
          (value, column) =>
            `<c r="${columnName(column)}${rowIndex + 1}" t="inlineStr"${style}><is><t xml:space="preserve">${escapeXml(value)}</t></is></c>`,
        )
        .join("");
      return `<row r="${rowIndex + 1}">${cells}</row>`;
    })
    .join("");

  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>${cols}</cols><sheetData>${data}</sheetData></worksheet>`;
}

const XML_HEADER = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';

/** Classeur Excel d'une seule feuille, dont la première ligne est figée et en gras. */
export function buildXlsx(sheetName: string, rows: Rows): Buffer {
  const files: [string, string][] = [
    [
      "[Content_Types].xml",
      `${XML_HEADER}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>`,
    ],
    [
      "_rels/.rels",
      `${XML_HEADER}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
    ],
    [
      "xl/workbook.xml",
      `${XML_HEADER}<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="${escapeXml(sheetName)}" sheetId="1" r:id="rId1"/></sheets></workbook>`,
    ],
    [
      "xl/_rels/workbook.xml.rels",
      `${XML_HEADER}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`,
    ],
    [
      "xl/styles.xml",
      // Style 0 : texte normal. Style 1 : gras, pour la ligne d'en-têtes.
      `${XML_HEADER}<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/></cellXfs></styleSheet>`,
    ],
    ["xl/worksheets/sheet1.xml", sheetXml(rows)],
  ];

  return zip(files.map(([name, content]) => ({ name, data: Buffer.from(content, "utf8") })));
}
