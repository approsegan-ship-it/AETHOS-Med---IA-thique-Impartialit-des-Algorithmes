import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import {
  CustomDatasetReport,
  DatasetMeta,
  GeminiAuditResult,
  IntersectionalMatrix,
  NumericColumnCorrelation,
  RowStatisticalExplanation
} from '../types/ethics';
import { COMMERCIAL_SELLER_INFO, STORE_PLANS } from '../config/commercialConfig';
import { LanguageCode, TRANSLATIONS } from '../i18n/translations';

export const DISCLAIMER_TEXT = TRANSLATIONS.fr.pdf.disclaimer;

function needsUnicodeCanvas(lang: LanguageCode): boolean {
  return lang === 'ar' || lang === 'zh';
}

interface UnicodeTableSection {
  heading?: string;
  headers: string[];
  rows: string[][];
}

function buildUnicodePdfDoc(
  lang: LanguageCode,
  title: string,
  subtitle: string,
  auditRef: string,
  sections: UnicodeTableSection[],
  introText?: string
): jsPDF {
  const tr = TRANSLATIONS[lang].pdf;
  const isRtl = lang === 'ar';
  const doc = new jsPDF();

  if (typeof document === 'undefined') {
    doc.text(title, 14, 20);
    return doc;
  }

  const width = 1240;
  const height = 1754;
  const pad = 72;
  const contentWidth = width - pad * 2;
  const fontFamily = isRtl
    ? '"Segoe UI", "Tahoma", "Arial", sans-serif'
    : '"PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif';

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return doc;

  ctx.direction = isRtl ? 'rtl' : 'ltr';
  ctx.textAlign = isRtl ? 'right' : 'left';
  const xStart = isRtl ? width - pad : pad;

  const wrapText = (text: string, maxW: number, font: string): string[] => {
    ctx.font = font;
    const words = String(text || '').split(/\s+/);
    const lines: string[] = [];
    let current = '';
    for (const word of words) {
      const test = current ? `${current} ${word}` : word;
      if (ctx.measureText(test).width > maxW && current) {
        lines.push(current);
        current = word;
      } else {
        current = test;
      }
    }
    if (current) lines.push(current);
    return lines.length > 0 ? lines : [''];
  };

  // White page background
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, width, height);

  // Dark header
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, width, 165);
  ctx.fillStyle = '#ffffff';
  ctx.font = `bold 38px ${fontFamily}`;
  ctx.fillText('AETHOS-Med', xStart, 62);
  ctx.fillStyle = '#cbd5e1';
  ctx.font = `20px ${fontFamily}`;
  ctx.fillText(tr.orgSubtitle, xStart, 100);
  ctx.fillText(`${tr.refLabel}: ${auditRef}  |  ${tr.dateLabel}: ${new Date().toLocaleDateString(lang)}`, xStart, 134);

  let y = 225;
  ctx.fillStyle = '#0f172a';
  ctx.font = `bold 32px ${fontFamily}`;
  for (const line of wrapText(title, contentWidth, ctx.font)) {
    ctx.fillText(line, xStart, y);
    y += 42;
  }

  ctx.fillStyle = '#475569';
  ctx.font = `21px ${fontFamily}`;
  for (const line of wrapText(subtitle, contentWidth, ctx.font)) {
    ctx.fillText(line, xStart, y);
    y += 30;
  }

  if (introText) {
    y += 10;
    ctx.fillStyle = '#334155';
    ctx.font = `19px ${fontFamily}`;
    for (const line of wrapText(introText, contentWidth, ctx.font)) {
      ctx.fillText(line, xStart, y);
      y += 28;
    }
  }

  y += 18;
  for (const section of sections) {
    if (y > height - 240) break;
    if (section.heading) {
      ctx.fillStyle = '#1e3a8a';
      ctx.font = `bold 22px ${fontFamily}`;
      ctx.fillText(section.heading, xStart, y);
      y += 32;
    }
    const cols = Math.max(1, section.headers.length);
    const colW = contentWidth / cols;

    // Header row
    ctx.fillStyle = '#1d4ed8';
    ctx.fillRect(pad, y - 22, contentWidth, 40);
    ctx.fillStyle = '#ffffff';
    ctx.font = `bold 18px ${fontFamily}`;
    section.headers.forEach((h, idx) => {
      const cellX = isRtl ? width - pad - idx * colW - 10 : pad + idx * colW + 10;
      ctx.fillText(h.slice(0, 40), cellX, y + 4);
    });
    y += 28;

    // Data rows
    ctx.font = `17px ${fontFamily}`;
    section.rows.forEach((row, rIdx) => {
      if (y > height - 190) return;
      const cellLines = row.map((cell) => wrapText(cell, colW - 20, ctx.font));
      const maxLines = Math.max(1, ...cellLines.map((l) => l.length));
      const rowH = Math.max(36, maxLines * 24 + 12);

      if (rIdx % 2 === 1) {
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(pad, y - 8, contentWidth, rowH);
      }
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 1;
      ctx.strokeRect(pad, y - 8, contentWidth, rowH);

      ctx.fillStyle = '#0f172a';
      cellLines.forEach((lines, cIdx) => {
        const cellX = isRtl ? width - pad - cIdx * colW - 10 : pad + cIdx * colW + 10;
        lines.slice(0, 5).forEach((ln, lIdx) => {
          ctx.fillText(ln, cellX, y + 16 + lIdx * 24);
        });
      });
      y += rowH;
    });
    y += 26;
  }

  // Disclaimer box footer
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(pad, height - 140, contentWidth, 86);
  ctx.strokeStyle = '#cbd5e1';
  ctx.strokeRect(pad, height - 140, contentWidth, 86);
  ctx.fillStyle = '#475569';
  ctx.font = `15px ${fontFamily}`;
  let dy = height - 110;
  for (const line of wrapText(tr.disclaimer, contentWidth - 28, ctx.font).slice(0, 3)) {
    ctx.fillText(line, isRtl ? width - pad - 14 : pad + 14, dy);
    dy += 22;
  }
  ctx.fillStyle = '#64748b';
  ctx.font = `15px ${fontFamily}`;
  ctx.fillText(`${tr.footerNote}  |  ${tr.pageLabel} 1 / 1`, xStart, height - 30);

  doc.addImage(canvas.toDataURL('image/png'), 'PNG', 0, 0, doc.internal.pageSize.getWidth(), doc.internal.pageSize.getHeight());
  return doc;
}

