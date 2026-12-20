import React, { useState } from 'react';
import { TabKey } from './Navbar';
import { useDataset } from '../contexts/DatasetContext';
import heroClinicalImg from '../assets/images/hero_clinical_ethics_1797715554514.jpg';
import storeCoverImg from '../assets/images/aethos_store_cover_1797715554766.jpg';
import {
  ArrowRight,
  Upload,
  BarChart3,
  FileCheck2,
  ShieldCheck,
  Sparkles,
  BookOpen,
  Search,
  ShoppingBag,
  Scale
} from 'lucide-react';

interface ShowcaseHomeModuleProps {
  onNavigate: (tab: TabKey) => void;
}

export const ShowcaseHomeModule: React.FC<ShowcaseHomeModuleProps> = ({ onNavigate }) => {
  const { rows, report, meta } = useDataset();
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [coverImgFailed, setCoverImgFailed] = useState(false);

  return (
    <div className="space-y-12">
      {/* Hero Split — Zero invented metrics, clear action */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-7 flex flex-col justify-center space-y-5">
          <div className="text-xs text-slate-500">
            100 % données réelles · Stockage local privé · Aligné Manuel AMM
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-900 tracking-tight leading-tight text-balance">
            Auditez vos algorithmes à partir de vos propres données, sans chiffres inventés.
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl">
            Importez un fichier CSV ou JSON — ou saisissez vos observations à la main. AETHOS-Med calcule immédiatement les écarts entre groupes, la matrice intersectionnelle 2D et génère vos rapports PDF et Model Cards localement dans votre navigateur.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => onNavigate('data')}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold transition-colors whitespace-nowrap"
            >
              <Upload className="w-4 h-4" />
              <span>{rows.length > 0 ? 'Modifier mes données' : 'Commencer avec mes données'}</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate(rows.length > 0 ? 'analyze' : 'amm-framework')}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-white hover:bg-slate-50 border border-slate-300 text-slate-900 text-sm font-semibold transition-colors whitespace-nowrap"
            >
              <span>{rows.length > 0 ? 'Voir mon analyse' : 'Consulter le Manuel AMM'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Real user session status if data is loaded */}
          {rows.length > 0 && (
            <div className="pt-3 border-t border-slate-200 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
              <span>
                Session active : <strong className="text-slate-900">{meta.name || 'Saisie locale'}</strong>
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{rows.length} ligne{rows.length > 1 ? 's' : ''}</span>
              {report && report.status !== 'INCOMPLET' && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums text-blue-700 font-semibold">
                    DIR {report.disparateImpactRatio.toFixed(2)}
                  </span>
                </>
              )}
            </div>
          )}
        </div>

        <div className="lg:col-span-5">
          <div className="h-full min-h-[260px] rounded-2xl overflow-hidden border border-slate-200 bg-slate-100">
            {heroImgFailed ? (
              <div className="h-full w-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-slate-900 to-blue-900 text-white space-y-2">
                <Scale className="w-10 h-10 text-blue-300" />
                <span className="font-bold text-base">AETHOS-Med</span>
                <span className="text-xs text-slate-300">Gouvernance &amp; Impartialité Algorithmique</span>
              </div>
            ) : (
              <img
                src={heroClinicalImg}
                alt="Environnement de recherche et d'audit éthique algorithmique"
                referrerPolicy="no-referrer"
                onError={() => setHeroImgFailed(true)}
                className="w-full h-full object-cover"
              />
            )}
          </div>
        </div>
      </section>

      {/* Simple 3-Step Workflow */}
      <section className="space-y-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Un parcours simple en 3 étapes</h2>
            <p className="text-xs text-slate-500">
              Aucune configuration technique, aucune donnée envoyée vers un serveur externe.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            {
              step: '01',
              title: 'Ajouter mes données',
              desc: 'Importez un CSV/JSON ou remplissez le tableau ligne par ligne. Modèle CSV vierge téléchargeable et sauvegarde automatique dans votre navigateur.',
              cta: 'Ouvrir l\'étape 1',
              tab: 'data' as TabKey,
              icon: Upload
            },
            {
              step: '02',
              title: 'Analyser les biais',
              desc: 'Calculez DIR, EOD, SPD, AOD, exactitude, matrices de confusion, courbe de seuil, matrice intersectionnelle 2D et comparaison v1 vs v2.',
              cta: 'Ouvrir l\'étape 2',
              tab: 'analyze' as TabKey,
              icon: BarChart3
            },
            {
              step: '03',
              title: 'Expliquer & exporter',
              desc: 'Inspectez chaque dossier réel (rang percentile, écart à la moyenne, corrélations) et exportez votre Rapport PDF, Model Card PDF ou JSON.',
              cta: 'Ouvrir l\'étape 3',
              tab: 'explain' as TabKey,
              icon: FileCheck2
            }
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-bold text-blue-700">{item.step}.</span>
                    <Icon className="w-4 h-4 text-slate-400" />
                  </div>
                  <h3 className="text-base font-bold text-slate-900">{item.title}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{item.desc}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate(item.tab)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:text-blue-900 self-start"
                >
                  <span>{item.cta}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Real Complementary Tools Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            title: 'Audit IA Gemini',
            desc: 'Évaluation déontologique de la description de votre vrai algorithme côté serveur.',
            tab: 'gemini-audit' as TabKey,
            icon: Sparkles
          },
          {
            title: 'Manuel AMM (3ᵉ Éd.)',
            desc: 'Piliers déontologiques, 6 étapes décisionnelles et grille de contrôle.',
            tab: 'amm-framework' as TabKey,
            icon: BookOpen
          },
          {
            title: 'Veille Scientifique',
            desc: 'Recherche temps réel PubMed, Europe PMC et ClinicalTrials.gov.',
            tab: 'science' as TabKey,
            icon: Search
          },
          {
            title: 'Confidentialité Locale',
            desc: 'Vos fichiers importés et saisies manuelles restent dans votre navigateur.',
            tab: 'data' as TabKey,
            icon: ShieldCheck
          }
        ].map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.title}
              type="button"
              onClick={() => onNavigate(card.tab)}
              className="bg-white hover:bg-slate-50 border border-slate-200 rounded-xl p-5 text-left space-y-2 transition-colors"
            >
              <Icon className="w-4 h-4 text-blue-700" />
              <h3 className="text-sm font-bold text-slate-900">{card.title}</h3>
              <p className="text-xs text-slate-600 leading-relaxed">{card.desc}</p>
            </button>
          );
        })}
      </section>

      {/* Turnkey / Store Showcase */}
      <section className="bg-slate-900 text-white rounded-2xl border border-slate-800 overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-center space-y-4">
          <div className="text-xs font-mono text-blue-300">
            Commercialisation &amp; Licence Marque Blanche · 0 €/mois de frais fixes
          </div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-balance">
            Déployez AETHOS-Med pour vos clients ou proposez-le directement sur votre boutique
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-xl">
            Liens de paiement externes HTTPS intégrables sans frais fixes (Gumroad, Payhip, Lemon Squeezy, Shopify), Kit Vendeur FR/EN inclus, documents légaux B2B prêts à personnaliser et console d'administration sécurisée.
          </p>
          <div className="pt-1">
            <button
              type="button"
              onClick={() => onNavigate('subscription')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-white hover:bg-slate-100 text-slate-900 text-xs font-bold transition-colors"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Voir la Boutique &amp; les Licences</span>
            </button>
          </div>
        </div>
        <div className="lg:col-span-5 min-h-[220px] bg-slate-800">
          {coverImgFailed ? (
            <div className="h-full w-full flex items-center justify-center p-8 text-slate-400 text-xs">
              AETHOS-Med — Plateforme clé en main
            </div>
          ) : (
            <img
              src={storeCoverImg}
              alt="Visuel éditorial de présentation AETHOS-Med"
              referrerPolicy="no-referrer"
              onError={() => setCoverImgFailed(true)}
              className="w-full h-full object-cover"
            />
          )}
        </div>
      </section>
    </div>
  );
};
