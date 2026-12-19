import {
  ClinicalPatient,
  CustomDatasetMapping,
  CustomDatasetReport,
  CustomDatasetRow,
  GroupFairnessMetrics,
  ModelFairnessReport,
  ModelId
} from '../types/ethics';
import { CLINICAL_MODELS } from '../data/clinicalModels';

export function isPatientPrivileged(patient: ClinicalPatient, modelId: ModelId): boolean {
  const key = CLINICAL_MODELS[modelId].protectedGroup.key;
  if (key === 'age') return patient.age < 68;
  if (key === 'gender') return patient.gender === 'M';
  if (key === 'cognitiveVulnerability') return !patient.cognitiveVulnerability;
  return patient.socioeconomicStatus !== 'Defavorise';
}

export function computeGroupMetrics(
  patients: ClinicalPatient[],
  groupName: string,
  isMitigated: boolean,
  threshold: number
): GroupFairnessMetrics {
  const count = patients.length;
  if (count === 0) {
    return {
      groupName,
      count: 0,
      positiveRate: 0,
      truePositiveRate: 0,
      falsePositiveRate: 0,
      falseNegativeRate: 0,
      positivePredictiveValue: 0,
      accuracy: 0,
      confusion: { tp: 0, fp: 0, tn: 0, fn: 0 }
    };
  }

  let tp = 0;
  let fp = 0;
  let tn = 0;
  let fn = 0;
  let selectedCount = 0;

  for (const patient of patients) {
    const score = isMitigated ? patient.mitigatedRiskScore : patient.unmitigatedRiskScore;
    const decision = score >= threshold;
    const actual = patient.actualGroundTruth;

    if (decision) selectedCount++;

    if (decision && actual) tp++;
    else if (decision && !actual) fp++;
    else if (!decision && !actual) tn++;
    else fn++;
  }

  const positiveRate = selectedCount / count;
  const truePositiveRate = tp + fn > 0 ? tp / (tp + fn) : 0;
  const falsePositiveRate = fp + tn > 0 ? fp / (fp + tn) : 0;
  const falseNegativeRate = tp + fn > 0 ? fn / (tp + fn) : 0;
  const positivePredictiveValue = tp + fp > 0 ? tp / (tp + fp) : 0;
  const accuracy = (tp + tn) / count;

  return {
    groupName,
    count,
    positiveRate: Math.round(positiveRate * 1000) / 1000,
    truePositiveRate: Math.round(truePositiveRate * 1000) / 1000,
    falsePositiveRate: Math.round(falsePositiveRate * 1000) / 1000,
    falseNegativeRate: Math.round(falseNegativeRate * 1000) / 1000,
    positivePredictiveValue: Math.round(positivePredictiveValue * 1000) / 1000,
    accuracy: Math.round(accuracy * 1000) / 1000,
    confusion: { tp, fp, tn, fn }
  };
}

function classifyFairnessStatus(
  dir: number,
  eod: number
): 'BIAIS_CRITIQUE' | 'BIAIS_MODERE' | 'EQUITABLE' {
  if (dir < 0.65 || dir > 1.54 || Math.abs(eod) > 0.20) {
    return 'BIAIS_CRITIQUE';
  }
  if (dir < 0.80 || dir > 1.25 || Math.abs(eod) > 0.10) {
    return 'BIAIS_MODERE';
  }
  return 'EQUITABLE';
}