function addPdfHeader(doc: jsPDF, title: string, subtitle: string, auditRef: string, lang: LanguageCode) {
  const tr = TRANSLATIONS[lang].pdf;
  const pageWidth = doc.internal.pageSize.getWidth();

  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, pageWidth, 28, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text('AETHOS-Med', 14, 12);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(148, 163, 184);
  doc.text(tr.orgSubtitle, 14, 18);
  doc.text(`${tr.refLabel} : ${auditRef}  |  ${tr.dateLabel} : ${new Date().toLocaleDateString(lang)}`, 14, 23);

  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text(title, 14, 38);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(71, 85, 105);
  doc.text(subtitle, 14, 44);
}

function addDisclaimerFooter(doc: jsPDF, lang: LanguageCode) {
  const tr = TRANSLATIONS[lang].pdf;
  const pageCount = doc.getNumberOfPages();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(203, 213, 225);
    doc.rect(14, pageHeight - 25, pageWidth - 28, 15, 'FD');

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.8);
    doc.setTextColor(71, 85, 105);
    const wrapped = doc.splitTextToSize(tr.disclaimer, pageWidth - 34);
    doc.text(wrapped, 17, pageHeight - 20);

    doc.setFontSize(7.5);
    doc.setTextColor(100, 116, 139);
    doc.text(`${tr.footerNote}  |  ${tr.pageLabel} ${i} / ${pageCount}`, 14, pageHeight - 5);
  }
}

