import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import {
  ClinicalPatient,
  CustomDatasetReport,
  GeminiAuditResult,
  ModelFairnessReport
} from '../types/ethics';
import { CLINICAL_MODELS } from '../data/clinicalModels';

const DISCLAIMER_TEXT =
  "AVERTISSEMENT : Ce document est issu d'un outil expérimental d'audit statistique et de gouvernance éthique (AETHOS-Med). Il ne constitue en aucun cas une validation médicale, une certification réglementaire (CE/MDR/FDA), ni un avis diagnostique ou thérapeutique. La responsabilité clinique souveraine demeure exclusivement humaine (Manuel AMM).";

function addPdfHeader(doc: jsPDF, title: string, subtitle: string, auditRef: string) {
  const pageWidth = doc.internal.pageSize.getWidth();

  doc.setFillColor(15, 23, 42); // Slate 900
  doc.rect(0, 0, pageWidth, 28, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text('AETHOS-Med', 14, 12);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(148, 163, 184);
  doc.text("Observatoire d'Éthique Algorithmique & Impartialité Clinique", 14, 18);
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
    doc.setFillColor(254, 243, 199); // Amber 100
    doc.setDrawColor(245, 158, 11);
    doc.rect(14, pageHeight - 26, pageWidth - 28, 16, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7);
    doc.setTextColor(120, 53, 15);
    const wrapped = doc.splitTextToSize(DISCLAIMER_TEXT, pageWidth - 34);
    doc.text(wrapped, 17, pageHeight - 21);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(100, 116, 139);
    doc.text(`AETHOS-Med — Manuel AMM (3e Éd.) & OMS  |  Page ${i} / ${pageCount}`, 14, pageHeight - 5);
  }
}

export function downloadFairnessAuditPdf(
  report: ModelFairnessReport,
  auditRef: string,
  isMitigated: boolean
) {
  const doc = new jsPDF();
  const descriptor = CLINICAL_MODELS[report.modelId];

  addPdfHeader(
    doc,
    "Rapport d'Audit d'Impartialité Algorithmique",
    `Système évalué : ${descriptor.name} (${descriptor.riskClass})`,
    auditRef
  );

  doc.setFontSize(9);
  doc.setTextColor(30, 41, 59);
  const specLines = doc.splitTextToSize(
    `Domaine : ${descriptor.category}\nAttribut protégé audité : ${descriptor.protectedGroup.label} — ${descriptor.protectedGroup.rationale}\nSeuil décisionnel actif : ${report.threshold.toFixed(2)} | Régime inspecté : ${isMitigated ? 'Modèle Débiaisé' : 'Modèle Historique Brut'} | Taille de cohorte : ${report.totalPatients} cas synthétiques.`,
    180
  );
  doc.text(specLines, 14, 52);

  autoTable(doc, {
    startY: 74,
    head: [['Métrique Mathématique', 'Modèle Brut', 'Modèle Débiaisé', 'Cible Déontologique / AMM']],
    body: [
      [
        'Disparate Impact Ratio (DIR)',
        report.unmitigated.disparateImpactRatio.toFixed(3),
        report.mitigated.disparateImpactRatio.toFixed(3),
        '0.80 à 1.25 (Règle des 80%)'
      ],
      [
        'Equal Opportunity Diff (EOD)',
        `${(report.unmitigated.equalOpportunityDiff * 100).toFixed(1)}%`,
        `${(report.mitigated.equalOpportunityDiff * 100).toFixed(1)}%`,
        '< ±10.0% (Égalité de sensibilité)'
      ],
      [
        'Statistical Parity Diff (SPD)',
        `${(report.unmitigated.statisticalParityDiff * 100).toFixed(1)}%`,
        `${(report.mitigated.statisticalParityDiff * 100).toFixed(1)}%`,
        'Proche de 0.0%'
      ],
      [
        'Average Odds Difference (AOD)',
        `${(report.unmitigated.averageOddsDiff * 100).toFixed(1)}%`,
        `${(report.mitigated.averageOddsDiff * 100).toFixed(1)}%`,
        '< 10.0%'
      ],
      [
        'Exactitude Globale',
        `${(report.unmitigated.overallAccuracy * 100).toFixed(1)}%`,
        `${(report.mitigated.overallAccuracy * 100).toFixed(1)}%`,
        'Primum non nocere (> 70%)'
      ]
    ],
    styles: { fontSize: 8.5, cellPadding: 3 },
    headStyles: { fillColor: [29, 78, 216], textColor: 255 }
  });

  const afterTable1 = (doc as any).lastAutoTable?.finalY || 130;
  const active = isMitigated ? report.mitigated : report.unmitigated;

  autoTable(doc, {
    startY: afterTable1 + 8,
    head: [['Sous-groupe', 'Effectif (n)', 'Sélection +', 'Sensibilité (TPR)', 'Faux Négatifs (FNR)', 'Précision (PPV)']],
    body: [
      [
        `Référence : ${active.privilegedMetrics.groupName}`,
        String(active.privilegedMetrics.count),
        `${(active.privilegedMetrics.positiveRate * 100).toFixed(1)}%`,
        `${(active.privilegedMetrics.truePositiveRate * 100).toFixed(1)}%`,
        `${(active.privilegedMetrics.falseNegativeRate * 100).toFixed(1)}%`,
        `${(active.privilegedMetrics.positivePredictiveValue * 100).toFixed(1)}%`
      ],
      [
        `Protégé : ${active.unprivilegedMetrics.groupName}`,
        String(active.unprivilegedMetrics.count),
        `${(active.unprivilegedMetrics.positiveRate * 100).toFixed(1)}%`,
        `${(active.unprivilegedMetrics.truePositiveRate * 100).toFixed(1)}%`,
        `${(active.unprivilegedMetrics.falseNegativeRate * 100).toFixed(1)}%`,
        `${(active.unprivilegedMetrics.positivePredictiveValue * 100).toFixed(1)}%`
      ]
    ],
    styles: { fontSize: 8.5, cellPadding: 3 },
    headStyles: { fillColor: [15, 23, 42], textColor: 255 }
  });

  const afterTable2 = (doc as any).lastAutoTable?.finalY || 180;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(15, 23, 42);
  doc.text('Synthèse Déontologique (Référentiel AMM) :', 14, afterTable2 + 10);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(51, 65, 85);
  const dilemmaWrapped = doc.splitTextToSize(
    `${descriptor.ethicalDilemmaSummary} Référence : ${descriptor.ammChapterLink}.`,
    180
  );
  doc.text(dilemmaWrapped, 14, afterTable2 + 16);

  addDisclaimerFooter(doc);
  doc.save(`AETHOS-Med_Audit_${report.modelId}_${auditRef}.pdf`);
}

