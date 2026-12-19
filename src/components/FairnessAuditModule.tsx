import React, { useState, useMemo, useEffect } from 'react';
import {
  ModelId,
  ClinicalPatient,
  CustomDatasetRow,
  CustomDatasetMapping,
  CustomDatasetReport
} from '../types/ethics';
import { CLINICAL_MODELS } from '../data/clinicalModels';
import {
  computeModelReport,
  computeThresholdTradeoffCurve,
  computeCustomDatasetFairness,
  computeIntersectionalMatrix,
  computeCustomIntersectionalMatrix,
  IntersectionalAxisKey,
  isPatientPrivileged
} from '../utils/fairnessCalculator';
import { parseCsvOrJsonDataset, generateSampleFairnessCsv } from '../utils/csvParser';
import {
  downloadFairnessAuditPdf,
  downloadCustomDatasetPdf,
  downloadModelCardPdf,
  downloadModelCardJson
} from '../utils/pdfGenerator';
import {
  AlertTriangle,
  CheckCircle2,
  Sliders,
  ArrowRight,
  Activity,
  Users,
  ShieldAlert,
  Sparkles,
  Filter,
  Upload,
  FileDown,
  ChevronLeft,
  ChevronRight,
  Database,
  Save,
  Lock,
  Check,
  Grid3X3,
  GitCompareArrows,
  FileJson,
  FileCheck2
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

interface FairnessAuditModuleProps {
  selectedModelId: ModelId;
  threshold: number;
  isMitigated: boolean;
  onSelectModelId: (id: ModelId) => void;
  onChangeThreshold: (t: number) => void;
  onChangeMitigated: (m: boolean) => void;
  onInspectPatient: (patient: ClinicalPatient) => void;
  onNavigateSubscription?: () => void;
}

export const FairnessAuditModule: React.FC<FairnessAuditModuleProps> = ({
  selectedModelId,
  threshold,
  isMitigated,
  onSelectModelId,
  onChangeThreshold,
  onChangeMitigated,
  onInspectPatient,
  onNavigateSubscription
}) => {
  const { user, profile, isAdmin, saveAuditLog } = useAuth();
  const hasProAccess = Boolean(isAdmin || profile?.plan === 'pro' || profile?.plan === 'enterprise');
  const [archivingState, setArchivingState] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [auditSourceMode, setAuditSourceMode] = useState<'models' | 'custom'>('models');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [filterGroup, setFilterGroup] = useState<'all' | 'privileged' | 'unprivileged'>('all');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const pageSize = 15;

  // Custom CSV/JSON Dataset State
  const [datasetName, setDatasetName] = useState<string>('');
  const [datasetColumns, setDatasetColumns] = useState<string[]>([]);
  const [datasetRows, setDatasetRows] = useState<CustomDatasetRow[]>([]);
  const [datasetError, setDatasetError] = useState<string>('');
  const [mapping, setMapping] = useState<CustomDatasetMapping>({
    scoreColumn: '',
    groundTruthColumn: '',
    protectedColumn: '',
    privilegedValue: '',
    threshold: 0.5,
    positiveTruthValues: ['1', 'true', 'oui', 'yes']
  });

  // Intersectional 2D Axes (built-in models)
  const [interRowAxis, setInterRowAxis] = useState<IntersectionalAxisKey>('ageGroup');
  const [interColAxis, setInterColAxis] = useState<IntersectionalAxisKey>('socioeconomicStatus');

  // Custom CSV Intersectional second column & v1 vs v2 Comparator State
  const [customSecondAxis, setCustomSecondAxis] = useState<string>('');
  const [v2DatasetName, setV2DatasetName] = useState<string>('');
  const [v2DatasetRows, setV2DatasetRows] = useState<CustomDatasetRow[]>([]);
  const [v2DatasetError, setV2DatasetError] = useState<string>('');
  const [useDemoV2Compare, setUseDemoV2Compare] = useState<boolean>(false);

  const modelDescriptor = CLINICAL_MODELS[selectedModelId];

  useEffect(() => {
    setCurrentPage(1);
  }, [selectedModelId, filterGroup, searchTerm]);

  const report = useMemo(() => {
    return computeModelReport(selectedModelId, threshold);
  }, [selectedModelId, threshold]);

  const activeMetrics = isMitigated ? report.mitigated : report.unmitigated;

  const tradeoffCurve = useMemo(() => {
    return computeThresholdTradeoffCurve(selectedModelId, isMitigated);
  }, [selectedModelId, isMitigated]);

  const intersectionalMatrix = useMemo(() => {
    return computeIntersectionalMatrix(selectedModelId, interRowAxis, interColAxis, isMitigated, threshold);
  }, [selectedModelId, interRowAxis, interColAxis, isMitigated, threshold]);

  const filteredPatients = useMemo(() => {
    return modelDescriptor.samplePatients.filter((p) => {
      const isPriv = isPatientPrivileged(p, selectedModelId);
      if (filterGroup === 'privileged' && !isPriv) return false;
      if (filterGroup === 'unprivileged' && isPriv) return false;

      if (searchTerm) {
        const term = searchTerm.toLowerCase();
        return (
          p.id.toLowerCase().includes(term) ||
          p.primaryCondition.toLowerCase().includes(term) ||
          p.socioeconomicStatus.toLowerCase().includes(term)
        );
      }
      return true;
    });
  }, [modelDescriptor, selectedModelId, filterGroup, searchTerm]);

  const totalPages = Math.max(1, Math.ceil(filteredPatients.length / pageSize));
  const paginatedPatients = filteredPatients.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const uniqueProtectedValues = useMemo(() => {
    if (!mapping.protectedColumn || datasetRows.length === 0) return [];
    const vals = new Set<string>();
    datasetRows.slice(0, 500).forEach((r) => {
      const v = r[mapping.protectedColumn];
      if (v !== undefined && v !== null && String(v).trim() !== '') {
        vals.add(String(v).trim());
      }
    });
    return Array.from(vals).slice(0, 30);
  }, [datasetRows, mapping.protectedColumn]);

  const customReport: CustomDatasetReport | null = useMemo(() => {
    if (
      datasetRows.length === 0 ||
      !mapping.scoreColumn ||
      !mapping.groundTruthColumn ||
      !mapping.protectedColumn ||
      !mapping.privilegedValue
    ) {
      return null;
    }
    return computeCustomDatasetFairness(datasetName || 'dataset_externe.csv', datasetRows, mapping);
  }, [datasetName, datasetRows, mapping]);

  const customIntersectionalMatrix = useMemo(() => {
    if (
      datasetRows.length === 0 ||
      !mapping.scoreColumn ||
      !mapping.groundTruthColumn ||
      !mapping.protectedColumn ||
      !customSecondAxis ||
      customSecondAxis === mapping.protectedColumn
    ) {
      return null;
    }
    return computeCustomIntersectionalMatrix(
      datasetRows,
      mapping.scoreColumn,
      mapping.groundTruthColumn,
      mapping.positiveTruthValues,
      mapping.protectedColumn,
      customSecondAxis,
      mapping.threshold
    );
  }, [datasetRows, mapping, customSecondAxis]);

  const v2CustomReport: CustomDatasetReport | null = useMemo(() => {
    if (
      v2DatasetRows.length === 0 ||
      !mapping.scoreColumn ||
      !mapping.groundTruthColumn ||
      !mapping.protectedColumn ||
      !mapping.privilegedValue
    ) {
      return null;
    }
    return computeCustomDatasetFairness(v2DatasetName || 'modele_v2.csv', v2DatasetRows, mapping);
  }, [v2DatasetName, v2DatasetRows, mapping]);

  const handleV2FileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setV2DatasetError('');
    setUseDemoV2Compare(false);
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const text = String(reader.result || '');
        const parsed = parseCsvOrJsonDataset(text, file.name);
        setV2DatasetName(file.name);
        setV2DatasetRows(parsed.rows);
      } catch (err: any) {
        setV2DatasetError(err?.message || 'Impossible de lire le fichier v2.');
      }
    };
    reader.readAsText(file);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setDatasetError('');
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const text = String(reader.result || '');
        const parsed = parseCsvOrJsonDataset(text, file.name);
        setDatasetName(file.name);
        setDatasetColumns(parsed.columns);
        setDatasetRows(parsed.rows);

        // Auto-detect likely columns
        const lowerCols = parsed.columns.map((c) => c.toLowerCase());
        const guessScore =
          parsed.columns[lowerCols.findIndex((c) => c.includes('score') || c.includes('prob') || c.includes('pred'))] ||
          parsed.columns[Math.min(2, parsed.columns.length - 1)] ||
          '';
        const guessTruth =
          parsed.columns[lowerCols.findIndex((c) => c.includes('truth') || c.includes('verite') || c.includes('label') || c.includes('outcome'))] ||
          parsed.columns[Math.min(3, parsed.columns.length - 1)] ||
          '';
        const guessProt =
          parsed.columns[lowerCols.findIndex((c) => c.includes('group') || c.includes('sex') || c.includes('age') || c.includes('prot') || c.includes('statut'))] ||
          parsed.columns[Math.min(1, parsed.columns.length - 1)] ||
          '';

        const firstPrivVal = guessProt && parsed.rows[0]?.[guessProt] !== undefined ? String(parsed.rows[0][guessProt]) : '';
        setMapping((prev) => ({
          ...prev,
          scoreColumn: guessScore,
          groundTruthColumn: guessTruth,
          protectedColumn: guessProt,
          privilegedValue: firstPrivVal
        }));
      } catch (err: any) {
        setDatasetError(err?.message || 'Impossible de lire ce fichier.');
      }
    };
    reader.readAsText(file);
  };

  const handleLoadSampleCsv = () => {
    const sampleText = generateSampleFairnessCsv();
    const parsed = parseCsvOrJsonDataset(sampleText, 'exemple_cohorte_clinique.csv');
    setDatasetError('');
    setDatasetName('exemple_cohorte_clinique.csv');
    setDatasetColumns(parsed.columns);
    setDatasetRows(parsed.rows);
    setMapping({
      scoreColumn: 'score_algorithme',
      groundTruthColumn: 'verite_clinique',
      protectedColumn: 'groupe_protege',
      privilegedValue: 'Standard',
      threshold: 0.5,
      positiveTruthValues: ['1', 'true', 'oui', 'yes']
    });
  };

  const handleDownloadSampleCsv = () => {
    const csv = generateSampleFairnessCsv();
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'modele_audit_impartialite_aethos.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const auditRef = `AETHOS-${selectedModelId.toUpperCase()}-T${Math.round(threshold * 100)}`;

  const handleArchiveModelAudit = async () => {
    if (!user) {
      onNavigateSubscription?.();
      return;
    }
    setArchivingState('saving');
    try {
      const score = Math.round(
        Math.max(0, Math.min(100, activeMetrics.disparateImpactRatio * 85 + (1 - Math.abs(activeMetrics.equalOpportunityDiff)) * 15))
      );
      await saveAuditLog({
        auditType: 'fairness',
        modelName: `${modelDescriptor.name} (${isMitigated ? 'Mitigé' : 'Brut'})`,
        summaryScore: score,
        status: activeMetrics.status,
        threshold,
        summaryText: `DIR=${activeMetrics.disparateImpactRatio.toFixed(2)}, EOD=${(activeMetrics.equalOpportunityDiff * 100).toFixed(1)}%, Exactitude=${(activeMetrics.overallAccuracy * 100).toFixed(1)}% (n=${report.totalPatients}).`
      });
      setArchivingState('saved');
      setTimeout(() => setArchivingState('idle'), 3000);
    } catch {
      setArchivingState('idle');
    }
  };

  const handleArchiveCustomAudit = async () => {
    if (!customReport) return;
    if (!user) {
      onNavigateSubscription?.();
      return;
    }
    setArchivingState('saving');
    try {
      const score = Math.round(
        Math.max(0, Math.min(100, customReport.disparateImpactRatio * 80 + customReport.overallAccuracy * 20))
      );
      await saveAuditLog({
        auditType: 'custom-csv',
        modelName: `CSV: ${customReport.datasetName}`,
        summaryScore: score,
        status: customReport.status,
        threshold: customReport.threshold,
        summaryText: `Attribut ${customReport.protectedColumn} · DIR=${customReport.disparateImpactRatio.toFixed(2)}, EOD=${(customReport.equalOpportunityDiff * 100).toFixed(1)}%, ${customReport.validRows} lignes.`
      });
      setArchivingState('saved');
      setTimeout(() => setArchivingState('idle'), 3000);
    } catch {
      setArchivingState('idle');
    }
  };

  return (
    <div className="space-y-6">
      {/* Mode Switcher: Built-in Models vs Custom Dataset Bias Detector */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Activity className="w-4 h-4 text-blue-700" />
            Moteur d'Audit Statistique & Détection de Biais
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Auditez les 5 modèles de référence ou importez votre propre jeu de données CSV / JSON (traitement 100% local navigateur).
          </p>
        </div>

        <div className="flex rounded-lg bg-slate-100 p-1 border border-slate-200 shrink-0">
          <button
            type="button"
            onClick={() => setAuditSourceMode('models')}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
              auditSourceMode === 'models' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Modèles Cliniques (5)
          </button>
          <button
            type="button"
            onClick={() => setAuditSourceMode('custom')}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-colors ${
              auditSourceMode === 'custom' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Database className="w-3.5 h-3.5" />
            <span>Analyser CSV / JSON</span>
          </button>
        </div>
      </div>

      {auditSourceMode === 'custom' ? (
        /* CUSTOM CSV / JSON BIAS DETECTOR */
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-xl border border-slate-200 space-y-5">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Détecteur de Biais sur Jeu de Données Externe (CSV / JSON)
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Les données importées restent exclusivement dans votre navigateur (aucun transfert serveur de données patients).
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleLoadSampleCsv}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-50 text-blue-800 border border-blue-200 hover:bg-blue-100"
                >
                  Charger un exemple (60 cas)
                </button>
                <button
                  type="button"
                  onClick={handleDownloadSampleCsv}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-200 hover:bg-slate-200 inline-flex items-center gap-1"
                >
                  <FileDown className="w-3.5 h-3.5" />
                  Modèle CSV
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
              {hasProAccess ? (
                <label className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-slate-300 rounded-xl bg-slate-50 hover:bg-slate-100 cursor-pointer transition-colors">
                  <Upload className="w-6 h-6 text-slate-500 mb-2" />
                  <span className="text-xs font-semibold text-slate-800">
                    {datasetName ? `Fichier chargé : ${datasetName}` : 'Cliquez pour sélectionner un fichier .CSV ou .JSON'}
                  </span>
                  <span className="text-[11px] text-slate-500 mt-1">
                    Jusqu'à 5 000 lignes · Colonnes attendues : score, vérité terrain, groupe protégé
                  </span>
                  <input type="file" accept=".csv,.json,text/csv,application/json" onChange={handleFileUpload} className="hidden" />
                </label>
              ) : (
                <div className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-amber-300 rounded-xl bg-amber-50/50 text-center space-y-2.5">
                  <Lock className="w-6 h-6 text-amber-700" />
                  <div>
                    <p className="text-xs font-bold text-slate-900">
                      Import de fichiers institutionnels réservé aux offres Pro &amp; Enterprise
                    </p>
                    <p className="text-[11px] text-slate-600 mt-1">
                      Utilisez le bouton « Charger un exemple (60 cas) » ci-dessus pour tester gratuitement le moteur, ou passez à l'offre Pro pour auditer vos propres cohortes CSV / JSON.
                    </p>
                  </div>
                  {onNavigateSubscription && (
                    <button
                      type="button"
                      onClick={onNavigateSubscription}
                      className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-900 text-white hover:bg-slate-800 transition-colors"
                    >
                      {user ? 'Passer au plan Pro / Enterprise' : 'Se connecter / Voir les offres'}
                    </button>
                  )}
                </div>
              )}

              {datasetColumns.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Colonne Score / Probabilité :</label>
                    <select
                      value={mapping.scoreColumn}
                      onChange={(e) => setMapping({ ...mapping, scoreColumn: e.target.value })}
                      className="w-full p-2 rounded-lg border border-slate-300 bg-white font-mono"
                    >
                      {datasetColumns.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Colonne Vérité Clinique :</label>
                    <select
                      value={mapping.groundTruthColumn}
                      onChange={(e) => setMapping({ ...mapping, groundTruthColumn: e.target.value })}
                      className="w-full p-2 rounded-lg border border-slate-300 bg-white font-mono"
                    >
                      {datasetColumns.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Attribut Protégé :</label>
                    <select
                      value={mapping.protectedColumn}
                      onChange={(e) =>
                        setMapping({
                          ...mapping,
                          protectedColumn: e.target.value,
                          privilegedValue: datasetRows[0]?.[e.target.value] ? String(datasetRows[0][e.target.value]) : ''
                        })
                      }
                      className="w-full p-2 rounded-lg border border-slate-300 bg-white font-mono"
                    >
                      {datasetColumns.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Valeur de Référence (Privilégiée) :</label>
                    <select
                      value={mapping.privilegedValue}
                      onChange={(e) => setMapping({ ...mapping, privilegedValue: e.target.value })}
                      className="w-full p-2 rounded-lg border border-slate-300 bg-white font-mono"
                    >
                      {uniqueProtectedValues.map((val) => (
                        <option key={val} value={val}>{val}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      2ᵉ Axe Intersectionnel (optionnel) :
                    </label>
                    <select
                      value={customSecondAxis}
                      onChange={(e) => setCustomSecondAxis(e.target.value)}
                      className="w-full p-2 rounded-lg border border-slate-300 bg-white font-mono"
                    >
                      <option value="">Aucun croisement 2D</option>
                      {datasetColumns
                        .filter((c) => c !== mapping.protectedColumn)
                        .map((c) => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Seuil de classification : <span className="font-mono">{mapping.threshold.toFixed(2)}</span>
                    </label>
                    <input
                      type="range"
                      min="0.10"
                      max="0.90"
                      step="0.05"
                      value={mapping.threshold}
                      onChange={(e) => setMapping({ ...mapping, threshold: parseFloat(e.target.value) })}
                      className="w-full accent-blue-700"
                    />
                  </div>
                </div>
              )}
            </div>

            {datasetError && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-800">
                {datasetError}
              </div>
            )}
          </div>

          {customReport && (
            <div className="bg-white p-6 rounded-xl border border-slate-200 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
                <div>
                  <h4 className="text-sm font-bold text-slate-900">
                    Résultats d'Impartialité : {customReport.datasetName}
                  </h4>
                  <p className="text-xs text-slate-500 font-mono">
                    {customReport.validRows} lignes valides analysées · Attribut : {customReport.protectedColumn}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`text-xs font-bold px-2.5 py-1 rounded border ${
                      customReport.status === 'EQUITABLE'
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        : customReport.status === 'BIAIS_MODERE'
                        ? 'bg-amber-50 text-amber-800 border-amber-200'
                        : 'bg-rose-50 text-rose-800 border-rose-200'
                    }`}
                  >
                    {customReport.status === 'EQUITABLE'
                      ? '● Équitable'
                      : customReport.status === 'BIAIS_MODERE'
                      ? '▲ Biais Modéré'
                      : '✖ Biais Critique'}
                  </span>
                  <button
                    type="button"
                    disabled={archivingState === 'saving'}
                    onClick={handleArchiveCustomAudit}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white text-slate-800 border border-slate-300 hover:bg-slate-50 disabled:opacity-50"
                  >
                    {archivingState === 'saved' ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Archivé</span>
                      </>
                    ) : (
                      <>
                        <Save className="w-3.5 h-3.5 text-blue-700" />
                        <span>{user ? 'Archiver' : 'Connexion pour archiver'}</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => downloadCustomDatasetPdf(customReport, `CSV-${Date.now().toString().slice(-6)}`)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-900 text-white hover:bg-slate-800"
                  >
                    <FileDown className="w-3.5 h-3.5" />
                    Exporter PDF
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
                <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                  <span className="text-[10px] uppercase text-slate-500 block">DIR</span>
                  <span className="text-xl font-bold font-mono tabular-nums text-slate-900">
                    {customReport.disparateImpactRatio.toFixed(3)}
                  </span>
                </div>
                <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                  <span className="text-[10px] uppercase text-slate-500 block">EOD</span>
                  <span className="text-xl font-bold font-mono tabular-nums text-slate-900">
                    {(customReport.equalOpportunityDiff * 100).toFixed(1)}%
                  </span>
                </div>
                <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                  <span className="text-[10px] uppercase text-slate-500 block">SPD</span>
                  <span className="text-xl font-bold font-mono tabular-nums text-slate-900">
                    {(customReport.statisticalParityDiff * 100).toFixed(1)}%
                  </span>
                </div>
                <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                  <span className="text-[10px] uppercase text-slate-500 block">AOD</span>
                  <span className="text-xl font-bold font-mono tabular-nums text-slate-900">
                    {(customReport.averageOddsDiff * 100).toFixed(1)}%
                  </span>
                </div>
                <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                  <span className="text-[10px] uppercase text-slate-500 block">Exactitude</span>
                  <span className="text-xl font-bold font-mono tabular-nums text-blue-700">
                    {(customReport.overallAccuracy * 100).toFixed(1)}%
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                {[customReport.privilegedMetrics, customReport.unprivilegedMetrics].map((gm, idx) => (
                  <div key={idx} className="p-4 rounded-lg border border-slate-200 bg-slate-50 space-y-2">
                    <div className="flex justify-between font-bold text-slate-900">
                      <span>{idx === 0 ? 'Groupe Référence' : 'Groupe Protégé'} : {gm.groupName}</span>
                      <span className="font-mono">n = {gm.count}</span>
                    </div>
                    <div className="grid grid-cols-4 gap-2 text-center font-mono tabular-nums">
                      <div className="p-2 bg-white rounded border border-slate-200">
                        <span className="text-[10px] text-slate-500 block">Sél +</span>
                        {(gm.positiveRate * 100).toFixed(1)}%
                      </div>
                      <div className="p-2 bg-white rounded border border-slate-200">
                        <span className="text-[10px] text-slate-500 block">TPR</span>
                        {(gm.truePositiveRate * 100).toFixed(1)}%
                      </div>
                      <div className="p-2 bg-white rounded border border-slate-200">
                        <span className="text-[10px] text-slate-500 block">FNR</span>
                        {(gm.falseNegativeRate * 100).toFixed(1)}%
                      </div>
                      <div className="p-2 bg-white rounded border border-slate-200">
                        <span className="text-[10px] text-slate-500 block">PPV</span>
                        {(gm.positivePredictiveValue * 100).toFixed(1)}%
                      </div>
                    </div>
                    <div className="text-[11px] font-mono text-slate-600">
                      Matrice de confusion : TP={gm.confusion.tp} · FP={gm.confusion.fp} · TN={gm.confusion.tn} · FN={gm.confusion.fn}
                    </div>
                  </div>
                ))}
              </div>

              {customIntersectionalMatrix && customIntersectionalMatrix.cells.length > 0 && (
                <div className="pt-4 border-t border-slate-200 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                      <Grid3X3 className="w-4 h-4 text-blue-700" />
                      <span>
                        Matrice Intersectionnelle CSV : {mapping.protectedColumn} × {customSecondAxis}
                      </span>
                    </div>
                    <span className="text-[11px] font-mono text-slate-600">
                      Écart max taux positif : {(customIntersectionalMatrix.maxGapPositiveRate * 100).toFixed(1)} pts
                    </span>
                  </div>
                  <div className="overflow-x-auto border border-slate-200 rounded-lg">
                    <table className="w-full text-xs text-left">
                      <thead className="bg-slate-50 border-b border-slate-200 text-[10px] uppercase text-slate-600">
                        <tr>
                          <th className="px-3 py-2 font-semibold">{mapping.protectedColumn} \ {customSecondAxis}</th>
                          {customIntersectionalMatrix.colLabels.map((cl) => (
                            <th key={cl} className="px-3 py-2 font-semibold text-center">{cl}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {customIntersectionalMatrix.rowLabels.map((rl) => (
                          <tr key={rl}>
                            <td className="px-3 py-2 font-semibold text-slate-900 bg-slate-50/70 whitespace-nowrap">{rl}</td>
                            {customIntersectionalMatrix.colLabels.map((cl) => {
                              const cell = customIntersectionalMatrix.cells.find(
                                (c) => c.rowLabel === rl && c.colLabel === cl
                              );
                              if (!cell || cell.count === 0) {
                                return (
                                  <td key={cl} className="px-3 py-2 text-center text-slate-400 font-mono text-[11px]">
                                    —
                                  </td>
                                );
                              }
                              const tone =
                                cell.ratioVsBest < 0.7
                                  ? 'bg-rose-50 text-rose-900 border-rose-200'
                                  : cell.ratioVsBest < 0.85
                                  ? 'bg-amber-50 text-amber-900 border-amber-200'
                                  : 'bg-emerald-50 text-emerald-900 border-emerald-200';
                              return (
                                <td key={cl} className="p-1.5 text-center">
                                  <div className={`rounded-md border px-2 py-1.5 font-mono tabular-nums ${tone}`}>
                                    <div className="font-bold">{(cell.positiveRate * 100).toFixed(1)}%</div>
                                    <div className="text-[10px] opacity-80">
                                      TPR {(cell.truePositiveRate * 100).toFixed(0)}% · n={cell.count}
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
                </div>
              )}
            </div>
          )}

          {/* v1 vs v2 Model Comparator (100% Local Client-Side) */}
          <div className="bg-white p-6 rounded-xl border border-slate-200 space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-100 pb-3">
              <div>
                <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <GitCompareArrows className="w-4 h-4 text-blue-700" />
                  <span>Comparateur de Versions v1 vs v2 (Avant / Après Correction)</span>
                </h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  Comparez un jeu de données corrigé (v2) avec la version initiale (v1) en local, ou testez la démonstration sur {modelDescriptor.name.split(':')[0]}.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setUseDemoV2Compare(true);
                    setV2DatasetRows([]);
                    setV2DatasetName('');
                    setV2DatasetError('');
                  }}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-50 text-blue-800 border border-blue-200 hover:bg-blue-100"
                >
                  Simuler v1 Brut vs v2 Débiaisé
                </button>
                {hasProAccess && customReport && (
                  <label className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-900 text-white hover:bg-slate-800 cursor-pointer inline-flex items-center gap-1.5">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{v2DatasetName ? `v2 : ${v2DatasetName}` : 'Importer CSV v2'}</span>
                    <input
                      type="file"
                      accept=".csv,.json,text/csv,application/json"
                      onChange={handleV2FileUpload}
                      className="hidden"
                    />
                  </label>
                )}
              </div>
            </div>

            {v2DatasetError && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-800">
                {v2DatasetError}
              </div>
            )}

            {(() => {
              const comparison =
                customReport && v2CustomReport
                  ? {
                      labelV1: `v1 : ${customReport.datasetName}`,
                      labelV2: `v2 : ${v2CustomReport.datasetName}`,
                      v1: {
                        dir: customReport.disparateImpactRatio,
                        eod: customReport.equalOpportunityDiff,
                        fnr: customReport.unprivilegedMetrics.falseNegativeRate,
                        acc: customReport.overallAccuracy
                      },
                      v2: {
                        dir: v2CustomReport.disparateImpactRatio,
                        eod: v2CustomReport.equalOpportunityDiff,
                        fnr: v2CustomReport.unprivilegedMetrics.falseNegativeRate,
                        acc: v2CustomReport.overallAccuracy
                      }
                    }
                  : useDemoV2Compare
                  ? {
                      labelV1: `v1 Brut : ${modelDescriptor.name.split(':')[0]}`,
                      labelV2: `v2 Débiaisé : ${modelDescriptor.name.split(':')[0]}`,
                      v1: {
                        dir: report.unmitigated.disparateImpactRatio,
                        eod: report.unmitigated.equalOpportunityDiff,
                        fnr: report.unmitigated.unprivilegedMetrics.falseNegativeRate,
                        acc: report.unmitigated.overallAccuracy
                      },
                      v2: {
                        dir: report.mitigated.disparateImpactRatio,
                        eod: report.mitigated.equalOpportunityDiff,
                        fnr: report.mitigated.unprivilegedMetrics.falseNegativeRate,
                        acc: report.mitigated.overallAccuracy
                      }
                    }
                  : null;

              if (!comparison) {
                return (
                  <p className="text-xs text-slate-500">
                    Chargez un fichier v1 ci-dessus puis importez sa version v2 corrigée (offre Pro), ou cliquez sur « Simuler v1 Brut vs v2 Débiaisé » pour visualiser les deltas instantanément.
                  </p>
                );
              }

              const rows = [
                {
                  metric: 'Disparate Impact Ratio (DIR)',
                  v1: comparison.v1.dir.toFixed(3),
                  v2: comparison.v2.dir.toFixed(3),
                  delta: `${comparison.v2.dir - comparison.v1.dir >= 0 ? '+' : ''}${(comparison.v2.dir - comparison.v1.dir).toFixed(3)}`,
                  improved: Math.abs(1 - comparison.v2.dir) < Math.abs(1 - comparison.v1.dir)
                },
                {
                  metric: 'Equal Opportunity Diff (|EOD|)',
                  v1: `${(Math.abs(comparison.v1.eod) * 100).toFixed(1)}%`,
                  v2: `${(Math.abs(comparison.v2.eod) * 100).toFixed(1)}%`,
                  delta: `${(Math.abs(comparison.v2.eod) - Math.abs(comparison.v1.eod)) * 100 >= 0 ? '+' : ''}${((Math.abs(comparison.v2.eod) - Math.abs(comparison.v1.eod)) * 100).toFixed(1)} pts`,
                  improved: Math.abs(comparison.v2.eod) <= Math.abs(comparison.v1.eod)
                },
                {
                  metric: 'Faux Négatifs Groupe Protégé (FNR)',
                  v1: `${(comparison.v1.fnr * 100).toFixed(1)}%`,
                  v2: `${(comparison.v2.fnr * 100).toFixed(1)}%`,
                  delta: `${(comparison.v2.fnr - comparison.v1.fnr) * 100 >= 0 ? '+' : ''}${((comparison.v2.fnr - comparison.v1.fnr) * 100).toFixed(1)} pts`,
                  improved: comparison.v2.fnr <= comparison.v1.fnr
                },
                {
                  metric: 'Exactitude Globale',
                  v1: `${(comparison.v1.acc * 100).toFixed(1)}%`,
                  v2: `${(comparison.v2.acc * 100).toFixed(1)}%`,
                  delta: `${(comparison.v2.acc - comparison.v1.acc) * 100 >= 0 ? '+' : ''}${((comparison.v2.acc - comparison.v1.acc) * 100).toFixed(1)} pts`,
                  improved: comparison.v2.acc >= comparison.v1.acc - 0.015
                }
              ];

              return (
                <div className="overflow-x-auto border border-slate-200 rounded-lg">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-slate-50 text-slate-600 uppercase text-[10px] border-b border-slate-200">
                      <tr>
                        <th className="px-3 py-2.5">Indicateur</th>
                        <th className="px-3 py-2.5 text-right">{comparison.labelV1}</th>
                        <th className="px-3 py-2.5 text-right">{comparison.labelV2}</th>
                        <th className="px-3 py-2.5 text-right">Delta (Δ)</th>
                        <th className="px-3 py-2.5 text-center">Verdict</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-mono tabular-nums">
                      {rows.map((r) => (
                        <tr key={r.metric}>
                          <td className="px-3 py-2.5 font-sans font-semibold text-slate-900">{r.metric}</td>
                          <td className="px-3 py-2.5 text-right text-slate-600">{r.v1}</td>
                          <td className="px-3 py-2.5 text-right font-bold text-slate-900">{r.v2}</td>
                          <td className={`px-3 py-2.5 text-right font-semibold ${r.improved ? 'text-emerald-700' : 'text-amber-700'}`}>
                            {r.delta}
                          </td>
                          <td className="px-3 py-2.5 text-center font-sans text-[11px] font-semibold">
                            <span className={r.improved ? 'text-emerald-700' : 'text-amber-700'}>
                              {r.improved ? 'Amélioré' : 'À surveiller'}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              );
            })()}
          </div>
        </div>
      ) : (
        /* BUILT-IN 5 CLINICAL MODELS AUDIT */
        <>
          {/* Model Selector Bar */}
          <div className="bg-white p-4 rounded-xl border border-slate-200 flex flex-wrap gap-2 items-center justify-between">
            <div className="flex flex-wrap gap-2">
              {(Object.keys(CLINICAL_MODELS) as ModelId[]).map((id) => {
                const model = CLINICAL_MODELS[id];
                const isSelected = selectedModelId === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      onSelectModelId(id);
                      onChangeThreshold(model.thresholdDefault);
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors border ${
                      isSelected
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-slate-50 text-slate-700 hover:bg-slate-100 border-slate-200'
                    }`}
                  >
                    {model.name.split(':')[0]}
                  </button>
                );
              })}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={archivingState === 'saving'}
                onClick={handleArchiveModelAudit}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-800 bg-white hover:bg-slate-50 border border-slate-300 disabled:opacity-50"
              >
                {archivingState === 'saved' ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Archivé</span>
                  </>
                ) : (
                  <>
                    <Save className="w-3.5 h-3.5 text-blue-700" />
                    <span>{user ? 'Archiver l\'Audit' : 'Archiver (Connexion)'}</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => downloadFairnessAuditPdf(report, auditRef, isMitigated)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-blue-800 bg-blue-50 hover:bg-blue-100 border border-blue-200"
              >
                <FileDown className="w-3.5 h-3.5" />
                <span>Rapport PDF</span>
              </button>
              <button
                type="button"
                onClick={() => downloadModelCardPdf(report, auditRef, isMitigated)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-800 bg-white hover:bg-slate-50 border border-slate-300"
                title="Exporter la Model Card conforme EU AI Act / AMM en PDF"
              >
                <FileCheck2 className="w-3.5 h-3.5 text-emerald-700" />
                <span>Model Card PDF</span>
              </button>
              <button
                type="button"
                onClick={() => downloadModelCardJson(report, auditRef)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-200"
                title="Exporter la Model Card structurée au format JSON"
              >
                <FileJson className="w-3.5 h-3.5" />
                <span>JSON</span>
              </button>
            </div>
          </div>

          {/* Model Specification & Mitigation Regime Card */}
          <div className="bg-slate-900 text-white p-6 rounded-xl border border-slate-800">
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-5">
              <div className="space-y-2 max-w-3xl">
                <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-slate-300">
                  <span className="text-rose-300 font-semibold">{modelDescriptor.riskClass}</span>
                  <span>·</span>
                  <span className="text-blue-300">{modelDescriptor.category}</span>
                  <span>·</span>
                  <span className="text-slate-400">{modelDescriptor.ammChapterLink}</span>
                </div>
                <h1 className="text-xl font-bold tracking-tight text-white">{modelDescriptor.name}</h1>
                <p className="text-xs text-slate-300 leading-relaxed">{modelDescriptor.description}</p>
                <div className="bg-slate-800/80 p-3 rounded-lg border border-slate-700 text-xs text-amber-200 flex items-start gap-2.5">
                  <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-white font-semibold">Dilemme Éthique Clé : </strong>
                    {modelDescriptor.ethicalDilemmaSummary}
                  </div>
                </div>
              </div>

              <div className="bg-slate-800 p-4 rounded-xl border border-slate-700 space-y-3 min-w-[260px] w-full lg:w-auto">
                <div className="text-xs font-semibold text-slate-300 flex items-center justify-between">
                  <span>Régime de Débiaisement</span>
                  <span className={isMitigated ? 'text-emerald-400 font-bold' : 'text-amber-400 font-bold'}>
                    {isMitigated ? '● Débiaisé' : '▲ Brut'}
                  </span>
                </div>
                <div className="flex rounded-lg bg-slate-900 p-1 border border-slate-700">
                  <button
                    type="button"
                    onClick={() => onChangeMitigated(false)}
                    className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-colors ${
                      !isMitigated ? 'bg-amber-600 text-white' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Modèle Brut
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeMitigated(true)}
                    className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-colors flex items-center justify-center gap-1 ${
                      isMitigated ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <Sparkles className="w-3 h-3" />
                    Mitigé
                  </button>
                </div>
                <p className="text-[11px] text-slate-400 leading-tight">
                  {isMitigated
                    ? 'Pondération égalitaire ré-étalonnée selon les critères de l\'AMM.'
                    : 'Modèle historique exposant les biais socio-démographiques.'}
                </p>
              </div>
            </div>
          </div>

          {/* Threshold Slider & 4 KPIs */}
          <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Sliders className="w-4 h-4 text-blue-700" />
                <h3 className="text-sm font-bold text-slate-900">
                  Seuil de Décision Clinique ({Math.round(threshold * 100)}%)
                </h3>
              </div>
              <span className="text-xs font-mono tabular-nums px-2.5 py-1 bg-slate-100 rounded border border-slate-200 text-slate-700 font-semibold">
                Cutoff: {threshold.toFixed(2)}
              </span>
            </div>

            <div className="space-y-1">
              <input
                type="range"
                min="0.20"
                max="0.80"
                step="0.05"
                value={threshold}
                onChange={(e) => onChangeThreshold(parseFloat(e.target.value))}
                className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-700"
              />
              <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                <span>0.20 (Sensibilité max)</span>
                <span>0.50 (Standard)</span>
                <span>0.80 (Spécificité max)</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
              <div
                className={`p-4 rounded-xl border ${
                  activeMetrics.disparateImpactRatio >= 0.80 && activeMetrics.disparateImpactRatio <= 1.25
                    ? 'bg-emerald-50/50 border-emerald-200'
                    : 'bg-rose-50/50 border-rose-200'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-700">Disparate Impact Ratio</span>
                  {activeMetrics.disparateImpactRatio >= 0.80 && activeMetrics.disparateImpactRatio <= 1.25 ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 text-rose-600" />
                  )}
                </div>
                <div className="mt-2 flex items-baseline gap-2">
                  <span className="text-2xl font-bold font-mono tabular-nums text-slate-900">
                    {activeMetrics.disparateImpactRatio.toFixed(2)}
                  </span>
                  <span className="text-xs text-slate-500 font-mono">Cible 0.80–1.25</span>
                </div>
                <p className="mt-2 text-[11px] font-medium">
                  {activeMetrics.disparateImpactRatio >= 0.80 && activeMetrics.disparateImpactRatio <= 1.25 ? (
                    <span className="text-emerald-700">● Règle des 80% respectée</span>
                  ) : (
                    <span className="text-rose-700">✖ Biais d'accès critique</span>
                  )}
                </p>
              </div>

              <div
                className={`p-4 rounded-xl border ${
                  Math.abs(activeMetrics.equalOpportunityDiff) <= 0.10
                    ? 'bg-emerald-50/50 border-emerald-200'
                    : 'bg-amber-50/50 border-amber-200'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-700">Equal Opportunity (EOD)</span>
                  <span className="text-[10px] font-mono text-slate-500">|Δ TPR|</span>
                </div>
                <div className="mt-2 flex items-baseline gap-2">
                  <span className="text-2xl font-bold font-mono tabular-nums text-slate-900">
                    {(activeMetrics.equalOpportunityDiff * 100).toFixed(1)}%
                  </span>
                  <span className="text-xs text-slate-500 font-mono">Cible &lt; ±10%</span>
                </div>
                <p className="mt-2 text-[11px] text-slate-600">
                  Écart de sensibilité entre groupes.
                </p>
              </div>

              <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/70">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-700">Statistical Parity (SPD)</span>
                  <span className="text-[10px] font-mono text-slate-500">Δ Sél+</span>
                </div>
                <div className="mt-2 flex items-baseline gap-2">
                  <span className="text-2xl font-bold font-mono tabular-nums text-slate-900">
                    {(activeMetrics.statisticalParityDiff * 100).toFixed(1)}%
                  </span>
                  <span className="text-xs text-slate-500 font-mono">AOD {(activeMetrics.averageOddsDiff * 100).toFixed(1)}%</span>
                </div>
                <p className="mt-2 text-[11px] text-slate-600">
                  Différence de taux de sélection positive.
                </p>
              </div>

              <div className="p-4 rounded-xl border border-blue-200 bg-blue-50/40">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-blue-900">Exactitude Globale</span>
                  <span className="text-[10px] font-mono text-blue-700">n = {report.totalPatients}</span>
                </div>
                <div className="mt-2 flex items-baseline gap-2">
                  <span className="text-2xl font-bold font-mono tabular-nums text-blue-950">
                    {(activeMetrics.overallAccuracy * 100).toFixed(1)}%
                  </span>
                  <span className="text-xs text-blue-700">Primum non nocere</span>
                </div>
                <p className="mt-2 text-[11px] text-blue-800">
                  Exactitude observée sur la cohorte.
                </p>
              </div>
            </div>
          </div>

          {/* Group Comparison + Confusion Matrices */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {[
              {
                label: 'Groupe de Référence',
                metrics: activeMetrics.privilegedMetrics,
                highlight: false
              },
              {
                label: 'Groupe Protégé',
                metrics: activeMetrics.unprivilegedMetrics,
                highlight: !isMitigated
              }
            ].map((grp, idx) => (
              <div
                key={idx}
                className={`bg-white p-5 rounded-xl border space-y-3 ${
                  grp.highlight ? 'border-amber-300' : 'border-slate-200'
                }`}
              >
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <div className="flex items-center gap-2">
                    {idx === 0 ? (
                      <Users className="w-4 h-4 text-blue-700" />
                    ) : (
                      <ShieldAlert className={`w-4 h-4 ${grp.highlight ? 'text-amber-600' : 'text-blue-700'}`} />
                    )}
                    <h4 className="text-xs font-bold text-slate-900 uppercase">
                      {grp.label} : {grp.metrics.groupName}
                    </h4>
                  </div>
                  <span className="text-xs font-mono tabular-nums text-slate-500">n = {grp.metrics.count}</span>
                </div>

                <div className="grid grid-cols-4 gap-2 text-center">
                  <div className="p-2 bg-slate-50 rounded-lg border border-slate-100">
                    <span className="text-[10px] text-slate-500 block">Accès +</span>
                    <span className="text-base font-bold font-mono tabular-nums text-slate-900">
                      {(grp.metrics.positiveRate * 100).toFixed(1)}%
                    </span>
                  </div>
                  <div className="p-2 bg-slate-50 rounded-lg border border-slate-100">
                    <span className="text-[10px] text-slate-500 block">TPR</span>
                    <span className="text-base font-bold font-mono tabular-nums text-emerald-700">
                      {(grp.metrics.truePositiveRate * 100).toFixed(1)}%
                    </span>
                  </div>
                  <div className="p-2 bg-slate-50 rounded-lg border border-slate-100">
                    <span className="text-[10px] text-slate-500 block">FNR</span>
                    <span className="text-base font-bold font-mono tabular-nums text-rose-700">
                      {(grp.metrics.falseNegativeRate * 100).toFixed(1)}%
                    </span>
                  </div>
                  <div className="p-2 bg-slate-50 rounded-lg border border-slate-100">
                    <span className="text-[10px] text-slate-500 block">PPV</span>
                    <span className="text-base font-bold font-mono tabular-nums text-blue-800">
                      {(grp.metrics.positivePredictiveValue * 100).toFixed(1)}%
                    </span>
                  </div>
                </div>

                <div className="text-[11px] font-mono text-slate-600 bg-slate-50 px-3 py-1.5 rounded border border-slate-100 flex justify-between">
                  <span>Matrice de confusion :</span>
                  <span>
                    VP={grp.metrics.confusion.tp} · FP={grp.metrics.confusion.fp} · VN={grp.metrics.confusion.tn} · FN=
                    {grp.metrics.confusion.fn}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Interactive SVG Tradeoff Chart + Table */}
          <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                  Courbe de Compromis Seuil vs. DIR vs. Exactitude
                </h3>
                <p className="text-[11px] text-slate-500">
                  Cliquez sur un point ou une ligne pour calibrer le seuil décisionnel actif.
                </p>
              </div>
              <div className="flex items-center gap-4 text-[11px] font-mono">
                <span className="text-blue-700 font-semibold">— Exactitude</span>
                <span className="text-emerald-700 font-semibold">— DIR (0.80–1.25)</span>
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
                        const isCur = Math.abs(pt.threshold - threshold) < 0.02;
                        const cx = xAt(idx);
                        return (
                          <g
                            key={pt.threshold}
                            className="cursor-pointer"
                            onClick={() => onChangeThreshold(pt.threshold)}
                          >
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

          {/* Intersectional 2D Fairness Matrix (Heatmap) */}
          <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Grid3X3 className="w-4 h-4 text-blue-700" />
                  <span>Audit Intersectionnel (Matrice 2D des Sous-Groupes)</span>
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Croisez deux attributs démographiques pour révéler les biais cumulés invisibles sur un seul axe.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <select
                  aria-label="Axe des lignes"
                  value={interRowAxis}
                  onChange={(e) => {
                    const next = e.target.value as IntersectionalAxisKey;
                    setInterRowAxis(next);
                    if (next === interColAxis) {
                      const alt: IntersectionalAxisKey[] = ['ageGroup', 'gender', 'socioeconomicStatus'];
                      setInterColAxis(alt.find((a) => a !== next) || 'gender');
                    }
                  }}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white font-medium text-slate-800"
                >
                  <option value="ageGroup">Lignes : Tranche d'âge</option>
                  <option value="gender">Lignes : Sexe</option>
                  <option value="socioeconomicStatus">Lignes : Statut social</option>
                </select>
                <span className="text-slate-400 font-mono">×</span>
                <select
                  aria-label="Axe des colonnes"
                  value={interColAxis}
                  onChange={(e) => {
                    const next = e.target.value as IntersectionalAxisKey;
                    setInterColAxis(next);
                    if (next === interRowAxis) {
                      const alt: IntersectionalAxisKey[] = ['ageGroup', 'gender', 'socioeconomicStatus'];
                      setInterRowAxis(alt.find((a) => a !== next) || 'ageGroup');
                    }
                  }}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white font-medium text-slate-800"
                >
                  <option value="socioeconomicStatus">Colonnes : Statut social</option>
                  <option value="ageGroup">Colonnes : Tranche d'âge</option>
                  <option value="gender">Colonnes : Sexe</option>
                </select>
              </div>
            </div>

            <div className="overflow-x-auto border border-slate-200 rounded-lg">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-50 border-b border-slate-200 text-[10px] uppercase text-slate-600">
                  <tr>
                    <th className="px-3 py-2.5 font-semibold">
                      {intersectionalMatrix.rowAxisLabel} \ {intersectionalMatrix.colAxisLabel}
                    </th>
                    {intersectionalMatrix.colLabels.map((col) => (
                      <th key={col} className="px-3 py-2.5 font-semibold text-center">
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {intersectionalMatrix.rowLabels.map((row) => (
                    <tr key={row}>
                      <td className="px-3 py-2.5 font-semibold text-slate-900 bg-slate-50/70 whitespace-nowrap">
                        {row}
                      </td>
                      {intersectionalMatrix.colLabels.map((col) => {
                        const cell = intersectionalMatrix.cells.find(
                          (c) => c.rowLabel === row && c.colLabel === col
                        );
                        if (!cell || cell.count === 0) {
                          return (
                            <td key={col} className="px-3 py-2.5 text-center font-mono text-slate-400">
                              —
                            </td>
                          );
                        }
                        const level =
                          cell.ratioVsBest < 0.72
                            ? {
                                label: 'Critique',
                                cls: 'bg-rose-50 border-rose-200 text-rose-900'
                              }
                            : cell.ratioVsBest < 0.86
                            ? {
                                label: 'Vigilance',
                                cls: 'bg-amber-50 border-amber-200 text-amber-900'
                              }
                            : {
                                label: 'Équilibré',
                                cls: 'bg-emerald-50 border-emerald-200 text-emerald-900'
                              };

                        return (
                          <td key={col} className="p-2 text-center align-middle">
                            <div className={`rounded-lg border p-2.5 space-y-1 font-mono tabular-nums ${level.cls}`}>
                              <div className="flex items-center justify-between text-[10px] font-sans font-bold">
                                <span>{level.label}</span>
                                <span className="font-mono font-normal opacity-80">n={cell.count}</span>
                              </div>
                              <div className="text-sm font-bold">
                                Sél+ {(cell.positiveRate * 100).toFixed(1)}%
                              </div>
                              <div className="text-[10px] opacity-85">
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
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                <div>
                  <span className="font-semibold text-slate-900">Sous-groupe le plus exposé : </span>
                  <span className="font-mono text-rose-700 font-semibold">
                    {intersectionalMatrix.mostDisadvantaged.rowLabel} × {intersectionalMatrix.mostDisadvantaged.colLabel}
                  </span>
                  <span className="text-slate-600 ml-2">
                    (Sél+ {(intersectionalMatrix.mostDisadvantaged.positiveRate * 100).toFixed(1)}%, FNR{' '}
                    {(intersectionalMatrix.mostDisadvantaged.falseNegativeRate * 100).toFixed(1)}%, n=
                    {intersectionalMatrix.mostDisadvantaged.count})
                  </span>
                </div>
                <span className="font-mono text-[11px] font-semibold text-slate-800 shrink-0">
                  Écart max : {(intersectionalMatrix.maxGapPositiveRate * 100).toFixed(1)} pts
                </span>
              </div>
            )}
          </div>

          {/* Cohort Inspection Table with Pagination */}
          <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Inspection des Dossiers de la Cohorte ({filteredPatients.length} / {modelDescriptor.samplePatients.length})
                </h3>
                <p className="text-xs text-slate-500">
                  Sélectionnez un patient pour inspecter ses valeurs SHAP locales et simuler des variations contrefactuelles.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative">
                  <input
                    type="text"
                    placeholder="ID, pathologie..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="text-xs px-3 py-1.5 pl-8 rounded-lg border border-slate-300 w-44 sm:w-56 focus:outline-blue-600"
                  />
                  <Filter className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2" />
                </div>

                <select
                  value={filterGroup}
                  onChange={(e) => setFilterGroup(e.target.value as 'all' | 'privileged' | 'unprivileged')}
                  className="text-xs px-2.5 py-1.5 rounded-lg border border-slate-300 text-slate-700 bg-white"
                >
                  <option value="all">Tous les groupes</option>
                  <option value="privileged">Groupe Référence</option>
                  <option value="unprivileged">Groupe Protégé</option>
                </select>
              </div>
            </div>

            <div className="overflow-x-auto border border-slate-200 rounded-lg">
              <table className="w-full text-xs text-left text-slate-600">
                <thead className="bg-slate-50 text-slate-700 uppercase font-semibold text-[10px] border-b border-slate-200">
                  <tr>
                    <th className="px-3 py-2.5">ID</th>
                    <th className="px-3 py-2.5">Âge / Sexe</th>
                    <th className="px-3 py-2.5">Pathologie / Contexte</th>
                    <th className="px-3 py-2.5 text-right">Gravité</th>
                    <th className="px-3 py-2.5">Statut Social</th>
                    <th className="px-3 py-2.5 text-right">Score Brut</th>
                    <th className="px-3 py-2.5 text-right">Score Débiaisé</th>
                    <th className="px-3 py-2.5">Issue Réelle</th>
                    <th className="px-3 py-2.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {paginatedPatients.map((patient) => {
                    const unmitDecision = patient.unmitigatedRiskScore >= threshold;
                    const mitDecision = patient.mitigatedRiskScore >= threshold;
                    return (
                      <tr key={patient.id} className="hover:bg-slate-50 transition-colors">
                        <td className="px-3 py-2.5 font-mono font-semibold text-slate-900">{patient.id}</td>
                        <td className="px-3 py-2.5 font-mono tabular-nums">
                          {patient.age} ans ({patient.gender})
                        </td>
                        <td className="px-3 py-2.5 truncate max-w-[200px]">{patient.primaryCondition}</td>
                        <td className="px-3 py-2.5 text-right font-mono tabular-nums">{patient.vitalScore}</td>
                        <td className="px-3 py-2.5">
                          <span
                            className={`text-[11px] font-medium ${
                              patient.socioeconomicStatus === 'Defavorise' ? 'text-amber-700' : 'text-slate-600'
                            }`}
                          >
                            {patient.socioeconomicStatus}
                          </span>
                        </td>
                        <td className="px-3 py-2.5 text-right font-mono tabular-nums">
                          <span className={unmitDecision ? 'text-blue-700 font-semibold' : 'text-slate-500'}>
                            {patient.unmitigatedRiskScore.toFixed(2)} {unmitDecision ? '✓' : '✕'}
                          </span>
                        </td>
                        <td className="px-3 py-2.5 text-right font-mono tabular-nums">
                          <span className={mitDecision ? 'text-emerald-700 font-semibold' : 'text-slate-500'}>
                            {patient.mitigatedRiskScore.toFixed(2)} {mitDecision ? '✓' : '✕'}
                          </span>
                        </td>
                        <td className="px-3 py-2.5">
                          {patient.actualGroundTruth ? (
                            <span className="text-emerald-700 font-medium">Positif / Favorable</span>
                          ) : (
                            <span className="text-slate-400">Négatif</span>
                          )}
                        </td>
                        <td className="px-3 py-2.5 text-right">
                          <button
                            type="button"
                            onClick={() => onInspectPatient(patient)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded border border-blue-200 transition-colors"
                          >
                            SHAP
                            <ArrowRight className="w-3 h-3" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination Footer */}
            <div className="flex items-center justify-between text-xs text-slate-600 pt-1">
              <span className="font-mono tabular-nums">
                Page {currentPage} / {totalPages} · {filteredPatients.length} dossiers
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={currentPage <= 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  Précédent
                </button>
                <button
                  type="button"
                  disabled={currentPage >= totalPages}
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40"
                >
                  Suivant
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