export function buildCustomDatasetPdfDoc(
  report: CustomDatasetReport,
  meta: DatasetMeta,
  auditRef: string,
  intersectional?: IntersectionalMatrix | null,
  lang: LanguageCode = 'fr'
): jsPDF {
  const tr = TRANSLATIONS[lang].pdf;
  const metricRows = [
    ['Disparate Impact Ratio (DIR)', report.disparateImpactRatio.toFixed(3), '0.80 - 1.25'],
    ['Equal Opportunity Diff (EOD)', `${(report.equalOpportunityDiff * 100).toFixed(1)}%`, '< ±10%'],
    ['Statistical Parity Diff (SPD)', `${(report.statisticalParityDiff * 100).toFixed(1)}%`, '≈ 0%'],
    ['Average Odds Diff (AOD)', `${(report.averageOddsDiff * 100).toFixed(1)}%`, '< 10%'],
    [tr.accuracyGlobal, `${(report.overallAccuracy * 100).toFixed(1)}%`, `${(report.overallMeanScore * 100).toFixed(1)}%`],
    [tr.statusLabel, report.status.replace(/_/g, ' '), report.privilegedLabel]
  ];
  const groupRows = [
    [
      report.privilegedMetrics.groupName,
      String(report.privilegedMetrics.count),
      `${(report.privilegedMetrics.meanScore * 100).toFixed(1)}%`,
      `${(report.privilegedMetrics.positiveRate * 100).toFixed(1)}%`,
      `${(report.privilegedMetrics.truePositiveRate * 100).toFixed(1)}%`,
      `${(report.privilegedMetrics.falseNegativeRate * 100).toFixed(1)}%`
    ],
    [
      report.unprivilegedMetrics.groupName,
      String(report.unprivilegedMetrics.count),
      `${(report.unprivilegedMetrics.meanScore * 100).toFixed(1)}%`,
      `${(report.unprivilegedMetrics.positiveRate * 100).toFixed(1)}%`,
      `${(report.unprivilegedMetrics.truePositiveRate * 100).toFixed(1)}%`,
      `${(report.unprivilegedMetrics.falseNegativeRate * 100).toFixed(1)}%`
    ]
  ];
  const subtitle = `${tr.systemLabel} : ${meta.name || report.datasetName} (${report.validRows} / ${report.totalRows})`;
  const intro = `${tr.domainLabel} : ${meta.domain || '-'}  |  ${tr.sourceLabel} : ${meta.sourceFileName || '-'}  |  ${tr.attrLabel} : ${report.protectedColumn}  |  ${tr.thresholdLabel} : ${report.threshold.toFixed(2)}`;

  if (needsUnicodeCanvas(lang)) {
    return buildUnicodePdfDoc(
      lang,
      tr.auditTitle,
      subtitle,
      auditRef,
      [
        { headers: [tr.metricCol, tr.valueCol, tr.refCol], rows: metricRows },
        { headers: [tr.groupCol, 'n', tr.meanScoreCol, tr.selPosCol, 'TPR', 'FNR'], rows: groupRows }
      ],
      intro
    );
  }

  const doc = new jsPDF();
  addPdfHeader(doc, tr.auditTitle, subtitle, auditRef, lang);
  doc.setFontSize(8.5);
  doc.setTextColor(51, 65, 85);
  doc.text(doc.splitTextToSize(intro, 180), 14, 51);

  autoTable(doc, {
    startY: 59,
    head: [[tr.metricCol, tr.valueCol, tr.refCol]],
    body: metricRows,
    styles: { fontSize: 8.5, cellPadding: 3 },
    headStyles: { fillColor: [29, 78, 216], textColor: 255 }
  });

  const y2 = (doc as any).lastAutoTable?.finalY || 125;
  autoTable(doc, {
    startY: y2 + 8,
    head: [[tr.groupCol, 'n', tr.meanScoreCol, tr.selPosCol, 'TPR', 'FNR', 'PPV', 'TP/FP/TN/FN']],
    body: [
      [
        ...groupRows[0],
        `${(report.privilegedMetrics.positivePredictiveValue * 100).toFixed(1)}%`,
        `${report.privilegedMetrics.confusion.tp}/${report.privilegedMetrics.confusion.fp}/${report.privilegedMetrics.confusion.tn}/${report.privilegedMetrics.confusion.fn}`
      ],
      [
        ...groupRows[1],
        `${(report.unprivilegedMetrics.positivePredictiveValue * 100).toFixed(1)}%`,
        `${report.unprivilegedMetrics.confusion.tp}/${report.unprivilegedMetrics.confusion.fp}/${report.unprivilegedMetrics.confusion.tn}/${report.unprivilegedMetrics.confusion.fn}`
      ]
    ],
    styles: { fontSize: 7.8, cellPadding: 2.8 },
    headStyles: { fillColor: [15, 23, 42], textColor: 255 }
  });

  if (intersectional && intersectional.cells.length > 0) {
    const y3 = (doc as any).lastAutoTable?.finalY || 170;
    autoTable(doc, {
      startY: y3 + 8,
      head: [[`${intersectional.rowAxisLabel} × ${intersectional.colAxisLabel}`, 'n', tr.selPosCol, 'TPR', 'FNR', tr.accuracyGlobal]],
      body: intersectional.cells
        .filter((c) => c.count > 0)
        .slice(0, 18)
        .map((c) => [
          `${c.rowLabel} × ${c.colLabel}`,
          String(c.count),
          `${(c.positiveRate * 100).toFixed(1)}%`,
          `${(c.truePositiveRate * 100).toFixed(1)}%`,
          `${(c.falseNegativeRate * 100).toFixed(1)}%`,
          `${(c.accuracy * 100).toFixed(1)}%`
        ]),
      styles: { fontSize: 7.8, cellPadding: 2.4 },
      headStyles: { fillColor: [51, 65, 85], textColor: 255 }
    });
  }

  addDisclaimerFooter(doc, lang);
  return doc;
}

