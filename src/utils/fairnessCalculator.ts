import {
  CustomDatasetMapping,
  CustomDatasetReport,
  CustomDatasetRow,
  GroupFairnessMetrics,
  IntersectionalCell,
  IntersectionalMatrix,
  NumericColumnCorrelation,
  ParsedAuditRow,
  RowStatisticalExplanation,
  ThresholdTradeoffPoint
} from '../types/ethics';
import { parseScoreValue } from './csvParser';

function classifyFairnessStatus(
  dir: number,
  eod: number,
  privCount: number,
  unprivCount: number
): CustomDatasetReport['status'] {
  if (privCount === 0 || unprivCount === 0) return 'INCOMPLET';
  if (dir < 0.65 || dir > 1.54 || Math.abs(eod) > 0.20) {
    return 'BIAIS_CRITIQUE';
  }
  if (dir < 0.80 || dir > 1.25 || Math.abs(eod) > 0.10) {
    return 'BIAIS_MODERE';
  }
  return 'EQUITABLE';
}

export function extractParsedAuditRows(
  rows: CustomDatasetRow[],
  mapping: CustomDatasetMapping
): ParsedAuditRow[] {
  if (!mapping.scoreColumn || !mapping.groundTruthColumn || !mapping.protectedColumn) {
    return [];
  }

  const truthSet = new Set(mapping.positiveTruthValues.map((v) => v.trim().toLowerCase()));
  const privTarget = mapping.privilegedValue.trim();
  const parsed: ParsedAuditRow[] = [];

  rows.forEach((row, idx) => {
    const score = parseScoreValue(row[mapping.scoreColumn]);
    const rawTruth = row[mapping.groundTruthColumn];
    const rawGroup = row[mapping.protectedColumn];

    if (score === null || rawTruth === undefined || rawTruth === '' || rawGroup === undefined || rawGroup === '') {
      return;
    }

    const truth = truthSet.has(String(rawTruth).trim().toLowerCase());
    const group = String(rawGroup).trim();
    const isPrivileged = privTarget ? group === privTarget : false;
    const decision = score >= mapping.threshold;
    const classification: ParsedAuditRow['classification'] =
      decision && truth ? 'VP' : decision && !truth ? 'FP' : !decision && !truth ? 'VN' : 'FN';

    const rawId = mapping.idColumn ? row[mapping.idColumn] : undefined;
    const id =
      rawId !== undefined && String(rawId).trim() !== ''
        ? String(rawId).trim()
        : `L-${String(idx + 1).padStart(3, '0')}`;

    const rawSecondary = mapping.secondaryGroupColumn ? row[mapping.secondaryGroupColumn] : undefined;
    const secondaryGroup =
      rawSecondary !== undefined && String(rawSecondary).trim() !== '' ? String(rawSecondary).trim() : '';

    parsed.push({
      rowIndex: idx,
      id,
      group,
      secondaryGroup,
      isPrivileged,
      score: Math.round(score * 10000) / 10000,
      truth,
      decision,
      classification,
      raw: row
    });
  });

  return parsed;
}

function evalSubset(subset: ParsedAuditRow[], label: string): GroupFairnessMetrics {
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
      meanScore: 0,
      confusion: { tp: 0, fp: 0, tn: 0, fn: 0 }
    };
  }

  let tp = 0;
  let fp = 0;
  let tn = 0;
  let fn = 0;
  let sel = 0;
  let sumScore = 0;

  for (const r of subset) {
    sumScore += r.score;
    if (r.decision) sel++;
    if (r.classification === 'VP') tp++;
    else if (r.classification === 'FP') fp++;
    else if (r.classification === 'VN') tn++;
    else fn++;
  }

  return {
    groupName: label,
    count,
    positiveRate: Math.round((sel / count) * 1000) / 1000,
    truePositiveRate: Math.round((tp + fn > 0 ? tp / (tp + fn) : 0) * 1000) / 1000,
    falsePositiveRate: Math.round((fp + tn > 0 ? fp / (fp + tn) : 0) * 1000) / 1000,
    falseNegativeRate: Math.round((tp + fn > 0 ? fn / (tp + fn) : 0) * 1000) / 1000,
    positivePredictiveValue: Math.round((tp + fp > 0 ? tp / (tp + fp) : 0) * 1000) / 1000,
    accuracy: Math.round(((tp + tn) / count) * 1000) / 1000,
    meanScore: Math.round((sumScore / count) * 1000) / 1000,
    confusion: { tp, fp, tn, fn }
  };
}

