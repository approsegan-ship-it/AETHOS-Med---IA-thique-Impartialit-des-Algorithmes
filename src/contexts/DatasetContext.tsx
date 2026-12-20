import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  CustomDatasetMapping,
  CustomDatasetReport,
  CustomDatasetRow,
  DatasetMeta,
  IntersectionalMatrix,
  NumericColumnCorrelation,
  ParsedAuditRow,
  ThresholdTradeoffPoint
} from '../types/ethics';
import { detectColumnMapping, MANUAL_TEMPLATE_COLUMNS } from '../utils/csvParser';
import {
  computeCustomDatasetFairness,
  computeCustomIntersectionalMatrix,
  computeCustomThresholdCurve,
  computeNumericCorrelations,
  extractParsedAuditRows
} from '../utils/fairnessCalculator';

const STORAGE_KEY = 'aethos_med_user_workspace_v1';

export interface ManualRowInput {
  id: string;
  group: string;
  score: number;
  truth: boolean;
  secondaryGroup?: string;
}

interface StoredWorkspace {
  meta: DatasetMeta;
  columns: string[];
  rows: CustomDatasetRow[];
  mapping: CustomDatasetMapping;
  v2Name: string;
  v2Columns: string[];
  v2Rows: CustomDatasetRow[];
}

const DEFAULT_META: DatasetMeta = {
  name: '',
  domain: '',
  description: '',
  doctrine: '',
  sourceFileName: '',
  updatedAt: ''
};

const DEFAULT_MAPPING: CustomDatasetMapping = {
  idColumn: 'id',
  scoreColumn: 'score',
  groundTruthColumn: 'verite_reelle',
  protectedColumn: 'groupe',
  privilegedValue: '',
  secondaryGroupColumn: 'axe_secondaire',
  threshold: 0.5,
  positiveTruthValues: ['1', 'true', 'oui', 'yes', 'positif', 'positive']
};

function loadInitialWorkspace(): StoredWorkspace {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        meta: DEFAULT_META,
        columns: [],
        rows: [],
        mapping: DEFAULT_MAPPING,
        v2Name: '',
        v2Columns: [],
        v2Rows: []
      };
    }
    const parsed = JSON.parse(raw) as Partial<StoredWorkspace>;
    return {
      meta: { ...DEFAULT_META, ...(parsed.meta || {}) },
      columns: Array.isArray(parsed.columns) ? parsed.columns : [],
      rows: Array.isArray(parsed.rows) ? parsed.rows : [],
      mapping: { ...DEFAULT_MAPPING, ...(parsed.mapping || {}) },
      v2Name: typeof parsed.v2Name === 'string' ? parsed.v2Name : '',
      v2Columns: Array.isArray(parsed.v2Columns) ? parsed.v2Columns : [],
      v2Rows: Array.isArray(parsed.v2Rows) ? parsed.v2Rows : []
    };
  } catch {
    return {
      meta: DEFAULT_META,
      columns: [],
      rows: [],
      mapping: DEFAULT_MAPPING,
      v2Name: '',
      v2Columns: [],
      v2Rows: []
    };
  }
}

interface DatasetContextValue {
  meta: DatasetMeta;
  columns: string[];
  rows: CustomDatasetRow[];
  mapping: CustomDatasetMapping;
  uniqueGroupValues: string[];
  parsedRows: ParsedAuditRow[];
  report: CustomDatasetReport | null;
  tradeoffCurve: ThresholdTradeoffPoint[];
  intersectionalMatrix: IntersectionalMatrix | null;
  correlations: NumericColumnCorrelation[];
  v2Name: string;
  v2Rows: CustomDatasetRow[];
  v2Report: CustomDatasetReport | null;
  selectedRowIndex: number | null;
  storageWarning: string;
  hasAnyRows: boolean;
  hasValidReport: boolean;
  setSelectedRowIndex: (idx: number | null) => void;
  importDataset: (fileName: string, cols: string[], importedRows: CustomDatasetRow[]) => void;
  addManualRow: (input: ManualRowInput) => void;
  updateManualRow: (index: number, patch: Partial<CustomDatasetRow>) => void;
  deleteManualRow: (index: number) => void;
  updateMapping: (patch: Partial<CustomDatasetMapping>) => void;
  updateMeta: (patch: Partial<DatasetMeta>) => void;
  setThreshold: (threshold: number) => void;
  importV2Dataset: (fileName: string, cols: string[], importedRows: CustomDatasetRow[]) => void;
  clearV2Dataset: () => void;
  clearAllData: () => void;
}

const DatasetContext = createContext<DatasetContextValue | null>(null);

