import { readSheet } from 'read-excel-file/browser';
import { CustomDatasetMapping, CustomDatasetRow } from '../types/ethics';

export interface ParsedDataset {
  columns: string[];
  rows: CustomDatasetRow[];
}

export const MANUAL_TEMPLATE_COLUMNS = ['id', 'groupe', 'score', 'verite_reelle', 'axe_secondaire'];
const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 Mo max côté navigateur
const UNSAFE_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

function sanitizeColumnName(raw: unknown): string {
  const s = String(raw ?? '').trim();
  if (!s || UNSAFE_KEYS.has(s)) return '';
  return s;
}

function normalizeCell(raw: unknown): string | number | boolean {
  if (raw === null || raw === undefined) return '';
  if (typeof raw === 'number') return Number.isFinite(raw) ? raw : '';
  if (typeof raw === 'boolean') return raw;
  if (raw instanceof Date) {
    return Number.isNaN(raw.getTime()) ? '' : raw.toISOString().slice(0, 10);
  }
  const str = String(raw).replace(/^"|"$/g, '').trim();
  if (str !== '' && /^-?\d+([.,]\d+)?$/.test(str)) {
    const num = Number(str.replace(',', '.'));
    if (Number.isFinite(num)) return num;
  }
  return str;
}

function splitCsvLine(line: string, delimiter: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === delimiter && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

export function parseScoreValue(raw: unknown): number | null {
  if (raw === undefined || raw === null || raw === '') return null;
  if (typeof raw === 'number') {
    if (Number.isNaN(raw)) return null;
    if (raw > 1 && raw <= 100) return raw / 100;
    return raw;
  }
  const str = String(raw).trim();
  if (!str) return null;
  const num = parseFloat(str.replace(',', '.'));
  if (!Number.isNaN(num)) {
    if (num > 1 && num <= 100) return num / 100;
    return num;
  }
  const lower = str.toLowerCase();
  if (lower === 'true' || lower === 'oui' || lower === 'yes') return 1;
  if (lower === 'false' || lower === 'non' || lower === 'no') return 0;
  return null;
}

export function parseCsvOrJsonDataset(content: string, fileName: string): ParsedDataset {
  const trimmed = content.trim();
  if (!trimmed) {
    throw new Error('Le fichier importé est vide.');
  }

  if (fileName.toLowerCase().endsWith('.json') || trimmed.startsWith('[') || trimmed.startsWith('{')) {
    const parsed = JSON.parse(trimmed);
    const arrayData: any[] = Array.isArray(parsed)
      ? parsed
      : Array.isArray(parsed?.records)
      ? parsed.records
      : Array.isArray(parsed?.data)
      ? parsed.data
      : [];

    if (arrayData.length === 0 || typeof arrayData[0] !== 'object' || arrayData[0] === null) {
      throw new Error('Le fichier JSON doit contenir un tableau d\'objets non vide.');
    }

    const columns = Array.from(
      new Set(arrayData.flatMap((row) => (row && typeof row === 'object' ? Object.keys(row) : [])))
    )
      .map(sanitizeColumnName)
      .filter(Boolean);

    if (columns.length < 3) {
      throw new Error('Le fichier JSON doit contenir au moins 3 colonnes : groupe, score et vérité réelle.');
    }

    const rows: CustomDatasetRow[] = arrayData.slice(0, 5000).map((item) => {
      const cleanRow: CustomDatasetRow = {};
      columns.forEach((col) => {
        cleanRow[col] = normalizeCell(item?.[col]);
      });
      return cleanRow;
    });

    return { columns, rows };
  }

  // CSV parsing (supports comma or semicolon delimiter)
  const lines = trimmed.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length < 2) {
    throw new Error('Le fichier CSV doit contenir une ligne d\'en-tête et au moins une ligne de données.');
  }

  const headerLine = lines[0];
  const commaCount = (headerLine.match(/,/g) || []).length;
  const semiCount = (headerLine.match(/;/g) || []).length;
  const delimiter = semiCount > commaCount ? ';' : ',';

  const columns = splitCsvLine(headerLine, delimiter)
    .map((c) => sanitizeColumnName(c.replace(/^"|"$/g, '')))
    .filter(Boolean);

  if (columns.length < 3) {
    throw new Error(
      'Le fichier CSV doit contenir au moins 3 colonnes : groupe, score et vérité réelle.'
    );
  }

  const rows: CustomDatasetRow[] = [];

  for (let i = 1; i < Math.min(lines.length, 5001); i++) {
    const vals = splitCsvLine(lines[i], delimiter);
    if (vals.every((v) => v.trim() === '')) continue;
    const row: CustomDatasetRow = {};
    columns.forEach((col, idx) => {
      row[col] = normalizeCell(vals[idx] ?? '');
    });
    rows.push(row);
  }

  if (rows.length === 0) {
    throw new Error('Aucune ligne valide trouvée dans le fichier CSV.');
  }

  return { columns, rows };
}

