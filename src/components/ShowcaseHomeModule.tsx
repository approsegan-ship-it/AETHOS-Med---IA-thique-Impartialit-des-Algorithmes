import React, { useMemo, useState } from 'react';
import { ModelId } from '../types/ethics';
import { CLINICAL_MODELS } from '../data/clinicalModels';
import { computeModelReport } from '../utils/fairnessCalculator';
import { TabKey } from './Navbar';
import heroClinicalImg from '../assets/images/hero_clinical_ethics_1797715554514.jpg';
import storeCoverImg from '../assets/images/aethos_store_cover_1797715554766.jpg';
import {
  ArrowRight,
  Scale,
  Eye,
  Upload,
  Sparkles,
  FileDown,
  ShieldCheck,
  BookOpen,
  ShoppingBag,
  CheckCircle2
} from 'lucide-react';

interface ShowcaseHomeModuleProps {
  selectedModelId: ModelId;
  threshold: number;
  onSelectModelAndNavigate: (modelId: ModelId, tab: TabKey) => void;
  onNavigate: (tab: TabKey) => void;
  onOpenReport: () => void;
}

export const ShowcaseHomeModule: React.FC<ShowcaseHomeModuleProps> = ({
  selectedModelId,
  threshold,
  onSelectModelAndNavigate,
  onNavigate,
  onOpenReport
}) => {
  const [previewModelId, setPreviewModelId] = useState<ModelId>(selectedModelId);
  const [previewMitigated, setPreviewMitigated] = useState<boolean>(false);
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [coverImgFailed, setCoverImgFailed] = useState(false);

  const previewReport = useMemo(
    () => computeModelReport(previewModelId, threshold),
    [previewModelId, threshold]
  );

  const activeRegime = previewMitigated ? previewReport.mitigated : previewReport.unmitigated;
  const descriptor = CLINICAL_MODELS[previewModelId];

  const totalCases = useMemo(
    () =>
      (Object.keys(CLINICAL_MODELS) as ModelId[]).reduce(
        (sum, id) => sum + CLINICAL_MODELS[id].samplePatients.length,
        0
      ),
    []
  );

  return (
    <div className="space-y-12">
      {/* 1. Hero Section — Split Editorial Proposition */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-center space-y-6">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span>Observatoire d'IA Éthique en Santé</span>
            <span aria-hidden="true">·</span>
            <span>Manuel AMM 3ᵉ Édition</span>
            <span aria-hidden="true">·</span>
            <span>100 % Local RGPD (CSV)</span>
          </div>

          <h1
            className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight leading-[1.12] text-balance"
            style={{ textWrap: 'balance' }}
          >
            Auditez la transparence et l'impartialité de vos algorithmes cliniques avant déploiement
          </h1>

          <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl">
            AETHOS-Med mesure les biais algorithmiques (DIR, EOD, SPD, AOD, croisements intersectionnels), explique chaque décision grâce aux valeurs SHAP et génère vos fiches modèles PDF / JSON prêtes pour vos comités d'éthique.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => onNavigate('fairness')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold bg-slate-900 hover:bg-slate-800 text-white transition-colors whitespace-nowrap"
            >
              <span>Lancer un audit gratuit</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('subscription')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 transition-colors whitespace-nowrap"
            >
              <ShoppingBag className="w-4 h-4 text-blue-700" />
              <span>Voir la boutique &amp; licences</span>
            </button>
          </div>

          <div className="grid grid-cols-3 gap-4 pt-5 border-t border-slate-100 text-xs">
            <div>
              <span className="font-mono tabular-nums text-lg font-bold text-slate-900 block">5 modèles</span>
              <span className="text-slate-500">{totalCases} dossiers de test</span>
            </div>
            <div>
              <span className="font-mono tabular-nums text-lg font-bold text-slate-900 block">0 transfert</span>
              <span className="text-slate-500">CSV traité dans le navigateur</span>
            </div>
            <div>
              <span className="font-mono tabular-nums text-lg font-bold text-slate-900 block">PDF + JSON</span>
              <span className="text-slate-500">Export Model Card immédiat</span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 relative min-h-[260px] lg:min-h-full bg-slate-900">
          {!heroImgFailed ? (
            <img
              src={heroClinicalImg}
              alt="Environnement moderne d'audit et de recherche clinique hospitalière"
              referrerPolicy="no-referrer"
              onError={() => setHeroImgFailed(true)}
              className="w-full h-full object-cover object-center"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-slate-900 via-slate-800 to-blue-950 flex flex-col items-center justify-center p-8 text-center text-white">
              <Scale className="w-10 h-10 text-blue-300 mb-3" />
              <span className="text-sm font-semibold">AETHOS-Med</span>
            </div>
          )}
        </div>
      </section>

      {/* 2. Live Interactive Bias Proof (Before / After without signing in) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                01. Aperçu interactif d'un biais détecté
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Comparez en direct les métriques d'équité réelles entre le modèle brut et la version débiaisée.
              </p>
            </div>
            <div className="inline-flex p-1 bg-slate-100 rounded-lg border border-slate-200 shrink-0">
              <button
                type="button"
                onClick={() => setPreviewMitigated(false)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                  !previewMitigated ? 'bg-amber-600 text-white' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Modèle Brut
              </button>
              <button
                type="button"
                onClick={() => setPreviewMitigated(true)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                  previewMitigated ? 'bg-emerald-600 text-white' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Débiaisé
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(Object.keys(CLINICAL_MODELS) as ModelId[]).map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => setPreviewModelId(id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap ${
                  previewModelId === id
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {CLINICAL_MODELS[id].name.split(':')[0]}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
            <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
              <span className="text-[11px] text-slate-500 block">DIR (cible 0.80–1.25)</span>
              <span
                className={`text-xl font-bold font-mono tabular-nums ${
                  activeRegime.disparateImpactRatio >= 0.8 && activeRegime.disparateImpactRatio <= 1.25
                    ? 'text-emerald-700'
                    : 'text-rose-700'
                }`}
              >
                {activeRegime.disparateImpactRatio.toFixed(2)}
              </span>
            </div>
            <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
              <span className="text-[11px] text-slate-500 block">Écart EOD</span>
              <span className="text-xl font-bold font-mono tabular-nums text-slate-900">
                {(activeRegime.equalOpportunityDiff * 100).toFixed(1)}%
              </span>
            </div>
            <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
              <span className="text-[11px] text-slate-500 block">Faux négatifs protégés</span>
              <span className="text-xl font-bold font-mono tabular-nums text-amber-700">
                {(activeRegime.unprivilegedMetrics.falseNegativeRate * 100).toFixed(1)}%
              </span>
            </div>
            <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
              <span className="text-[11px] text-slate-500 block">Exactitude globale</span>
              <span className="text-xl font-bold font-mono tabular-nums text-blue-700">
                {(activeRegime.overallAccuracy * 100).toFixed(1)}%
              </span>
            </div>
          </div>

          <div className="space-y-2.5 pt-2 text-xs">
            <div>
              <div className="flex justify-between text-slate-700 mb-1">
                <span>Groupe référence : {activeRegime.privilegedMetrics.groupName}</span>
                <span className="font-mono tabular-nums font-semibold">
                  {(activeRegime.privilegedMetrics.positiveRate * 100).toFixed(1)}% sélectionnés
                </span>
              </div>
              <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full bg-blue-700 transition-all duration-200"
                  style={{ width: `${Math.min(100, activeRegime.privilegedMetrics.positiveRate * 100)}%` }}
                />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-slate-700 mb-1">
                <span>Groupe protégé : {activeRegime.unprivilegedMetrics.groupName}</span>
                <span className="font-mono tabular-nums font-semibold">
                  {(activeRegime.unprivilegedMetrics.positiveRate * 100).toFixed(1)}% sélectionnés
                </span>
              </div>
              <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
                <div
                  className={`h-full transition-all duration-200 ${
                    previewMitigated ? 'bg-emerald-600' : 'bg-amber-600'
                  }`}
                  style={{ width: `${Math.min(100, activeRegime.unprivilegedMetrics.positiveRate * 100)}%` }}
                />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100 text-xs">
            <span className="text-slate-500">
              {descriptor.protectedGroup.label} · {descriptor.ammChapterLink}
            </span>
            <button
              type="button"
              onClick={() => onSelectModelAndNavigate(previewModelId, 'fairness')}
              className="inline-flex items-center gap-1.5 font-semibold text-blue-700 hover:underline whitespace-nowrap"
            >
              <span>Inspecter ce modèle en détail</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Guided 3-Step Onboarding */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between space-y-5">
          <div className="space-y-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900">02. Par où commencer ?</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Choisissez votre parcours en un clic selon votre rôle.
              </p>
            </div>

            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => onNavigate('fairness')}
                className="w-full p-4 rounded-xl border border-slate-200 hover:border-slate-900 bg-slate-50 hover:bg-white text-left transition-colors flex items-start justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="text-xs font-bold text-slate-900 flex items-center gap-2">
                    <Upload className="w-4 h-4 text-blue-700" />
                    Auditer un fichier CSV / JSON ou croiser 2 critères
                  </div>
                  <p className="text-xs text-slate-600">
                    Détecteur de biais intersectionnel, comparateur v1 vs v2 et matrices de confusion 100 % navigateur.
                  </p>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 shrink-0 mt-1" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate('explainability')}
                className="w-full p-4 rounded-xl border border-slate-200 hover:border-slate-900 bg-slate-50 hover:bg-white text-left transition-colors flex items-start justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="text-xs font-bold text-slate-900 flex items-center gap-2">
                    <Eye className="w-4 h-4 text-emerald-700" />
                    Expliquer une décision patient (SHAP)
                  </div>
                  <p className="text-xs text-slate-600">
                    Parcourez les 240 cas par modèle, simulez des contrefactuels et exportez la notice patient PDF.
                  </p>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 shrink-0 mt-1" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate('gemini-audit')}
                className="w-full p-4 rounded-xl border border-slate-200 hover:border-slate-900 bg-slate-50 hover:bg-white text-left transition-colors flex items-start justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="text-xs font-bold text-slate-900 flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-blue-700" />
                    Lancer un audit déontologique IA (Gemini)
                  </div>
                  <p className="text-xs text-slate-600">
                    Évaluez votre système sur les 4 principes de l'AMM et exportez le rapport complet PDF.
                  </p>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 shrink-0 mt-1" />
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenReport}
            className="w-full py-2.5 px-4 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors"
          >
            <FileDown className="w-4 h-4 text-blue-700" />
            <span>Exporter une Model Card PDF / JSON</span>
          </button>
        </div>
      </section>

      {/* 3. Asymmetric Capabilities & Store/License Visual Banner */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col">
          <div className="h-48 sm:h-56 bg-slate-900 overflow-hidden">
            {!coverImgFailed ? (
              <img
                src={storeCoverImg}
                alt="Illustration géométrique de transparence et d'équilibre algorithmique AETHOS-Med"
                referrerPolicy="no-referrer"
                onError={() => setCoverImgFailed(true)}
                className="w-full h-full object-cover object-center"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-slate-900 to-slate-700" />
            )}
          </div>
          <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <h3 className="text-base font-bold text-slate-900">
                Prêt pour la vente directe ou en marque blanche
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Déployez AETHOS-Med sans abonnement mensuel tiers : associez vos propres liens de boutique (Gumroad, Payhip, Lemon Squeezy, Shopify) ou cédez le code source complet clé en main.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('subscription')}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-colors"
            >
              <span>Accéder à la Boutique &amp; Tarifs</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-5 flex flex-col justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">03. Ce qui rend AETHOS-Med complet dès le premier jour</h2>
            <p className="text-xs text-slate-500 mt-1">
              Tous les modules essentiels pour un comité d'éthique, un labo de recherche ou un éditeur santé.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
              <div className="font-bold text-slate-900 flex items-center gap-2">
                <Scale className="w-4 h-4 text-blue-700" />
                Audit Intersectionnel 2D
              </div>
              <p className="text-slate-600 leading-relaxed">
                Croisez 2 variables protégées (ex. Âge × Statut social) pour repérer les sous-groupes invisibles pénalisés.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
              <div className="font-bold text-slate-900 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-700" />
                Comparateur v1 vs v2
              </div>
              <p className="text-slate-600 leading-relaxed">
                Importez deux versions d'un modèle CSV/JSON pour prouver exactement la réduction de biais entre la v1 et la v2.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
              <div className="font-bold text-slate-900 flex items-center gap-2">
                <FileDown className="w-4 h-4 text-blue-700" />
                Pack Model Card (EU AI Act)
              </div>
              <p className="text-slate-600 leading-relaxed">
                Générez en un clic une fiche modèle PDF structurée et son export JSON exploitable dans vos dossiers qualité.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
              <div className="font-bold text-slate-900 flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-slate-700" />
                Référentiel AMM &amp; Veille Live
              </div>
              <p className="text-slate-600 leading-relaxed">
                Manuel d'Éthique Médicale (AMM), études de cas interactives et interrogation réelle PubMed, Europe PMC et ClinicalTrials.
              </p>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              Sans frais mensuels obligatoires
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              Zéro clé secrète côté client
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              Code source vendable sur boutique
            </span>
          </div>
        </div>
      </section>
    </div>
  );
};