export function downloadCustomDatasetPdf(
  report: CustomDatasetReport,
  meta: DatasetMeta,
  auditRef: string,
  intersectional?: IntersectionalMatrix | null,
  lang: LanguageCode = 'fr'
) {
  buildCustomDatasetPdfDoc(report, meta, auditRef, intersectional, lang).save(
    `AETHOS-Med_Audit_${lang.toUpperCase()}_${auditRef}.pdf`
  );
}

export function buildModelCardPdfDoc(
  report: CustomDatasetReport,
  meta: DatasetMeta,
  columns: string[],
  correlations: NumericColumnCorrelation[],
  auditRef: string,
  lang: LanguageCode = 'fr'
): jsPDF {
  const tr = TRANSLATIONS[lang].pdf;
  const infoRows = [
    [tr.mcRow1, `${meta.name || report.datasetName} — ${meta.domain || '-'}`],
    [tr.mcRow2, meta.description || '-'],
    [tr.mcRow3, columns.join(', ') || '-'],
    [tr.mcRow4, meta.doctrine || '-'],
    [tr.mcRow5, `${report.protectedColumn} (${report.privilegedLabel} vs ${report.unprivilegedLabel})`],
    [tr.mcRow6, `${report.validRows} / ${report.totalRows} · ${tr.thresholdLabel}: ${report.threshold.toFixed(2)}`],
    [tr.mcRow7, tr.mcRow7Val]
  ];
  const metricRows = [
    ['DIR', report.disparateImpactRatio.toFixed(3), report.status.replace(/_/g, ' ')],
    ['EOD', `${(report.equalOpportunityDiff * 100).toFixed(1)}%`, '< ±10%'],
    ['SPD', `${(report.statisticalParityDiff * 100).toFixed(1)}%`, '≈ 0%'],
    ['AOD', `${(report.averageOddsDiff * 100).toFixed(1)}%`, '< 10%'],
    [tr.accuracyGlobal, `${(report.overallAccuracy * 100).toFixed(1)}%`, `${report.validRows} rows`]
  ];

  if (needsUnicodeCanvas(lang)) {
    return buildUnicodePdfDoc(
      lang,
      tr.modelCardTitle,
      `${meta.name || report.datasetName} (${report.validRows})`,
      `MC-${auditRef}`,
      [
        { headers: [tr.sectionCol, tr.infoCol], rows: infoRows },
        { headers: [tr.metricCol, tr.valueCol, tr.refCol], rows: metricRows }
      ]
    );
  }

  const doc = new jsPDF();
  addPdfHeader(doc, tr.modelCardTitle, `${meta.name || report.datasetName} (${report.validRows})`, `MC-${auditRef}`, lang);

  autoTable(doc, {
    startY: 54,
    head: [[tr.sectionCol, tr.infoCol]],
    body: infoRows,
    styles: { fontSize: 8.2, cellPadding: 3 },
    headStyles: { fillColor: [15, 23, 42], textColor: 255 },
    columnStyles: { 0: { cellWidth: 52, fontStyle: 'bold' } }
  });

  const y2 = (doc as any).lastAutoTable?.finalY || 135;
  autoTable(doc, {
    startY: y2 + 6,
    head: [[tr.metricCol, tr.valueCol, tr.refCol]],
    body: metricRows,
    styles: { fontSize: 8.2, cellPadding: 3 },
    headStyles: { fillColor: [29, 78, 216], textColor: 255 }
  });

  if (correlations.length > 0) {
    const y3 = (doc as any).lastAutoTable?.finalY || 200;
    autoTable(doc, {
      startY: y3 + 6,
      head: [[tr.corrColHeader, 'Pearson r', 'Mean +', 'Mean -']],
      body: correlations.slice(0, 8).map((c) => [
        c.column,
        c.correlationWithScore.toFixed(3),
        String(c.meanWhenPositive),
        String(c.meanWhenNegative)
      ]),
      styles: { fontSize: 8, cellPadding: 2.5 },
      headStyles: { fillColor: [5, 150, 105], textColor: 255 }
    });
  }

  addDisclaimerFooter(doc, lang);
  return doc;
}