export async function parseDatasetFile(file: File): Promise<ParsedDataset> {
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error('Le fichier dépasse la limite de 10 Mo pour le traitement local.');
  }

  const lowerName = file.name.toLowerCase();
  if (lowerName.endsWith('.xlsx')) {
    const sheetRows = await readSheet(file);
    if (!sheetRows || sheetRows.length < 2) {
      throw new Error('La feuille Excel doit contenir une ligne d\'en-tête et au moins une ligne de données.');
    }

    const headerRow = sheetRows[0];
    const colEntries: { col: string; idx: number }[] = [];
    const seen = new Set<string>();
    headerRow.forEach((cell, idx) => {
      const col = sanitizeColumnName(cell);
      if (col && !seen.has(col)) {
        seen.add(col);
        colEntries.push({ col, idx });
      }
    });

    if (colEntries.length < 3) {
      throw new Error('Le fichier Excel (.xlsx) doit contenir au moins 3 colonnes : groupe, score et vérité réelle.');
    }

    const rows: CustomDatasetRow[] = [];
    for (let r = 1; r < Math.min(sheetRows.length, 5001); r++) {
      const rawRow = sheetRows[r];
      if (!rawRow || rawRow.every((v) => v === null || v === undefined || String(v).trim() === '')) {
        continue;
      }
      const cleanRow: CustomDatasetRow = {};
      colEntries.forEach(({ col, idx }) => {
        cleanRow[col] = normalizeCell(rawRow[idx]);
      });
      rows.push(cleanRow);
    }

    if (rows.length === 0) {
      throw new Error('Aucune ligne valide trouvée dans le fichier Excel.');
    }

    return { columns: colEntries.map((e) => e.col), rows };
  }

  if (lowerName.endsWith('.xls')) {
    throw new Error('L\'ancien format .xls n\'est pas supporté. Enregistrez votre fichier au format .xlsx ou .csv depuis Excel.');
  }

  const text = await file.text();
  return parseCsvOrJsonDataset(text, file.name);
}

/**
 * Generates an EMPTY CSV template with column headers ONLY (zero fabricated rows).
 */
export function generateEmptyCsvTemplate(): string {
  return `${MANUAL_TEMPLATE_COLUMNS.join(',')}\n`;
}

function escapeCsvCell(value: string | number | boolean | undefined | null): string {
  if (value === undefined || value === null) return '';
  const s = String(value);
  if (/[",\n;]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function exportDatasetToCsv(columns: string[], rows: CustomDatasetRow[]): string {
  const header = columns.map(escapeCsvCell).join(',');
  const body = rows.map((row) => columns.map((col) => escapeCsvCell(row[col])).join(',')).join('\n');
  return body ? `${header}\n${body}\n` : `${header}\n`;
}

export function detectColumnMapping(
  columns: string[],
  rows: CustomDatasetRow[],
  prevThreshold = 0.5
): CustomDatasetMapping {
  const lowerCols = columns.map((c) => c.toLowerCase());

  const idIdx = lowerCols.findIndex((c) => c === 'id' || c.includes('identifiant') || c.includes('patient') || c.includes('dossier'));
  const scoreIdx = lowerCols.findIndex((c) => c.includes('score') || c.includes('prob') || c.includes('pred') || c.includes('risque'));
  const truthIdx = lowerCols.findIndex(
    (c) =>
      c.includes('verite') ||
      c.includes('truth') ||
      c.includes('label') ||
      c.includes('outcome') ||
      c.includes('issue') ||
      c.includes('reel')
  );
  const groupIdx = lowerCols.findIndex(
    (c) =>
      c.includes('group') ||
      c.includes('prot') ||
      c.includes('sex') ||
      c.includes('genre') ||
      c.includes('age') ||
      c.includes('statut') ||
      c.includes('categorie')
  );

  const used = new Set([idIdx, scoreIdx, truthIdx, groupIdx].filter((i) => i >= 0));
  const secondaryIdx = columns.findIndex(
    (_, idx) => !used.has(idx) && (lowerCols[idx].includes('axe') || lowerCols[idx].includes('second') || lowerCols[idx].includes('age') || lowerCols[idx].includes('sex') || lowerCols[idx].includes('region'))
  );

  const protectedColumn = columns[groupIdx >= 0 ? groupIdx : Math.min(1, columns.length - 1)] || '';
  const scoreColumn = columns[scoreIdx >= 0 ? scoreIdx : Math.min(2, columns.length - 1)] || '';
  const groundTruthColumn = columns[truthIdx >= 0 ? truthIdx : Math.min(3, columns.length - 1)] || '';
  const idColumn = idIdx >= 0 ? columns[idIdx] : '';
  const secondaryGroupColumn = secondaryIdx >= 0 ? columns[secondaryIdx] : '';

  const firstPriv =
    protectedColumn && rows[0]?.[protectedColumn] !== undefined && String(rows[0][protectedColumn]).trim() !== ''
      ? String(rows[0][protectedColumn]).trim()
      : '';

  return {
    idColumn,
    scoreColumn,
    groundTruthColumn,
    protectedColumn,
    privilegedValue: firstPriv,
    secondaryGroupColumn,
    threshold: prevThreshold,
    positiveTruthValues: ['1', 'true', 'oui', 'yes', 'positif', 'positive']
  };
}
