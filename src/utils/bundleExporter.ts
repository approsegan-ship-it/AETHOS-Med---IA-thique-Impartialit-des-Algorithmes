import JSZip from 'jszip';
import {
  CustomDatasetReport,
  CustomDatasetRow,
  DatasetMeta,
  IntersectionalMatrix,
  NumericColumnCorrelation
} from '../types/ethics';
import {
  buildCustomDatasetPdfDoc,
  buildModelCardJsonString,
  buildModelCardPdfDoc
} from './pdfGenerator';
import { exportDatasetToCsv } from './csvParser';
import { LanguageCode, TRANSLATIONS } from '../i18n/translations';
import { COMMERCIAL_SELLER_INFO } from '../config/commercialConfig';

export interface AuditZipBundleInput {
  report: CustomDatasetReport;
  meta: DatasetMeta;
  columns: string[];
  rows: CustomDatasetRow[];
  correlations: NumericColumnCorrelation[];
  intersectional?: IntersectionalMatrix | null;
  auditRef: string;
  lang?: LanguageCode;
}

async function computeSha256Hex(content: string): Promise<string> {
  try {
    if (typeof crypto === 'undefined' || !crypto.subtle) return 'n/a';
    const buffer = new TextEncoder().encode(content);
    const hash = await crypto.subtle.digest('SHA-256', buffer);
    return Array.from(new Uint8Array(hash))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  } catch {
    return 'n/a';
  }
}

export async function downloadAuditZipBundle(input: AuditZipBundleInput): Promise<void> {
  const { report, meta, columns, rows, correlations, intersectional, auditRef, lang = 'fr' } = input;
  const tr = TRANSLATIONS[lang].pdf;
  const zip = new JSZip();

  const auditPdfDoc = buildCustomDatasetPdfDoc(report, meta, auditRef, intersectional, lang);
  const modelCardPdfDoc = buildModelCardPdfDoc(report, meta, columns, correlations, auditRef, lang);
  const modelCardJson = buildModelCardJsonString(report, meta, columns, correlations, auditRef, lang);
  const csvData = exportDatasetToCsv(columns, rows);
  const sha256 = await computeSha256Hex(csvData);

  const summaryTxt = [
    '============================================================',
    `${tr.zipSummaryTitle} (${auditRef})`,
    '============================================================',
    `${COMMERCIAL_SELLER_INFO.storeName} · ${COMMERCIAL_SELLER_INFO.creatorName} (${COMMERCIAL_SELLER_INFO.country})`,
    `${tr.dateLabel}: ${new Date().toLocaleString(lang)}`,
    `${tr.systemLabel}: ${meta.name || report.datasetName}`,
    `${tr.domainLabel}: ${meta.domain || '-'}`,
    `${tr.sourceLabel}: ${meta.sourceFileName || '-'}`,
    `${tr.attrLabel}: ${report.protectedColumn} (${report.privilegedLabel} vs ${report.unprivilegedLabel})`,
    `${tr.thresholdLabel}: ${report.threshold.toFixed(2)}`,
    '',
    `DIR: ${report.disparateImpactRatio.toFixed(3)}`,
    `EOD: ${(report.equalOpportunityDiff * 100).toFixed(1)}%`,
    `SPD: ${(report.statisticalParityDiff * 100).toFixed(1)}%`,
    `AOD: ${(report.averageOddsDiff * 100).toFixed(1)}%`,
    `${tr.accuracyGlobal}: ${(report.overallAccuracy * 100).toFixed(1)}%`,
    `${tr.statusLabel}: ${report.status}`,
    '',
    `--- ${tr.zipIntegrity} ---`,
    `SHA-256 (04_Donnees_Audit.csv): ${sha256}`,
    '',
    `--- ${tr.zipContents} ---`,
    '01_Rapport_Audit_AETHOS-Med.pdf',
    '02_Model_Card.pdf',
    '03_Model_Card.json',
    '04_Donnees_Audit.csv',
    '05_Resume_Audit.txt',
    '',
    tr.disclaimer
  ].join('\n');

  zip.file('01_Rapport_Audit_AETHOS-Med.pdf', auditPdfDoc.output('arraybuffer'));
  zip.file('02_Model_Card.pdf', modelCardPdfDoc.output('arraybuffer'));
  zip.file('03_Model_Card.json', modelCardJson);
  zip.file('04_Donnees_Audit.csv', csvData);
  zip.file('05_Resume_Audit.txt', summaryTxt);

  const blob = await zip.generateAsync({ type: 'blob', compression: 'DEFLATE' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `AETHOS-Med_Dossier_${lang.toUpperCase()}_${auditRef}.zip`;
  a.click();
  URL.revokeObjectURL(url);
}
