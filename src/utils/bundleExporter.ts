import JSZip from 'jszip';
import {
  CustomDatasetReport,
  CustomDatasetRow,
  DatasetMeta,
  IntersectionalMatrix,
  NumericColumnCorrelation
} from '../types/ethics';
import {
  DISCLAIMER_TEXT,
  buildCustomDatasetPdfDoc,
  buildModelCardJsonString,
  buildModelCardPdfDoc
} from './pdfGenerator';
import { exportDatasetToCsv } from './csvParser';

export interface AuditZipBundleInput {
  report: CustomDatasetReport;
  meta: DatasetMeta;
  columns: string[];
  rows: CustomDatasetRow[];
  correlations: NumericColumnCorrelation[];
  intersectional?: IntersectionalMatrix | null;
  auditRef: string;
}

async function computeSha256Hex(content: string): Promise<string> {
  try {
    if (typeof crypto === 'undefined' || !crypto.subtle) return 'non-disponible';
    const buffer = new TextEncoder().encode(content);
    const hash = await crypto.subtle.digest('SHA-256', buffer);
    return Array.from(new Uint8Array(hash))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  } catch {
    return 'non-disponible';
  }
}

export async function downloadAuditZipBundle(input: AuditZipBundleInput): Promise<void> {
  const { report, meta, columns, rows, correlations, intersectional, auditRef } = input;
  const zip = new JSZip();

  const auditPdfDoc = buildCustomDatasetPdfDoc(report, meta, auditRef, intersectional);
  const modelCardPdfDoc = buildModelCardPdfDoc(report, meta, columns, correlations, auditRef);
  const modelCardJson = buildModelCardJsonString(report, meta, columns, correlations, auditRef);
  const csvData = exportDatasetToCsv(columns, rows);
  const sha256 = await computeSha256Hex(csvData);

  const summaryTxt = [
    '============================================================',
    `AETHOS-Med — Dossier Complet d'Audit (${auditRef})`,
    '============================================================',
    `Date d'export      : ${new Date().toLocaleString('fr-FR')}`,
    `Système / étude    : ${meta.name || report.datasetName}`,
    `Domaine            : ${meta.domain || 'Non renseigné'}`,
    `Source             : ${meta.sourceFileName || 'Saisie manuelle'}`,
    `Lignes valides     : ${report.validRows} / ${report.totalRows}`,
    `Attribut évalué    : ${report.protectedColumn} (${report.privilegedLabel} vs ${report.unprivilegedLabel})`,
    `Seuil actif        : ${report.threshold.toFixed(2)}`,
    '',
    '--- INDICATEURS CALCULÉS ---',
    `Disparate Impact Ratio (DIR) : ${report.disparateImpactRatio.toFixed(3)} (cible 0.80 - 1.25)`,
    `Equal Opportunity Diff (EOD) : ${(report.equalOpportunityDiff * 100).toFixed(1)} %`,
    `Statistical Parity Diff (SPD): ${(report.statisticalParityDiff * 100).toFixed(1)} %`,
    `Average Odds Diff (AOD)      : ${(report.averageOddsDiff * 100).toFixed(1)} %`,
    `Exactitude globale           : ${(report.overallAccuracy * 100).toFixed(1)} %`,
    `Statut statistique           : ${report.status}`,
    '',
    '--- EMPREINTE D\'INTÉGRITÉ ---',
    `SHA-256 (04_Donnees_Audit.csv) : ${sha256}`,
    '',
    '--- CONTENU DU DOSSIER ---',
    '01_Rapport_Audit_AETHOS-Med.pdf',
    '02_Model_Card_EU_AI_Act_AMM.pdf',
    '03_Model_Card.json',
    '04_Donnees_Audit.csv',
    '05_Resume_Audit.txt',
    '',
    DISCLAIMER_TEXT
  ].join('\n');

  zip.file('01_Rapport_Audit_AETHOS-Med.pdf', auditPdfDoc.output('arraybuffer'));
  zip.file('02_Model_Card_EU_AI_Act_AMM.pdf', modelCardPdfDoc.output('arraybuffer'));
  zip.file('03_Model_Card.json', modelCardJson);
  zip.file('04_Donnees_Audit.csv', csvData);
  zip.file('05_Resume_Audit.txt', summaryTxt);

  const blob = await zip.generateAsync({ type: 'blob', compression: 'DEFLATE' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `AETHOS-Med_Dossier_${auditRef}.zip`;
  a.click();
  URL.revokeObjectURL(url);
}
