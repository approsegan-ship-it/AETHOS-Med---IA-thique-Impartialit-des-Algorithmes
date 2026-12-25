import React, { useState } from 'react';
import { useDataset } from '../contexts/DatasetContext';
import { useLanguage } from '../contexts/LanguageContext';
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
  const { lang, t } = useLanguage();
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
              {t.modal.title} ({auditRef})
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {report && report.validRows > 0 && (
              <>
                <button
                  type="button"
                  onClick={() => downloadCustomDatasetPdf(report, meta, auditRef, intersectionalMatrix, lang)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold whitespace-nowrap"
                >
                  <FileDown className="w-3.5 h-3.5" />
                  <span>{t.analyze.auditPdf}</span>
                </button>
                <button
                  type="button"
                  onClick={() => downloadModelCardPdf(report, meta, columns, correlations, auditRef, lang)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold whitespace-nowrap"
                >
                  <FileDown className="w-3.5 h-3.5" />
                  <span>{t.analyze.modelCardPdf}</span>
                </button>
                <button
                  type="button"
                  onClick={() => downloadModelCardJson(report, meta, columns, correlations, auditRef)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold whitespace-nowrap"
                >
                  <FileJson className="w-3.5 h-3.5" />
                  <span>{t.analyze.jsonBtn}</span>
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
                        auditRef,
                        lang
                      });
                    } finally {
                      setIsExportingZip(false);
                    }
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-white text-xs font-semibold whitespace-nowrap disabled:opacity-50"
                >
                  <FileArchive className="w-3.5 h-3.5" />
                  <span>{isExportingZip ? t.analyze.zipWorking : t.analyze.zipBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold whitespace-nowrap"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>{t.modal.print}</span>
                </button>
              </>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label={t.modal.close}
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
              <h2 className="text-base font-bold text-slate-900">{t.modal.emptyTitle}</h2>
              <p className="text-xs text-slate-600">{t.modal.emptyDesc}</p>
            </div>
            <button
              type="button"
              onClick={() => {
                onClose();
                onGoData();
              }}
              className="px-4 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold"
            >
              {t.modal.emptyCta}
            </button>
          </div>
        ) : (
          <div className="p-6 sm:p-8 space-y-6 text-slate-800 printable-area">
            <div className="text-center space-y-2 border-b border-slate-200 pb-5">
              <div className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-blue-50 border border-blue-200 text-blue-800">
                <Award className="w-6 h-6" />
              </div>
              <h1 className="text-lg font-extrabold text-slate-950">
                {t.modal.reportTitle}
              </h1>
              <p className="text-xs text-slate-600">
                {new Date().toLocaleDateString(lang)} · {auditRef}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs bg-slate-50 p-4 rounded-xl border border-slate-200">
              <div>
                <span className="text-slate-500 block">{t.modal.systemStudy}</span>
                <strong className="text-slate-900 text-sm">{meta.name || report.datasetName}</strong>
              </div>
              <div>
                <span className="text-slate-500 block">{t.modal.domainSource}</span>
                <span className="font-semibold text-slate-800">
                  {meta.domain || '-'} · {meta.sourceFileName || '-'}
                </span>
              </div>
              <div className="md:col-span-2 pt-2 border-t border-slate-200">
                <span className="text-slate-500 block">{t.modal.attrThreshold}</span>
                <span className="font-mono text-slate-800">
                  {report.protectedColumn} ({report.privilegedLabel} vs {report.unprivilegedLabel}) · {report.threshold.toFixed(2)} · {report.validRows}
                </span>
              </div>
            </div>

            <div className="overflow-x-auto border border-slate-200 rounded-xl">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-100 text-slate-700 font-semibold text-[11px]">
                  <tr>
                    <th className="px-4 py-3">{t.modal.indicator}</th>
                    <th className="px-4 py-3 text-end">{t.modal.computedValue}</th>
                    <th className="px-4 py-3">{t.modal.benchmark}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono tabular-nums">
                  <tr>
                    <td className="px-4 py-2.5 font-sans font-medium text-slate-900">Disparate Impact (DIR)</td>
                    <td className="px-4 py-2.5 text-end font-bold">{report.disparateImpactRatio.toFixed(3)}</td>
                    <td className="px-4 py-2.5 font-sans text-slate-600">0.80 – 1.25</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-2.5 font-sans font-medium text-slate-900">Equal Opportunity (EOD)</td>
                    <td className="px-4 py-2.5 text-end">{(report.equalOpportunityDiff * 100).toFixed(1)}%</td>
                    <td className="px-4 py-2.5 font-sans text-slate-600">&lt; ±10%</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-2.5 font-sans font-medium text-slate-900">Statistical Parity (SPD)</td>
                    <td className="px-4 py-2.5 text-end">{(report.statisticalParityDiff * 100).toFixed(1)}%</td>
                    <td className="px-4 py-2.5 font-sans text-slate-600">≈ 0%</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-2.5 font-sans font-medium text-slate-900">{t.pdf.accuracyGlobal}</td>
                    <td className="px-4 py-2.5 text-end font-bold text-blue-700">
                      {(report.overallAccuracy * 100).toFixed(1)}%
                    </td>
                    <td className="px-4 py-2.5 font-sans text-slate-600">{report.validRows}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-[11px] text-slate-600">
              {t.modal.disclaimer}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
