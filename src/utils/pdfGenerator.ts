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
import { COMMERCIAL_SELLER_INFO, SAAS_PLANS, WHITE_LABEL_OFFER } from '../config/commercialConfig';

export const DISCLAIMER_TEXT =
  "AVERTISSEMENT : Ce document est issu d'un outil expérimental d'audit statistique et de gouvernance éthique (AETHOS-Med) calculé à partir des données fournies par l'utilisateur. Il ne constitue en aucun cas une validation médicale, une certification réglementaire (CE/MDR/FDA), ni un avis clinique.";

function addPdfHeader(doc: jsPDF, title: string, subtitle: string, auditRef: string) {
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
  doc.text("Observatoire d'Éthique Algorithmique & Impartialité", 14, 18);
  doc.text(`Réf : ${auditRef}  |  Date : ${new Date().toLocaleDateString('fr-FR')}`, 14, 23);

  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text(title, 14, 38);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(71, 85, 105);
  doc.text(subtitle, 14, 44);
}

function addDisclaimerFooter(doc: jsPDF) {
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
    const wrapped = doc.splitTextToSize(DISCLAIMER_TEXT, pageWidth - 34);
    doc.text(wrapped, 17, pageHeight - 20);

    doc.setFontSize(7.5);
    doc.setTextColor(100, 116, 139);
    doc.text(`AETHOS-Med — Données utilisateur locales  |  Page ${i} / ${pageCount}`, 14, pageHeight - 5);
  }
}

