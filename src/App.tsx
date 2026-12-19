import React, { useState, Suspense, lazy } from 'react';
import { Navbar, TabKey } from './components/Navbar';
import { ShowcaseHomeModule } from './components/ShowcaseHomeModule';
import type { LegalTab } from './components/LegalModal';
import { ModelId, ClinicalPatient } from './types/ethics';
import { CLINICAL_MODELS } from './data/clinicalModels';
import { Scale, HeartHandshake, BookOpen, ExternalLink, AlertTriangle } from 'lucide-react';

const DashboardModule = lazy(() =>
  import('./components/DashboardModule').then((m) => ({ default: m.DashboardModule }))
);
const FairnessAuditModule = lazy(() =>
  import('./components/FairnessAuditModule').then((m) => ({ default: m.FairnessAuditModule }))
);
const ExplainabilityXAIModule = lazy(() =>
  import('./components/ExplainabilityXAIModule').then((m) => ({ default: m.ExplainabilityXAIModule }))
);
const AmmFrameworkModule = lazy(() =>
  import('./components/AmmFrameworkModule').then((m) => ({ default: m.AmmFrameworkModule }))
);
const CaseStudiesModule = lazy(() =>
  import('./components/CaseStudiesModule').then((m) => ({ default: m.CaseStudiesModule }))
);
const ScienceLiteratureModule = lazy(() =>
  import('./components/ScienceLiteratureModule').then((m) => ({ default: m.ScienceLiteratureModule }))
);
const GeminiEthicalAuditor = lazy(() =>
  import('./components/GeminiEthicalAuditor').then((m) => ({ default: m.GeminiEthicalAuditor }))
);
const SubscriptionModule = lazy(() =>
  import('./components/SubscriptionModule').then((m) => ({ default: m.SubscriptionModule }))
);
const AdminDashboardModule = lazy(() =>
  import('./components/AdminDashboardModule').then((m) => ({ default: m.AdminDashboardModule }))
);
const AuditReportModal = lazy(() =>
  import('./components/AuditReportModal').then((m) => ({ default: m.AuditReportModal }))
);
const LegalModal = lazy(() =>
  import('./components/LegalModal').then((m) => ({ default: m.LegalModal }))
);

function ModuleFallback() {
  return (
    <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-xs text-slate-500 font-medium">
      Chargement du module…
    </div>
  );
}