export function computeCustomDatasetFairness(
  datasetName: string,
  rows: CustomDatasetRow[],
  mapping: CustomDatasetMapping
): CustomDatasetReport {
  const parsed = extractParsedAuditRows(rows, mapping);
  const privRows = parsed.filter((r) => r.isPrivileged);
  const unprivRows = parsed.filter((r) => !r.isPrivileged);

  const privLabel = mapping.privilegedValue.trim() || 'Groupe référence';
  const uniqueOtherGroups = Array.from(new Set(unprivRows.map((r) => r.group)));
  const unprivLabel =
    uniqueOtherGroups.length === 1
      ? uniqueOtherGroups[0]
      : uniqueOtherGroups.length > 1
      ? `Autres (${uniqueOtherGroups.length} groupes)`
      : `Non-${privLabel}`;

  const privM = evalSubset(privRows, privLabel);
  const unprivM = evalSubset(unprivRows, unprivLabel);
  const validRows = parsed.length;

  const totalCorrect = privM.confusion.tp + privM.confusion.tn + unprivM.confusion.tp + unprivM.confusion.tn;
  const overallAccuracy = validRows > 0 ? Math.round((totalCorrect / validRows) * 1000) / 1000 : 0;
  const overallMeanScore =
    validRows > 0 ? Math.round((parsed.reduce((s, r) => s + r.score, 0) / validRows) * 1000) / 1000 : 0;
  const overallPositiveRate =
    validRows > 0 ? Math.round((parsed.filter((r) => r.decision).length / validRows) * 1000) / 1000 : 0;

  const dir = privM.positiveRate > 0 ? unprivM.positiveRate / privM.positiveRate : unprivM.positiveRate > 0 ? 0 : 1.0;
  const spd = privM.positiveRate - unprivM.positiveRate;
  const eod = privM.truePositiveRate - unprivM.truePositiveRate;
  const aod = 0.5 * (Math.abs(privM.falsePositiveRate - unprivM.falsePositiveRate) + Math.abs(eod));

  return {
    datasetName,
    totalRows: rows.length,
    validRows,
    threshold: mapping.threshold,
    protectedColumn: mapping.protectedColumn,
    privilegedLabel: privLabel,
    unprivilegedLabel: unprivLabel,
    overallAccuracy,
    overallMeanScore,
    overallPositiveRate,
    disparateImpactRatio: Math.round(dir * 1000) / 1000,
    statisticalParityDiff: Math.round(spd * 1000) / 1000,
    equalOpportunityDiff: Math.round(eod * 1000) / 1000,
    averageOddsDiff: Math.round(aod * 1000) / 1000,
    privilegedMetrics: privM,
    unprivilegedMetrics: unprivM,
    status: classifyFairnessStatus(dir, eod, privRows.length, unprivRows.length)
  };
}