export function downloadModelCardPdf(
  report: CustomDatasetReport,
  meta: DatasetMeta,
  columns: string[],
  correlations: NumericColumnCorrelation[],
  auditRef: string,
  lang: LanguageCode = 'fr'
) {
  buildModelCardPdfDoc(report, meta, columns, correlations, auditRef, lang).save(
    `AETHOS-Med_ModelCard_${lang.toUpperCase()}_${auditRef}.pdf`
  );
}

export function buildModelCardJsonString(
  report: CustomDatasetReport,
  meta: DatasetMeta,
  columns: string[],
  correlations: NumericColumnCorrelation[],
  auditRef: string,
  lang: LanguageCode = 'fr'
): string {
  const payload = {
    schema: 'AETHOS-Med-ModelCard-v2',
    language: lang,
    store: COMMERCIAL_SELLER_INFO.storeName,
    auditRef,
    generatedAt: new Date().toISOString(),
    disclaimer: TRANSLATIONS[lang].pdf.disclaimer,
    dataOrigin: 'user-supplied-local-dataset',
    model: {
      name: meta.name || report.datasetName,
      domain: meta.domain || null,
      description: meta.description || null,
      doctrine: meta.doctrine || null,
      sourceFileName: meta.sourceFileName || null,
      columns
    },
    evaluation: report,
    numericCorrelations: correlations
  };
  return JSON.stringify(payload, null, 2);
}