export default function App() {
  const [activeTab, setActiveTab] = useState<TabKey>('home');
  const [selectedModelId, setSelectedModelId] = useState<ModelId>('icu-triage');
  const [threshold, setThreshold] = useState<number>(0.50);
  const [isMitigated, setIsMitigated] = useState<boolean>(false);
  const [selectedPatient, setSelectedPatient] = useState<ClinicalPatient | null>(
    CLINICAL_MODELS['icu-triage'].samplePatients[0]
  );
  const [isReportOpen, setIsReportOpen] = useState<boolean>(false);
  const [legalModalState, setLegalModalState] = useState<{ open: boolean; tab: LegalTab }>({
    open: false,
    tab: 'mentions'
  });

  const openLegal = (tab: LegalTab) => {
    setLegalModalState({ open: true, tab });
  };

  const handleInspectPatient = (patient: ClinicalPatient) => {
    setSelectedPatient(patient);
    setActiveTab('explainability');
  };

  const handleSelectModel = (id: ModelId) => {
    setSelectedModelId(id);
    setSelectedPatient(CLINICAL_MODELS[id].samplePatients[0]);
  };

  const handleSelectModelAndAudit = (id: ModelId, tab: TabKey) => {
    handleSelectModel(id);
    setActiveTab(tab);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans antialiased selection:bg-blue-100 selection:text-blue-900">
      <Navbar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onOpenReport={() => setIsReportOpen(true)}
      />

      {/* Permanent Non-Clinical Experimental Disclaimer Banner */}
      <div className="bg-amber-50 border-b border-amber-200 px-4 py-2 text-[11px] text-amber-950 no-print">
        <div className="max-w-7xl mx-auto flex items-center gap-2">
          <AlertTriangle className="w-3.5 h-3.5 text-amber-700 shrink-0" />
          <p>
            <strong>Outil expérimental de gouvernance et d'audit éthique :</strong> Les scores, cohortes de démonstration et analyses IA fournis par AETHOS-Med ne constituent en aucun cas une validation médicale, un dispositif médical certifié ni un avis clinique.
          </p>
        </div>
      </div>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {activeTab === 'home' && (
          <ShowcaseHomeModule
            selectedModelId={selectedModelId}
            threshold={threshold}
            onSelectModelAndNavigate={handleSelectModelAndAudit}
            onNavigate={setActiveTab}
            onOpenReport={() => setIsReportOpen(true)}
          />
        )}

        <Suspense fallback={<ModuleFallback />}>
          {activeTab === 'dashboard' && (
            <DashboardModule
              selectedModelId={selectedModelId}
              threshold={threshold}
              onSelectModelAndAudit={handleSelectModelAndAudit}
              onNavigate={setActiveTab}
            />
          )}

          {activeTab === 'fairness' && (
            <FairnessAuditModule
              selectedModelId={selectedModelId}
              threshold={threshold}
              isMitigated={isMitigated}
              onSelectModelId={handleSelectModel}
              onChangeThreshold={setThreshold}
              onChangeMitigated={setIsMitigated}
              onInspectPatient={handleInspectPatient}
              onNavigateSubscription={() => setActiveTab('subscription')}
            />
          )}

          {activeTab === 'explainability' && (
            <ExplainabilityXAIModule
              selectedModelId={selectedModelId}
              selectedPatient={selectedPatient}
              onSelectPatient={setSelectedPatient}
            />
          )}

          {activeTab === 'amm-framework' && <AmmFrameworkModule />}

          {activeTab === 'case-studies' && <CaseStudiesModule />}

          {activeTab === 'science' && <ScienceLiteratureModule />}

          {activeTab === 'gemini-audit' && (
            <GeminiEthicalAuditor
              currentModelId={selectedModelId}
              onNavigateSubscription={() => setActiveTab('subscription')}
            />
          )}

          {activeTab === 'subscription' && <SubscriptionModule onOpenLegal={openLegal} />}

          {activeTab === 'admin' && <AdminDashboardModule />}
        </Suspense>
      </main>

      <Suspense fallback={null}>
        {isReportOpen && (
          <AuditReportModal
            isOpen={isReportOpen}
            onClose={() => setIsReportOpen(false)}
            selectedModelId={selectedModelId}
            threshold={threshold}
            isMitigated={isMitigated}
          />
        )}

        {legalModalState.open && (
          <LegalModal
            isOpen={legalModalState.open}
            initialTab={legalModalState.tab}
            onClose={() => setLegalModalState((prev) => ({ ...prev, open: false }))}
          />
        )}
      </Suspense>

      <footer className="bg-white border-t border-slate-200 mt-12 py-8 text-xs text-slate-500 no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-slate-900 text-white flex items-center justify-center font-bold">
                <Scale className="w-4 h-4" />
              </div>
              <div>
                <span className="font-bold text-slate-900 block">
                  AETHOS-Med — Observatoire d'IA Éthique & Impartialité Clinique
                </span>
                <span className="text-[11px] text-slate-500">
                  Transparence déontologique, explicabilité SHAP et équité des algorithmes
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-[11px]">
              <span className="flex items-center gap-1 text-slate-700">
                <BookOpen className="w-3.5 h-3.5 text-blue-700" />
                Manuel d'Éthique Médicale (AMM 3ᵉ Éd.)
              </span>
              <span className="text-slate-300">|</span>
              <span className="flex items-center gap-1 text-slate-700">
                <HeartHandshake className="w-3.5 h-3.5 text-teal-700" />
                Déclaration de Genève, d'Helsinki & Venise
              </span>
              <span className="text-slate-300">|</span>
              <a
                href="https://www.wma.net"
                target="_blank"
                rel="noreferrer"
                className="hover:text-blue-700 flex items-center gap-1 underline"
              >
                WMA / AMM
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-slate-100 flex flex-col md:flex-row items-center justify-between text-[11px] text-slate-500 gap-3">
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-3">
              <button
                type="button"
                onClick={() => openLegal('mentions')}
                className="hover:text-slate-900 underline"
              >
                Mentions Légales
              </button>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() => openLegal('cgv')}
                className="hover:text-slate-900 underline"
              >
                CGV / CGU B2B
              </button>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() => openLegal('rgpd')}
                className="hover:text-slate-900 underline"
              >
                Confidentialité &amp; RGPD
              </button>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() => setActiveTab('subscription')}
                className="font-semibold text-blue-700 hover:underline"
              >
                Tarifs, Licences &amp; Acquisition
              </button>
            </div>
            <p className="text-[10px] text-slate-400 text-center md:text-right">
              Usage exclusif de gouvernance, d'enseignement et de recherche — Ne remplace pas la validation clinique réglementaire.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