export function computeModelReport(
  modelId: ModelId,
  threshold = 0.50
): ModelFairnessReport {
  const descriptor = CLINICAL_MODELS[modelId];
  const patients = descriptor.samplePatients;

  const privPatients = patients.filter((p) => isPatientPrivileged(p, modelId));
  const unprivPatients = patients.filter((p) => !isPatientPrivileged(p, modelId));

  const privUnmit = computeGroupMetrics(
    privPatients,
    descriptor.protectedGroup.privilegedValue,
    false,
    threshold
  );
  const unprivUnmit = computeGroupMetrics(
    unprivPatients,
    descriptor.protectedGroup.unprivilegedValue,
    false,
    threshold
  );

  const overallUnmitAccuracy =
    patients.length > 0
      ? patients.reduce((acc, p) => {
          const dec = p.unmitigatedRiskScore >= threshold;
          return acc + (dec === p.actualGroundTruth ? 1 : 0);
        }, 0) / patients.length
      : 0;

  const dirUnmit = privUnmit.positiveRate > 0 ? unprivUnmit.positiveRate / privUnmit.positiveRate : 1.0;
  const spdUnmit = privUnmit.positiveRate - unprivUnmit.positiveRate;
  const eodUnmit = privUnmit.truePositiveRate - unprivUnmit.truePositiveRate;
  const aodUnmit =
    0.5 * (Math.abs(privUnmit.falsePositiveRate - unprivUnmit.falsePositiveRate) + Math.abs(eodUnmit));

  const privMit = computeGroupMetrics(
    privPatients,
    descriptor.protectedGroup.privilegedValue,
    true,
    threshold
  );
  const unprivMit = computeGroupMetrics(
    unprivPatients,
    descriptor.protectedGroup.unprivilegedValue,
    true,
    threshold
  );

  const overallMitAccuracy =
    patients.length > 0
      ? patients.reduce((acc, p) => {
          const dec = p.mitigatedRiskScore >= threshold;
          return acc + (dec === p.actualGroundTruth ? 1 : 0);
        }, 0) / patients.length
      : 0;

  const dirMit = privMit.positiveRate > 0 ? unprivMit.positiveRate / privMit.positiveRate : 1.0;
  const spdMit = privMit.positiveRate - unprivMit.positiveRate;
  const eodMit = privMit.truePositiveRate - unprivMit.truePositiveRate;
  const aodMit =
    0.5 * (Math.abs(privMit.falsePositiveRate - unprivMit.falsePositiveRate) + Math.abs(eodMit));

  return {
    modelId,
    modelName: descriptor.name,
    domain: descriptor.category,
    totalPatients: patients.length,
    threshold,
    unmitigated: {
      overallAccuracy: Math.round(overallUnmitAccuracy * 1000) / 1000,
      disparateImpactRatio: Math.round(dirUnmit * 1000) / 1000,
      statisticalParityDiff: Math.round(spdUnmit * 1000) / 1000,
      equalOpportunityDiff: Math.round(eodUnmit * 1000) / 1000,
      averageOddsDiff: Math.round(aodUnmit * 1000) / 1000,
      privilegedMetrics: privUnmit,
      unprivilegedMetrics: unprivUnmit,
      status: classifyFairnessStatus(dirUnmit, eodUnmit)
    },
    mitigated: {
      overallAccuracy: Math.round(overallMitAccuracy * 1000) / 1000,
      disparateImpactRatio: Math.round(dirMit * 1000) / 1000,
      statisticalParityDiff: Math.round(spdMit * 1000) / 1000,
      equalOpportunityDiff: Math.round(eodMit * 1000) / 1000,
      averageOddsDiff: Math.round(aodMit * 1000) / 1000,
      privilegedMetrics: privMit,
      unprivilegedMetrics: unprivMit,
      status: classifyFairnessStatus(dirMit, eodMit)
    }
  };
}

export interface ThresholdTradeoffPoint {
  threshold: number;
  accuracy: number;
  disparateImpactRatio: number;
  equalOpportunityDiff: number;
}

export function computeThresholdTradeoffCurve(
  modelId: ModelId,
  isMitigated: boolean
): ThresholdTradeoffPoint[] {
  const points: ThresholdTradeoffPoint[] = [];
  for (let t = 0.20; t <= 0.805; t += 0.05) {
    const rounded = Math.round(t * 100) / 100;
    const report = computeModelReport(modelId, rounded);
    const m = isMitigated ? report.mitigated : report.unmitigated;
    points.push({
      threshold: rounded,
      accuracy: m.overallAccuracy,
      disparateImpactRatio: m.disparateImpactRatio,
      equalOpportunityDiff: m.equalOpportunityDiff
    });
  }
  return points;
}

export interface GlobalShapFeature {
  featureName: string;
  meanAbsWeight: number;
  meanSignedWeight: number;
  isProtected: boolean;
  flaggedCount: number;
}

export function computeGlobalShapImportance(modelId: ModelId): GlobalShapFeature[] {
  const patients = CLINICAL_MODELS[modelId].samplePatients;
  const map = new Map<
    string,
    { sumAbs: number; sumSigned: number; count: number; isProtected: boolean; flagged: number }
  >();

  for (const p of patients) {
    for (const attr of p.shapAttributions) {
      const entry = map.get(attr.featureName) || {
        sumAbs: 0,
        sumSigned: 0,
        count: 0,
        isProtected: attr.isProtected,
        flagged: 0
      };
      entry.sumAbs += Math.abs(attr.weight);
      entry.sumSigned += attr.weight;
      entry.count += 1;
      if (attr.ethicalWarning) entry.flagged += 1;
      map.set(attr.featureName, entry);
    }
  }

  return Array.from(map.entries())
    .map(([featureName, v]) => ({
      featureName,
      meanAbsWeight: Math.round((v.sumAbs / v.count) * 1000) / 1000,
      meanSignedWeight: Math.round((v.sumSigned / v.count) * 1000) / 1000,
      isProtected: v.isProtected,
      flaggedCount: v.flagged
    }))
    .sort((a, b) => b.meanAbsWeight - a.meanAbsWeight);
}