export function downloadModelCardJson(
  report: CustomDatasetReport,
  meta: DatasetMeta,
  columns: string[],
  correlations: NumericColumnCorrelation[],
  auditRef: string,
  lang: LanguageCode = 'fr'
) {
  const json = buildModelCardJsonString(report, meta, columns, correlations, auditRef, lang);
  const blob = new Blob([json], { type: 'application/json;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `AETHOS-Med_ModelCard_${auditRef}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export function downloadRowNoticePdf(
  modelName: string,
  explanation: RowStatisticalExplanation,
  threshold: number,
  lang: LanguageCode = 'fr'
) {
  const tr = TRANSLATIONS[lang].pdf;
  const { parsed } = explanation;
  const sections = [
    [
      tr.noticeR1,
      `Score: ${(parsed.score * 100).toFixed(1)}% (${tr.thresholdLabel}: ${(threshold * 100).toFixed(0)}%) · ${parsed.classification}`
    ],
    [
      tr.noticeR2,
      `${tr.groupCol}: ${parsed.group}${parsed.secondaryGroup ? ` · ${parsed.secondaryGroup}` : ''} · P${explanation.percentile} · Δ=${(explanation.deltaVsGroupMean * 100 >= 0 ? '+' : '')}${(explanation.deltaVsGroupMean * 100).toFixed(1)} pts`
    ],
    [tr.noticeR3, tr.noticeR3Val],
    [tr.noticeR4, tr.noticeR4Val]
  ];

  const doc = needsUnicodeCanvas(lang)
    ? buildUnicodePdfDoc(
        lang,
        tr.noticeTitle,
        `${tr.rowLabel}: ${parsed.id} | ${modelName || 'AETHOS-Med'}`,
        `ID-${parsed.id}`,
        [{ headers: [tr.sectionCol, tr.infoCol], rows: sections }]
      )
    : (() => {
        const d = new jsPDF();
        addPdfHeader(d, tr.noticeTitle, `${tr.rowLabel}: ${parsed.id} | ${modelName || 'AETHOS-Med'}`, `ID-${parsed.id}`, lang);
        autoTable(d, {
          startY: 54,
          head: [[tr.sectionCol, tr.infoCol]],
          body: sections,
          styles: { fontSize: 9, cellPadding: 4 },
          headStyles: { fillColor: [29, 78, 216], textColor: 255 },
          columnStyles: { 0: { cellWidth: 55, fontStyle: 'bold' } }
        });
        addDisclaimerFooter(d, lang);
        return d;
      })();

  doc.save(`AETHOS-Med_Notice_${lang.toUpperCase()}_${parsed.id}.pdf`);
}

export function downloadGeminiAuditPdf(
  modelTitle: string,
  modelDomain: string,
  result: GeminiAuditResult,
  auditRef: string,
  lang: LanguageCode = 'fr'
) {
  const tr = TRANSLATIONS[lang].pdf;
  const doc = new jsPDF();
  addPdfHeader(doc, tr.geminiTitle, `${modelTitle} (${modelDomain || '-'})`, auditRef, lang);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(15, 23, 42);
  doc.text(`Score: ${result.overallScore}/100  —  ${result.status.replace(/_/g, ' ')}`, 14, 54);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(51, 65, 85);
  const summaryLines = doc.splitTextToSize(result.summary, 180);
  doc.text(summaryLines, 14, 61);

  autoTable(doc, {
    startY: 61 + summaryLines.length * 4.5 + 4,
    head: [['Transparency', 'Impartiality', 'Autonomy', 'Beneficence', 'Non-Maleficence', 'Justice']],
    body: [
      [
        `${result.transparencyScore}%`,
        `${result.impartialityScore}%`,
        `${result.autonomyScore}%`,
        `${result.beneficenceScore}%`,
        `${result.nonMaleficenceScore}%`,
        `${result.justiceScore}%`
      ]
    ],
    styles: { fontSize: 8.5, halign: 'center', cellPadding: 3 },
    headStyles: { fillColor: [29, 78, 216], textColor: 255 }
  });

  const y2 = (doc as any).lastAutoTable?.finalY || 105;
  autoTable(doc, {
    startY: y2 + 6,
    head: [['Risk', 'Severity', 'Description']],
    body: result.biasRisks.map((r) => [r.type, r.severity, r.description]),
    styles: { fontSize: 8, cellPadding: 2.5 },
    headStyles: { fillColor: [180, 83, 9], textColor: 255 }
  });

  addDisclaimerFooter(doc, lang);
  doc.save(`AETHOS-Med_Audit_IA_${lang.toUpperCase()}_${auditRef}.pdf`);
}

export function downloadUserGuidePdf(lang: LanguageCode = 'fr') {
  const tr = TRANSLATIONS[lang];
  const rows = [
    ['1. ' + tr.stepper.s1Title, tr.home.step1Desc, 'localStorage'],
    ['2. ' + tr.stepper.s2Title, tr.home.step2Desc, 'DIR, EOD, SPD, AOD'],
    ['3. ' + tr.stepper.s3Title, tr.home.step3Desc, 'PDF / JSON / ZIP']
  ];
  const doc = needsUnicodeCanvas(lang)
    ? buildUnicodePdfDoc(lang, tr.pdf.guideTitle, tr.pdf.guideSub, 'GUIDE', [
        { headers: [tr.pdf.sectionCol, tr.pdf.infoCol, tr.pdf.refCol], rows }
      ])
    : (() => {
        const d = new jsPDF();
        addPdfHeader(d, tr.pdf.guideTitle, tr.pdf.guideSub, 'GUIDE', lang);
        autoTable(d, {
          startY: 54,
          head: [[tr.pdf.sectionCol, tr.pdf.infoCol, tr.pdf.refCol]],
          body: rows,
          styles: { fontSize: 8.5, cellPadding: 3.5 },
          headStyles: { fillColor: [29, 78, 216], textColor: 255 }
        });
        addDisclaimerFooter(d, lang);
        return d;
      })();

  doc.save(`AETHOS-Med_Guide_${lang.toUpperCase()}.pdf`);
}

export function downloadCommercialBrochurePdf(lang: LanguageCode = 'fr') {
  const tr = TRANSLATIONS[lang];
  const planRows = STORE_PLANS.map((p) => {
    const label =
      p.id === 'simple'
        ? tr.store.simpleName
        : p.id === 'pro'
        ? tr.store.proName
        : tr.store.licenseName;
    const summary =
      p.id === 'simple'
        ? tr.store.simpleSummary
        : p.id === 'pro'
        ? tr.store.proSummary
        : tr.store.licenseSummary;
    return [label, p.priceFormatted, summary];
  });
  const sellerInfo = `${tr.store.sellerStore}: ${COMMERCIAL_SELLER_INFO.storeName} · ${tr.store.sellerCreator}: ${COMMERCIAL_SELLER_INFO.creatorName} · ${tr.store.sellerCountry}: ${COMMERCIAL_SELLER_INFO.country} · ${tr.store.sellerContact}: ${COMMERCIAL_SELLER_INFO.contactChannel}${COMMERCIAL_SELLER_INFO.whatsappNumber ? ` (${COMMERCIAL_SELLER_INFO.whatsappNumber})` : ''}`;

  const doc = needsUnicodeCanvas(lang)
    ? buildUnicodePdfDoc(
        lang,
        tr.pdf.brochureTitle,
        tr.pdf.brochureSub,
        'NEXORA',
        [{ headers: [tr.pdf.offerCol, tr.pdf.priceCol, tr.pdf.idealCol], rows: planRows }],
        tr.pdf.brochurePitch + ' ' + sellerInfo
      )
    : (() => {
        const d = new jsPDF();
        addPdfHeader(d, tr.pdf.brochureTitle, tr.pdf.brochureSub, 'NEXORA', lang);
        d.setFont('helvetica', 'normal');
        d.setFontSize(9.5);
        d.setTextColor(30, 41, 59);
        d.text(d.splitTextToSize(tr.pdf.brochurePitch, 180), 14, 53);

        autoTable(d, {
          startY: 72,
          head: [[tr.pdf.offerCol, tr.pdf.priceCol, tr.pdf.idealCol]],
          body: planRows,
          styles: { fontSize: 8.6, cellPadding: 3.5 },
          headStyles: { fillColor: [29, 78, 216], textColor: 255 },
          columnStyles: { 1: { fontStyle: 'bold', cellWidth: 38 } }
        });

        const y2 = (d as any).lastAutoTable?.finalY || 130;
        d.setFont('helvetica', 'bold');
        d.setFontSize(10);
        d.setTextColor(15, 23, 42);
        d.text(tr.pdf.contactTitle, 14, y2 + 12);
        d.setFont('helvetica', 'normal');
        d.setFontSize(8.8);
        d.setTextColor(71, 85, 105);
        d.text(d.splitTextToSize(sellerInfo, 180), 14, y2 + 19);
        d.text(`Email: ${COMMERCIAL_SELLER_INFO.contactEmail}`, 14, y2 + 27);

        addDisclaimerFooter(d, lang);
        return d;
      })();

  doc.save(`AETHOS-Med_NEXORA_Brochure_${lang.toUpperCase()}.pdf`);
}

export function downloadLicenseTemplatePdf(lang: LanguageCode = 'fr') {
  const tr = TRANSLATIONS[lang];
  const clauses = [
    [
      '1. ' + tr.store.sellerTitle,
      `${tr.store.sellerStore}: ${COMMERCIAL_SELLER_INFO.storeName} · ${tr.store.sellerCreator}: ${COMMERCIAL_SELLER_INFO.creatorName} · ${tr.store.sellerCountry}: ${COMMERCIAL_SELLER_INFO.country} · ${tr.store.sellerContact}: ${COMMERCIAL_SELLER_INFO.contactChannel}${COMMERCIAL_SELLER_INFO.whatsappNumber ? ` (${COMMERCIAL_SELLER_INFO.whatsappNumber})` : ''}.`
    ],
    [
      '2. ' + tr.store.licenseName,
      `${tr.store.licenseSummary} (75 000 FCFA — NEXORA AI STORE).`
    ],
    [
      '3. ' + tr.store.legalCgv,
      tr.legal.cgvS2Body
    ],
    [
      '4. ' + tr.store.legalPrivacy,
      tr.legal.privacyS1Body
    ]
  ];

  const doc = needsUnicodeCanvas(lang)
    ? buildUnicodePdfDoc(lang, tr.pdf.licenseTitle, tr.pdf.licenseSub, 'LICENSE-75K', [
        { headers: [tr.pdf.sectionCol, tr.pdf.infoCol], rows: clauses }
      ])
    : (() => {
        const d = new jsPDF();
        addPdfHeader(d, tr.pdf.licenseTitle, tr.pdf.licenseSub, 'LICENSE-75K', lang);
        autoTable(d, {
          startY: 54,
          head: [[tr.pdf.sectionCol, tr.pdf.infoCol]],
          body: clauses,
          styles: { fontSize: 8.6, cellPadding: 3.5 },
          headStyles: { fillColor: [15, 23, 42], textColor: 255 },
          columnStyles: { 0: { cellWidth: 50, fontStyle: 'bold' } }
        });

        const y2 = (d as any).lastAutoTable?.finalY || 170;
        d.setFont('helvetica', 'normal');
        d.setFontSize(8.8);
        d.setTextColor(15, 23, 42);
        d.text(`${COMMERCIAL_SELLER_INFO.storeName} (${COMMERCIAL_SELLER_INFO.creatorName})`, 14, y2 + 20);
        d.text('Client / Clinic / Reseller', 115, y2 + 20);
        d.line(14, y2 + 34, 88, y2 + 34);
        d.line(115, y2 + 34, 188, y2 + 34);

        addDisclaimerFooter(d, lang);
        return d;
      })();

  doc.save(`AETHOS-Med_NEXORA_Licence_${lang.toUpperCase()}.pdf`);
}
