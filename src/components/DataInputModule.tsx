import React, { useState } from 'react';
import { useDataset } from '../contexts/DatasetContext';
import {
  exportDatasetToCsv,
  generateEmptyCsvTemplate,
  parseDatasetFile
} from '../utils/csvParser';
import { downloadUserGuidePdf } from '../utils/pdfGenerator';
import {
  Upload,
  Plus,
  Trash2,
  Download,
  ArrowRight,
  RotateCcw,
  Check,
  AlertTriangle,
  FileSpreadsheet,
  SlidersHorizontal,
  BookOpen
} from 'lucide-react';

interface DataInputModuleProps {
  onGoAnalyze: () => void;
}

export const DataInputModule: React.FC<DataInputModuleProps> = ({ onGoAnalyze }) => {
  const {
    meta,
    columns,
    rows,
    mapping,
    uniqueGroupValues,
    storageWarning,
    hasValidReport,
    importDataset,
    addManualRow,
    updateManualRow,
    deleteManualRow,
    updateMapping,
    updateMeta,
    clearAllData
  } = useDataset();

  const [entryMode, setEntryMode] = useState<'import' | 'manual'>('import');
  const [uploadError, setUploadError] = useState<string>('');
  const [uploadOk, setUploadOk] = useState<string>('');
  const [confirmClear, setConfirmClear] = useState<boolean>(false);

  // Manual row entry form state
  const [newId, setNewId] = useState<string>('');
  const [newGroup, setNewGroup] = useState<string>('');
  const [newScore, setNewScore] = useState<string>('');
  const [newTruth, setNewTruth] = useState<'1' | '0'>('1');
  const [newSecondary, setNewSecondary] = useState<string>('');
  const [manualError, setManualError] = useState<string>('');

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError('');
    setUploadOk('');

    try {
      const parsed = await parseDatasetFile(file);
      importDataset(file.name, parsed.columns, parsed.rows);
      setUploadOk(
        `${parsed.rows.length} ligne${parsed.rows.length > 1 ? 's' : ''} importée${parsed.rows.length > 1 ? 's' : ''} depuis « ${file.name} » et sauvegardée${parsed.rows.length > 1 ? 's' : ''} dans votre navigateur.`
      );
    } catch (err: any) {
      setUploadError(err?.message || 'Impossible de lire ce fichier.');
    } finally {
      e.target.value = '';
    }
  };

  const handleDownloadEmptyTemplate = () => {
    const csv = generateEmptyCsvTemplate();
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'modele_vierge_aethos_med.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportCurrentCsv = () => {
    if (columns.length === 0 || rows.length === 0) return;
    const csv = exportDatasetToCsv(columns, rows);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(meta.name || 'donnees_aethos').replace(/[^a-zA-Z0-9_-]/g, '_')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleAddRow = (e: React.FormEvent) => {
    e.preventDefault();
    setManualError('');
    const cleanGroup = newGroup.trim();
    if (!cleanGroup) {
      setManualError('Indiquez un nom de groupe (ex. Groupe A, Femme, < 50 ans…).');
      return;
    }
    let numericScore = parseFloat(newScore.replace(',', '.'));
    if (Number.isNaN(numericScore)) {
      setManualError('Indiquez un score numérique valide (entre 0 et 1, ou entre 0 et 100).');
      return;
    }
    if (numericScore > 1 && numericScore <= 100) {
      numericScore = numericScore / 100;
    }
    if (numericScore < 0 || numericScore > 1) {
      setManualError('Le score doit être compris entre 0 et 1 (ou 0 et 100).');
      return;
    }

    addManualRow({
      id: newId,
      group: cleanGroup,
      score: numericScore,
      truth: newTruth === '1',
      secondaryGroup: newSecondary
    });

    setNewId('');
    setNewScore('');
    setNewSecondary('');
    setManualError('');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="text-xs text-slate-500">
            Étape 1 sur 3 · Stockage privé navigateur (aucune donnée transmise au serveur)
          </div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">
            Ajoutez vos propres données à auditer
          </h1>
          <p className="text-xs text-slate-600 max-w-2xl">
            Aucune donnée fictive n'est pré-chargée. Importez un fichier CSV, Excel (.xlsx) ou JSON, ou saisissez vos lignes manuellement : tous les indicateurs se calculent aussitôt sur vos chiffres réels.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {rows.length > 0 && (
            <button
              type="button"
              onClick={handleExportCurrentCsv}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Exporter CSV</span>
            </button>
          )}
          <button
            type="button"
            disabled={!hasValidReport}
            onClick={onGoAnalyze}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-blue-700 hover:bg-blue-800 text-white disabled:opacity-40 whitespace-nowrap transition-colors"
          >
            <span>Passer à l'analyse</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {storageWarning && (
        <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{storageWarning}</span>
        </div>
      )}

      {/* Mode Switch: Import vs Manual */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="inline-flex p-1 bg-slate-100 rounded-lg border border-slate-200 self-start">
            <button
              type="button"
              onClick={() => setEntryMode('import')}
              className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                entryMode === 'import' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Importer CSV / Excel / JSON
            </button>
            <button
              type="button"
              onClick={() => setEntryMode('manual')}
              className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                entryMode === 'manual' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Saisie manuelle
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
            <button
              type="button"
              onClick={() => downloadUserGuidePdf()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 whitespace-nowrap"
            >
              <BookOpen className="w-3.5 h-3.5 text-blue-700" />
              <span>Guide PDF</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadEmptyTemplate}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 whitespace-nowrap"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>Modèle CSV vierge</span>
            </button>
          </div>
        </div>

        {entryMode === 'import' ? (
          <div className="space-y-4">
            <label className="flex flex-col items-center justify-center p-10 border-2 border-dashed border-slate-300 rounded-xl bg-slate-50 hover:bg-slate-100/80 cursor-pointer transition-colors text-center">
              <Upload className="w-7 h-7 text-blue-700 mb-2.5" />
              <span className="text-sm font-semibold text-slate-900">
                {meta.sourceFileName && rows.length > 0
                  ? `Remplacer « ${meta.sourceFileName} » (${rows.length} lignes)`
                  : 'Cliquez pour choisir un fichier .CSV, .XLSX (Excel) ou .JSON'}
              </span>
              <span className="text-xs text-slate-500 mt-1 max-w-lg">
                Séparateurs virgule ou point-virgule acceptés, fichiers Excel .xlsx (jusqu'à 5 000 lignes / 10 Mo). Colonnes recommandées : <span className="font-mono text-slate-700">id, groupe, score, verite_reelle</span> (et <span className="font-mono text-slate-700">axe_secondaire</span> optionnel).
              </span>
              <input
                type="file"
                accept=".csv,.json,.xlsx,text/csv,application/json,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>

            {uploadOk && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-900 flex items-center gap-2">
                <Check className="w-4 h-4 shrink-0" />
                <span>{uploadOk}</span>
              </div>
            )}

            {uploadError && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-900 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{uploadError}</span>
              </div>
            )}
          </div>
        ) : (
          <form onSubmit={handleAddRow} className="space-y-4">
            <p className="text-xs text-slate-600">
              Ajoutez vos observations une par une. Pour mesurer l'impartialité, saisissez au moins <strong>2 groupes différents</strong>.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 text-xs items-end">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">ID (optionnel)</label>
                <input
                  type="text"
                  value={newId}
                  onChange={(e) => setNewId(e.target.value)}
                  placeholder="Ex. D-001"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Groupe *</label>
                <input
                  type="text"
                  value={newGroup}
                  onChange={(e) => setNewGroup(e.target.value)}
                  placeholder="Ex. Homme / Femme"
                  list="existing-groups"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300"
                />
                <datalist id="existing-groups">
                  {uniqueGroupValues.map((v) => (
                    <option key={v} value={v} />
                  ))}
                </datalist>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Score (0–1 ou %) *</label>
                <input
                  type="text"
                  inputMode="decimal"
                  value={newScore}
                  onChange={(e) => setNewScore(e.target.value)}
                  placeholder="Ex. 0.72 ou 72"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono tabular-nums"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Issue réelle *</label>
                <select
                  value={newTruth}
                  onChange={(e) => setNewTruth(e.target.value as '1' | '0')}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
                >
                  <option value="1">Oui / Positive (1)</option>
                  <option value="0">Non / Négative (0)</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">2ᵉ axe (optionnel)</label>
                <input
                  type="text"
                  value={newSecondary}
                  onChange={(e) => setNewSecondary(e.target.value)}
                  placeholder="Ex. 65+ ans"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-semibold h-[38px] whitespace-nowrap"
              >
                <Plus className="w-4 h-4" />
                <span>Ajouter</span>
              </button>
            </div>
            {manualError && (
              <div className="p-2.5 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-800">
                {manualError}
              </div>
            )}
          </form>
        )}
      </div>

      {/* Metadata & Column Mapping when data exists */}
      {rows.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Column mapping */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <SlidersHorizontal className="w-4 h-4 text-blue-700" />
              <span>Correspondance des colonnes</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Colonne Score / Probabilité *</label>
                <select
                  value={mapping.scoreColumn}
                  onChange={(e) => updateMapping({ scoreColumn: e.target.value })}
                  className="w-full px-2.5 py-2 rounded-lg border border-slate-300 bg-white font-mono"
                >
                  {columns.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Colonne Issue Réelle *</label>
                <select
                  value={mapping.groundTruthColumn}
                  onChange={(e) => updateMapping({ groundTruthColumn: e.target.value })}
                  className="w-full px-2.5 py-2 rounded-lg border border-slate-300 bg-white font-mono"
                >
                  {columns.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Colonne Groupe Evalué *</label>
                <select
                  value={mapping.protectedColumn}
                  onChange={(e) => updateMapping({ protectedColumn: e.target.value })}
                  className="w-full px-2.5 py-2 rounded-lg border border-slate-300 bg-white font-mono"
                >
                  {columns.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Groupe de Référence *</label>
                <select
                  value={mapping.privilegedValue}
                  onChange={(e) => updateMapping({ privilegedValue: e.target.value })}
                  className="w-full px-2.5 py-2 rounded-lg border border-slate-300 bg-white font-mono"
                >
                  <option value="">Choisir...</option>
                  {uniqueGroupValues.map((v) => (
                    <option key={v} value={v}>{v}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Colonne Identifiant (optionnel)</label>
                <select
                  value={mapping.idColumn}
                  onChange={(e) => updateMapping({ idColumn: e.target.value })}
                  className="w-full px-2.5 py-2 rounded-lg border border-slate-300 bg-white font-mono"
                >
                  <option value="">Numérotation automatique</option>
                  {columns.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">2ᵉ Axe Intersectionnel (optionnel)</label>
                <select
                  value={mapping.secondaryGroupColumn}
                  onChange={(e) => updateMapping({ secondaryGroupColumn: e.target.value })}
                  className="w-full px-2.5 py-2 rounded-lg border border-slate-300 bg-white font-mono"
                >
                  <option value="">Aucun</option>
                  {columns
                    .filter((c) => c !== mapping.protectedColumn)
                    .map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                </select>
              </div>
            </div>
          </div>

          {/* Model / Study Context for PDF & Model Card */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <h2 className="text-sm font-bold text-slate-900">
              Informations de votre audit (pour les exports PDF &amp; Model Card)
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Nom du modèle / étude</label>
                <input
                  type="text"
                  value={meta.name}
                  onChange={(e) => updateMeta({ name: e.target.value })}
                  placeholder="Ex. Score de triage v1"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Domaine d'application</label>
                <input
                  type="text"
                  value={meta.domain}
                  onChange={(e) => updateMeta({ domain: e.target.value })}
                  placeholder="Ex. Santé, RH, Crédit..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block font-semibold text-slate-700 mb-1">Description / Objectif</label>
                <textarea
                  rows={2}
                  value={meta.description}
                  onChange={(e) => updateMeta({ description: e.target.value })}
                  placeholder="Décrivez brièvement la décision appuyée par ce modèle..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Preview / Editable Table */}
      {rows.length > 0 && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs">
              <strong className="text-slate-900">Vos données ({rows.length} ligne{rows.length > 1 ? 's' : ''})</strong>
              <span className="text-slate-500 ml-2">
                Affichage des 25 premières lignes · Sauvegarde automatique locale
              </span>
            </div>

            {!confirmClear ? (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium text-rose-700 hover:bg-rose-50 border border-rose-200"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Tout effacer</span>
              </button>
            ) : (
              <div className="flex items-center gap-2 text-xs">
                <span className="text-rose-800 font-medium">Effacer toutes vos lignes locales ?</span>
                <button
                  type="button"
                  onClick={() => {
                    clearAllData();
                    setConfirmClear(false);
                    setUploadOk('');
                  }}
                  className="px-2.5 py-1 rounded bg-rose-700 hover:bg-rose-800 text-white font-semibold"
                >
                  Confirmer
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="px-2.5 py-1 rounded border border-slate-300 bg-white text-slate-700"
                >
                  Annuler
                </button>
              </div>
            )}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 text-[11px]">
                <tr>
                  <th className="px-3 py-2 font-mono w-10">#</th>
                  {columns.map((col) => (
                    <th key={col} className="px-3 py-2 font-semibold whitespace-nowrap">
                      {col}
                    </th>
                  ))}
                  <th className="px-3 py-2 text-right font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.slice(0, 25).map((row, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/70">
                    <td className="px-3 py-2 font-mono text-slate-400 tabular-nums">{idx + 1}</td>
                    {columns.map((col) => (
                      <td key={col} className="px-2 py-1.5 min-w-[100px]">
                        <input
                          type="text"
                          value={String(row[col] ?? '')}
                          onChange={(e) => {
                            const val = e.target.value;
                            const num = Number(val.replace(',', '.'));
                            updateManualRow(idx, {
                              [col]: val !== '' && !Number.isNaN(num) && /^-?\d+([.,]\d+)?$/.test(val) ? num : val
                            });
                          }}
                          className="w-full px-2 py-1 rounded border border-transparent hover:border-slate-300 focus:border-blue-600 focus:bg-white bg-transparent font-mono tabular-nums text-slate-800 outline-none"
                        />
                      </td>
                    ))}
                    <td className="px-3 py-2 text-right">
                      <button
                        type="button"
                        onClick={() => deleteManualRow(idx)}
                        aria-label={`Supprimer la ligne ${idx + 1}`}
                        className="p-1.5 rounded text-slate-400 hover:text-rose-700 hover:bg-rose-50"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {rows.length > 25 && (
            <div className="px-5 py-2.5 bg-slate-50 border-t border-slate-100 text-[11px] text-slate-500">
              + {rows.length - 25} autres lignes prises en compte dans tous les calculs.
            </div>
          )}
        </div>
      )}
    </div>
  );
};