export function buildCustomDatasetPdfDoc(
  report: CustomDatasetReport,
  meta: DatasetMeta,
  auditRef: string,
  intersectional?: IntersectionalMatrix | null
): jsPDF {
  const doc = new jsPDF();
  addPdfHeader(
    doc,
    "Rapport d'Audit d'Impartialité Algorithmique",
    `Système : ${meta.name || report.datasetName} (${report.validRows} lignes valides / ${report.totalRows})`,
    auditRef
  );

  doc.setFontSize(8.5);
  doc.setTextColor(51, 65, 85);
  const intro = doc.splitTextToSize(
    `Domaine : ${meta.domain || 'Non renseigné'}  |  Source : ${meta.sourceFileName || 'Saisie manuelle'}  |  Attribut évalué : ${report.protectedColumn}  |  Seuil actif : ${report.threshold.toFixed(2)}`,
    180
  );
  doc.text(intro, 14, 51);

  autoTable(doc, {
    startY: 59,
    head: [['Indicateur d\'Impartialité', 'Valeur Calculée', 'Repère']],
    body: [
      ['Disparate Impact Ratio (DIR)', report.disparateImpactRatio.toFixed(3), 'Cible : 0.80 à 1.25 (règle des 80 %)'],
      ['Equal Opportunity Diff (EOD)', `${(report.equalOpportunityDiff * 100).toFixed(1)}%`, 'Écart de sensibilité (TPR) — cible < ±10 %'],
      ['Statistical Parity Diff (SPD)', `${(report.statisticalParityDiff * 100).toFixed(1)}%`, 'Écart de taux de décision positive'],
      ['Average Odds Diff (AOD)', `${(report.averageOddsDiff * 100).toFixed(1)}%`, 'Moyenne |ΔFPR| et |ΔTPR|'],
      ['Exactitude Globale', `${(report.overallAccuracy * 100).toFixed(1)}%`, `Score moyen : ${(report.overallMeanScore * 100).toFixed(1)}%`],
      ['Statut Statistique', report.status.replace(/_/g, ' '), `Référence : ${report.privilegedLabel}`]
    ],
    styles: { fontSize: 8.5, cellPadding: 3 },
    headStyles: { fillColor: [29, 78, 216], textColor: 255 }
  });

  const y2 = (doc as any).lastAutoTable?.finalY || 125;
  autoTable(doc, {
    startY: y2 + 8,
    head: [['Groupe', 'n', 'Score moy.', 'Sél. +', 'TPR', 'FNR', 'PPV', 'VP / FP / VN / FN']],
    body: [
      [
        report.privilegedMetrics.groupName,
        String(report.privilegedMetrics.count),
        `${(report.privilegedMetrics.meanScore * 100).toFixed(1)}%`,
        `${(report.privilegedMetrics.positiveRate * 100).toFixed(1)}%`,
        `${(report.privilegedMetrics.truePositiveRate * 100).toFixed(1)}%`,
        `${(report.privilegedMetrics.falseNegativeRate * 100).toFixed(1)}%`,
        `${(report.privilegedMetrics.positivePredictiveValue * 100).toFixed(1)}%`,
        `${report.privilegedMetrics.confusion.tp} / ${report.privilegedMetrics.confusion.fp} / ${report.privilegedMetrics.confusion.tn} / ${report.privilegedMetrics.confusion.fn}`
      ],
      [
        report.unprivilegedMetrics.groupName,
        String(report.unprivilegedMetrics.count),
        `${(report.unprivilegedMetrics.meanScore * 100).toFixed(1)}%`,
        `${(report.unprivilegedMetrics.positiveRate * 100).toFixed(1)}%`,
        `${(report.unprivilegedMetrics.truePositiveRate * 100).toFixed(1)}%`,
        `${(report.unprivilegedMetrics.falseNegativeRate * 100).toFixed(1)}%`,
        `${(report.unprivilegedMetrics.positivePredictiveValue * 100).toFixed(1)}%`,
        `${report.unprivilegedMetrics.confusion.tp} / ${report.unprivilegedMetrics.confusion.fp} / ${report.unprivilegedMetrics.confusion.tn} / ${report.unprivilegedMetrics.confusion.fn}`
      ]
    ],
    styles: { fontSize: 7.8, cellPadding: 2.8 },
    headStyles: { fillColor: [15, 23, 42], textColor: 255 }
  });

  if (intersectional && intersectional.cells.length > 0) {
    const y3 = (doc as any).lastAutoTable?.finalY || 170;
    autoTable(doc, {
      startY: y3 + 8,
      head: [[`${intersectional.rowAxisLabel} × ${intersectional.colAxisLabel}`, 'n', 'Sél. +', 'TPR', 'FNR', 'Exactitude']],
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

  addDisclaimerFooter(doc);
  return doc;
}

export function downloadCustomDatasetPdf(
  report: CustomDatasetReport,
  meta: DatasetMeta,
  auditRef: string,
  intersectional?: IntersectionalMatrix | null
) {
  const doc = buildCustomDatasetPdfDoc(report, meta, auditRef, intersectional);
  doc.save(`AETHOS-Med_Audit_${auditRef}.pdf`);
}

export function buildModelCardPdfDoc(
  report: CustomDatasetReport,
  meta: DatasetMeta,
  columns: string[],
  correlations: NumericColumnCorrelation[],
  auditRef: string
): jsPDF {
  const doc = new jsPDF();
  addPdfHeader(
    doc,
    'Model Card — Fiche de Transparence Algorithmique (EU AI Act / AMM)',
    `Système : ${meta.name || report.datasetName}  |  Base : ${report.validRows} lignes fournies par l'utilisateur`,
    `MC-${auditRef}`
  );

  autoTable(doc, {
    startY: 54,
    head: [['Section Model Card', 'Informations Documentées']],
    body: [
      ['1. Nom & Domaine', `${meta.name || report.datasetName} — ${meta.domain || 'Non renseigné'}`],
      ['2. Description / Usage prévu', meta.description || 'Non renseigné par l\'utilisateur.'],
      ['3. Colonnes du jeu de données', columns.join(', ') || '—'],
      ['4. Objectif / Doctrine d\'équité', meta.doctrine || 'Non renseigné.'],
      ['5. Attribut évalué', `${report.protectedColumn} (référence : ${report.privilegedLabel} vs ${report.unprivilegedLabel}).`],
      ['6. Échantillon & Seuil actif', `${report.validRows} lignes valides / ${report.totalRows} · Seuil appliqué : ${report.threshold.toFixed(2)}.`],
      ['7. Usages hors périmètre', 'Décision autonome sans contrôle humain, validation médicale réglementaire sans étude clinique dédiée.']
    ],
    styles: { fontSize: 8.2, cellPadding: 3 },
    headStyles: { fillColor: [15, 23, 42], textColor: 255 },
    columnStyles: { 0: { cellWidth: 50, fontStyle: 'bold' } }
  });

  const y2 = (doc as any).lastAutoTable?.finalY || 135;
  autoTable(doc, {
    startY: y2 + 6,
    head: [['Métrique d\'Équité', 'Valeur Calculée', 'Statut']],
    body: [
      ['Disparate Impact Ratio (DIR)', report.disparateImpactRatio.toFixed(3), report.status.replace(/_/g, ' ')],
      ['Equal Opportunity Diff (EOD)', `${(report.equalOpportunityDiff * 100).toFixed(1)}%`, 'Cible < ±10 %'],
      ['Statistical Parity Diff (SPD)', `${(report.statisticalParityDiff * 100).toFixed(1)}%`, 'Proche de 0 %'],
      ['Average Odds Diff (AOD)', `${(report.averageOddsDiff * 100).toFixed(1)}%`, 'Cible < 10 %'],
      ['Faux Négatifs Groupe Comparé', `${(report.unprivilegedMetrics.falseNegativeRate * 100).toFixed(1)}%`, 'Sous-détection'],
      ['Exactitude Globale', `${(report.overallAccuracy * 100).toFixed(1)}%`, 'Calculée sur données réelles']
    ],
    styles: { fontSize: 8.2, cellPadding: 3 },
    headStyles: { fillColor: [29, 78, 216], textColor: 255 }
  });

  if (correlations.length > 0) {
    const y3 = (doc as any).lastAutoTable?.finalY || 200;
    autoTable(doc, {
      startY: y3 + 6,
      head: [['Colonne Numérique', 'Corrélation Pearson (Score)', 'Moy. Décision +', 'Moy. Décision -']],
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

  addDisclaimerFooter(doc);
  return doc;
}

export function downloadModelCardPdf(
  report: CustomDatasetReport,
  meta: DatasetMeta,
  columns: string[],
  correlations: NumericColumnCorrelation[],
  auditRef: string
) {
  const doc = buildModelCardPdfDoc(report, meta, columns, correlations, auditRef);
  doc.save(`AETHOS-Med_ModelCard_${auditRef}.pdf`);
}

export function buildModelCardJsonString(
  report: CustomDatasetReport,
  meta: DatasetMeta,
  columns: string[],
  correlations: NumericColumnCorrelation[],
  auditRef: string
): string {
  const payload = {
    schema: 'AETHOS-Med-ModelCard-v2',
    auditRef,
    generatedAt: new Date().toISOString(),
    disclaimer: DISCLAIMER_TEXT,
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
  auditRef: string
) {
  const json = buildModelCardJsonString(report, meta, columns, correlations, auditRef);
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
  threshold: number
) {
  const doc = new jsPDF();
  const { parsed } = explanation;
  addPdfHeader(
    doc,
    'Fiche d\'Explication Individuelle & Notice d\'Information',
    `Dossier : ${parsed.id}  |  Système : ${modelName || 'Jeu utilisateur'}`,
    `FICHE-${parsed.id}`
  );

  const sections = [
    [
      '1. Résultat statistique calculé',
      `Score observé : ${(parsed.score * 100).toFixed(1)}% (seuil actif : ${(threshold * 100).toFixed(0)}%). Décision : ${parsed.decision ? 'Positive' : 'Négative'}. Issue réelle renseignée : ${parsed.truth ? 'Positive' : 'Négative'}. Classification : ${parsed.classification}.`
    ],
    [
      '2. Position relative dans la cohorte',
      `Groupe : ${parsed.group}${parsed.secondaryGroup ? ` · ${parsed.secondaryGroup}` : ''}. Percentile : ${explanation.percentile}e. Écart à la moyenne globale (${(explanation.cohortMeanScore * 100).toFixed(1)}%) : ${(explanation.deltaVsCohortMean * 100 >= 0 ? '+' : '')}${(explanation.deltaVsCohortMean * 100).toFixed(1)} pts. Écart à la moyenne du groupe (${(explanation.groupMeanScore * 100).toFixed(1)}%) : ${(explanation.deltaVsGroupMean * 100 >= 0 ? '+' : '')}${(explanation.deltaVsGroupMean * 100).toFixed(1)} pts.`
    ],
    [
      '3. Transparence & contrôle humain',
      'Cet indicateur est purement consultatif et repose exclusivement sur les données fournies par l\'utilisateur. Aucune décision autonome ne doit se substituer au jugement humain qualifié.'
    ],
    [
      '4. Droits de la personne concernée (Manuel AMM)',
      'Droit à une explication intelligible, droit de solliciter un second avis humain indépendant et droit de contester un score algorithmique.'
    ]
  ];

  autoTable(doc, {
    startY: 54,
    head: [['Rubrique', 'Détails']],
    body: sections,
    styles: { fontSize: 9, cellPadding: 4 },
    headStyles: { fillColor: [29, 78, 216], textColor: 255 },
    columnStyles: { 0: { cellWidth: 55, fontStyle: 'bold' } }
  });

  if (explanation.numericDetails.length > 0) {
    const y2 = (doc as any).lastAutoTable?.finalY || 140;
    autoTable(doc, {
      startY: y2 + 6,
      head: [['Colonne numérique', 'Valeur du dossier', 'Moyenne cohorte', 'Écart', 'Corrélation score']],
      body: explanation.numericDetails.map((d) => [
        d.column,
        String(d.value),
        String(d.cohortMean),
        `${d.deltaVsMean >= 0 ? '+' : ''}${d.deltaVsMean}`,
        d.correlationWithScore.toFixed(3)
      ]),
      styles: { fontSize: 8.2, cellPadding: 2.8 },
      headStyles: { fillColor: [15, 23, 42], textColor: 255 }
    });
  }

  addDisclaimerFooter(doc);
  doc.save(`AETHOS-Med_Notice_${parsed.id}.pdf`);
}

export function downloadGeminiAuditPdf(
  modelTitle: string,
  modelDomain: string,
  result: GeminiAuditResult,
  auditRef: string
) {
  const doc = new jsPDF();
  addPdfHeader(
    doc,
    "Rapport d'Audit Déontologique Assisté par IA",
    `Algorithme : ${modelTitle} (${modelDomain || 'Domaine non précisé'})`,
    auditRef
  );

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(15, 23, 42);
  doc.text(`Score Global AMM : ${result.overallScore}/100  —  Statut : ${result.status.replace(/_/g, ' ')}`, 14, 54);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(51, 65, 85);
  const summaryLines = doc.splitTextToSize(result.summary, 180);
  doc.text(summaryLines, 14, 61);

  autoTable(doc, {
    startY: 61 + summaryLines.length * 4.5 + 4,
    head: [['Transparence', 'Impartialité', 'Autonomie', 'Bienfaisance', 'Non-Malfaisance', 'Justice']],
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
    head: [['Risque / Biais Détecté', 'Sévérité', 'Analyse']],
    body: result.biasRisks.map((r) => [r.type, r.severity, r.description]),
    styles: { fontSize: 8, cellPadding: 2.5 },
    headStyles: { fillColor: [180, 83, 9], textColor: 255 }
  });

  const y3 = (doc as any).lastAutoTable?.finalY || 145;
  autoTable(doc, {
    startY: y3 + 6,
    head: [['Principe AMM', 'Référence', 'Constat', 'Recommandation']],
    body: result.ammConflicts.map((c) => [c.principle, c.articleOrDeclaration, c.issue, c.recommendation]),
    styles: { fontSize: 8, cellPadding: 2.5 },
    headStyles: { fillColor: [15, 23, 42], textColor: 255 }
  });

  const y4 = (doc as any).lastAutoTable?.finalY || 195;
  if (y4 < 235) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(15, 23, 42);
    doc.text("Plan de Mitigation & Notice Patient Recommandée :", 14, y4 + 8);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    const planLines = doc.splitTextToSize(
      result.mitigationPlan.map((m, i) => `${i + 1}. ${m}`).join('\n') +
        `\n\nNotice Patient : ${result.patientNoticeRecommendation}`,
      180
    );
    doc.text(planLines, 14, y4 + 14);
  }

  addDisclaimerFooter(doc);
  doc.save(`AETHOS-Med_Audit_IA_${auditRef}.pdf`);
}

export function downloadUserGuidePdf() {
  const doc = new jsPDF();
  addPdfHeader(
    doc,
    'Guide Utilisateur — Parcours en 3 Étapes',
    'Auditer vos propres données (CSV, Excel, JSON ou saisie manuelle) en toute confidentialité',
    'GUIDE-V1'
  );

  autoTable(doc, {
    startY: 54,
    head: [['Étape', 'Action', 'Ce que vous obtenez']],
    body: [
      [
        '1. Ajouter mes données',
        'Importez un fichier .csv, .xlsx ou .json (ou saisissez vos lignes à la main). Vérifiez la correspondance des colonnes.',
        'Sauvegarde automatique privée dans votre navigateur (localStorage), aucune donnée transmise au serveur.'
      ],
      [
        '2. Analyser les biais',
        'Ajustez le seuil de décision (0.20 à 0.80), comparez vos groupes et importez un fichier v2 pour comparer.',
        'DIR, EOD, SPD, AOD, exactitude, matrices de confusion (VP/FP/VN/FN), matrice intersectionnelle 2D.'
      ],
      [
        '3. Expliquer & exporter',
        'Sélectionnez n\'importe quelle ligne pour examiner sa position statistique et ses corrélations réelles.',
        'Rapport PDF, Model Card PDF/JSON (EU AI Act / AMM), notice individuelle PDF ou Dossier complet .ZIP.'
      ]
    ],
    styles: { fontSize: 8.5, cellPadding: 3.5 },
    headStyles: { fillColor: [29, 78, 216], textColor: 255 },
    columnStyles: { 0: { cellWidth: 42, fontStyle: 'bold' } }
  });

  const y2 = (doc as any).lastAutoTable?.finalY || 115;
  autoTable(doc, {
    startY: y2 + 6,
    head: [['Indicateur', 'Signification simple', 'Zone de référence']],
    body: [
      ['DIR (Disparate Impact Ratio)', 'Ratio des taux de sélection positive entre groupe comparé et groupe de référence.', '0.80 à 1.25 (règle des 80 %)'],
      ['EOD (Equal Opportunity Diff)', 'Différence de sensibilité (taux de vrais positifs) sur les cas réellement positifs.', 'Idéalement entre -10 % et +10 %'],
      ['SPD (Statistical Parity Diff)', 'Écart absolu entre les taux de décisions positives des deux groupes.', 'Le plus proche possible de 0 %'],
      ['AOD (Average Odds Diff)', 'Moyenne des écarts de taux de faux positifs et de vrais positifs.', 'Idéalement inférieur à 10 %']
    ],
    styles: { fontSize: 8.2, cellPadding: 3 },
    headStyles: { fillColor: [15, 23, 42], textColor: 255 }
  });

  const y3 = (doc as any).lastAutoTable?.finalY || 180;
  autoTable(doc, {
    startY: y3 + 6,
    head: [['Colonnes recommandées (CSV / Excel)', 'Format accepté', 'Obligatoire ?']],
    body: [
      ['id', 'Texte ou nombre (ex. D-001)', 'Optionnel'],
      ['groupe', 'Au moins 2 valeurs distinctes (ex. Homme / Femme)', 'Oui'],
      ['score', 'Nombre entre 0 et 1 (ou pourcentage entre 0 et 100)', 'Oui'],
      ['verite_reelle', '1 / 0, Oui / Non, True / False', 'Oui'],
      ['axe_secondaire', 'Texte (ex. tranche d\'âge, service, région)', 'Optionnel (Matrice 2D)'],
      ['autres colonnes numériques', 'Tout indicateur numérique supplémentaire', 'Optionnel (Corrélation Pearson)']
    ],
    styles: { fontSize: 8, cellPadding: 2.8 },
    headStyles: { fillColor: [5, 150, 105], textColor: 255 }
  });

  addDisclaimerFooter(doc);
  doc.save('AETHOS-Med_Guide_Utilisateur.pdf');
}

export function downloadCommercialBrochurePdf() {
  const doc = new jsPDF();
  addPdfHeader(
    doc,
    'Brochure Commerciale & Fiche Produit',
    'Plateforme clé en main d\'audit d\'impartialité et de gouvernance éthique — Zéro donnée fictive',
    'BROCHURE-2026'
  );

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(30, 41, 59);
  const pitch = doc.splitTextToSize(
    'AETHOS-Med aide les équipes IA, comités d\'éthique, chercheurs et établissements à auditer leurs propres jeux de données (CSV, Excel .xlsx, JSON ou saisie manuelle) en 3 étapes simples, avec traitement 100 % local dans le navigateur (confidentialité RGPD et zéro coût serveur sur vos données).',
    180
  );
  doc.text(pitch, 14, 53);

  autoTable(doc, {
    startY: 70,
    head: [['Fonctionnalité', 'Bénéfice concret']],
    body: [
      ['Parcours guidé en 3 étapes', 'Prise en main immédiate sans formation : Données → Analyse → Exports.'],
      ['100 % local navigateur', 'Aucune donnée sensible envoyée vers un serveur externe.'],
      ['Import CSV / Excel / JSON + Manuel', 'Compatible avec tous vos fichiers existants et saisie ligne par ligne.'],
      ['Moteur statistique complet', 'DIR, EOD, SPD, AOD, matrices de confusion, matrice 2D et comparateur v1 vs v2.'],
      ['Exports professionnels en 1 clic', 'Rapports PDF, Model Card EU AI Act / AMM (PDF & JSON), Notice et Dossier .ZIP.'],
      ['Outils complémentaires intégrés', 'Auditeur IA Gemini sécurisé, Manuel d\'éthique AMM, veille PubMed / Europe PMC.'],
      ['Boutique sans frais fixes', 'Compatible Gumroad, Payhip, Lemon Squeezy, Shopify Starter ou devis B2B direct.']
    ],
    styles: { fontSize: 8.3, cellPadding: 3 },
    headStyles: { fillColor: [15, 23, 42], textColor: 255 },
    columnStyles: { 0: { cellWidth: 62, fontStyle: 'bold' } }
  });

  const y2 = (doc as any).lastAutoTable?.finalY || 145;
  autoTable(doc, {
    startY: y2 + 6,
    head: [['Offre', 'Tarif indicatif', 'Idéal pour']],
    body: [
      ...SAAS_PLANS.map((p) => [
        p.name,
        p.monthlyPriceEur === 0 ? 'Gratuit (0 €)' : `${p.monthlyPriceEur} € HT / mois (${p.annualMonthlyPriceEur} € annuel)`,
        p.audience
      ]),
      ['Licence Source / Cession complète', WHITE_LABEL_OFFER.indicativePrice, 'Agences, éditeurs SaaS, acheteurs clé en main']
    ],
    styles: { fontSize: 8.2, cellPadding: 3 },
    headStyles: { fillColor: [29, 78, 216], textColor: 255 }
  });

  const y3 = (doc as any).lastAutoTable?.finalY || 205;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(15, 23, 42);
  doc.text('Contact & Éditeur', 14, y3 + 10);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(71, 85, 105);
  doc.text(`${COMMERCIAL_SELLER_INFO.brandName} — ${COMMERCIAL_SELLER_INFO.legalEntityName}`, 14, y3 + 16);
  doc.text(`Contact : ${COMMERCIAL_SELLER_INFO.contactEmail}  |  Hébergement : ${COMMERCIAL_SELLER_INFO.hostingProvider}`, 14, y3 + 22);

  addDisclaimerFooter(doc);
  doc.save('AETHOS-Med_Brochure_Commerciale.pdf');
}

export function downloadLicenseTemplatePdf() {
  const doc = new jsPDF();
  addPdfHeader(
    doc,
    'Modèle de Contrat de Licence / Cession (À compléter)',
    'Document type à adapter et faire valider par votre conseil avant signature',
    'CONTRAT-MODELE'
  );

  autoTable(doc, {
    startY: 54,
    head: [['Clause', 'Contenu type à compléter']],
    body: [
      [
        '1. Parties',
        `Le Cédant / Concédant : ${COMMERCIAL_SELLER_INFO.legalEntityName} (${COMMERCIAL_SELLER_INFO.siret}), sis ${COMMERCIAL_SELLER_INFO.headquarters}, email : ${COMMERCIAL_SELLER_INFO.contactEmail}.\nLe Client / Cessionnaire : [Raison sociale, SIREN/SIRET, Adresse, Représentant légal].`
      ],
      [
        '2. Objet',
        'Octroi d\'une [licence d\'exploitation commerciale non exclusive / cession complète des droits d\'exploitation] portant sur la plateforme logicielle AETHOS-Med (code source React 19 / TypeScript / Express, règles Firestore, documentation README, DEPLOYMENT et SELLER_KIT).'
      ],
      [
        '3. Périmètre & livrables',
        'Archive ZIP propre du code source (hors clés API secrètes), fichier .env.example, scripts de build et guides techniques. Les clés tierces (Firebase, Gemini, Stripe) sont configurées par l\'acquéreur sous son propre compte.'
      ],
      [
        '4. Prix & paiement',
        'Montant convenu : [_______] € HT (TVA : [applicable / art. 293 B CGI]). Modalités : [paiement comptant via boutique partenaire / virement à réception de facture].'
      ],
      [
        '5. Absence de qualification médicale',
        'Le Client reconnaît que AETHOS-Med est un outil de gouvernance statistique et d\'audit éthique et ne constitue ni un dispositif médical certifié (MDR/FDA), ni une validation clinique.'
      ],
      [
        '6. Garantie & support',
        'Fourni en l\'état (« as is ») après vérification fonctionnelle à la livraison. Support de prise en main inclus : [ex. 14 jours par email — à préciser].'
      ],
      [
        '7. Droit applicable',
        'Droit applicable : [France / autre juridiction]. En cas de litige, recherche préalable d\'une solution amiable avant saisine du tribunal compétent de [Ville].'
      ]
    ],
    styles: { fontSize: 8.1, cellPadding: 3 },
    headStyles: { fillColor: [15, 23, 42], textColor: 255 },
    columnStyles: { 0: { cellWidth: 46, fontStyle: 'bold' } }
  });

  const y2 = (doc as any).lastAutoTable?.finalY || 205;
  if (y2 < 245) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(15, 23, 42);
    doc.text('Fait à _________________________, le ____ / ____ / 20____', 14, y2 + 12);
    doc.text('Signature du Cédant / Concédant :', 14, y2 + 24);
    doc.text('Signature du Client / Cessionnaire :', 112, y2 + 24);
    doc.setDrawColor(148, 163, 184);
    doc.line(14, y2 + 38, 88, y2 + 38);
    doc.line(112, y2 + 38, 186, y2 + 38);
  }

  addDisclaimerFooter(doc);
  doc.save('AETHOS-Med_Modele_Contrat_Licence.pdf');
}