// Compute fairness on user-uploaded CSV/JSON dataset
export function computeCustomDatasetFairness(
  datasetName: string,
  rows: CustomDatasetRow[],
  mapping: CustomDatasetMapping
): CustomDatasetReport {
  const privRows: { score: number; truth: boolean }[] = [];
  const unprivRows: { score: number; truth: boolean }[] = [];
  const truthSet = new Set(mapping.positiveTruthValues.map((v) => v.trim().toLowerCase()));

  for (const row of rows) {
    const rawScore = row[mapping.scoreColumn];
    const rawTruth = row[mapping.groundTruthColumn];
    const rawGroup = row[mapping.protectedColumn];

    if (rawScore === undefined || rawTruth === undefined || rawGroup === undefined) continue;

    let score = typeof rawScore === 'number' ? rawScore : parseFloat(String(rawScore).replace(',', '.'));
    if (Number.isNaN(score)) {
      const lower = String(rawScore).trim().toLowerCase();
      if (lower === 'true' || lower === '1' || lower === 'oui' || lower === 'yes') score = 1;
      else if (lower === 'false' || lower === '0' || lower === 'non' || lower === 'no') score = 0;
      else continue;
    }
    if (score > 1 && score <= 100) score = score / 100;

    const truthStr = String(rawTruth).trim().toLowerCase();
    const truth = truthSet.has(truthStr);
    const groupStr = String(rawGroup).trim();

    if (groupStr === mapping.privilegedValue.trim()) {
      privRows.push({ score, truth });
    } else {
      unprivRows.push({ score, truth });
    }
  }

  const evalSubset = (subset: { score: number; truth: boolean }[], label: string): GroupFairnessMetrics => {
    const count = subset.length;
    if (count === 0) {
      return {
        groupName: label,
        count: 0,
        positiveRate: 0,
        truePositiveRate: 0,
        falsePositiveRate: 0,
        falseNegativeRate: 0,
        positivePredictiveValue: 0,
        accuracy: 0,
        confusion: { tp: 0, fp: 0, tn: 0, fn: 0 }
      };
    }
    let tp = 0;
    let fp = 0;
    let tn = 0;
    let fn = 0;
    let sel = 0;
    for (const r of subset) {
      const pred = r.score >= mapping.threshold;
      if (pred) sel++;
      if (pred && r.truth) tp++;
      else if (pred && !r.truth) fp++;
      else if (!pred && !r.truth) tn++;
      else fn++;
    }
    return {
      groupName: label,
      count,
      positiveRate: Math.round((sel / count) * 1000) / 1000,
      truePositiveRate: Math.round(((tp + fn > 0 ? tp / (tp + fn) : 0) * 1000)) / 1000,
      falsePositiveRate: Math.round(((fp + tn > 0 ? fp / (fp + tn) : 0) * 1000)) / 1000,
      falseNegativeRate: Math.round(((tp + fn > 0 ? fn / (tp + fn) : 0) * 1000)) / 1000,
      positivePredictiveValue: Math.round(((tp + fp > 0 ? tp / (tp + fp) : 0) * 1000)) / 1000,
      accuracy: Math.round(((tp + tn) / count) * 1000) / 1000,
      confusion: { tp, fp, tn, fn }
    };
  };

  const privM = evalSubset(privRows, mapping.privilegedValue);
  const unprivM = evalSubset(unprivRows, `Non-${mapping.privilegedValue}`);
  const validRows = privRows.length + unprivRows.length;
  const totalCorrect = privM.confusion.tp + privM.confusion.tn + unprivM.confusion.tp + unprivM.confusion.tn;
  const overallAccuracy = validRows > 0 ? Math.round((totalCorrect / validRows) * 1000) / 1000 : 0;

  const dir = privM.positiveRate > 0 ? unprivM.positiveRate / privM.positiveRate : 1.0;
  const spd = privM.positiveRate - unprivM.positiveRate;
  const eod = privM.truePositiveRate - unprivM.truePositiveRate;
  const aod = 0.5 * (Math.abs(privM.falsePositiveRate - unprivM.falsePositiveRate) + Math.abs(eod));

  return {
    datasetName,
    totalRows: rows.length,
    validRows,
    threshold: mapping.threshold,
    protectedColumn: mapping.protectedColumn,
    privilegedLabel: mapping.privilegedValue,
    unprivilegedLabel: `Autres (${mapping.protectedColumn} ≠ ${mapping.privilegedValue})`,
    overallAccuracy,
    disparateImpactRatio: Math.round(dir * 1000) / 1000,
    statisticalParityDiff: Math.round(spd * 1000) / 1000,
    equalOpportunityDiff: Math.round(eod * 1000) / 1000,
    averageOddsDiff: Math.round(aod * 1000) / 1000,
    privilegedMetrics: privM,
    unprivilegedMetrics: unprivM,
    status: classifyFairnessStatus(dir, eod)
  };
}
