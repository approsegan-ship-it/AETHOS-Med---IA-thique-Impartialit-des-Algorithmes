/**
 * Types pour la plateforme d'audit d'IA Éthique AETHOS-Med
 * Architecture 100 % données réelles saisies ou importées par l'utilisateur.
 * Fondé sur le Manuel d'Éthique Médicale de l'Association Médicale Mondiale (AMM).
 */

export type AllocationDoctrine = 'libertarian' | 'utilitarian' | 'egalitarian' | 'restorative';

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
  truePositiveRate: number; // Sensibilité (TPR)
  falsePositiveRate: number; // Taux de faux positifs (FPR)
  falseNegativeRate: number; // Taux de faux négatifs (FNR)
  positivePredictiveValue: number; // Précision (PPV)
  accuracy: number;
  meanScore: number;
  confusion: ConfusionMatrixCounts;
}

export interface CustomDatasetRow {
  [key: string]: string | number | boolean;
}

export interface DatasetMeta {
  name: string;
  domain: string;
  description: string;
  doctrine: string;
  sourceFileName: string;
  updatedAt: string;
}

export interface CustomDatasetMapping {
  idColumn: string;
  scoreColumn: string;
  groundTruthColumn: string;
  protectedColumn: string;
  privilegedValue: string;
  secondaryGroupColumn: string;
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
  overallMeanScore: number;
  overallPositiveRate: number;
  disparateImpactRatio: number;
  statisticalParityDiff: number;
  equalOpportunityDiff: number;
  averageOddsDiff: number;
  privilegedMetrics: GroupFairnessMetrics;
  unprivilegedMetrics: GroupFairnessMetrics;
  status: 'BIAIS_CRITIQUE' | 'BIAIS_MODERE' | 'EQUITABLE' | 'INCOMPLET';
}

export interface ThresholdTradeoffPoint {
  threshold: number;
  accuracy: number;
  disparateImpactRatio: number;
  equalOpportunityDiff: number;
}

export interface IntersectionalCell {
  rowLabel: string;
  colLabel: string;
  count: number;
  positiveRate: number;
  truePositiveRate: number;
  falseNegativeRate: number;
  accuracy: number;
  ratioVsBest: number;
}

export interface IntersectionalMatrix {
  rowAxisLabel: string;
  colAxisLabel: string;
  rowLabels: string[];
  colLabels: string[];
  cells: IntersectionalCell[];
  maxGapPositiveRate: number;
  mostDisadvantaged: IntersectionalCell | null;
}

export interface NumericColumnCorrelation {
  column: string;
  correlationWithScore: number; // Pearson -1..+1
  meanWhenPositive: number;
  meanWhenNegative: number;
  globalMean: number;
  sampleSize: number;
}

export interface ParsedAuditRow {
  rowIndex: number;
  id: string;
  group: string;
  secondaryGroup: string;
  isPrivileged: boolean;
  score: number;
  truth: boolean;
  decision: boolean;
  classification: 'VP' | 'FP' | 'VN' | 'FN';
  raw: CustomDatasetRow;
}

export interface RowStatisticalExplanation {
  parsed: ParsedAuditRow;
  distanceToThreshold: number;
  percentile: number; // 0..100
  cohortMeanScore: number;
  groupMeanScore: number;
  deltaVsCohortMean: number;
  deltaVsGroupMean: number;
  numericDetails: Array<{
    column: string;
    value: number;
    cohortMean: number;
    deltaVsMean: number;
    correlationWithScore: number;
  }>;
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
