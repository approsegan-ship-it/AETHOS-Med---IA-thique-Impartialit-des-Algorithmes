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

export type IntersectionalAxisKey = 'ageGroup' | 'gender' | 'socioeconomicStatus';

export interface IntersectionalCell {
  rowLabel: string;
  colLabel: string;
  count: number;
  positiveRate: number;
  truePositiveRate: number;
  falseNegativeRate: number;
  accuracy: number;
  ratioVsBest: number; // 0..1 relative selection rate against highest subgroup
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

const AXIS_LABELS: Record<IntersectionalAxisKey, string> = {
  ageGroup: 'Tranche d\'âge',
  gender: 'Sexe',
  socioeconomicStatus: 'Statut socio-économique'
};

function getPatientAxisValue(patient: ClinicalPatient, axis: IntersectionalAxisKey): string {
  if (axis === 'ageGroup') return patient.age >= 68 ? '68 ans et +' : '< 68 ans';
  if (axis === 'gender') return patient.gender === 'F' ? 'Femme (F)' : 'Homme (M)';
  return patient.socioeconomicStatus;
}

export function computeIntersectionalMatrix(
  modelId: ModelId,
  rowAxis: IntersectionalAxisKey,
  colAxis: IntersectionalAxisKey,
  isMitigated: boolean,
  threshold: number
): IntersectionalMatrix {
  const patients = CLINICAL_MODELS[modelId].samplePatients;
  const rowLabels = Array.from(new Set(patients.map((p) => getPatientAxisValue(p, rowAxis)))).sort();
  const colLabels = Array.from(new Set(patients.map((p) => getPatientAxisValue(p, colAxis)))).sort();

  const rawCells: IntersectionalCell[] = [];
  let maxPositiveRate = 0;
  let minPositiveRate = 1;

  for (const rowLabel of rowLabels) {
    for (const colLabel of colLabels) {
      const subset = patients.filter(
        (p) => getPatientAxisValue(p, rowAxis) === rowLabel && getPatientAxisValue(p, colAxis) === colLabel
      );
      const gm = computeGroupMetrics(subset, `${rowLabel} × ${colLabel}`, isMitigated, threshold);
      if (subset.length > 0) {
        if (gm.positiveRate > maxPositiveRate) maxPositiveRate = gm.positiveRate;
        if (gm.positiveRate < minPositiveRate) minPositiveRate = gm.positiveRate;
      }
      rawCells.push({
        rowLabel,
        colLabel,
        count: gm.count,
        positiveRate: gm.positiveRate,
        truePositiveRate: gm.truePositiveRate,
        falseNegativeRate: gm.falseNegativeRate,
        accuracy: gm.accuracy,
        ratioVsBest: 1
      });
    }
  }

  const cells = rawCells.map((c) => ({
    ...c,
    ratioVsBest:
      c.count > 0 && maxPositiveRate > 0 ? Math.round((c.positiveRate / maxPositiveRate) * 1000) / 1000 : 1
  }));

  const populated = cells.filter((c) => c.count >= 3);
  const mostDisadvantaged =
    populated.length > 0
      ? populated.reduce((worst, cur) => (cur.positiveRate < worst.positiveRate ? cur : worst), populated[0])
      : null;

  return {
    rowAxisLabel: AXIS_LABELS[rowAxis],
    colAxisLabel: AXIS_LABELS[colAxis],
    rowLabels,
    colLabels,
    cells,
    maxGapPositiveRate: Math.round(Math.max(0, maxPositiveRate - minPositiveRate) * 1000) / 1000,
    mostDisadvantaged
  };
}

export function computeCustomIntersectionalMatrix(
  rows: CustomDatasetRow[],
  scoreColumn: string,
  groundTruthColumn: string,
  positiveTruthValues: string[],
  rowCol: string,
  colCol: string,
  threshold: number
): IntersectionalMatrix {
  const truthSet = new Set(positiveTruthValues.map((v) => v.trim().toLowerCase()));
  const parsed: { score: number; truth: boolean; r: string; c: string }[] = [];

  for (const row of rows) {
    const rawScore = row[scoreColumn];
    const rawTruth = row[groundTruthColumn];
    const rawR = row[rowCol];
    const rawC = row[colCol];
    if (rawScore === undefined || rawTruth === undefined || rawR === undefined || rawC === undefined) continue;

    let score = typeof rawScore === 'number' ? rawScore : parseFloat(String(rawScore).replace(',', '.'));
    if (Number.isNaN(score)) continue;
    if (score > 1 && score <= 100) score = score / 100;

    parsed.push({
      score,
      truth: truthSet.has(String(rawTruth).trim().toLowerCase()),
      r: String(rawR).trim(),
      c: String(rawC).trim()
    });
  }

  const rowLabels = Array.from(new Set(parsed.map((p) => p.r))).slice(0, 6).sort();
  const colLabels = Array.from(new Set(parsed.map((p) => p.c))).slice(0, 6).sort();

  const rawCells: IntersectionalCell[] = [];
  let maxPositiveRate = 0;
  let minPositiveRate = 1;

  for (const rowLabel of rowLabels) {
    for (const colLabel of colLabels) {
      const subset = parsed.filter((p) => p.r === rowLabel && p.c === colLabel);
      const count = subset.length;
      let tp = 0;
      let fp = 0;
      let tn = 0;
      let fn = 0;
      let sel = 0;
      for (const item of subset) {
        const pred = item.score >= threshold;
        if (pred) sel++;
        if (pred && item.truth) tp++;
        else if (pred && !item.truth) fp++;
        else if (!pred && !item.truth) tn++;
        else fn++;
      }
      const posRate = count > 0 ? Math.round((sel / count) * 1000) / 1000 : 0;
      const tpr = tp + fn > 0 ? Math.round((tp / (tp + fn)) * 1000) / 1000 : 0;
      const fnr = tp + fn > 0 ? Math.round((fn / (tp + fn)) * 1000) / 1000 : 0;
      const acc = count > 0 ? Math.round(((tp + tn) / count) * 1000) / 1000 : 0;

      if (count > 0) {
        if (posRate > maxPositiveRate) maxPositiveRate = posRate;
        if (posRate < minPositiveRate) minPositiveRate = posRate;
      }

      rawCells.push({
        rowLabel,
        colLabel,
        count,
        positiveRate: posRate,
        truePositiveRate: tpr,
        falseNegativeRate: fnr,
        accuracy: acc,
        ratioVsBest: 1
      });
    }
  }

  const cells = rawCells.map((cell) => ({
    ...cell,
    ratioVsBest:
      cell.count > 0 && maxPositiveRate > 0 ? Math.round((cell.positiveRate / maxPositiveRate) * 1000) / 1000 : 1
  }));

  const populated = cells.filter((c) => c.count >= 2);
  const mostDisadvantaged =
    populated.length > 0
      ? populated.reduce((w, cur) => (cur.positiveRate < w.positiveRate ? cur : w), populated[0])
      : null;

  return {
    rowAxisLabel: rowCol,
    colAxisLabel: colCol,
    rowLabels,
    colLabels,
    cells,
    maxGapPositiveRate: Math.round(Math.max(0, maxPositiveRate - minPositiveRate) * 1000) / 1000,
    mostDisadvantaged
  };
}

