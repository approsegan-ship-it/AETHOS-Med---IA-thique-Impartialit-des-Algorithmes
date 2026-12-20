import React, { useState, Suspense, lazy } from 'react';
import { Navbar, TabKey } from './components/Navbar';
import { WorkflowStepper } from './components/WorkflowStepper';
import { ShowcaseHomeModule } from './components/ShowcaseHomeModule';
import { useDataset } from './contexts/DatasetContext';
import type { LegalTab } from './components/LegalModal';
import { Scale, HeartHandshake, BookOpen, ExternalLink } from 'lucide-react';

const DataInputModule = lazy(() =>
  import('./components/DataInputModule').then((m) => ({ default: m.DataInputModule }))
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
  const [isReportOpen, setIsReportOpen] = useState<boolean>(false);
  const [legalModalState, setLegalModalState] = useState<{ open: boolean; tab: LegalTab }>({
    open: false,
    tab: 'mentions'
  });
  const { setSelectedRowIndex } = useDataset();

  const openLegal = (tab: LegalTab) => {
    setLegalModalState({ open: true, tab });
  };

  const handleInspectRow = (rowIndex: number) => {
    setSelectedRowIndex(rowIndex);
    setActiveTab('explain');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans antialiased selection:bg-blue-100 selection:text-blue-900">
      <Navbar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onOpenReport={() => setIsReportOpen(true)}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <WorkflowStepper activeTab={activeTab} onSelectTab={setActiveTab} />

        {activeTab === 'home' && <ShowcaseHomeModule onNavigate={setActiveTab} />}

        <Suspense fallback={<ModuleFallback />}>
          {activeTab === 'data' && <DataInputModule onGoAnalyze={() => setActiveTab('analyze')} />}

          {activeTab === 'analyze' && (
            <FairnessAuditModule
              onGoData={() => setActiveTab('data')}
              onInspectRow={handleInspectRow}
              onNavigateSubscription={() => setActiveTab('subscription')}
            />
          )}

          {activeTab === 'explain' && (
            <ExplainabilityXAIModule
              onGoData={() => setActiveTab('data')}
              onGoGemini={() => setActiveTab('gemini-audit')}
            />
          )}

          {activeTab === 'amm-framework' && <AmmFrameworkModule />}

          {activeTab === 'case-studies' && <CaseStudiesModule />}

          {activeTab === 'science' && <ScienceLiteratureModule />}

          {activeTab === 'gemini-audit' && (
            <GeminiEthicalAuditor onNavigateSubscription={() => setActiveTab('subscription')} />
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
            onGoData={() => setActiveTab('data')}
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
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-slate-900 text-white flex items-center justify-center font-bold">
                <Scale className="w-4 h-4" />
              </div>
              <div>
                <span className="font-bold text-slate-900 block">
                  AETHOS-Med — Audit d'Éthique &amp; Impartialité Algorithmique
                </span>
                <span className="text-[11px] text-slate-500">
                  100 % données utilisateur locales · Zéro score inventé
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
                Déclarations de Genève &amp; d'Helsinki
              </span>
              <span className="text-slate-300">|</span>
              <a
                href="https://www.wma.net"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-blue-700 flex items-center gap-1 underline"
              >
                WMA / AMM
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 flex flex-col md:flex-row items-center justify-between text-[11px] text-slate-500 gap-3">
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-3">
              <button type="button" onClick={() => openLegal('mentions')} className="hover:text-slate-900 underline">
                Mentions Légales
              </button>
              <span aria-hidden="true">·</span>
              <button type="button" onClick={() => openLegal('cgv')} className="hover:text-slate-900 underline">
                CGV / CGU B2B
              </button>
              <span aria-hidden="true">·</span>
              <button type="button" onClick={() => openLegal('rgpd')} className="hover:text-slate-900 underline">
                Confidentialité &amp; RGPD
              </button>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() => setActiveTab('subscription')}
                className="font-semibold text-blue-700 hover:underline"
              >
                Boutique &amp; Licences
              </button>
            </div>
            <p className="text-[11px] text-slate-400 text-center md:text-right">
              Outil expérimental de gouvernance et de recherche — Ne constitue pas une validation médicale ni un dispositif médical certifié.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
