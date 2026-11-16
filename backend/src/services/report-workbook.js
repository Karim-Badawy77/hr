import { deflateRawSync } from 'node:zlib';

const crcTable = Array.from({ length: 256 }, (_, byte) => {
  let crc = byte;
  for (let bit = 0; bit < 8; bit += 1) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
  return crc;
});

function zip(files) {
  const entries = [];
  const directory = [];
  let offset = 0;
  let directorySize = 0;
  for (const [filename, content] of Object.entries(files)) {
    const name = Buffer.from(filename);
    const data = Buffer.from(content);
    const compressed = deflateRawSync(data);
    let crc = 0xffffffff;
    for (const byte of data) crc = (crc >>> 8) ^ crcTable[(crc ^ byte) & 0xff];
    crc = (crc ^ 0xffffffff) >>> 0;

    const entry = Buffer.alloc(30);
    entry.writeUInt32LE(0x04034b50);
    entry.writeUInt16LE(20, 4);
    entry.writeUInt16LE(8, 8);
    entry.writeUInt16LE(33, 12); // January 1, 1980 in DOS date format.
    entry.writeUInt32LE(crc, 14);
    entry.writeUInt32LE(compressed.length, 18);
    entry.writeUInt32LE(data.length, 22);
    entry.writeUInt16LE(name.length, 26);

    const central = Buffer.alloc(46);
    central.writeUInt32LE(0x02014b50);
    central.writeUInt16LE(20, 4);
    entry.copy(central, 6, 4, 30);
    central.writeUInt32LE(offset, 42);
    entries.push(entry, name, compressed);
    directory.push(central, name);
    offset += entry.length + name.length + compressed.length;
    directorySize += central.length + name.length;
  }
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50);
  end.writeUInt16LE(directory.length / 2, 8);
  end.writeUInt16LE(directory.length / 2, 10);
  end.writeUInt32LE(directorySize, 12);
  end.writeUInt32LE(offset, 16);
  return Buffer.concat([...entries, ...directory, end]);
}

const main = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
const rel = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const relationships = 'http://schemas.openxmlformats.org/package/2006/relationships';

function escapeXml(value) {
  return [...String(value)].slice(0, 16383).join('')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uD800-\uDFFF\uFFFE\uFFFF]/gu, '')
    .replace(/_x([\da-f]{4})_/gi, '_x005F_x$1_')
    .replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

function columnName(index) {
  let label = '';
  for (let position = index + 1; position > 0; position = Math.floor((position - 1) / 26)) {
    label = String.fromCharCode(65 + (position - 1) % 26) + label;
  }
  return label;
}

export function workbook({ title, headers, rows }) {
  const sheetRows = [[title], headers, ...rows].map((row, index) => {
    const number = index + 1;
    const cells = row.map((value, column) => {
      const address = columnName(column) + number;
      const style = index < 2 ? 1 : 0;
      if (typeof value === 'number' && Number.isFinite(value)) {
        return '<c r="' + address + '" s="' + style + '"><v>' + value + '</v></c>';
      }
      return '<c r="' + address + '" s="' + style + '" t="inlineStr"><is><t xml:space="preserve">' +
        escapeXml(value) + '</t></is></c>';
    }).join('');
    return '<row r="' + number + '">' + cells + '</row>';
  }).join('');
  const lastColumn = columnName(headers.length - 1);
  const mergedTitle = headers.length > 1 ? '<mergeCells><mergeCell ref="A1:' + lastColumn + '1"/></mergeCells>' : '';
  return zip({
    '[Content_Types].xml': '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>',
    '_rels/.rels': '<Relationships xmlns="' + relationships + '"><Relationship Id="rId1" Type="' + rel + '/officeDocument" Target="xl/workbook.xml"/></Relationships>',
    'xl/workbook.xml': '<workbook xmlns="' + main + '" xmlns:r="' + rel + '"><bookViews><workbookView/></bookViews><sheets><sheet name="التقرير" sheetId="1" r:id="rId1"/></sheets></workbook>',
    'xl/_rels/workbook.xml.rels': '<Relationships xmlns="' + relationships + '"><Relationship Id="rId1" Type="' + rel + '/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="' + rel + '/styles" Target="styles.xml"/></Relationships>',
    'xl/styles.xml': '<styleSheet xmlns="' + main + '"><fonts count="2"><font><sz val="11"/><name val="Arial"/></font><font><b/><sz val="12"/><name val="Arial"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="2"><xf xfId="0" applyAlignment="1"><alignment horizontal="right" vertical="top" wrapText="1" readingOrder="2"/></xf><xf xfId="0" fontId="1" applyFont="1" applyAlignment="1"><alignment horizontal="right" vertical="center" wrapText="1" readingOrder="2"/></xf></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>',
    'xl/worksheets/sheet1.xml': '<worksheet xmlns="' + main + '"><sheetViews><sheetView rightToLeft="1" workbookViewId="0"><pane ySplit="2" topLeftCell="A3" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols><col min="1" max="' + headers.length + '" width="24" customWidth="1"/></cols><sheetData>' + sheetRows + '</sheetData><autoFilter ref="A2:' + lastColumn + (rows.length + 2) + '"/>' + mergedTitle + '</worksheet>',
  });
}
