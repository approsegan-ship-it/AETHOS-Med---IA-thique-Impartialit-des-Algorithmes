import React, { useMemo } from 'react';
import { ModelId } from '../types/ethics';
import { CLINICAL_MODELS } from '../data/clinicalModels';
import { computeModelReport } from '../utils/fairnessCalculator';
import { downloadFairnessAuditPdf, downloadModelCardPdf, downloadModelCardJson } from '../utils/pdfGenerator';
import { X, Printer, ShieldCheck, Award, CheckCircle2, FileBadge, FileDown, AlertTriangle, FileJson } from 'lucide-react';

interface AuditReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedModelId: ModelId;
  threshold: number;
  isMitigated: boolean;
}

export const AuditReportModal: React.FC<AuditReportModalProps> = ({
  isOpen,
  onClose,
  selectedModelId,
  threshold,
  isMitigated
}) => {
  const auditRef = useMemo(() => {
    const code = selectedModelId.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 6);
    return `AETHOS-2026-${code}-T${Math.round(threshold * 100)}`;
  }, [selectedModelId, threshold]);

  if (!isOpen) return null;

  const model = CLINICAL_MODELS[selectedModelId];
  const report = computeModelReport(selectedModelId, threshold);

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-xl max-w-4xl w-full border border-slate-200 shadow-2xl overflow-hidden my-8">
        {/* Modal Toolbar */}
        <div className="bg-slate-900 text-white px-6 py-3.5 flex flex-wrap items-center justify-between gap-2 no-print">
          <div className="flex items-center gap-2">
            <FileBadge className="w-5 h-5 text-blue-400" />
            <span className="font-bold text-sm tracking-tight">
              AETHOS-Med — Rapport &amp; Model Card ({auditRef})
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => downloadFairnessAuditPdf(report, auditRef, isMitigated)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors whitespace-nowrap"
            >
              <FileDown className="w-3.5 h-3.5" />
              <span>Rapport PDF</span>
            </button>
            <button
              type="button"
              onClick={() => downloadModelCardPdf(report, auditRef, isMitigated)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors whitespace-nowrap"
            >
              <FileDown className="w-3.5 h-3.5" />
              <span>Model Card PDF</span>
            </button>
            <button
              type="button"
              onClick={() => downloadModelCardJson(report, auditRef)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-colors whitespace-nowrap"
            >
              <FileJson className="w-3.5 h-3.5" />
              <span>JSON</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-colors whitespace-nowrap"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Imprimer</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Fermer"
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Certificate Body */}
        <div className="p-6 sm:p-8 space-y-6 text-slate-800 printable-area">
          <div className="text-center space-y-2 border-b border-slate-200 pb-5">
            <div className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-blue-50 border border-blue-200 text-blue-800 mb-1">
              <Award className="w-6 h-6" />
            </div>
            <h1 className="text-lg font-extrabold uppercase tracking-wider text-slate-950">
              Rapport d'Audit d'Impartialité & Transparence Algorithmique
            </h1>
            <p className="text-xs text-slate-600 max-w-xl mx-auto">
              Évaluation statistique et déontologique alignée sur le <strong>Manuel d'Éthique Médicale de l'AMM (3ᵉ Éd.)</strong> et les <strong>Directives OMS</strong>.
            </p>
            <div className="flex flex-wrap justify-center items-center gap-3 text-xs font-mono text-slate-600 pt-1">
              <span>Date : {new Date().toLocaleDateString('fr-FR')}</span>
              <span>·</span>
              <span>Réf : {auditRef}</span>
              <span>·</span>
              <span>Seuil actif : {threshold.toFixed(2)}</span>
            </div>
          </div>

          <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-[11px] text-amber-950 flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <p>
              <strong>Avertissement Expérimental :</strong> Les résultats ci-dessous sont calculés à des fins de gouvernance et de recherche sur cohortes de test. Ils ne constituent ni une validation médicale ni une certification réglementaire clinique.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs bg-slate-50 p-4 rounded-xl border border-slate-200">
            <div>
              <span className="text-slate-500 block">Système Évalué :</span>
              <strong className="text-slate-900 text-sm">{model.name}</strong>
            </div>
            <div>
              <span className="text-slate-500 block">Catégorie Médicale & Criticité :</span>
              <span className="font-semibold text-slate-800">
                {model.category} ({model.riskClass})
              </span>
            </div>
            <div className="md:col-span-2 pt-2 border-t border-slate-200">
              <span className="text-slate-500 block">Attribut Protégé Audité :</span>
              <span className="font-mono text-slate-800">
                {model.protectedGroup.label} — {model.protectedGroup.rationale}
              </span>
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
              Comparatif des Métriques d'Impartialité (Seuil {threshold.toFixed(2)})
            </h3>
            <div className="overflow-x-auto border border-slate-200 rounded-xl">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-100 text-slate-700 uppercase font-semibold text-[10px]">
                  <tr>
                    <th className="px-4 py-3">Métrique</th>
                    <th className="px-4 py-3">Modèle Brut</th>
                    <th className="px-4 py-3">Modèle Débiaisé</th>
                    <th className="px-4 py-3">Seuil Cible / AMM</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono tabular-nums text-xs">
                  <tr>
                    <td className="px-4 py-2.5 font-sans font-medium text-slate-900">Disparate Impact Ratio (DIR)</td>
                    <td className="px-4 py-2.5 text-rose-700 font-bold">
                      {report.unmitigated.disparateImpactRatio.toFixed(2)}
                    </td>
                    <td className="px-4 py-2.5 text-emerald-700 font-bold">
                      {report.mitigated.disparateImpactRatio.toFixed(2)}
                    </td>
                    <td className="px-4 py-2.5 text-slate-600 font-sans">0.80 à 1.25</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-2.5 font-sans font-medium text-slate-900">Equal Opportunity Diff (EOD)</td>
                    <td className="px-4 py-2.5 text-rose-700">
                      {(report.unmitigated.equalOpportunityDiff * 100).toFixed(1)}%
                    </td>
                    <td className="px-4 py-2.5 text-emerald-700">
                      {(report.mitigated.equalOpportunityDiff * 100).toFixed(1)}%
                    </td>
                    <td className="px-4 py-2.5 text-slate-600 font-sans">&lt; ±10%</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-2.5 font-sans font-medium text-slate-900">Statistical Parity Diff (SPD)</td>
                    <td className="px-4 py-2.5 text-slate-700">
                      {(report.unmitigated.statisticalParityDiff * 100).toFixed(1)}%
                    </td>
                    <td className="px-4 py-2.5 text-emerald-700">
                      {(report.mitigated.statisticalParityDiff * 100).toFixed(1)}%
                    </td>
                    <td className="px-4 py-2.5 text-slate-600 font-sans">Proche de 0%</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-2.5 font-sans font-medium text-slate-900">Exactitude Globale</td>
                    <td className="px-4 py-2.5 text-slate-700">
                      {(report.unmitigated.overallAccuracy * 100).toFixed(1)}%
                    </td>
                    <td className="px-4 py-2.5 text-blue-700 font-bold">
                      {(report.mitigated.overallAccuracy * 100).toFixed(1)}%
                    </td>
                    <td className="px-4 py-2.5 text-slate-600 font-sans">Primum non nocere</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
            <div className="p-3.5 bg-emerald-50 rounded-xl border border-emerald-200 text-xs text-emerald-950 space-y-1">
              <span className="font-bold flex items-center gap-1.5 text-emerald-800">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Autonomie & Consentement
              </span>
              <p className="text-[11px] text-emerald-900">
                Notice patient générable en PDF, droit de refus garanti et maintien de la décision humaine finale.
              </p>
            </div>

            <div className="p-3.5 bg-emerald-50 rounded-xl border border-emerald-200 text-xs text-emerald-950 space-y-1">
              <span className="font-bold flex items-center gap-1.5 text-emerald-800">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Non-Discrimination (Genève)
              </span>
              <p className="text-[11px] text-emerald-900">
                Neutralisation des pénalités directes liées à l'âge, au genre, au statut social ou cognitif.
              </p>
            </div>

            <div className="p-3.5 bg-blue-50 rounded-xl border border-blue-200 text-xs text-blue-950 space-y-1">
              <span className="font-bold flex items-center gap-1.5 text-blue-800">
                <ShieldCheck className="w-4 h-4 text-blue-700" />
                Gouvernance Collégiale
              </span>
              <p className="text-[11px] text-blue-900">
                Aligné sur les 6 étapes décisionnelles de l'AMM avec réévaluation rétrospective.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
