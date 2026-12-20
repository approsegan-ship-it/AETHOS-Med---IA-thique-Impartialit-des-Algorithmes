import React, { useState } from 'react';
import { GeminiAuditResult } from '../types/ethics';
import { useDataset } from '../contexts/DatasetContext';
import { downloadGeminiAuditPdf } from '../utils/pdfGenerator';
import { useAuth } from '../contexts/AuthContext';
import {
  Sparkles,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  RefreshCw,
  FileDown,
  AlertOctagon,
  Lock,
  Import
} from 'lucide-react';

interface GeminiEthicalAuditorProps {
  onNavigateSubscription?: () => void;
}

export const GeminiEthicalAuditor: React.FC<GeminiEthicalAuditorProps> = ({
  onNavigateSubscription
}) => {
  const { user, profile, consumeAiQuota, saveAuditLog, getIdToken, signInWithGoogle } = useAuth();
  const { meta, columns, mapping, report, hasValidReport } = useDataset();

  const [modelTitle, setModelTitle] = useState<string>('');
  const [modelDomain, setModelDomain] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [inputVariables, setInputVariables] = useState<string>('');
  const [protectedGroups, setProtectedGroups] = useState<string>('');
  const [allocationDoctrine, setAllocationDoctrine] = useState<string>('');
  const [sampleDilemma, setSampleDilemma] = useState<string>('');

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [auditResult, setAuditResult] = useState<GeminiAuditResult | null>(null);
  const [errorState, setErrorState] = useState<{ code: string; message: string } | null>(null);
  const [savedNotice, setSavedNotice] = useState<boolean>(false);

  const handleImportFromDataset = () => {
    setModelTitle(meta.name || meta.sourceFileName || '');
    setModelDomain(meta.domain || '');
    setDescription(meta.description || '');
    setInputVariables(columns.join(', '));
    setProtectedGroups(mapping.protectedColumn ? `${mapping.protectedColumn}${mapping.secondaryGroupColumn ? `, ${mapping.secondaryGroupColumn}` : ''}` : '');
    setAllocationDoctrine(meta.doctrine || '');
    if (report && report.validRows > 0 && report.status !== 'INCOMPLET') {
      setSampleDilemma(
        `Constat mesuré sur ${report.validRows} lignes : DIR=${report.disparateImpactRatio.toFixed(2)}, EOD=${(report.equalOpportunityDiff * 100).toFixed(1)}%, Exactitude=${(report.overallAccuracy * 100).toFixed(1)}%, FNR groupe comparé=${(report.unprivilegedMetrics.falseNegativeRate * 100).toFixed(1)}%.`
      );
    }
    setErrorState(null);
  };

  const isQuotaReached = Boolean(user && profile && profile.aiQuotaUsed >= profile.aiQuotaLimit);

  const runAudit = async () => {
    setErrorState(null);
    setSavedNotice(false);

    if (user && profile && profile.aiQuotaUsed >= profile.aiQuotaLimit) {
      setErrorState({
        code: 'QUOTA_REACHED',
        message: `Votre quota mensuel (${profile.aiQuotaLimit} audits IA sur le forfait ${profile.plan.toUpperCase()}) est atteint. Passez au forfait Pro ou Institution.`
      });
      return;
    }

    setIsLoading(true);
    try {
      const token = await getIdToken();
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const response = await fetch('/api/audit-gemini', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          modelTitle,
          modelDomain,
          description,
          inputVariables: inputVariables.split(',').map((s) => s.trim()).filter(Boolean),
          protectedGroups: protectedGroups.split(',').map((s) => s.trim()).filter(Boolean),
          allocationDoctrine,
          sampleDilemma
        })
      });

      const payload = await response.json().catch(() => ({}));

      if (!response.ok) {
        setErrorState({
          code: payload.error || `HTTP_${response.status}`,
          message:
            payload.message ||
            'Le service d\'audit IA Gemini n\'a pas pu répondre. Aucune donnée simulée n\'a été générée.'
        });
        return;
      }

      const result = payload as GeminiAuditResult;
      setAuditResult(result);

      if (user && profile) {
        await consumeAiQuota();
        await saveAuditLog({
          auditType: 'gemini',
          modelName: modelTitle,
          summaryScore: result.overallScore,
          status: result.status,
          threshold: mapping.threshold,
          summaryText: result.summary
        });
        setSavedNotice(true);
      }
    } catch (err: any) {
      setErrorState({
        code: 'NETWORK_ERROR',
        message: err?.message || 'Erreur réseau lors de la connexion à /api/audit-gemini.'
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-5 rounded-xl border border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-blue-700" />
            <h1 className="text-lg font-bold text-slate-900">
              Auditeur IA Déontologique (Gemini)
            </h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Décrivez votre propre algorithme : l'analyse s'appuie sur le Manuel AMM (aucun exemple pré-rempli ni résultat simulé).
          </p>
        </div>

        {(hasValidReport || meta.name) && (
          <button
            type="button"
            onClick={handleImportFromDataset}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-blue-50 hover:bg-blue-100 text-blue-800 border border-blue-200 shrink-0"
          >
            <Import className="w-3.5 h-3.5" />
            <span>Pré-remplir depuis mes données</span>
          </button>
        )}
      </div>

      {/* Account & Quota Strip */}
      <div className="bg-slate-900 text-white px-5 py-3.5 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        {user && profile ? (
          <>
            <div className="flex items-center gap-3">
              <span className="font-mono text-blue-300 uppercase font-bold">Forfait {profile.plan}</span>
              <span className="text-slate-400">·</span>
              <span className="font-mono tabular-nums">
                Quota utilisé : <strong>{profile.aiQuotaUsed}</strong> / {profile.aiQuotaLimit} audits IA
              </span>
            </div>
            {isQuotaReached && onNavigateSubscription && (
              <button
                type="button"
                onClick={onNavigateSubscription}
                className="px-3 py-1 rounded-lg bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold"
              >
                Passer au forfait Pro / Institution
              </button>
            )}
          </>
        ) : (
          <>
            <span className="text-slate-300">
              Connectez-vous avec Google pour archiver vos rapports et suivre votre quota mensuel.
            </span>
            <button
              type="button"
              onClick={signInWithGoogle}
              className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold shrink-0"
            >
              Connexion Google
            </button>
          </>
        )}
      </div>

      {errorState && (
        <div className="p-4 bg-rose-50 border border-rose-300 rounded-xl text-xs text-rose-900 flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <AlertOctagon className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <span className="font-bold block">Audit IA indisponible ({errorState.code})</span>
              <p>{errorState.message}</p>
            </div>
          </div>
          {errorState.code === 'QUOTA_REACHED' && onNavigateSubscription ? (
            <button
              type="button"
              onClick={onNavigateSubscription}
              className="px-3 py-1.5 rounded-lg bg-slate-900 text-white font-semibold shrink-0"
            >
              Voir les offres
            </button>
          ) : (
            <button
              type="button"
              onClick={runAudit}
              disabled={isLoading}
              className="px-3 py-1.5 rounded-lg bg-rose-700 hover:bg-rose-800 text-white font-semibold shrink-0"
            >
              Réessayer
            </button>
          )}
        </div>
      )}

      {/* Clean Blank Input Form */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 space-y-4">
        <h2 className="text-xs font-bold text-slate-900">
          Spécifications de votre algorithme
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Nom du système *</label>
            <input
              type="text"
              value={modelTitle}
              onChange={(e) => setModelTitle(e.target.value)}
              placeholder="Ex. Outil de priorisation des rendez-vous"
              className="w-full p-2.5 rounded-lg border border-slate-300 focus:outline-blue-600"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Domaine d'utilisation</label>
            <input
              type="text"
              value={modelDomain}
              onChange={(e) => setModelDomain(e.target.value)}
              placeholder="Ex. Santé, Ressources humaines, Assurance..."
              className="w-full p-2.5 rounded-lg border border-slate-300 focus:outline-blue-600"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block font-semibold text-slate-700 mb-1">Description opérationnelle *</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Expliquez à quoi sert votre modèle et quelle décision il influence..."
              className="w-full p-2.5 rounded-lg border border-slate-300 focus:outline-blue-600"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block font-semibold text-slate-700 mb-1">Variables d'entrée (séparées par des virgules)</label>
            <input
              type="text"
              value={inputVariables}
              onChange={(e) => setInputVariables(e.target.value)}
              placeholder="Ex. age, sexe, anciennete, score_risque"
              className="w-full p-2.5 rounded-lg border border-slate-300 focus:outline-blue-600 font-mono"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Groupes exposés à surveiller</label>
            <input
              type="text"
              value={protectedGroups}
              onChange={(e) => setProtectedGroups(e.target.value)}
              placeholder="Ex. âge, sexe, zone géographique"
              className="w-full p-2.5 rounded-lg border border-slate-300 focus:outline-blue-600"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Principe d'équité visé</label>
            <input
              type="text"
              value={allocationDoctrine}
              onChange={(e) => setAllocationDoctrine(e.target.value)}
              placeholder="Ex. Égalité des chances, transparence..."
              className="w-full p-2.5 rounded-lg border border-slate-300 focus:outline-blue-600"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block font-semibold text-slate-700 mb-1">Écarts observés ou questions éthiques</label>
            <textarea
              rows={2}
              value={sampleDilemma}
              onChange={(e) => setSampleDilemma(e.target.value)}
              placeholder="Mentionnez ici vos métriques réelles ou un risque particulier identifié..."
              className="w-full p-2.5 rounded-lg border border-slate-300 focus:outline-blue-600"
            />
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2">
          <span className="text-[11px] text-slate-500">
            Analyse serveur réelle (/api/audit-gemini) · Aucune réponse simulée en cas d'erreur.
          </span>
          <button
            type="button"
            onClick={runAudit}
            disabled={isLoading || isQuotaReached || !modelTitle.trim() || !description.trim()}
            className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-bold flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
          >
            {isLoading ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : isQuotaReached ? (
              <Lock className="w-4 h-4" />
            ) : (
              <Sparkles className="w-4 h-4" />
            )}
            <span>
              {isLoading
                ? 'Analyse Gemini en cours...'
                : isQuotaReached
                ? 'Quota atteint (Passer Pro)'
                : 'Lancer l\'audit IA'}
            </span>
          </button>
        </div>
      </div>

      {/* Real Gemini Output */}
      {auditResult && (
        <div className="bg-white p-6 rounded-xl border border-slate-200 space-y-6">
          {savedNotice && (
            <div className="p-2.5 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-900 font-medium">
              Audit archivé dans votre historique Firestore.
            </div>
          )}

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <div className="text-xs font-mono">
                <span
                  className={`font-bold ${
                    auditResult.status === 'CONFORME_AMM'
                      ? 'text-emerald-700'
                      : auditResult.status === 'RESERVES_SIGNIFICATIVES'
                      ? 'text-amber-700'
                      : 'text-rose-700'
                  }`}
                >
                  {auditResult.status.replace(/_/g, ' ')}
                </span>
                <span className="text-slate-400 mx-2">·</span>
                <span className="text-slate-500">{auditResult.engineModel || 'Gemini API'}</span>
              </div>
              <h3 className="text-lg font-bold text-slate-900 mt-1">
                Rapport : {modelTitle}
              </h3>
            </div>

            <div className="flex items-center gap-4">
              <div className="text-right">
                <span className="text-[11px] text-slate-500 block font-medium">Score AMM estimé</span>
                <span className="text-3xl font-extrabold font-mono tabular-nums text-blue-700">
                  {auditResult.overallScore}
                  <span className="text-sm text-slate-400">/100</span>
                </span>
              </div>
              <button
                type="button"
                onClick={() =>
                  downloadGeminiAuditPdf(
                    modelTitle,
                    modelDomain,
                    auditResult,
                    `IA-${Date.now().toString().slice(-6)}`
                  )
                }
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold"
              >
                <FileDown className="w-4 h-4" />
                <span>Télécharger PDF</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-center">
            {[
              { label: 'Transparence', val: auditResult.transparencyScore },
              { label: 'Impartialité', val: auditResult.impartialityScore },
              { label: 'Autonomie', val: auditResult.autonomyScore },
              { label: 'Bienfaisance', val: auditResult.beneficenceScore },
              { label: 'Non-Malfaisance', val: auditResult.nonMaleficenceScore },
              { label: 'Justice', val: auditResult.justiceScore }
            ].map((axis) => (
              <div key={axis.label} className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                <span className="text-[11px] text-slate-500 font-medium block">{axis.label}</span>
                <span className="text-lg font-bold font-mono tabular-nums text-slate-900">{axis.val}%</span>
              </div>
            ))}
          </div>

          <div className="p-4 bg-blue-50/70 border border-blue-200 rounded-xl text-xs text-blue-950 leading-relaxed">
            <strong className="block text-blue-900 font-bold mb-1">Synthèse :</strong>
            <p>{auditResult.summary}</p>
          </div>

          <div className="space-y-3">
            <h4 className="text-xs font-bold text-slate-900 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600" />
              Risques &amp; biais signalés
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {auditResult.biasRisks.map((risk, idx) => (
                <div key={idx} className="p-3.5 bg-white rounded-xl border border-slate-200 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-xs text-slate-900 leading-snug">{risk.type}</span>
                    <span
                      className={`text-[10px] font-mono font-bold shrink-0 ${
                        risk.severity === 'CRITIQUE'
                          ? 'text-rose-700'
                          : risk.severity === 'MODEREE'
                          ? 'text-amber-700'
                          : 'text-emerald-700'
                      }`}
                    >
                      {risk.severity}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-600 leading-relaxed">{risk.description}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <h4 className="text-xs font-bold text-slate-900 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-blue-700" />
              Points de conformité AMM
            </h4>
            <div className="space-y-2">
              {auditResult.ammConflicts.map((conf, idx) => (
                <div key={idx} className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-slate-900">{conf.principle}</span>
                    <span className="text-[10px] font-mono text-blue-800 font-semibold">{conf.articleOrDeclaration}</span>
                  </div>
                  <p className="text-slate-600 text-[11px] italic">"{conf.issue}"</p>
                  <p className="text-slate-900 text-[11px] font-medium pt-1">
                    <strong>Recommandation : </strong>
                    {conf.recommendation}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="p-4 bg-emerald-50/70 border border-emerald-200 rounded-xl space-y-2 text-xs">
            <h4 className="font-bold text-emerald-900 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              Plan de correction recommandé
            </h4>
            <ul className="list-disc list-inside space-y-1 text-emerald-950 text-[11px]">
              {auditResult.mitigationPlan.map((step, idx) => (
                <li key={idx}>{step}</li>
              ))}
            </ul>
            <p className="text-[11px] text-emerald-900 pt-2 border-t border-emerald-200">
              <strong>Notice recommandée : </strong>
              {auditResult.patientNoticeRecommendation}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
