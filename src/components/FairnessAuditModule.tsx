import React, { useMemo, useState } from 'react';
import { useDataset } from '../contexts/DatasetContext';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { parseDatasetFile } from '../utils/csvParser';
import {
  downloadCustomDatasetPdf,
  downloadModelCardJson,
  downloadModelCardPdf
} from '../utils/pdfGenerator';
import { downloadAuditZipBundle } from '../utils/bundleExporter';
import {
  Upload,
  Sliders,
  AlertTriangle,
  CheckCircle2,
  ArrowRight,
  Grid3X3,
  GitCompareArrows,
  Filter,
  ChevronLeft,
  ChevronRight,
  FileDown,
  FileCheck2,
  FileJson,
  FileArchive,
  Save,
  Check,
  X
} from 'lucide-react';

interface FairnessAuditModuleProps {
  onGoData: () => void;
  onInspectRow: (rowIndex: number) => void;
  onNavigateSubscription?: () => void;
}

export const FairnessAuditModule: React.FC<FairnessAuditModuleProps> = ({
  onGoData,
  onInspectRow,
  onNavigateSubscription
}) => {
  const {
    meta,
    columns,
    rows,
    mapping,
    uniqueGroupValues,
    parsedRows,
    report,
    tradeoffCurve,
    intersectionalMatrix,
    correlations,
    v2Name,
    v2Report,
    setThreshold,
    updateMapping,
    importV2Dataset,
    clearV2Dataset
  } = useDataset();

  const { user, saveAuditLog } = useAuth();
  const { lang, t } = useLanguage();
  const [archivingState, setArchivingState] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [isExportingZip, setIsExportingZip] = useState<boolean>(false);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [groupFilter, setGroupFilter] = useState<'all' | 'privileged' | 'unprivileged'>('all');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [v2Error, setV2Error] = useState<string>('');
  const pageSize = 15;

  const filteredRows = useMemo(() => {
    return parsedRows.filter((r) => {
      if (groupFilter === 'privileged' && !r.isPrivileged) return false;
      if (groupFilter === 'unprivileged' && r.isPrivileged) return false;
      if (searchTerm) {
        const q = searchTerm.toLowerCase();
        return (
          r.id.toLowerCase().includes(q) ||
          r.group.toLowerCase().includes(q) ||
          r.secondaryGroup.toLowerCase().includes(q) ||
          r.classification.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [parsedRows, groupFilter, searchTerm]);

  const totalPages = Math.max(1, Math.ceil(filteredRows.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedRows = filteredRows.slice((safePage - 1) * pageSize, safePage * pageSize);

  // Empty state when no user data exists yet
  if (!report || report.validRows === 0) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-4">
        <div className="w-12 h-12 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center mx-auto">
          <Upload className="w-5 h-5 text-slate-600" />
        </div>
        <div className="space-y-1 max-w-md mx-auto">
          <h2 className="text-base font-bold text-slate-900">
            Aucune donnée à analyser pour le moment
          </h2>
          <p className="text-xs text-slate-600 leading-relaxed">
            AETHOS-Med n'affiche aucun score inventé. Importez un fichier CSV/JSON ou saisissez quelques lignes à l'Étape 1 pour obtenir vos véritables métriques d'impartialité.
          </p>
        </div>
        <button
          type="button"
          onClick={onGoData}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold transition-colors"
        >
          <span>Aller à l'Étape 1 : Ajouter mes données</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    );
  }

  const auditRef = `AETHOS-T${Math.round(mapping.threshold * 100)}-N${report.validRows}`;

  const handleExportZip = async () => {
    setIsExportingZip(true);
    try {
      await downloadAuditZipBundle({
        report,
        meta,
        columns,
        rows,
        correlations,
        intersectional: intersectionalMatrix,
        auditRef,
        lang
      });
    } finally {
      setIsExportingZip(false);
    }
  };

  const handleV2Upload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setV2Error('');
    try {
      const parsed = await parseDatasetFile(file);
      importV2Dataset(file.name, parsed.columns, parsed.rows);
    } catch (err: any) {
      setV2Error(err?.message || 'Impossible de lire le fichier v2.');
    } finally {
      e.target.value = '';
    }
  };

  const handleArchiveAudit = async () => {
    if (!user) {
      onNavigateSubscription?.();
      return;
    }
    setArchivingState('saving');
    try {
      const score = Math.round(
        Math.max(0, Math.min(100, report.disparateImpactRatio * 80 + report.overallAccuracy * 20))
      );
      await saveAuditLog({
        auditType: 'custom-csv',
        modelName: meta.name || report.datasetName,
        summaryScore: score,
        status: report.status,
        threshold: report.threshold,
        summaryText: `Attribut ${report.protectedColumn} · DIR=${report.disparateImpactRatio.toFixed(2)}, EOD=${(report.equalOpportunityDiff * 100).toFixed(1)}%, Exactitude=${(report.overallAccuracy * 100).toFixed(1)}% (n=${report.validRows}).`
      });
      setArchivingState('saved');
      setTimeout(() => setArchivingState('idle'), 3000);
    } catch {
      setArchivingState('idle');
    }
  };

  const statusLabel =
    report.status === 'EQUITABLE'
      ? { text: t.analyze.statusEquitable, cls: 'bg-emerald-50 text-emerald-800 border-emerald-200' }
      : report.status === 'BIAIS_MODERE'
      ? { text: t.analyze.statusModerate, cls: 'bg-amber-50 text-amber-800 border-amber-200' }
      : report.status === 'INCOMPLET'
      ? { text: t.analyze.statusIncomplete, cls: 'bg-slate-100 text-slate-700 border-slate-300' }
      : { text: t.analyze.statusCritical, cls: 'bg-rose-50 text-rose-800 border-rose-200' };

  return (
    <div className="space-y-6">
      {/* Summary & Action Toolbar */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span>{meta.domain || 'AETHOS-Med'}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{report.validRows} / {rows.length} {t.analyze.validRows}</span>
            <span aria-hidden="true">·</span>
            <span className={`px-2 py-0.5 rounded border font-semibold text-[11px] ${statusLabel.cls}`}>
              {statusLabel.text}
            </span>
          </div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">
            {meta.name || report.datasetName}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={archivingState === 'saving'}
            onClick={handleArchiveAudit}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white text-slate-800 border border-slate-300 hover:bg-slate-50 disabled:opacity-50"
          >
            {archivingState === 'saved' ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                <span>{t.analyze.archived}</span>
              </>
            ) : (
              <>
                <Save className="w-3.5 h-3.5 text-blue-700" />
                <span>{user ? t.analyze.archiveBtn : t.analyze.archiveAccount}</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => downloadCustomDatasetPdf(report, meta, auditRef, intersectionalMatrix, lang)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-700 hover:bg-blue-800 text-white"
          >
            <FileDown className="w-3.5 h-3.5" />
            <span>{t.analyze.auditPdf}</span>
          </button>
          <button
            type="button"
            onClick={() => downloadModelCardPdf(report, meta, columns, correlations, auditRef, lang)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white text-slate-800 border border-slate-300 hover:bg-slate-50"
          >
            <FileCheck2 className="w-3.5 h-3.5 text-emerald-700" />
            <span>{t.analyze.modelCardPdf}</span>
          </button>
          <button
            type="button"
            onClick={() => downloadModelCardJson(report, meta, columns, correlations, auditRef)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200"
          >
            <FileJson className="w-3.5 h-3.5" />
            <span>{t.analyze.jsonBtn}</span>
          </button>
          <button
            type="button"
            disabled={isExportingZip}
            onClick={handleExportZip}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-white disabled:opacity-50"
          >
            <FileArchive className="w-3.5 h-3.5" />
            <span>{isExportingZip ? t.analyze.zipWorking : t.analyze.zipBtn}</span>
          </button>
        </div>
      </div>

      {report.status === 'INCOMPLET' && (
        <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-950 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <span>
              Toutes vos lignes appartiennent actuellement au même groupe ({report.privilegedLabel}). Ajoutez au moins une observation d'un autre groupe pour comparer l'équité.
            </span>
          </div>
          <button
            type="button"
            onClick={onGoData}
            className="px-3 py-1.5 rounded-lg bg-slate-900 text-white font-semibold shrink-0"
          >
            Ajouter une ligne
          </button>
        </div>
      )}

      {/* Threshold Control & Real KPIs */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-blue-700" />
            <h2 className="text-sm font-bold text-slate-900">
              Seuil de décision actif : <span className="font-mono tabular-nums">{mapping.threshold.toFixed(2)}</span>
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <label className="text-slate-600 font-medium">Référence :</label>
            <select
              value={mapping.privilegedValue}
              onChange={(e) => updateMapping({ privilegedValue: e.target.value })}
              className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white font-mono text-slate-900"
            >
              {uniqueGroupValues.map((v) => (
                <option key={v} value={v}>{v}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="space-y-1">
          <input
            type="range"
            min="0.15"
            max="0.85"
            step="0.05"
            value={mapping.threshold}
            onChange={(e) => setThreshold(parseFloat(e.target.value))}
            className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-700"
          />
          <div className="flex justify-between text-[11px] font-mono text-slate-500">
            <span>0.15 (sensibilité élevée)</span>
            <span>0.50 (standard)</span>
            <span>0.85 (sélectivité élevée)</span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-1">
          <div
            className={`p-4 rounded-xl border ${
              report.status === 'INCOMPLET'
                ? 'bg-slate-50 border-slate-200'
                : report.disparateImpactRatio >= 0.8 && report.disparateImpactRatio <= 1.25
                ? 'bg-emerald-50/50 border-emerald-200'
                : 'bg-rose-50/50 border-rose-200'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-700">Disparate Impact (DIR)</span>
              {report.status !== 'INCOMPLET' &&
                (report.disparateImpactRatio >= 0.8 && report.disparateImpactRatio <= 1.25 ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-rose-600" />
                ))}
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl font-bold font-mono tabular-nums text-slate-900">
                {report.status === 'INCOMPLET' ? '—' : report.disparateImpactRatio.toFixed(3)}
              </span>
              <span className="text-[11px] text-slate-500 font-mono">cible 0.80–1.25</span>
            </div>
            <p className="mt-1 text-[11px] text-slate-600">
              Ratio de sélection positive entre groupes.
            </p>
          </div>

          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/60">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-700">Equal Opportunity (EOD)</span>
              <span className="text-[11px] font-mono text-slate-500">Δ TPR</span>
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl font-bold font-mono tabular-nums text-slate-900">
                {report.status === 'INCOMPLET' ? '—' : `${(report.equalOpportunityDiff * 100).toFixed(1)}%`}
              </span>
              <span className="text-[11px] text-slate-500 font-mono">cible ±10%</span>
            </div>
            <p className="mt-1 text-[11px] text-slate-600">
              Écart de sensibilité réelle entre groupes.
            </p>
          </div>

          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/60">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-700">Parité statistique (SPD)</span>
              <span className="text-[11px] font-mono text-slate-500">AOD {(report.averageOddsDiff * 100).toFixed(1)}%</span>
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl font-bold font-mono tabular-nums text-slate-900">
                {report.status === 'INCOMPLET' ? '—' : `${(report.statisticalParityDiff * 100).toFixed(1)}%`}
              </span>
            </div>
            <p className="mt-1 text-[11px] text-slate-600">
              Écart brut de taux d'acceptation positive.
            </p>
          </div>

          <div className="p-4 rounded-xl border border-blue-200 bg-blue-50/40">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-blue-900">Exactitude globale</span>
              <span className="text-[11px] font-mono text-blue-700">n = {report.validRows}</span>
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl font-bold font-mono tabular-nums text-blue-950">
                {(report.overallAccuracy * 100).toFixed(1)}%
              </span>
              <span className="text-[11px] font-mono text-blue-700">
                moy. {(report.overallMeanScore * 100).toFixed(1)}%
              </span>
            </div>
            <p className="mt-1 text-[11px] text-blue-800">
              Part de décisions conformes à vos vérités réelles.
            </p>
          </div>
        </div>
      </div>

      {/* Group Comparison & Confusion Matrices */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {[
          { label: 'Groupe de référence', metrics: report.privilegedMetrics },
          { label: 'Groupe comparé', metrics: report.unprivilegedMetrics }
        ].map(({ label, metrics }) => (
          <div key={label} className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <h3 className="text-xs font-bold text-slate-900">
                {label} : <span className="font-mono text-blue-700">{metrics.groupName}</span>
              </h3>
              <span className="text-xs font-mono tabular-nums text-slate-500">
                n = {metrics.count} · moy. {(metrics.meanScore * 100).toFixed(1)}%
              </span>
            </div>

            <div className="grid grid-cols-4 gap-2 text-center font-mono tabular-nums">
              <div className="p-2 bg-slate-50 rounded-lg border border-slate-100">
                <span className="text-[10px] font-sans text-slate-500 block">Sél. +</span>
                <span className="text-sm font-bold text-slate-900">{(metrics.positiveRate * 100).toFixed(1)}%</span>
              </div>
              <div className="p-2 bg-slate-50 rounded-lg border border-slate-100">
                <span className="text-[10px] font-sans text-slate-500 block">TPR</span>
                <span className="text-sm font-bold text-emerald-700">{(metrics.truePositiveRate * 100).toFixed(1)}%</span>
              </div>
              <div className="p-2 bg-slate-50 rounded-lg border border-slate-100">
                <span className="text-[10px] font-sans text-slate-500 block">FNR</span>
                <span className="text-sm font-bold text-rose-700">{(metrics.falseNegativeRate * 100).toFixed(1)}%</span>
              </div>
              <div className="p-2 bg-slate-50 rounded-lg border border-slate-100">
                <span className="text-[10px] font-sans text-slate-500 block">PPV</span>
                <span className="text-sm font-bold text-blue-800">{(metrics.positivePredictiveValue * 100).toFixed(1)}%</span>
              </div>
            </div>

            <div className="text-[11px] font-mono text-slate-600 bg-slate-50 px-3 py-2 rounded-lg border border-slate-100 flex justify-between">
              <span>Matrice de confusion</span>
              <span className="tabular-nums">
                VP={metrics.confusion.tp} · FP={metrics.confusion.fp} · VN={metrics.confusion.tn} · FN={metrics.confusion.fn}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Real SVG Threshold Tradeoff Curve */}
      {tradeoffCurve.length > 0 && report.status !== 'INCOMPLET' && (
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="text-xs font-bold text-slate-900">
                Courbe réelle de compromis : Seuil vs Exactitude vs DIR
              </h3>
              <p className="text-[11px] text-slate-500">
                Cliquez sur un point pour appliquer ce seuil sur vos données.
              </p>
            </div>
            <div className="flex items-center gap-4 text-[11px] font-mono">
              <span className="text-blue-700 font-semibold">— Exactitude</span>
              <span className="text-emerald-700 font-semibold">— DIR (cible 0.80–1.25)</span>
            </div>
          </div>

          <div className="w-full overflow-x-auto">
            <svg viewBox="0 0 640 165" className="w-full min-w-[460px] h-40 select-none">
              {(() => {
                const left = 46;
                const right = 615;
                const top = 16;
                const bottom = 136;
                const maxY = 1.4;
                const yAt = (v: number) => bottom - (Math.min(maxY, Math.max(0, v)) / maxY) * (bottom - top);
                const xAt = (idx: number) =>
                  left + (idx / Math.max(1, tradeoffCurve.length - 1)) * (right - left);

                const accPath = tradeoffCurve
                  .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${xAt(idx)} ${yAt(p.accuracy)}`)
                  .join(' ');
                const dirPath = tradeoffCurve
                  .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${xAt(idx)} ${yAt(p.disparateImpactRatio)}`)
                  .join(' ');

                return (
                  <>
                    <rect
                      x={left}
                      y={yAt(1.25)}
                      width={right - left}
                      height={yAt(0.8) - yAt(1.25)}
                      fill="#10B981"
                      fillOpacity={0.08}
                    />
                    {[0.4, 0.8, 1.0, 1.25].map((tick) => (
                      <g key={tick}>
                        <line
                          x1={left}
                          y1={yAt(tick)}
                          x2={right}
                          y2={yAt(tick)}
                          stroke={tick === 0.8 || tick === 1.25 ? '#10B981' : '#E2E8F0'}
                          strokeDasharray={tick === 0.8 || tick === 1.25 ? '4 3' : undefined}
                        />
                        <text x={left - 6} y={yAt(tick) + 3} textAnchor="end" className="fill-slate-500 font-mono text-[9px]">
                          {tick.toFixed(2)}
                        </text>
                      </g>
                    ))}
                    <path d={accPath} fill="none" stroke="#1D4ED8" strokeWidth={2} />
                    <path d={dirPath} fill="none" stroke="#059669" strokeWidth={2} />
                    {tradeoffCurve.map((pt, idx) => {
                      const isCur = Math.abs(pt.threshold - mapping.threshold) < 0.02;
                      const cx = xAt(idx);
                      return (
                        <g key={pt.threshold} className="cursor-pointer" onClick={() => setThreshold(pt.threshold)}>
                          {isCur && (
                            <line x1={cx} y1={top} x2={cx} y2={bottom} stroke="#0F172A" strokeDasharray="2 2" />
                          )}
                          <circle cx={cx} cy={yAt(pt.accuracy)} r={isCur ? 4.5 : 3} fill="#1D4ED8" />
                          <circle cx={cx} cy={yAt(pt.disparateImpactRatio)} r={isCur ? 4.5 : 3} fill="#059669" />
                          <text
                            x={cx}
                            y={bottom + 14}
                            textAnchor="middle"
                            className={`font-mono text-[9px] ${isCur ? 'fill-slate-900 font-bold' : 'fill-slate-500'}`}
                          >
                            {pt.threshold.toFixed(2)}
                          </text>
                        </g>
                      );
                    })}
                  </>
                );
              })()}
            </svg>
          </div>
        </div>
      )}

      {/* Optional 2D Intersectional Matrix (only on real 2nd column) */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Grid3X3 className="w-4 h-4 text-blue-700" />
              <span>Matrice intersectionnelle 2D</span>
            </h3>
            <p className="text-xs text-slate-500">
              Croisez votre groupe principal ({mapping.protectedColumn}) avec une 2ᵉ colonne de vos données.
            </p>
          </div>
          <select
            aria-label="Deuxième axe intersectionnel"
            value={mapping.secondaryGroupColumn}
            onChange={(e) => updateMapping({ secondaryGroupColumn: e.target.value })}
            className="text-xs px-3 py-1.5 rounded-lg border border-slate-300 bg-white font-mono"
          >
            <option value="">Désactivée</option>
            {columns
              .filter((c) => c !== mapping.protectedColumn)
              .map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
          </select>
        </div>

        {intersectionalMatrix ? (
          <>
            <div className="overflow-x-auto border border-slate-200 rounded-lg">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-50 border-b border-slate-200 text-[10px] text-slate-600">
                  <tr>
                    <th className="px-3 py-2 font-semibold">
                      {intersectionalMatrix.rowAxisLabel} \ {intersectionalMatrix.colAxisLabel}
                    </th>
                    {intersectionalMatrix.colLabels.map((cl) => (
                      <th key={cl} className="px-3 py-2 font-semibold text-center">{cl}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {intersectionalMatrix.rowLabels.map((rl) => (
                    <tr key={rl}>
                      <td className="px-3 py-2 font-semibold text-slate-900 bg-slate-50/70 whitespace-nowrap">{rl}</td>
                      {intersectionalMatrix.colLabels.map((cl) => {
                        const cell = intersectionalMatrix.cells.find((c) => c.rowLabel === rl && c.colLabel === cl);
                        if (!cell || cell.count === 0) {
                          return <td key={cl} className="px-3 py-2 text-center font-mono text-slate-400">—</td>;
                        }
                        const tone =
                          cell.ratioVsBest < 0.72
                            ? { label: 'Critique', cls: 'bg-rose-50 text-rose-900 border-rose-200' }
                            : cell.ratioVsBest < 0.86
                            ? { label: 'Vigilance', cls: 'bg-amber-50 text-amber-900 border-amber-200' }
                            : { label: 'Équilibré', cls: 'bg-emerald-50 text-emerald-900 border-emerald-200' };
                        return (
                          <td key={cl} className="p-1.5 text-center">
                            <div className={`rounded-md border px-2 py-1.5 font-mono tabular-nums ${tone.cls}`}>
                              <div className="flex justify-between text-[10px] font-sans font-semibold">
                                <span>{tone.label}</span>
                                <span className="font-mono font-normal">n={cell.count}</span>
                              </div>
                              <div className="font-bold">{(cell.positiveRate * 100).toFixed(1)}%</div>
                              <div className="text-[10px] opacity-80">
                                TPR {(cell.truePositiveRate * 100).toFixed(0)}% · FNR {(cell.falseNegativeRate * 100).toFixed(0)}%
                              </div>
                            </div>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {intersectionalMatrix.mostDisadvantaged && (
              <div className="text-xs text-slate-700 bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5 flex flex-wrap justify-between gap-2">
                <span>
                  Sous-groupe le plus exposé :{' '}
                  <strong className="font-mono text-rose-700">
                    {intersectionalMatrix.mostDisadvantaged.rowLabel} × {intersectionalMatrix.mostDisadvantaged.colLabel}
                  </strong>
                </span>
                <span className="font-mono font-semibold tabular-nums">
                  Écart max : {(intersectionalMatrix.maxGapPositiveRate * 100).toFixed(1)} pts
                </span>
              </div>
            )}
          </>
        ) : (
          <p className="text-xs text-slate-500">
            Sélectionnez une deuxième colonne non vide dans le menu ci-dessus (ou renseignez la colonne « 2ᵉ axe » à l'Étape 1) pour croiser deux critères.
          </p>
        )}
      </div>

      {/* Real v1 vs v2 Comparator (only user-supplied file) */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <GitCompareArrows className="w-4 h-4 text-blue-700" />
              <span>Comparateur réel v1 vs v2</span>
            </h3>
            <p className="text-xs text-slate-500">
              Importez une version corrigée (v2) de votre fichier CSV/JSON pour mesurer les écarts réels avant / après.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {v2Name && (
              <button
                type="button"
                onClick={clearV2Dataset}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs border border-slate-200 text-slate-600 hover:bg-slate-50"
              >
                <X className="w-3.5 h-3.5" />
                <span>Retirer v2</span>
              </button>
            )}
            <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-white cursor-pointer">
              <Upload className="w-3.5 h-3.5" />
              <span>{v2Name ? `Remplacer v2 (${v2Name})` : 'Importer un fichier v2'}</span>
              <input
                type="file"
                accept=".csv,.json,.xlsx,text/csv,application/json,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                onChange={handleV2Upload}
                className="hidden"
              />
            </label>
          </div>
        </div>

        {v2Error && (
          <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-900">{v2Error}</div>
        )}

        {v2Report ? (
          <div className="overflow-x-auto border border-slate-200 rounded-lg">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 text-slate-600 text-[10px] border-b border-slate-200">
                <tr>
                  <th className="px-3 py-2.5">Indicateur</th>
                  <th className="px-3 py-2.5 text-right">v1 ({report.datasetName})</th>
                  <th className="px-3 py-2.5 text-right">v2 ({v2Name})</th>
                  <th className="px-3 py-2.5 text-right">Écart (Δ)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono tabular-nums">
                {[
                  {
                    label: 'Disparate Impact (DIR)',
                    v1: report.disparateImpactRatio.toFixed(3),
                    v2: v2Report.disparateImpactRatio.toFixed(3),
                    delta: `${v2Report.disparateImpactRatio - report.disparateImpactRatio >= 0 ? '+' : ''}${(v2Report.disparateImpactRatio - report.disparateImpactRatio).toFixed(3)}`,
                    ok: Math.abs(1 - v2Report.disparateImpactRatio) <= Math.abs(1 - report.disparateImpactRatio)
                  },
                  {
                    label: '|EOD| (Écart sensibilité)',
                    v1: `${(Math.abs(report.equalOpportunityDiff) * 100).toFixed(1)}%`,
                    v2: `${(Math.abs(v2Report.equalOpportunityDiff) * 100).toFixed(1)}%`,
                    delta: `${(Math.abs(v2Report.equalOpportunityDiff) - Math.abs(report.equalOpportunityDiff)) * 100 >= 0 ? '+' : ''}${((Math.abs(v2Report.equalOpportunityDiff) - Math.abs(report.equalOpportunityDiff)) * 100).toFixed(1)} pts`,
                    ok: Math.abs(v2Report.equalOpportunityDiff) <= Math.abs(report.equalOpportunityDiff)
                  },
                  {
                    label: 'Faux négatifs groupe comparé',
                    v1: `${(report.unprivilegedMetrics.falseNegativeRate * 100).toFixed(1)}%`,
                    v2: `${(v2Report.unprivilegedMetrics.falseNegativeRate * 100).toFixed(1)}%`,
                    delta: `${(v2Report.unprivilegedMetrics.falseNegativeRate - report.unprivilegedMetrics.falseNegativeRate) * 100 >= 0 ? '+' : ''}${((v2Report.unprivilegedMetrics.falseNegativeRate - report.unprivilegedMetrics.falseNegativeRate) * 100).toFixed(1)} pts`,
                    ok: v2Report.unprivilegedMetrics.falseNegativeRate <= report.unprivilegedMetrics.falseNegativeRate
                  },
                  {
                    label: 'Exactitude globale',
                    v1: `${(report.overallAccuracy * 100).toFixed(1)}%`,
                    v2: `${(v2Report.overallAccuracy * 100).toFixed(1)}%`,
                    delta: `${(v2Report.overallAccuracy - report.overallAccuracy) * 100 >= 0 ? '+' : ''}${((v2Report.overallAccuracy - report.overallAccuracy) * 100).toFixed(1)} pts`,
                    ok: v2Report.overallAccuracy >= report.overallAccuracy
                  }
                ].map((r) => (
                  <tr key={r.label}>
                    <td className="px-3 py-2.5 font-sans font-semibold text-slate-900">{r.label}</td>
                    <td className="px-3 py-2.5 text-right text-slate-600">{r.v1}</td>
                    <td className="px-3 py-2.5 text-right font-bold text-slate-900">{r.v2}</td>
                    <td className={`px-3 py-2.5 text-right font-semibold ${r.ok ? 'text-emerald-700' : 'text-amber-700'}`}>
                      {r.delta}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-xs text-slate-500">
            Aucun fichier v2 importé. Les colonnes utilisées seront les mêmes que votre mappage actuel.
          </p>
        )}
      </div>

      {/* Row-by-row inspection table */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Détail des lignes ({filteredRows.length} / {parsedRows.length})
            </h3>
            <p className="text-xs text-slate-500">
              Cliquez sur « Analyser » pour passer à l'Étape 3 sur une ligne réelle précise.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="ID, groupe, VP/FN..."
                className="text-xs pl-8 pr-3 py-1.5 rounded-lg border border-slate-300 w-44 sm:w-52"
              />
              <Filter className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2" />
            </div>
            <select
              value={groupFilter}
              onChange={(e) => {
                setGroupFilter(e.target.value as 'all' | 'privileged' | 'unprivileged');
                setCurrentPage(1);
              }}
              className="text-xs px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white"
            >
              <option value="all">Tous les groupes</option>
              <option value="privileged">Groupe référence</option>
              <option value="unprivileged">Groupe comparé</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto border border-slate-200 rounded-lg">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 text-[11px]">
              <tr>
                <th className="px-3 py-2.5">ID</th>
                <th className="px-3 py-2.5">Groupe</th>
                <th className="px-3 py-2.5 text-right">Score</th>
                <th className="px-3 py-2.5 text-center">Décision</th>
                <th className="px-3 py-2.5 text-center">Issue réelle</th>
                <th className="px-3 py-2.5 text-center">Classe</th>
                <th className="px-3 py-2.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginatedRows.map((row) => (
                <tr key={row.rowIndex} className="hover:bg-slate-50">
                  <td className="px-3 py-2.5 font-mono font-semibold text-slate-900">{row.id}</td>
                  <td className="px-3 py-2.5">
                    <span className="text-slate-800">{row.group}</span>
                    {row.secondaryGroup && (
                      <span className="text-slate-400 text-[11px] ml-1.5">· {row.secondaryGroup}</span>
                    )}
                  </td>
                  <td className="px-3 py-2.5 text-right font-mono tabular-nums font-semibold text-slate-900">
                    {(row.score * 100).toFixed(1)}%
                  </td>
                  <td className="px-3 py-2.5 text-center">
                    <span className={row.decision ? 'text-blue-700 font-semibold' : 'text-slate-500'}>
                      {row.decision ? 'Positif' : 'Négatif'}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 text-center">
                    <span className={row.truth ? 'text-emerald-700 font-semibold' : 'text-slate-500'}>
                      {row.truth ? 'Oui' : 'Non'}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 text-center font-mono font-bold text-slate-700">
                    {row.classification}
                  </td>
                  <td className="px-3 py-2.5 text-right">
                    <button
                      type="button"
                      onClick={() => onInspectRow(row.rowIndex)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-blue-200 bg-blue-50 hover:bg-blue-100 text-blue-700 text-[11px] font-semibold"
                    >
                      <span>Analyser</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="flex items-center justify-between text-xs text-slate-600">
            <span className="font-mono tabular-nums">Page {safePage} / {totalPages}</span>
            <div className="flex gap-1.5">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Précédent</span>
              </button>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40"
              >
                <span>Suivant</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
