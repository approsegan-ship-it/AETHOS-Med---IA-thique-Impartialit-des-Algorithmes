import React, { useMemo, useState } from 'react';
import { ModelId } from '../types/ethics';
import { CLINICAL_MODELS } from '../data/clinicalModels';
import { computeModelReport } from '../utils/fairnessCalculator';
import { AMM_PILLARS } from '../data/ammHandbookData';
import { TabKey } from './Navbar';
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  Eye,
  FileDown,
  Scale,
  ShieldAlert,
  Sparkles,
  Upload
} from 'lucide-react';
import { downloadFairnessAuditPdf } from '../utils/pdfGenerator';

interface DashboardModuleProps {
  selectedModelId: ModelId;
  threshold: number;
  onSelectModelAndAudit: (id: ModelId, tab: TabKey) => void;
  onNavigate: (tab: TabKey) => void;
}

export const DashboardModule: React.FC<DashboardModuleProps> = ({
  selectedModelId,
  threshold,
  onSelectModelAndAudit,
  onNavigate
}) => {
  const [hoveredModel, setHoveredModel] = useState<ModelId | null>(null);

  const allReports = useMemo(() => {
    return (Object.keys(CLINICAL_MODELS) as ModelId[]).map((id) => ({
      descriptor: CLINICAL_MODELS[id],
      report: computeModelReport(id, threshold)
    }));
  }, [threshold]);

  const stats = useMemo(() => {
    const totalCohorts = allReports.reduce((acc, r) => acc + r.report.totalPatients, 0);
    const compliantUnmit = allReports.filter((r) => r.report.unmitigated.status === 'EQUITABLE').length;
    const compliantMit = allReports.filter((r) => r.report.mitigated.status === 'EQUITABLE').length;
    const avgDirUnmit =
      allReports.reduce((acc, r) => acc + r.report.unmitigated.disparateImpactRatio, 0) / allReports.length;
    const avgDirMit =
      allReports.reduce((acc, r) => acc + r.report.mitigated.disparateImpactRatio, 0) / allReports.length;

    return {
      totalModels: allReports.length,
      totalCohorts,
      compliantUnmit,
      compliantMit,
      avgDirUnmit,
      avgDirMit
    };
  }, [allReports]);

  const hoveredData = allReports.find((r) => r.descriptor.id === hoveredModel) || allReports[0];

  return (
    <div className="space-y-6">
      {/* Executive Header */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-slate-500">
            <Activity className="w-3.5 h-3.5 text-blue-700" />
            <span>Observatoire Exécutif · Seuil actif {threshold.toFixed(2)}</span>
          </div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">
            Tableau de Bord d'Impartialité & Gouvernance Déontologique
          </h1>
          <p className="text-xs text-slate-600 max-w-2xl">
            Vue transversale des 5 algorithmes cliniques audités sur {stats.totalCohorts} dossiers synthétiques, confrontés aux exigences du Manuel d'Éthique Médicale (AMM) et à la règle des 80% (DIR 0.80–1.25).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('fairness')}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-slate-900 text-white hover:bg-slate-800 transition-colors"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Importer un CSV / Audit</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('gemini-audit')}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border border-slate-300 bg-white text-slate-800 hover:bg-slate-50 transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5 text-blue-700" />
            <span>Audit IA Gemini</span>
          </button>
        </div>
      </div>

      {/* 4 Macro KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-1.5">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Algorithmes Surveillés
          </span>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono tabular-nums text-slate-900">
              {stats.totalModels}
            </span>
            <span className="text-xs font-mono text-slate-500">modèles · {stats.totalCohorts} cas</span>
          </div>
          <p className="text-[11px] text-slate-600">
            Soins intensifs, Sepsis, Oncologie, SSR, Palliatif
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-1.5">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            DIR Moyen (Modèles Bruts)
          </span>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono tabular-nums text-rose-700">
              {stats.avgDirUnmit.toFixed(2)}
            </span>
            <span className="text-xs font-mono text-slate-500">cible 0.80–1.25</span>
          </div>
          <p className="text-[11px] text-rose-700 font-medium">
            ✖ {stats.compliantUnmit}/{stats.totalModels} modèles conformes avant mitigation
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-1.5">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            DIR Moyen (Après Mitigation)
          </span>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono tabular-nums text-emerald-700">
              {stats.avgDirMit.toFixed(2)}
            </span>
            <span className="text-xs font-mono text-slate-500">cible 0.80–1.25</span>
          </div>
          <p className="text-[11px] text-emerald-700 font-medium">
            ● {stats.compliantMit}/{stats.totalModels} modèles équilibrés au seuil {threshold.toFixed(2)}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-1.5">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Référentiel Déontologique
          </span>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono tabular-nums text-blue-700">
              {AMM_PILLARS.length}
            </span>
            <span className="text-xs font-mono text-slate-500">piliers · 6 étapes AMM</span>
          </div>
          <p className="text-[11px] text-slate-600">
            Genève, Helsinki, Venise & OMS 2024
          </p>
        </div>
      </div>

      {/* Scientific SVG Chart + Hovered Detail Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Comparaison Inter-Modèles du Disparate Impact Ratio (DIR)
              </h2>
              <p className="text-xs text-slate-500">
                La bande verte [0.80 – 1.25] matérialise la zone d'impartialité réglementaire (Règle des 80%).
              </p>
            </div>
            <div className="flex items-center gap-4 text-[11px] font-mono">
              <span className="flex items-center gap-1.5 text-slate-700">
                <span className="w-2.5 h-2.5 bg-amber-500 inline-block rounded-xs" /> Brut
              </span>
              <span className="flex items-center gap-1.5 text-slate-700">
                <span className="w-2.5 h-2.5 bg-emerald-600 inline-block rounded-xs" /> Débiaisé
              </span>
            </div>
          </div>

          {/* Crisp SVG Grouped Bar Chart */}
          <div className="w-full overflow-x-auto">
            <svg viewBox="0 0 640 240" className="w-full min-w-[480px] h-60 select-none">
              {/* Compliance Band 0.80 - 1.25 (max Y = 1.60) */}
              {(() => {
                const chartTop = 18;
                const chartBottom = 195;
                const chartHeight = chartBottom - chartTop;
                const maxVal = 1.6;
                const yFor = (val: number) => chartBottom - (Math.min(maxVal, val) / maxVal) * chartHeight;
                const y080 = yFor(0.8);
                const y125 = yFor(1.25);

                return (
                  <>
                    {/* Grid lines */}
                    {[0, 0.4, 0.8, 1.0, 1.25, 1.6].map((tick) => {
                      const y = yFor(tick);
                      return (
                        <g key={tick}>
                          <line
                            x1={52}
                            y1={y}
                            x2={620}
                            y2={y}
                            stroke={tick === 0.8 || tick === 1.25 ? '#059669' : '#E2E8F0'}
                            strokeDasharray={tick === 0.8 || tick === 1.25 ? '4 3' : undefined}
                            strokeWidth={1}
                          />
                          <text
                            x={44}
                            y={y + 3}
                            textAnchor="end"
                            className="fill-slate-500 font-mono text-[10px]"
                          >
                            {tick.toFixed(2)}
                          </text>
                        </g>
                      );
                    })}

                    {/* Target Compliance Zone */}
                    <rect
                      x={52}
                      y={y125}
                      width={568}
                      height={y080 - y125}
                      fill="#10B981"
                      fillOpacity={0.09}
                    />

                    {/* Model Bars */}
                    {allReports.map((item, idx) => {
                      const groupX = 76 + idx * 108;
                      const dirRaw = item.report.unmitigated.disparateImpactRatio;
                      const dirMit = item.report.mitigated.disparateImpactRatio;
                      const yRaw = yFor(dirRaw);
                      const yMit = yFor(dirMit);
                      const isActive = item.descriptor.id === selectedModelId;

                      return (
                        <g
                          key={item.descriptor.id}
                          className="cursor-pointer"
                          onMouseEnter={() => setHoveredModel(item.descriptor.id)}
                          onClick={() => onSelectModelAndAudit(item.descriptor.id, 'fairness')}
                        >
                          <rect
                            x={groupX}
                            y={yRaw}
                            width={28}
                            height={Math.max(2, chartBottom - yRaw)}
                            rx={3}
                            fill="#F59E0B"
                            opacity={hoveredModel && hoveredModel !== item.descriptor.id ? 0.55 : 1}
                          />
                          <text
                            x={groupX + 14}
                            y={yRaw - 5}
                            textAnchor="middle"
                            className="fill-amber-800 font-mono text-[10px] font-semibold"
                          >
                            {dirRaw.toFixed(2)}
                          </text>

                          <rect
                            x={groupX + 34}
                            y={yMit}
                            width={28}
                            height={Math.max(2, chartBottom - yMit)}
                            rx={3}
                            fill="#059669"
                            opacity={hoveredModel && hoveredModel !== item.descriptor.id ? 0.55 : 1}
                          />
                          <text
                            x={groupX + 48}
                            y={yMit - 5}
                            textAnchor="middle"
                            className="fill-emerald-800 font-mono text-[10px] font-semibold"
                          >
                            {dirMit.toFixed(2)}
                          </text>

                          <text
                            x={groupX + 31}
                            y={chartBottom + 16}
                            textAnchor="middle"
                            className={`font-sans text-[10px] font-semibold ${
                              isActive ? 'fill-blue-700' : 'fill-slate-700'
                            }`}
                          >
                            {item.descriptor.name.split(':')[0].trim()}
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

        {/* Selected / Hovered Inspection Card */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <span className="text-[11px] font-mono uppercase tracking-wider text-slate-500">
                Inspection Rapide
              </span>
              <span className="text-[11px] font-mono font-semibold text-slate-700">
                {hoveredData.descriptor.riskClass}
              </span>
            </div>

            <div>
              <h3 className="text-sm font-bold text-slate-900">{hoveredData.descriptor.name}</h3>
              <p className="text-xs text-slate-500 mt-1">{hoveredData.descriptor.protectedGroup.label}</p>
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg">
                <span className="text-[10px] uppercase text-slate-500 block">EOD Brut</span>
                <span className="text-base font-bold font-mono tabular-nums text-rose-700">
                  {(hoveredData.report.unmitigated.equalOpportunityDiff * 100).toFixed(1)}%
                </span>
              </div>
              <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg">
                <span className="text-[10px] uppercase text-slate-500 block">EOD Débiaisé</span>
                <span className="text-base font-bold font-mono tabular-nums text-emerald-700">
                  {(hoveredData.report.mitigated.equalOpportunityDiff * 100).toFixed(1)}%
                </span>
              </div>
              <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg">
                <span className="text-[10px] uppercase text-slate-500 block">FNR Protégé (Brut)</span>
                <span className="text-base font-bold font-mono tabular-nums text-amber-700">
                  {(hoveredData.report.unmitigated.unprivilegedMetrics.falseNegativeRate * 100).toFixed(1)}%
                </span>
              </div>
              <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg">
                <span className="text-[10px] uppercase text-slate-500 block">Exactitude (Mit.)</span>
                <span className="text-base font-bold font-mono tabular-nums text-slate-900">
                  {(hoveredData.report.mitigated.overallAccuracy * 100).toFixed(1)}%
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => onSelectModelAndAudit(hoveredData.descriptor.id, 'fairness')}
              className="w-full py-2 px-3 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
            >
              <Scale className="w-3.5 h-3.5" />
              <span>Ouvrir l'Audit Complet</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onSelectModelAndAudit(hoveredData.descriptor.id, 'explainability')}
              className="w-full py-2 px-3 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
            >
              <Eye className="w-3.5 h-3.5 text-blue-700" />
              <span>Analyser les Valeurs SHAP</span>
            </button>
          </div>
        </div>
      </div>

      {/* Cross-Model Matrix Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              Matrice Comparative de Conformité Algorithmique
            </h2>
            <p className="text-xs text-slate-500">
              Synthèse quantitative au seuil décisionnel {threshold.toFixed(2)}
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 text-slate-600 uppercase text-[10px] font-semibold border-b border-slate-200">
              <tr>
                <th className="px-4 py-3">Algorithme</th>
                <th className="px-4 py-3">Attribut Protégé</th>
                <th className="px-4 py-3 text-right">DIR Brut</th>
                <th className="px-4 py-3 text-right">DIR Débiaisé</th>
                <th className="px-4 py-3 text-right">EOD Débiaisé</th>
                <th className="px-4 py-3">Statut Brut</th>
                <th className="px-4 py-3">Statut Mitigé</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {allReports.map(({ descriptor, report }) => {
                const rawCrit = report.unmitigated.status === 'BIAIS_CRITIQUE';
                const mitOk = report.mitigated.status === 'EQUITABLE';
                const auditRef = `AETHOS-${descriptor.id.toUpperCase()}-T${Math.round(threshold * 100)}`;

                return (
                  <tr key={descriptor.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3">
                      <div className="font-semibold text-slate-900">{descriptor.name.split(':')[0]}</div>
                      <div className="text-[11px] text-slate-500">{descriptor.riskClass}</div>
                    </td>
                    <td className="px-4 py-3 text-slate-700">{descriptor.protectedGroup.label}</td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums font-semibold text-rose-700">
                      {report.unmitigated.disparateImpactRatio.toFixed(2)}
                    </td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums font-semibold text-emerald-700">
                      {report.mitigated.disparateImpactRatio.toFixed(2)}
                    </td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums text-slate-700">
                      {(report.mitigated.equalOpportunityDiff * 100).toFixed(1)}%
                    </td>
                    <td className="px-4 py-3">
                      <span className={`font-medium ${rawCrit ? 'text-rose-700' : 'text-amber-700'}`}>
                        {rawCrit ? '✖ Critique' : '▲ Modéré'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`font-medium ${mitOk ? 'text-emerald-700' : 'text-amber-700'}`}>
                        {mitOk ? '● Équitable' : '▲ Réserve'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap space-x-1.5">
                      <button
                        type="button"
                        onClick={() => onSelectModelAndAudit(descriptor.id, 'fairness')}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-slate-200 bg-white hover:bg-slate-100 text-slate-800 text-[11px] font-semibold"
                      >
                        Auditer
                      </button>
                      <button
                        type="button"
                        onClick={() => downloadFairnessAuditPdf(report, auditRef, true)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-blue-200 bg-blue-50 hover:bg-blue-100 text-blue-800 text-[11px] font-semibold"
                        title="Télécharger le rapport PDF"
                      >
                        <FileDown className="w-3 h-3" />
                        PDF
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* AMM 4-Pillar Governance Strip */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900">
            Socle Déontologique de Référence (Manuel AMM 3ᵉ Édition)
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('amm-framework')}
            className="text-xs font-semibold text-blue-700 hover:underline flex items-center gap-1"
          >
            Ouvrir la checklist complète <ArrowRight className="w-3 h-3" />
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
          {AMM_PILLARS.map((pillar) => (
            <div key={pillar.id} className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-900">{pillar.title.split('(')[0].trim()}</span>
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              </div>
              <p className="text-[11px] text-slate-600 line-clamp-2">{pillar.definition}</p>
              <span className="block text-[10px] font-mono text-slate-400">{pillar.ammPageRef}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