export function computeCustomThresholdCurve(
  rows: CustomDatasetRow[],
  mapping: CustomDatasetMapping
): ThresholdTradeoffPoint[] {
  if (rows.length === 0 || !mapping.scoreColumn || !mapping.groundTruthColumn || !mapping.protectedColumn || !mapping.privilegedValue) {
    return [];
  }
  const points: ThresholdTradeoffPoint[] = [];
  for (let t = 0.15; t <= 0.855; t += 0.05) {
    const rounded = Math.round(t * 100) / 100;
    const report = computeCustomDatasetFairness('courbe', rows, { ...mapping, threshold: rounded });
    points.push({
      threshold: rounded,
      accuracy: report.overallAccuracy,
      disparateImpactRatio: report.disparateImpactRatio,
      equalOpportunityDiff: report.equalOpportunityDiff
    });
  }
  return points;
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
    const score = parseScoreValue(row[scoreColumn]);
    const rawTruth = row[groundTruthColumn];
    const rawR = row[rowCol];
    const rawC = row[colCol];
    if (score === null || rawTruth === undefined || rawR === undefined || rawC === undefined) continue;
    const rStr = String(rawR).trim();
    const cStr = String(rawC).trim();
    if (!rStr || !cStr) continue;

    parsed.push({
      score,
      truth: truthSet.has(String(rawTruth).trim().toLowerCase()),
      r: rStr,
      c: cStr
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

  const populated = cells.filter((c) => c.count >= 1);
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

function pearsonCorrelation(xs: number[], ys: number[]): number {
  const n = xs.length;
  if (n < 3) return 0;
  const meanX = xs.reduce((a, b) => a + b, 0) / n;
  const meanY = ys.reduce((a, b) => a + b, 0) / n;
  let num = 0;
  let denX = 0;
  let denY = 0;
  for (let i = 0; i < n; i++) {
    const dx = xs[i] - meanX;
    const dy = ys[i] - meanY;
    num += dx * dy;
    denX += dx * dx;
    denY += dy * dy;
  }
  const den = Math.sqrt(denX * denY);
  if (den === 0) return 0;
  return Math.round((num / den) * 1000) / 1000;
}

/**
 * Computes real Pearson correlations between any additional numeric columns
 * present in the user's dataset and the algorithm score. Zero invented weights.
 */
export function computeNumericCorrelations(
  rows: CustomDatasetRow[],
  columns: string[],
  mapping: CustomDatasetMapping
): NumericColumnCorrelation[] {
  const parsedRows = extractParsedAuditRows(rows, mapping);
  if (parsedRows.length < 3) return [];

  const excluded = new Set([
    mapping.idColumn,
    mapping.scoreColumn,
    mapping.groundTruthColumn,
    mapping.protectedColumn,
    mapping.secondaryGroupColumn
  ]);

  const results: NumericColumnCorrelation[] = [];

  for (const col of columns) {
    if (!col || excluded.has(col)) continue;
    const xs: number[] = [];
    const ys: number[] = [];
    const posVals: number[] = [];
    const negVals: number[] = [];

    for (const pr of parsedRows) {
      const raw = pr.raw[col];
      if (raw === undefined || raw === null || raw === '') continue;
      const num = typeof raw === 'number' ? raw : parseFloat(String(raw).replace(',', '.'));
      if (Number.isNaN(num)) continue;
      xs.push(num);
      ys.push(pr.score);
      if (pr.decision) posVals.push(num);
      else negVals.push(num);
    }

    if (xs.length >= 3 && xs.length >= parsedRows.length * 0.5) {
      const globalMean = xs.reduce((a, b) => a + b, 0) / xs.length;
      const meanPos = posVals.length > 0 ? posVals.reduce((a, b) => a + b, 0) / posVals.length : globalMean;
      const meanNeg = negVals.length > 0 ? negVals.reduce((a, b) => a + b, 0) / negVals.length : globalMean;
      results.push({
        column: col,
        correlationWithScore: pearsonCorrelation(xs, ys),
        meanWhenPositive: Math.round(meanPos * 100) / 100,
        meanWhenNegative: Math.round(meanNeg * 100) / 100,
        globalMean: Math.round(globalMean * 100) / 100,
        sampleSize: xs.length
      });
    }
  }

  return results.sort((a, b) => Math.abs(b.correlationWithScore) - Math.abs(a.correlationWithScore));
}

export function computeRowExplanation(
  parsedRows: ParsedAuditRow[],
  targetRowIndex: number,
  correlations: NumericColumnCorrelation[],
  threshold: number
): RowStatisticalExplanation | null {
  if (parsedRows.length === 0) return null;
  const target = parsedRows.find((r) => r.rowIndex === targetRowIndex) || parsedRows[0];

  const cohortMeanScore = parsedRows.reduce((s, r) => s + r.score, 0) / parsedRows.length;
  const sameGroup = parsedRows.filter((r) => r.group === target.group);
  const groupMeanScore =
    sameGroup.length > 0 ? sameGroup.reduce((s, r) => s + r.score, 0) / sameGroup.length : cohortMeanScore;

  const belowOrEqual = parsedRows.filter((r) => r.score <= target.score).length;
  const percentile = Math.round((belowOrEqual / parsedRows.length) * 100);

  const numericDetails = correlations
    .map((c) => {
      const raw = target.raw[c.column];
      const val = typeof raw === 'number' ? raw : parseFloat(String(raw ?? '').replace(',', '.'));
      if (Number.isNaN(val)) return null;
      return {
        column: c.column,
        value: Math.round(val * 100) / 100,
        cohortMean: c.globalMean,
        deltaVsMean: Math.round((val - c.globalMean) * 100) / 100,
        correlationWithScore: c.correlationWithScore
      };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  return {
    parsed: target,
    distanceToThreshold: Math.round((target.score - threshold) * 1000) / 1000,
    percentile,
    cohortMeanScore: Math.round(cohortMeanScore * 1000) / 1000,
    groupMeanScore: Math.round(groupMeanScore * 1000) / 1000,
    deltaVsCohortMean: Math.round((target.score - cohortMeanScore) * 1000) / 1000,
    deltaVsGroupMean: Math.round((target.score - groupMeanScore) * 1000) / 1000,
    numericDetails
  };
}