export const DatasetProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [workspace, setWorkspace] = useState<StoredWorkspace>(() => loadInitialWorkspace());
  const [selectedRowIndex, setSelectedRowIndex] = useState<number | null>(null);
  const [storageWarning, setStorageWarning] = useState<string>('');

  // Persist user data privately in localStorage (zero server transfer, zero cost)
  useEffect(() => {
    try {
      const serialized = JSON.stringify(workspace);
      if (serialized.length > 4_500_000) {
        setStorageWarning(
          'Votre fichier est très volumineux : il reste actif pour cette session, mais dépasse la limite de sauvegarde automatique du navigateur.'
        );
        return;
      }
      localStorage.setItem(STORAGE_KEY, serialized);
      setStorageWarning('');
    } catch {
      setStorageWarning(
        'Impossible de sauvegarder localement (espace navigateur saturé). Pensez à exporter vos données en CSV.'
      );
    }
  }, [workspace]);

  const uniqueGroupValues = useMemo(() => {
    if (!workspace.mapping.protectedColumn || workspace.rows.length === 0) return [];
    const vals = new Set<string>();
    for (const r of workspace.rows) {
      const v = r[workspace.mapping.protectedColumn];
      if (v !== undefined && v !== null && String(v).trim() !== '') {
        vals.add(String(v).trim());
      }
      if (vals.size >= 40) break;
    }
    return Array.from(vals).sort();
  }, [workspace.rows, workspace.mapping.protectedColumn]);

  const parsedRows = useMemo(() => {
    return extractParsedAuditRows(workspace.rows, workspace.mapping);
  }, [workspace.rows, workspace.mapping]);

  // Keep selectedRowIndex synced with real rows
  useEffect(() => {
    if (parsedRows.length === 0) {
      setSelectedRowIndex(null);
    } else if (selectedRowIndex === null || !parsedRows.some((r) => r.rowIndex === selectedRowIndex)) {
      setSelectedRowIndex(parsedRows[0].rowIndex);
    }
  }, [parsedRows, selectedRowIndex]);

  const report = useMemo(() => {
    if (
      workspace.rows.length === 0 ||
      !workspace.mapping.scoreColumn ||
      !workspace.mapping.groundTruthColumn ||
      !workspace.mapping.protectedColumn ||
      !workspace.mapping.privilegedValue
    ) {
      return null;
    }
    return computeCustomDatasetFairness(
      workspace.meta.name || workspace.meta.sourceFileName || 'Jeu de données utilisateur',
      workspace.rows,
      workspace.mapping
    );
  }, [workspace.meta.name, workspace.meta.sourceFileName, workspace.rows, workspace.mapping]);

  const tradeoffCurve = useMemo(() => {
    return computeCustomThresholdCurve(workspace.rows, workspace.mapping);
  }, [workspace.rows, workspace.mapping]);

  const intersectionalMatrix = useMemo(() => {
    const { scoreColumn, groundTruthColumn, positiveTruthValues, protectedColumn, secondaryGroupColumn, threshold } =
      workspace.mapping;
    if (
      workspace.rows.length === 0 ||
      !scoreColumn ||
      !groundTruthColumn ||
      !protectedColumn ||
      !secondaryGroupColumn ||
      secondaryGroupColumn === protectedColumn
    ) {
      return null;
    }
    const matrix = computeCustomIntersectionalMatrix(
      workspace.rows,
      scoreColumn,
      groundTruthColumn,
      positiveTruthValues,
      protectedColumn,
      secondaryGroupColumn,
      threshold
    );
    return matrix.cells.length > 0 ? matrix : null;
  }, [workspace.rows, workspace.mapping]);

  const correlations = useMemo(() => {
    return computeNumericCorrelations(workspace.rows, workspace.columns, workspace.mapping);
  }, [workspace.rows, workspace.columns, workspace.mapping]);

  const v2Report = useMemo(() => {
    if (
      workspace.v2Rows.length === 0 ||
      !workspace.mapping.scoreColumn ||
      !workspace.mapping.groundTruthColumn ||
      !workspace.mapping.protectedColumn ||
      !workspace.mapping.privilegedValue
    ) {
      return null;
    }
    return computeCustomDatasetFairness(
      workspace.v2Name || 'Version v2',
      workspace.v2Rows,
      workspace.mapping
    );
  }, [workspace.v2Name, workspace.v2Rows, workspace.mapping]);

  const importDataset = (fileName: string, cols: string[], importedRows: CustomDatasetRow[]) => {
    const detected = detectColumnMapping(cols, importedRows, workspace.mapping.threshold);
    setWorkspace((prev) => ({
      ...prev,
      meta: {
        ...prev.meta,
        name: prev.meta.name || fileName.replace(/\.(csv|json)$/i, ''),
        sourceFileName: fileName,
        updatedAt: new Date().toISOString()
      },
      columns: cols,
      rows: importedRows,
      mapping: detected
    }));
  };

  const addManualRow = (input: ManualRowInput) => {
    setWorkspace((prev) => {
      const hasExisting = prev.columns.length > 0;
      const columns = hasExisting ? prev.columns : MANUAL_TEMPLATE_COLUMNS;
      const mapping = hasExisting
        ? {
            ...prev.mapping,
            privilegedValue: prev.mapping.privilegedValue || input.group.trim()
          }
        : {
            ...DEFAULT_MAPPING,
            privilegedValue: input.group.trim(),
            threshold: prev.mapping.threshold
          };

      const newRow: CustomDatasetRow = {};
      columns.forEach((col) => {
        newRow[col] = '';
      });
      if (mapping.idColumn) newRow[mapping.idColumn] = input.id.trim() || `D-${String(prev.rows.length + 1).padStart(3, '0')}`;
      newRow[mapping.protectedColumn] = input.group.trim();
      newRow[mapping.scoreColumn] = Math.max(0, Math.min(1, Math.round(input.score * 1000) / 1000));
      newRow[mapping.groundTruthColumn] = input.truth ? 1 : 0;
      if (mapping.secondaryGroupColumn && input.secondaryGroup !== undefined) {
        newRow[mapping.secondaryGroupColumn] = input.secondaryGroup.trim();
      }

      return {
        ...prev,
        meta: {
          ...prev.meta,
          name: prev.meta.name || 'Saisie manuelle',
          sourceFileName: prev.meta.sourceFileName || 'saisie_manuelle.csv',
          updatedAt: new Date().toISOString()
        },
        columns,
        rows: [...prev.rows, newRow],
        mapping
      };
    });
  };

  const updateManualRow = (index: number, patch: Partial<CustomDatasetRow>) => {
    setWorkspace((prev) => ({
      ...prev,
      meta: { ...prev.meta, updatedAt: new Date().toISOString() },
      rows: prev.rows.map((r, i) => {
        if (i !== index) return r;
        const next: CustomDatasetRow = { ...r };
        for (const [k, v] of Object.entries(patch)) {
          if (v !== undefined) {
            next[k] = v;
          }
        }
        return next;
      })
    }));
  };

  const deleteManualRow = (index: number) => {
    setWorkspace((prev) => ({
      ...prev,
      meta: { ...prev.meta, updatedAt: new Date().toISOString() },
      rows: prev.rows.filter((_, i) => i !== index)
    }));
  };

  const updateMapping = (patch: Partial<CustomDatasetMapping>) => {
    setWorkspace((prev) => {
      const nextMapping = { ...prev.mapping, ...patch };
      if (patch.protectedColumn && patch.protectedColumn !== prev.mapping.protectedColumn && !patch.privilegedValue) {
        const firstVal = prev.rows.find(
          (r) => r[patch.protectedColumn!] !== undefined && String(r[patch.protectedColumn!]).trim() !== ''
        )?.[patch.protectedColumn!];
        nextMapping.privilegedValue = firstVal !== undefined ? String(firstVal).trim() : '';
      }
      return {
        ...prev,
        meta: { ...prev.meta, updatedAt: new Date().toISOString() },
        mapping: nextMapping
      };
    });
  };

  const updateMeta = (patch: Partial<DatasetMeta>) => {
    setWorkspace((prev) => ({
      ...prev,
      meta: { ...prev.meta, ...patch, updatedAt: new Date().toISOString() }
    }));
  };

  const setThreshold = (threshold: number) => {
    setWorkspace((prev) => ({
      ...prev,
      mapping: { ...prev.mapping, threshold }
    }));
  };

  const importV2Dataset = (fileName: string, cols: string[], importedRows: CustomDatasetRow[]) => {
    setWorkspace((prev) => ({
      ...prev,
      v2Name: fileName,
      v2Columns: cols,
      v2Rows: importedRows
    }));
  };

  const clearV2Dataset = () => {
    setWorkspace((prev) => ({
      ...prev,
      v2Name: '',
      v2Columns: [],
      v2Rows: []
    }));
  };

  const clearAllData = () => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage removal errors
    }
    setSelectedRowIndex(null);
    setStorageWarning('');
    setWorkspace({
      meta: DEFAULT_META,
      columns: [],
      rows: [],
      mapping: DEFAULT_MAPPING,
      v2Name: '',
      v2Columns: [],
      v2Rows: []
    });
  };

  const value: DatasetContextValue = {
    meta: workspace.meta,
    columns: workspace.columns,
    rows: workspace.rows,
    mapping: workspace.mapping,
    uniqueGroupValues,
    parsedRows,
    report,
    tradeoffCurve,
    intersectionalMatrix,
    correlations,
    v2Name: workspace.v2Name,
    v2Rows: workspace.v2Rows,
    v2Report,
    selectedRowIndex,
    storageWarning,
    hasAnyRows: workspace.rows.length > 0,
    hasValidReport: Boolean(report && report.validRows > 0),
    setSelectedRowIndex,
    importDataset,
    addManualRow,
    updateManualRow,
    deleteManualRow,
    updateMapping,
    updateMeta,
    setThreshold,
    importV2Dataset,
    clearV2Dataset,
    clearAllData
  };

  return <DatasetContext.Provider value={value}>{children}</DatasetContext.Provider>;
};

export function useDataset(): DatasetContextValue {
  const ctx = useContext(DatasetContext);
  if (!ctx) {
    throw new Error('useDataset doit être utilisé à l\'intérieur de DatasetProvider');
  }
  return ctx;
}