export function downloadCustomDatasetPdf(report: CustomDatasetReport, auditRef: string) {
  const doc = new jsPDF();
  addPdfHeader(
    doc,
    "Rapport d'Audit sur Jeu de Données Externe",
    `Fichier analysé : ${report.datasetName} (${report.validRows} lignes valides / ${report.totalRows})`,
    auditRef
  );

  autoTable(doc, {
    startY: 54,
    head: [['Indicateur d\'Impartialité', 'Valeur Calculée', 'Interprétation']],
    body: [
      ['Disparate Impact Ratio (DIR)', report.disparateImpactRatio.toFixed(3), 'Cible réglementaire : 0.80 – 1.25'],
      ['Equal Opportunity Diff (EOD)', `${(report.equalOpportunityDiff * 100).toFixed(1)}%`, 'Écart de sensibilité (TPR) entre groupes'],
      ['Statistical Parity Diff (SPD)', `${(report.statisticalParityDiff * 100).toFixed(1)}%`, 'Écart brut de taux de décision positive'],
      ['Average Odds Diff (AOD)', `${(report.averageOddsDiff * 100).toFixed(1)}%`, 'Moyenne |ΔFPR| et |ΔTPR|'],
      ['Exactitude Globale', `${(report.overallAccuracy * 100).toFixed(1)}%`, `Seuil appliqué : ${report.threshold.toFixed(2)}`],
      ['Statut Statistique', report.status, `Attribut protégé : ${report.protectedColumn}`]
    ],
    styles: { fontSize: 8.5, cellPadding: 3 },
    headStyles: { fillColor: [13, 148, 136], textColor: 255 }
  });

  const y2 = (doc as any).lastAutoTable?.finalY || 130;
  autoTable(doc, {
    startY: y2 + 8,
    head: [['Groupe', 'n', 'Sélection +', 'TPR', 'FNR', 'TP / FP / TN / FN']],
    body: [
      [
        report.privilegedMetrics.groupName,
        String(report.privilegedMetrics.count),
        `${(report.privilegedMetrics.positiveRate * 100).toFixed(1)}%`,
        `${(report.privilegedMetrics.truePositiveRate * 100).toFixed(1)}%`,
        `${(report.privilegedMetrics.falseNegativeRate * 100).toFixed(1)}%`,
        `${report.privilegedMetrics.confusion.tp} / ${report.privilegedMetrics.confusion.fp} / ${report.privilegedMetrics.confusion.tn} / ${report.privilegedMetrics.confusion.fn}`
      ],
      [
        report.unprivilegedMetrics.groupName,
        String(report.unprivilegedMetrics.count),
        `${(report.unprivilegedMetrics.positiveRate * 100).toFixed(1)}%`,
        `${(report.unprivilegedMetrics.truePositiveRate * 100).toFixed(1)}%`,
        `${(report.unprivilegedMetrics.falseNegativeRate * 100).toFixed(1)}%`,
        `${report.unprivilegedMetrics.confusion.tp} / ${report.unprivilegedMetrics.confusion.fp} / ${report.unprivilegedMetrics.confusion.tn} / ${report.unprivilegedMetrics.confusion.fn}`
      ]
    ],
    styles: { fontSize: 8.5, cellPadding: 3 },
    headStyles: { fillColor: [15, 23, 42], textColor: 255 }
  });

  addDisclaimerFooter(doc);
  doc.save(`AETHOS-Med_Dataset_Audit_${auditRef}.pdf`);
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
    `Algorithme : ${modelTitle} (${modelDomain})`,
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

export function downloadPatientNoticePdf(modelName: string, patient: ClinicalPatient) {
  const doc = new jsPDF();
  addPdfHeader(
    doc,
    'Notice d\'Information & Transparence Patient (XAI)',
    `Dossier : ${patient.id}  |  Outil : ${modelName}`,
    `NOTICE-${patient.id}`
  );

  const sections = [
    [
      '1. Rôle purement indicatif de l\'outil numérique',
      `Le système « ${modelName} » a été utilisé à titre strictement consultatif pour analyser des paramètres cliniques objectifs. Il ne prend aucune décision médicale autonome.`
    ],
    [
      '2. Responsabilité médicale humaine souveraine',
      'Conformément à la Déclaration de Genève de l\'Association Médicale Mondiale (AMM), le médecin en charge conserve l\'entière souveraineté et la pleine responsabilité de votre prise en charge.'
    ],
    [
      '3. Principaux facteurs cliniques examinés',
      `Motif : ${patient.primaryCondition} | Score de gravité : ${patient.vitalScore} | Comorbidités : ${patient.comorbidityIndex} | Biomarqueur principal : ${patient.biomarker1}. Les variables protégées (âge isolé, origine, situation sociale) doivent être neutralisées par contrôle humain.`
    ],
    [
      '4. Vos droits inaliénables (Manuel AMM, p. 43-47)',
      '• Droit à une information loyale et intelligible.\n• Droit de solliciter un second avis médical humain (p. 93).\n• Droit de refuser l\'assistance algorithmique sans aucun préjudice sur la qualité de vos soins.'
    ]
  ];

  autoTable(doc, {
    startY: 54,
    head: [['Rubrique Déontologique', 'Information au Patient']],
    body: sections,
    styles: { fontSize: 9, cellPadding: 4 },
    headStyles: { fillColor: [29, 78, 216], textColor: 255 },
    columnStyles: { 0: { cellWidth: 55, fontStyle: 'bold' } }
  });

  addDisclaimerFooter(doc);
  doc.save(`Notice_Patient_${patient.id}.pdf`);
}

export function downloadModelCardPdf(
  report: ModelFairnessReport,
  auditRef: string,
  isMitigated: boolean
) {
  const doc = new jsPDF();
  const descriptor = CLINICAL_MODELS[report.modelId];
  const active = isMitigated ? report.mitigated : report.unmitigated;

  addPdfHeader(
    doc,
    'Model Card — Fiche de Transparence Algorithmique (EU AI Act / AMM)',
    `Système : ${descriptor.name}  |  Classe de risque : ${descriptor.riskClass}`,
    `MC-${auditRef}`
  );

  autoTable(doc, {
    startY: 54,
    head: [['Section Model Card', 'Détails & Périmètre Documenté']],
    body: [
      ['1. Usage prévu', `${descriptor.description} (Domaine : ${descriptor.category}).`],
      ['2. Usages hors périmètre', 'Décision clinique autonome, diagnostic sans supervision humaine, déploiement sur population non évaluée.'],
      ['3. Variables d\'entrée types', descriptor.defaultVariables],
      ['4. Doctrine d\'allocation', `${descriptor.defaultDoctrine} — ${descriptor.ammChapterLink}.`],
      ['5. Attribut protégé audité', `${descriptor.protectedGroup.label} (${descriptor.protectedGroup.privilegedValue} vs ${descriptor.protectedGroup.unprivilegedValue}). ${descriptor.protectedGroup.rationale}`],
      ['6. Cohorte & Seuil actif', `${report.totalPatients} dossiers synthétiques · Seuil décisionnel : ${report.threshold.toFixed(2)} · Régime affiché : ${isMitigated ? 'Débiaisé (Mitigé)' : 'Historique Brut'}.`],
      ['7. Risque éthique identifié', descriptor.ethicalDilemmaSummary]
    ],
    styles: { fontSize: 8.2, cellPadding: 3 },
    headStyles: { fillColor: [15, 23, 42], textColor: 255 },
    columnStyles: { 0: { cellWidth: 48, fontStyle: 'bold' } }
  });

  const y2 = (doc as any).lastAutoTable?.finalY || 140;
  autoTable(doc, {
    startY: y2 + 6,
    head: [['Métrique d\'Équité', 'Modèle Brut', 'Modèle Débiaisé', 'Statut Actif']],
    body: [
      ['Disparate Impact Ratio (DIR)', report.unmitigated.disparateImpactRatio.toFixed(3), report.mitigated.disparateImpactRatio.toFixed(3), active.status],
      ['Equal Opportunity Diff (EOD)', `${(report.unmitigated.equalOpportunityDiff * 100).toFixed(1)}%`, `${(report.mitigated.equalOpportunityDiff * 100).toFixed(1)}%`, 'Cible < ±10%'],
      ['Statistical Parity Diff (SPD)', `${(report.unmitigated.statisticalParityDiff * 100).toFixed(1)}%`, `${(report.mitigated.statisticalParityDiff * 100).toFixed(1)}%`, 'Proche de 0%'],
      ['Average Odds Diff (AOD)', `${(report.unmitigated.averageOddsDiff * 100).toFixed(1)}%`, `${(report.mitigated.averageOddsDiff * 100).toFixed(1)}%`, 'Cible < 10%'],
      ['Faux Négatifs Groupe Protégé', `${(report.unmitigated.unprivilegedMetrics.falseNegativeRate * 100).toFixed(1)}%`, `${(report.mitigated.unprivilegedMetrics.falseNegativeRate * 100).toFixed(1)}%`, 'Sous-détection'],
      ['Exactitude Globale', `${(report.unmitigated.overallAccuracy * 100).toFixed(1)}%`, `${(report.mitigated.overallAccuracy * 100).toFixed(1)}%`, `VP/FP/VN/FN calculés`]
    ],
    styles: { fontSize: 8.2, cellPadding: 3 },
    headStyles: { fillColor: [29, 78, 216], textColor: 255 }
  });

  const y3 = (doc as any).lastAutoTable?.finalY || 210;
  autoTable(doc, {
    startY: y3 + 6,
    head: [['Obligation de Gouvernance', 'Mesure associée dans AETHOS-Med']],
    body: [
      ['Supervision Humaine (Art. 14 EU AI Act / Genève)', 'Décision souveraine réservée au médecin ; mécanisme de dérogation documenté.'],
      ['Information Patient (Manuel AMM p. 43–47)', 'Notice patient exportable en PDF avec droit de refus et de second avis.'],
      ['Surveillance Post-Déploiement', 'Audit périodique CSV/JSON local sans transfert de données de santé.']
    ],
    styles: { fontSize: 8, cellPadding: 2.8 },
    headStyles: { fillColor: [5, 150, 105], textColor: 255 }
  });

  addDisclaimerFooter(doc);
  doc.save(`AETHOS-Med_ModelCard_${report.modelId}_${auditRef}.pdf`);
}

export function downloadModelCardJson(
  report: ModelFairnessReport,
  auditRef: string
) {
  const descriptor = CLINICAL_MODELS[report.modelId];
  const payload = {
    schema: 'AETHOS-Med-ModelCard-v1',
    auditRef,
    generatedAt: new Date().toISOString(),
    disclaimer: DISCLAIMER_TEXT,
    model: {
      id: descriptor.id,
      name: descriptor.name,
      category: descriptor.category,
      riskClass: descriptor.riskClass,
      description: descriptor.description,
      inputVariables: descriptor.defaultVariables,
      allocationDoctrine: descriptor.defaultDoctrine,
      ammReference: descriptor.ammChapterLink,
      protectedGroup: descriptor.protectedGroup
    },
    evaluation: {
      datasetType: 'synthetic-reference-cohort',
      sampleSize: report.totalPatients,
      threshold: report.threshold,
      unmitigated: report.unmitigated,
      mitigated: report.mitigated
    },
    governance: {
      humanOversightRequired: true,
      outOfScopeUses: [
        'Décision clinique autonome',
        'Validation réglementaire DM/SaMD sans étude clinique indépendante'
      ]
    }
  };

  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `AETHOS-Med_ModelCard_${report.modelId}_${auditRef}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

