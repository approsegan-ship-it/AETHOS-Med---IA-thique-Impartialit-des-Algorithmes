import { CustomDatasetRow } from '../types/ethics';

export interface ParsedDataset {
  columns: string[];
  rows: CustomDatasetRow[];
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

    if (arrayData.length === 0 || typeof arrayData[0] !== 'object') {
      throw new Error('Le fichier JSON doit contenir un tableau d\'objets non vide.');
    }

    const columns = Array.from(new Set(arrayData.flatMap((row) => Object.keys(row))));
    return { columns, rows: arrayData.slice(0, 5000) };
  }

  // CSV parsing (supports comma or semicolon delimiter)
  const lines = trimmed.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length < 2) {
    throw new Error('Le fichier CSV doit contenir au moins une ligne d\'en-tête et une ligne de données.');
  }

  const headerLine = lines[0];
  const commaCount = (headerLine.match(/,/g) || []).length;
  const semiCount = (headerLine.match(/;/g) || []).length;
  const delimiter = semiCount > commaCount ? ';' : ',';

  const columns = splitCsvLine(headerLine, delimiter).map((c) => c.replace(/^"|"$/g, ''));
  const rows: CustomDatasetRow[] = [];

  for (let i = 1; i < Math.min(lines.length, 5001); i++) {
    const vals = splitCsvLine(lines[i], delimiter);
    if (vals.length === 0) continue;
    const row: CustomDatasetRow = {};
    columns.forEach((col, idx) => {
      const raw = (vals[idx] ?? '').replace(/^"|"$/g, '');
      const num = Number(raw);
      row[col] = raw !== '' && !Number.isNaN(num) ? num : raw;
    });
    rows.push(row);
  }

  return { columns, rows };
}

export function generateSampleFairnessCsv(): string {
  const header = 'patient_id,groupe_protege,score_algorithme,verite_clinique\n';
  const rows: string[] = [];
  for (let i = 1; i <= 60; i++) {
    const isPriv = i % 2 === 0;
    const group = isPriv ? 'Standard' : 'Senior_Vuln';
    const truth = i % 3 !== 0 ? 1 : 0;
    const baseScore = truth === 1 ? 0.68 : 0.34;
    const biasPenalty = !isPriv ? -0.21 : 0.04;
    const jitter = ((i * 7) % 13 - 6) * 0.02;
    const score = Math.max(0.05, Math.min(0.95, baseScore + biasPenalty + jitter)).toFixed(2);
    rows.push(`EXT-${String(i).padStart(3, '0')},${group},${score},${truth}`);
  }
  return header + rows.join('\n');
}
