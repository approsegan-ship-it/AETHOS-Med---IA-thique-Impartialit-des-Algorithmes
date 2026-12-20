import React, { useMemo, useState } from 'react';
import { useDataset } from '../contexts/DatasetContext';
import { computeRowExplanation } from '../utils/fairnessCalculator';
import {
  downloadCustomDatasetPdf,
  downloadModelCardJson,
  downloadModelCardPdf,
  downloadRowNoticePdf
} from '../utils/pdfGenerator';
import { downloadAuditZipBundle } from '../utils/bundleExporter';
import {
  Upload,
  ArrowRight,
  FileDown,
  FileCheck2,
  FileJson,
  FileArchive,
  Sliders,
  BarChart3,
  Sparkles,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';

interface ExplainabilityXAIModuleProps {
  onGoData: () => void;
  onGoGemini: () => void;
}

export const ExplainabilityXAIModule: React.FC<ExplainabilityXAIModuleProps> = ({
  onGoData,
  onGoGemini
}) => {
  const {
    meta,
    columns,
    rows,
    mapping,
    parsedRows,
    report,
    intersectionalMatrix,
    correlations,
    selectedRowIndex,
    setSelectedRowIndex
  } = useDataset();

  const [simulatedShift, setSimulatedShift] = useState<number>(0);
  const [isExportingZip, setIsExportingZip] = useState<boolean>(false);

  const explanation = useMemo(() => {
    if (selectedRowIndex === null || parsedRows.length === 0) return null;
    return computeRowExplanation(parsedRows, selectedRowIndex, correlations, mapping.threshold);
  }, [parsedRows, selectedRowIndex, correlations, mapping.threshold]);

  if (!report || !explanation || parsedRows.length === 0) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-4">
        <div className="w-12 h-12 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center mx-auto">
          <Upload className="w-5 h-5 text-slate-600" />
        </div>
        <div className="space-y-1 max-w-md mx-auto">
          <h2 className="text-base font-bold text-slate-900">
            Ajoutez vos données pour expliquer chaque décision
          </h2>
          <p className="text-xs text-slate-600 leading-relaxed">
            Aucun poids SHAP fictif n'est généré. Une fois vos propres lignes saisies ou importées, vous pourrez inspecter chaque dossier, sa position statistique et exporter vos rapports PDF / Model Card.
          </p>
        </div>
        <button
          type="button"
          onClick={onGoData}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold"
        >
          <span>Étape 1 : Ajouter mes données</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    );
  }

  const { parsed } = explanation;
  const auditRef = `AETHOS-T${Math.round(mapping.threshold * 100)}-N${report.validRows}`;
  const simulatedScore = Math.max(0, Math.min(1, parsed.score + simulatedShift));
  const simulatedDecision = simulatedScore >= mapping.threshold;
  const decisionChanged = simulatedDecision !== parsed.decision;

  return (
    <div className="space-y-6">
      {/* Header & Direct Exports */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="text-xs text-slate-500">
            Étape 3 sur 3 · Explications statistiques exactes sur vos données (zéro coefficient inventé)
          </div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">
            Expliquer un dossier &amp; exporter les livrables
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => downloadCustomDatasetPdf(report, meta, auditRef, intersectionalMatrix)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-blue-700 hover:bg-blue-800 text-white"
          >
            <FileDown className="w-3.5 h-3.5" />
            <span>Rapport PDF</span>
          </button>
          <button
            type="button"
            onClick={() => downloadModelCardPdf(report, meta, columns, correlations, auditRef)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-white text-slate-800 border border-slate-300 hover:bg-slate-50"
          >
            <FileCheck2 className="w-3.5 h-3.5 text-emerald-700" />
            <span>Model Card PDF</span>
          </button>
          <button
            type="button"
            onClick={() => downloadModelCardJson(report, meta, columns, correlations, auditRef)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200"
          >
            <FileJson className="w-3.5 h-3.5" />
            <span>JSON</span>
          </button>
          <button
            type="button"
            disabled={isExportingZip}
            onClick={async () => {
              setIsExportingZip(true);
              try {
                await downloadAuditZipBundle({
                  report,
                  meta,
                  columns,
                  rows,
                  correlations,
                  intersectional: intersectionalMatrix,
                  auditRef
                });
              } finally {
                setIsExportingZip(false);
              }
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-white disabled:opacity-50"
          >
            <FileArchive className="w-3.5 h-3.5" />
            <span>{isExportingZip ? 'ZIP...' : 'Dossier .ZIP'}</span>
          </button>
        </div>
      </div>

      {/* Row selector + Individual Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-900 mb-1.5">
              Sélectionner une de vos lignes ({parsedRows.length})
            </label>
            <select
              value={parsed.rowIndex}
              onChange={(e) => {
                setSelectedRowIndex(Number(e.target.value));
                setSimulatedShift(0);
              }}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white font-mono text-xs"
            >
              {parsedRows.slice(0, 200).map((r) => (
                <option key={r.rowIndex} value={r.rowIndex}>
                  {r.id} — {r.group} ({(r.score * 100).toFixed(1)}% · {r.classification})
                </option>
              ))}
            </select>
          </div>

          <div className="p-4 bg-slate-50 rounded-lg border border-slate-200 space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-500">Identifiant</span>
              <strong className="font-mono text-slate-900">{parsed.id}</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Groupe</span>
              <strong className="font-mono text-slate-900">{parsed.group}</strong>
            </div>
            {parsed.secondaryGroup && (
              <div className="flex justify-between">
                <span className="text-slate-500">2ᵉ axe</span>
                <strong className="font-mono text-slate-900">{parsed.secondaryGroup}</strong>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-slate-500">Issue réelle renseignée</span>
              <strong className={parsed.truth ? 'text-emerald-700' : 'text-slate-700'}>
                {parsed.truth ? 'Positive (Oui)' : 'Négative (Non)'}
              </strong>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Résultat vs seuil ({mapping.threshold.toFixed(2)})</span>
              <strong className="font-mono text-slate-900">
                {parsed.decision ? 'Positif' : 'Négatif'} ({parsed.classification})
              </strong>
            </div>
          </div>

          <button
            type="button"
            onClick={() => downloadRowNoticePdf(meta.name || report.datasetName, explanation, mapping.threshold)}
            className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold border border-slate-300 bg-white hover:bg-slate-50 text-slate-900"
          >
            <FileDown className="w-3.5 h-3.5 text-blue-700" />
            <span>Notice individuelle PDF ({parsed.id})</span>
          </button>
        </div>

        {/* Exact Statistical Position */}
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl p-5 space-y-5">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono tabular-nums">
            <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
              <span className="text-[11px] font-sans text-slate-500 block">Score observé</span>
              <span className="text-xl font-bold text-slate-900">{(parsed.score * 100).toFixed(1)}%</span>
            </div>
            <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
              <span className="text-[11px] font-sans text-slate-500 block">Distance au seuil</span>
              <span
                className={`text-xl font-bold ${
                  explanation.distanceToThreshold >= 0 ? 'text-blue-700' : 'text-amber-700'
                }`}
              >
                {explanation.distanceToThreshold >= 0 ? '+' : ''}
                {(explanation.distanceToThreshold * 100).toFixed(1)} pts
              </span>
            </div>
            <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
              <span className="text-[11px] font-sans text-slate-500 block">Écart / groupe</span>
              <span className="text-xl font-bold text-slate-900">
                {explanation.deltaVsGroupMean >= 0 ? '+' : ''}
                {(explanation.deltaVsGroupMean * 100).toFixed(1)} pts
              </span>
            </div>
            <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
              <span className="text-[11px] font-sans text-slate-500 block">Rang percentile</span>
              <span className="text-xl font-bold text-slate-900">{explanation.percentile}ᵉ</span>
            </div>
          </div>

          {/* Visual position bar */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs text-slate-600">
              <span>Position du score sur l'échelle 0–100 %</span>
              <span className="font-mono tabular-nums">
                Moy. cohorte : {(explanation.cohortMeanScore * 100).toFixed(1)}% · Moy. {parsed.group} : {(explanation.groupMeanScore * 100).toFixed(1)}%
              </span>
            </div>
            <div className="relative h-6 bg-slate-100 rounded-lg border border-slate-200 overflow-hidden">
              <div
                className="h-full bg-blue-700/80 transition-all"
                style={{ width: `${Math.min(100, Math.max(2, parsed.score * 100))}%` }}
              />
              <div
                className="absolute top-0 bottom-0 w-0.5 bg-slate-950"
                style={{ left: `${mapping.threshold * 100}%` }}
                title={`Seuil ${mapping.threshold.toFixed(2)}`}
              />
            </div>
          </div>

          {/* Counterfactual threshold simulator on real score */}
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-bold text-slate-900 flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5 text-blue-700" />
                <span>Simulation de variation sur ce dossier</span>
              </span>
              <span className="font-mono tabular-nums text-slate-700">
                Ajustement : {simulatedShift >= 0 ? '+' : ''}
                {(simulatedShift * 100).toFixed(0)} pts → {(simulatedScore * 100).toFixed(1)}%
              </span>
            </div>
            <input
              type="range"
              min="-0.5"
              max="0.5"
              step="0.01"
              value={simulatedShift}
              onChange={(e) => setSimulatedShift(parseFloat(e.target.value))}
              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-700"
            />
            <div className="flex items-center gap-2 text-xs">
              {decisionChanged ? (
                <>
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                  <span className="text-amber-900 font-medium">
                    À ce niveau, la décision basculerait de <strong>{parsed.decision ? 'Positive' : 'Négative'}</strong> vers{' '}
                    <strong>{simulatedDecision ? 'Positive' : 'Négative'}</strong>.
                  </span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span className="text-slate-700">
                    La décision reste <strong>{simulatedDecision ? 'Positive' : 'Négative'}</strong> (seuil à {(mapping.threshold * 100).toFixed(0)}%).
                  </span>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Real numeric column correlations (only if user CSV has extra numeric columns) */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-blue-700" />
              <span>Influence statistique réelle des colonnes numériques supplémentaires</span>
            </h2>
            <p className="text-xs text-slate-500">
              Corrélation de Pearson calculée directement à partir de votre fichier (aucun poids estimé ni simulé).
            </p>
          </div>
        </div>

        {explanation.numericDetails.length > 0 ? (
          <div className="overflow-x-auto border border-slate-200 rounded-lg">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 text-[11px]">
                <tr>
                  <th className="px-3 py-2.5">Colonne</th>
                  <th className="px-3 py-2.5 text-right">Valeur ({parsed.id})</th>
                  <th className="px-3 py-2.5 text-right">Moyenne cohorte</th>
                  <th className="px-3 py-2.5 text-right">Écart</th>
                  <th className="px-3 py-2.5 text-right">Corrélation score (r)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono tabular-nums">
                {explanation.numericDetails.map((d) => (
                  <tr key={d.column}>
                    <td className="px-3 py-2.5 font-sans font-semibold text-slate-900">{d.column}</td>
                    <td className="px-3 py-2.5 text-right font-bold text-slate-900">{d.value}</td>
                    <td className="px-3 py-2.5 text-right text-slate-600">{d.cohortMean}</td>
                    <td className="px-3 py-2.5 text-right text-slate-700">
                      {d.deltaVsMean >= 0 ? '+' : ''}{d.deltaVsMean}
                    </td>
                    <td className={`px-3 py-2.5 text-right font-bold ${d.correlationWithScore >= 0 ? 'text-blue-700' : 'text-amber-700'}`}>
                      {d.correlationWithScore >= 0 ? '+' : ''}{d.correlationWithScore.toFixed(3)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-xs text-slate-500 bg-slate-50 border border-slate-100 rounded-lg p-4">
            Votre jeu de données contient uniquement les colonnes de base (groupe, score, issue réelle). Si vous ajoutez des colonnes numériques (âge, revenu, ancienneté, score clinique, etc.) dans votre CSV, leur corrélation réelle avec le score apparaîtra automatiquement ici.
          </p>
        )}
      </div>

      {/* Bridge to Gemini Ethical Audit */}
      <div className="bg-slate-900 text-white rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h3 className="text-sm font-bold flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-blue-300" />
            <span>Approfondir avec l'Auditeur IA Déontologique</span>
          </h3>
          <p className="text-xs text-slate-300">
            Soumettez la description de votre système réel à l'analyse déontologique Gemini (alignée sur le Manuel AMM).
          </p>
        </div>
        <button
          type="button"
          onClick={onGoGemini}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-white hover:bg-slate-100 text-slate-900 text-xs font-semibold shrink-0"
        >
          <span>Ouvrir l'Auditeur IA</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
