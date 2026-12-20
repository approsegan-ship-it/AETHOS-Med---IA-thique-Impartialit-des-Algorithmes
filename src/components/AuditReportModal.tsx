import React, { useState } from 'react';
import { useDataset } from '../contexts/DatasetContext';
import {
  downloadCustomDatasetPdf,
  downloadModelCardJson,
  downloadModelCardPdf
} from '../utils/pdfGenerator';
import { downloadAuditZipBundle } from '../utils/bundleExporter';
import {
  X,
  Printer,
  FileBadge,
  FileDown,
  FileJson,
  FileArchive,
  Upload,
  Award
} from 'lucide-react';

interface AuditReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onGoData: () => void;
}

export const AuditReportModal: React.FC<AuditReportModalProps> = ({ isOpen, onClose, onGoData }) => {
  const { meta, columns, rows, mapping, report, intersectionalMatrix, correlations } = useDataset();
  const [isExportingZip, setIsExportingZip] = useState(false);

  if (!isOpen) return null;

  const auditRef = report ? `AETHOS-T${Math.round(mapping.threshold * 100)}-N${report.validRows}` : 'AETHOS-VIDE';

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-xl max-w-4xl w-full border border-slate-200 shadow-2xl overflow-hidden my-8">
        <div className="bg-slate-900 text-white px-6 py-3.5 flex flex-wrap items-center justify-between gap-2 no-print">
          <div className="flex items-center gap-2">
            <FileBadge className="w-5 h-5 text-blue-400" />
            <span className="font-bold text-sm tracking-tight">
              Export du Rapport &amp; Model Card ({auditRef})
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {report && report.validRows > 0 && (
              <>
                <button
                  type="button"
                  onClick={() => downloadCustomDatasetPdf(report, meta, auditRef, intersectionalMatrix)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold whitespace-nowrap"
                >
                  <FileDown className="w-3.5 h-3.5" />
                  <span>Rapport PDF</span>
                </button>
                <button
                  type="button"
                  onClick={() => downloadModelCardPdf(report, meta, columns, correlations, auditRef)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold whitespace-nowrap"
                >
                  <FileDown className="w-3.5 h-3.5" />
                  <span>Model Card PDF</span>
                </button>
                <button
                  type="button"
                  onClick={() => downloadModelCardJson(report, meta, columns, correlations, auditRef)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold whitespace-nowrap"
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
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-white text-xs font-semibold whitespace-nowrap disabled:opacity-50"
                >
                  <FileArchive className="w-3.5 h-3.5" />
                  <span>{isExportingZip ? 'ZIP...' : 'Dossier .ZIP'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold whitespace-nowrap"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Imprimer</span>
                </button>
              </>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Fermer"
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {!report || report.validRows === 0 ? (
          <div className="p-10 text-center space-y-4">
            <Upload className="w-8 h-8 text-slate-400 mx-auto" />
            <div className="space-y-1 max-w-md mx-auto">
              <h2 className="text-base font-bold text-slate-900">
                Ajoutez d'abord vos données pour générer un rapport
              </h2>
              <p className="text-xs text-slate-600">
                Aucun rapport pré-rempli ou fictif n'est généré. Saisissez ou importez un fichier CSV/JSON à l'Étape 1 pour exporter vos résultats réels.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                onClose();
                onGoData();
              }}
              className="px-4 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold"
            >
              Aller à l'Étape 1
            </button>
          </div>
        ) : (
          <div className="p-6 sm:p-8 space-y-6 text-slate-800 printable-area">
            <div className="text-center space-y-2 border-b border-slate-200 pb-5">
              <div className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-blue-50 border border-blue-200 text-blue-800">
                <Award className="w-6 h-6" />
              </div>
              <h1 className="text-lg font-extrabold text-slate-950">
                Rapport d'Audit d'Impartialité Algorithmique
              </h1>
              <p className="text-xs text-slate-600">
                Calculé exclusivement à partir des données fournies par l'utilisateur · {new Date().toLocaleDateString('fr-FR')} · Réf : {auditRef}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs bg-slate-50 p-4 rounded-xl border border-slate-200">
              <div>
                <span className="text-slate-500 block">Système / étude</span>
                <strong className="text-slate-900 text-sm">{meta.name || report.datasetName}</strong>
              </div>
              <div>
                <span className="text-slate-500 block">Domaine &amp; source</span>
                <span className="font-semibold text-slate-800">
                  {meta.domain || 'Non précisé'} · {meta.sourceFileName || 'Saisie manuelle'}
                </span>
              </div>
              <div className="md:col-span-2 pt-2 border-t border-slate-200">
                <span className="text-slate-500 block">Attribut évalué &amp; seuil actif</span>
                <span className="font-mono text-slate-800">
                  {report.protectedColumn} (réf. : {report.privilegedLabel} vs {report.unprivilegedLabel}) · Seuil {report.threshold.toFixed(2)} · {report.validRows} lignes valides
                </span>
              </div>
            </div>

            <div className="overflow-x-auto border border-slate-200 rounded-xl">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-100 text-slate-700 font-semibold text-[11px]">
                  <tr>
                    <th className="px-4 py-3">Indicateur</th>
                    <th className="px-4 py-3 text-right">Valeur calculée</th>
                    <th className="px-4 py-3">Repère</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono tabular-nums">
                  <tr>
                    <td className="px-4 py-2.5 font-sans font-medium text-slate-900">Disparate Impact (DIR)</td>
                    <td className="px-4 py-2.5 text-right font-bold">{report.disparateImpactRatio.toFixed(3)}</td>
                    <td className="px-4 py-2.5 font-sans text-slate-600">0.80 à 1.25 (règle des 80 %)</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-2.5 font-sans font-medium text-slate-900">Equal Opportunity (EOD)</td>
                    <td className="px-4 py-2.5 text-right">{(report.equalOpportunityDiff * 100).toFixed(1)}%</td>
                    <td className="px-4 py-2.5 font-sans text-slate-600">Cible &lt; ±10 %</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-2.5 font-sans font-medium text-slate-900">Parité statistique (SPD)</td>
                    <td className="px-4 py-2.5 text-right">{(report.statisticalParityDiff * 100).toFixed(1)}%</td>
                    <td className="px-4 py-2.5 font-sans text-slate-600">Proche de 0 %</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-2.5 font-sans font-medium text-slate-900">Exactitude globale</td>
                    <td className="px-4 py-2.5 text-right font-bold text-blue-700">
                      {(report.overallAccuracy * 100).toFixed(1)}%
                    </td>
                    <td className="px-4 py-2.5 font-sans text-slate-600">Mesurée sur vos lignes</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-[11px] text-slate-600">
              Document généré par un outil expérimental d'audit statistique et de gouvernance (AETHOS-Med). Ne constitue pas une validation médicale ni une certification réglementaire.
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
