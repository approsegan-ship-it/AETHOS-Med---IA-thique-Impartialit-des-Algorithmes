import React, { useState, useEffect } from 'react';
import { ModelId, GeminiAuditResult } from '../types/ethics';
import { CLINICAL_MODELS } from '../data/clinicalModels';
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
  Lock
} from 'lucide-react';

interface GeminiEthicalAuditorProps {
  currentModelId: ModelId;
  onNavigateSubscription?: () => void;
}

export const GeminiEthicalAuditor: React.FC<GeminiEthicalAuditorProps> = ({
  currentModelId,
  onNavigateSubscription
}) => {
  const { user, profile, consumeAiQuota, saveAuditLog, getIdToken, signInWithGoogle } = useAuth();

  const [modelTitle, setModelTitle] = useState<string>(CLINICAL_MODELS[currentModelId].name);
  const [modelDomain, setModelDomain] = useState<string>(CLINICAL_MODELS[currentModelId].category);
  const [description, setDescription] = useState<string>(CLINICAL_MODELS[currentModelId].description);
  const [inputVariables, setInputVariables] = useState<string>(CLINICAL_MODELS[currentModelId].defaultVariables);
  const [protectedGroups, setProtectedGroups] = useState<string>(
    CLINICAL_MODELS[currentModelId].protectedGroup.label
  );
  const [allocationDoctrine, setAllocationDoctrine] = useState<string>(
    CLINICAL_MODELS[currentModelId].defaultDoctrine
  );
  const [sampleDilemma, setSampleDilemma] = useState<string>(
    CLINICAL_MODELS[currentModelId].ethicalDilemmaSummary
  );

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [auditResult, setAuditResult] = useState<GeminiAuditResult | null>(null);
  const [errorState, setErrorState] = useState<{ code: string; message: string } | null>(null);
  const [savedNotice, setSavedNotice] = useState<boolean>(false);

  const handleLoadPreset = (id: ModelId) => {
    const m = CLINICAL_MODELS[id];
    setModelTitle(m.name);
    setModelDomain(m.category);
    setDescription(m.description);
    setInputVariables(m.defaultVariables);
    setProtectedGroups(m.protectedGroup.label);
    setAllocationDoctrine(m.defaultDoctrine);
    setSampleDilemma(m.ethicalDilemmaSummary);
    setErrorState(null);
  };

  useEffect(() => {
    handleLoadPreset(currentModelId);
  }, [currentModelId]);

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
          inputVariables: inputVariables
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
          protectedGroups: protectedGroups
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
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
          threshold: 0.5,
          summaryText: result.summary
        });
        setSavedNotice(true);
      }
    } catch (err: any) {
      setErrorState({
        code: 'NETWORK_ERROR',
        message:
          err?.message ||
          'Erreur réseau lors de la connexion à /api/audit-gemini. Vérifiez que le serveur backend est actif.'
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
            <h2 className="text-lg font-bold text-slate-900">
              Auditeur IA Déontologique (Gemini Server-Side)
            </h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Évaluation en temps réel selon les 4 Piliers, la Déclaration de Genève, d'Helsinki et les normes OMS
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5 items-center">
          <span className="text-xs font-semibold text-slate-600 mr-1">Modèles :</span>
          {(Object.keys(CLINICAL_MODELS) as ModelId[]).map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => handleLoadPreset(id)}
              className="px-2.5 py-1 text-xs rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-medium border border-slate-200 transition-colors"
            >
              {CLINICAL_MODELS[id].name.split(':')[0]}
            </button>
          ))}
        </div>
      </div>

      {/* Account & Quota Status Strip */}
      <div className="bg-slate-900 text-white px-5 py-3.5 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        {user && profile ? (
          <>
            <div className="flex items-center gap-3">
              <span className="font-mono text-blue-300 uppercase font-bold">
                Forfait {profile.plan}
              </span>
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
              Connectez-vous avec Google pour archiver vos rapports d'audit et suivre votre quota mensuel.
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

      {/* Input Form */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 space-y-4">
        <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
          Spécifications de l'Algorithme à Auditer
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Nom du Système *</label>
            <input
              type="text"
              value={modelTitle}
              onChange={(e) => setModelTitle(e.target.value)}
              className="w-full p-2 rounded-lg border border-slate-300 focus:outline-blue-600"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Domaine Clinique & Criticité</label>
            <input
              type="text"
              value={modelDomain}
              onChange={(e) => setModelDomain(e.target.value)}
              className="w-full p-2 rounded-lg border border-slate-300 focus:outline-blue-600"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block font-semibold text-slate-700 mb-1">Description Opérationnelle *</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full p-2 rounded-lg border border-slate-300 focus:outline-blue-600"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block font-semibold text-slate-700 mb-1">Variables d'Entrée Utilisées</label>
            <input
              type="text"
              value={inputVariables}
              onChange={(e) => setInputVariables(e.target.value)}
              className="w-full p-2 rounded-lg border border-slate-300 focus:outline-blue-600 font-mono"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Groupes Vulnérables Susceptibles de Biais</label>
            <input
              type="text"
              value={protectedGroups}
              onChange={(e) => setProtectedGroups(e.target.value)}
              className="w-full p-2 rounded-lg border border-slate-300 focus:outline-blue-600"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Doctrine d'Allocation Ciblée</label>
            <input
              type="text"
              value={allocationDoctrine}
              onChange={(e) => setAllocationDoctrine(e.target.value)}
              className="w-full p-2 rounded-lg border border-slate-300 focus:outline-blue-600"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block font-semibold text-slate-700 mb-1">Dilemme Éthique ou Risque Spécifique</label>
            <textarea
              rows={2}
              value={sampleDilemma}
              onChange={(e) => setSampleDilemma(e.target.value)}
              className="w-full p-2 rounded-lg border border-slate-300 focus:outline-blue-600"
            />
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2">
          <span className="text-[11px] text-slate-500">
            Appel serveur authentifié (`/api/audit-gemini`) · Aucune donnée simulée en cas d'erreur.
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
                ? 'Quota Atteint (Passer Pro)'
                : 'Lancer l\'Audit Déontologique Gemini'}
            </span>
          </button>
        </div>
      </div>

      {/* Audit Report Display */}
      {auditResult && (
        <div className="bg-white p-6 rounded-xl border border-slate-200 space-y-6">
          {savedNotice && (
            <div className="p-2.5 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-900 font-medium">
              ● Audit archivé automatiquement dans votre historique Firestore.
            </div>
          )}

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-mono">
                <span
                  className={`font-bold ${
                    auditResult.status === 'CONFORME_AMM'
                      ? 'text-emerald-700'
                      : auditResult.status === 'RESERVES_SIGNIFICATIVES'
                      ? 'text-amber-700'
                      : 'text-rose-700'
                  }`}
                >
                  {auditResult.status === 'CONFORME_AMM'
                    ? '● CONFORME AMM'
                    : auditResult.status === 'RESERVES_SIGNIFICATIVES'
                    ? '▲ RÉSERVES SIGNIFICATIVES'
                    : '✖ NON CONFORME — RISQUE ÉLEVÉ'}
                </span>
                <span className="text-slate-400">·</span>
                <span className="text-slate-500">{auditResult.engineModel || 'Gemini API'}</span>
              </div>
              <h3 className="text-lg font-bold text-slate-900 mt-1">
                Rapport d'Audit Déontologique : {modelTitle}
              </h3>
            </div>

            <div className="flex items-center gap-4">
              <div className="text-right">
                <span className="text-[10px] text-slate-500 block uppercase font-semibold">Score Global AMM</span>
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
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold transition-colors"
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
                <span className="text-[10px] text-slate-500 uppercase font-semibold block">{axis.label}</span>
                <span className="text-lg font-bold font-mono tabular-nums text-slate-900">{axis.val}%</span>
              </div>
            ))}
          </div>

          <div className="p-4 bg-blue-50/70 border border-blue-200 rounded-xl text-xs text-blue-950 leading-relaxed">
            <strong className="block text-blue-900 font-bold mb-1">Synthèse Exécutive Déontologique :</strong>
            <p>{auditResult.summary}</p>
          </div>

          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600" />
              Biais & Risques d'Impartialité Détectés :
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
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-blue-700" />
              Confrontation aux Textes de l'AMM :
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
            <h4 className="font-bold text-emerald-900 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              Plan de Mitigation & Mesures Correctives :
            </h4>
            <ul className="list-disc list-inside space-y-1 text-emerald-950 text-[11px]">
              {auditResult.mitigationPlan.map((step, idx) => (
                <li key={idx}>{step}</li>
              ))}
            </ul>
            <p className="text-[11px] text-emerald-900 pt-2 border-t border-emerald-200">
              <strong>Notice Patient Recommandée : </strong>
              {auditResult.patientNoticeRecommendation}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
