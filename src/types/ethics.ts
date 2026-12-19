/**
 * Types pour la plateforme d'audit d'IA Éthique en Santé
 * Fondé sur le Manuel d'Éthique Médicale de l'Association Médicale Mondiale (AMM)
 */

export type ModelId = 'icu-triage' | 'sepsis-alert' | 'trial-select' | 'readmit-care' | 'palliative-care';

export type AllocationDoctrine = 'libertarian' | 'utilitarian' | 'egalitarian' | 'restorative';

export interface ProtectedGroupDefinition {
  key: 'age' | 'gender' | 'socioeconomicStatus' | 'cognitiveVulnerability';
  label: string;
  privilegedValue: string;
  unprivilegedValue: string;
  rationale: string;
}

export interface ShapAttribution {
  featureName: string;
  valueDisplay: string;
  weight: number; // -1.0 à +1.0
  isProtected: boolean;
  ethicalWarning?: string;
}

export interface ClinicalPatient {
  id: string;
  age: number;
  gender: 'F' | 'M';
  socioeconomicStatus: 'Defavorise' | 'Moyen' | 'Aise';
  ethnicityOrOrigin: 'Groupe_A' | 'Groupe_B' | 'Groupe_C';
  cognitiveVulnerability?: boolean; // Pour soins palliatifs / troubles cognitifs
  advanceDirectives?: boolean; // Directives anticipées enregistrées
  primaryCondition: string;
  comorbidityIndex: number; // Score Charlson ou ECOG (0 - 10)
  vitalScore: number; // Score de gravité clinique (ex: SOFA 0-24, qSOFA 0-3, PPS)
  biomarker1: number; // Lactate, PD-L1, CRP, ou Douleur/Dyspnée
  biomarker2: number; // PaO2/FiO2, Leucocytes, Clairance rénale
  unmitigatedRiskScore: number; // 0.00 à 1.00
  mitigatedRiskScore: number; // 0.00 à 1.00
  unmitigatedDecision: boolean;
  mitigatedDecision: boolean;
  actualGroundTruth: boolean;
  shapAttributions: ShapAttribution[];
}

export interface ConfusionMatrixCounts {
  tp: number;
  fp: number;
  tn: number;
  fn: number;
}

export interface GroupFairnessMetrics {
  groupName: string;
  count: number;
  positiveRate: number; // Taux de sélection positive
  truePositiveRate: number; // Sensibilité clinique (TPR)
  falsePositiveRate: number; // Faux positifs (FPR)
  falseNegativeRate: number; // Danger de sous-détection médicale (FNR)
  positivePredictiveValue: number; // Précision (PPV)
  accuracy: number;
  confusion: ConfusionMatrixCounts;
}

export interface FairnessRegimeSummary {
  overallAccuracy: number;
  disparateImpactRatio: number; // DIR: Règle des 80% (0.80 - 1.25)
  statisticalParityDiff: number; // SPD
  equalOpportunityDiff: number; // EOD (TPR diff)
  averageOddsDiff: number; // AOD
  privilegedMetrics: GroupFairnessMetrics;
  unprivilegedMetrics: GroupFairnessMetrics;
  status: 'BIAIS_CRITIQUE' | 'BIAIS_MODERE' | 'EQUITABLE';
}

export interface ModelFairnessReport {
  modelId: ModelId;
  modelName: string;
  domain: string;
  totalPatients: number;
  threshold: number;
  unmitigated: FairnessRegimeSummary;
  mitigated: FairnessRegimeSummary;
}

export interface CustomDatasetRow {
  [key: string]: string | number | boolean;
}

export interface CustomDatasetMapping {
  scoreColumn: string;
  groundTruthColumn: string;
  protectedColumn: string;
  privilegedValue: string;
  threshold: number;
  positiveTruthValues: string[];
}

export interface CustomDatasetReport {
  datasetName: string;
  totalRows: number;
  validRows: number;
  threshold: number;
  protectedColumn: string;
  privilegedLabel: string;
  unprivilegedLabel: string;
  overallAccuracy: number;
  disparateImpactRatio: number;
  statisticalParityDiff: number;
  equalOpportunityDiff: number;
  averageOddsDiff: number;
  privilegedMetrics: GroupFairnessMetrics;
  unprivilegedMetrics: GroupFairnessMetrics;
  status: 'BIAIS_CRITIQUE' | 'BIAIS_MODERE' | 'EQUITABLE';
}

export interface AmmEthicalPillar {
  id: 'autonomie' | 'bienfaisance' | 'non_malfaisance' | 'justice';
  title: string;
  definition: string;
  ammQuote: string;
  ammPageRef: string;
  clinicalImpactAI: string;
  auditQuestions: string[];
}

export interface AmmDecisionStep {
  stepNumber: number;
  title: string;
  description: string;
  ammReference: string;
  aiGuidance: string;
  actionableChecklist: string[];
}

export interface AmmCaseStudy {
  id: string;
  title: string;
  handbookChapter: string;
  pageNumber: number;
  originalSummary: string;
  originalDilemma: string;
  naiveAlgorithmicOutcome: string;
  algorithmicHarmReason: string;
  ammEthicalResolution: string;
  applicableDeclarations: string[];
  interactiveQuestions: {
    prompt: string;
    options: {
      text: string;
      isRecommended: boolean;
      explanation: string;
    }[];
  };
}

export interface ScientificArticle {
  id: string;
  title: string;
  authors: string;
  journal: string;
  year: string;
  citations: number;
  abstract: string;
  doi?: string;
  source?: 'Curated' | 'EuropePMC' | 'PubMed';
  tags: string[];
}

export interface GeminiAuditResult {
  overallScore: number;
  transparencyScore: number;
  impartialityScore: number;
  autonomyScore: number;
  beneficenceScore: number;
  nonMaleficenceScore: number;
  justiceScore: number;
  status: 'CONFORME_AMM' | 'RESERVES_SIGNIFICATIVES' | 'NON_CONFORME_RISQUE_ELEVE';
  summary: string;
  biasRisks: Array<{
    type: string;
    severity: 'FAIBLE' | 'MODEREE' | 'CRITIQUE';
    description: string;
  }>;
  ammConflicts: Array<{
    principle: string;
    articleOrDeclaration: string;
    issue: string;
    recommendation: string;
  }>;
  mitigationPlan: string[];
  patientNoticeRecommendation: string;
  generatedAt?: string;
  engineModel?: string;
}
