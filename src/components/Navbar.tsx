import React, { useState, useRef, useEffect } from 'react';
import {
  Home,
  LayoutDashboard,
  Scale,
  Eye,
  BookOpen,
  ShieldCheck,
  Search,
  Sparkles,
  FileText,
  ShoppingBag,
  Shield,
  Menu,
  X,
  ChevronDown
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export type TabKey =
  | 'home'
  | 'dashboard'
  | 'fairness'
  | 'explainability'
  | 'amm-framework'
  | 'case-studies'
  | 'science'
  | 'gemini-audit'
  | 'subscription'
  | 'admin';

interface NavbarProps {
  activeTab: TabKey;
  onSelectTab: (tab: TabKey) => void;
  onOpenReport: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ activeTab, onSelectTab, onOpenReport }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<'audit' | 'ref' | null>(null);
  const navRef = useRef<HTMLDivElement | null>(null);
  const { user, profile, isAdmin } = useAuth();

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (id: TabKey) => {
    onSelectTab(id);
    setOpenMenu(null);
    setMobileMenuOpen(false);
  };

  const auditItems: { id: TabKey; label: string; desc: string; icon: React.ElementType }[] = [
    {
      id: 'fairness',
      label: 'Audit & Biais (CSV / v1 vs v2)',
      desc: 'Métriques DIR/EOD, intersectionnel 2D et import local',
      icon: Scale
    },
    {
      id: 'explainability',
      label: 'SHAP / Contrefactuels',
      desc: 'Explicabilité individuelle et notice patient PDF',
      icon: Eye
    },
    {
      id: 'gemini-audit',
      label: 'Audit IA Gemini',
      desc: 'Évaluation déontologique structurée côté serveur',
      icon: Sparkles
    }
  ];

  const refItems: { id: TabKey; label: string; desc: string; icon: React.ElementType }[] = [
    {
      id: 'amm-framework',
      label: 'Manuel AMM (3ᵉ Éd.)',
      desc: '4 piliers, 6 étapes et checklist éthique',
      icon: BookOpen
    },
    {
      id: 'case-studies',
      label: 'Cas Cliniques',
      desc: 'Scénarios interactifs et résolutions commentées',
      icon: ShieldCheck
    },
    {
      id: 'science',
      label: 'Littérature Scientifique',
      desc: 'Europe PMC, PubMed et ClinicalTrials.gov live',
      icon: Search
    }
  ];

  const isAuditActive = ['fairness', 'explainability', 'gemini-audit'].includes(activeTab);
  const isRefActive = ['amm-framework', 'case-studies', 'science'].includes(activeTab);

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200 no-print" ref={navRef}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-6 h-14">
          {/* Zone 1: Clean single-line brand wordmark */}
          <button
            type="button"
            onClick={() => handleSelect('home')}
            className="text-lg font-bold tracking-tight text-slate-900 hover:text-blue-700 transition-colors whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
          >
            AETHOS-Med
          </button>

          {/* Zone 2: 5 concise single-line navigation links */}
          <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-slate-600" aria-label="Navigation principale">
            <button
              type="button"
              onClick={() => handleSelect('home')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                activeTab === 'home'
                  ? 'border-slate-900 text-slate-900 font-semibold'
                  : 'border-transparent hover:text-slate-900'
              }`}
            >
              Accueil
            </button>

            <button
              type="button"
              onClick={() => handleSelect('dashboard')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                activeTab === 'dashboard'
                  ? 'border-slate-900 text-slate-900 font-semibold'
                  : 'border-transparent hover:text-slate-900'
              }`}
            >
              Synthèse
            </button>

            {/* Dropdown: Audit & XAI */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setOpenMenu((m) => (m === 'audit' ? null : 'audit'))}
                aria-expanded={openMenu === 'audit'}
                className={`inline-flex items-center gap-1 whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                  isAuditActive
                    ? 'border-slate-900 text-slate-900 font-semibold'
                    : 'border-transparent hover:text-slate-900'
                }`}
              >
                <span>Outils d'audit</span>
                <ChevronDown className="w-3.5 h-3.5" />
              </button>

              {openMenu === 'audit' && (
                <div className="absolute left-0 top-full mt-2 w-80 bg-white border border-slate-200 rounded-xl shadow-lg p-2 z-50">
                  {auditItems.map((item) => {
                    const Icon = item.icon;
                    const active = activeTab === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleSelect(item.id)}
                        className={`w-full text-left p-2.5 rounded-lg flex items-start gap-2.5 transition-colors ${
                          active ? 'bg-slate-900 text-white' : 'hover:bg-slate-50 text-slate-800'
                        }`}
                      >
                        <Icon className={`w-4 h-4 shrink-0 mt-0.5 ${active ? 'text-blue-300' : 'text-blue-700'}`} />
                        <div>
                          <div className="text-xs font-semibold">{item.label}</div>
                          <div className={`text-[11px] ${active ? 'text-slate-300' : 'text-slate-500'}`}>
                            {item.desc}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Dropdown: Référentiel */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setOpenMenu((m) => (m === 'ref' ? null : 'ref'))}
                aria-expanded={openMenu === 'ref'}
                className={`inline-flex items-center gap-1 whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                  isRefActive
                    ? 'border-slate-900 text-slate-900 font-semibold'
                    : 'border-transparent hover:text-slate-900'
                }`}
              >
                <span>Référentiel</span>
                <ChevronDown className="w-3.5 h-3.5" />
              </button>

              {openMenu === 'ref' && (
                <div className="absolute left-0 top-full mt-2 w-80 bg-white border border-slate-200 rounded-xl shadow-lg p-2 z-50">
                  {refItems.map((item) => {
                    const Icon = item.icon;
                    const active = activeTab === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleSelect(item.id)}
                        className={`w-full text-left p-2.5 rounded-lg flex items-start gap-2.5 transition-colors ${
                          active ? 'bg-slate-900 text-white' : 'hover:bg-slate-50 text-slate-800'
                        }`}
                      >
                        <Icon className={`w-4 h-4 shrink-0 mt-0.5 ${active ? 'text-blue-300' : 'text-blue-700'}`} />
                        <div>
                          <div className="text-xs font-semibold">{item.label}</div>
                          <div className={`text-[11px] ${active ? 'text-slate-300' : 'text-slate-500'}`}>
                            {item.desc}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => handleSelect('subscription')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                activeTab === 'subscription'
                  ? 'border-slate-900 text-slate-900 font-semibold'
                  : 'border-transparent hover:text-slate-900'
              }`}
            >
              {user ? `Boutique (${profile?.plan?.toUpperCase() || 'FREE'})` : 'Boutique'}
            </button>

            {isAdmin && (
              <button
                type="button"
                onClick={() => handleSelect('admin')}
                className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                  activeTab === 'admin'
                    ? 'border-blue-700 text-blue-700 font-semibold'
                    : 'border-transparent text-blue-700 hover:text-blue-900'
                }`}
              >
                Admin
              </button>
            )}
          </nav>

          {/* Zone 3: 1 Primary Action + Mobile Toggle */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenReport}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Certificat PDF</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
              className="lg:hidden p-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer — All modules reachable in 1 tap */}
        {mobileMenuOpen && (
          <nav
            className="lg:hidden pb-4 pt-2 border-t border-slate-100 grid grid-cols-2 gap-1.5"
            aria-label="Menu mobile"
          >
            {[
              { id: 'home' as TabKey, label: 'Accueil', icon: Home },
              { id: 'dashboard' as TabKey, label: 'Synthèse', icon: LayoutDashboard },
              { id: 'fairness' as TabKey, label: 'Audit & Biais', icon: Scale },
              { id: 'explainability' as TabKey, label: 'SHAP / XAI', icon: Eye },
              { id: 'gemini-audit' as TabKey, label: 'Audit IA', icon: Sparkles },
              { id: 'amm-framework' as TabKey, label: 'Manuel AMM', icon: BookOpen },
              { id: 'case-studies' as TabKey, label: 'Cas Cliniques', icon: ShieldCheck },
              { id: 'science' as TabKey, label: 'Littérature', icon: Search },
              { id: 'subscription' as TabKey, label: 'Boutique & Tarifs', icon: ShoppingBag },
              ...(isAdmin ? [{ id: 'admin' as TabKey, label: 'Admin', icon: Shield }] : [])
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleSelect(tab.id)}
                  className={`flex items-center gap-2 px-3 py-2.5 rounded-lg text-xs font-semibold text-left transition-colors ${
                    isActive
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-50 text-slate-700 hover:bg-slate-100 border border-slate-200'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{tab.label}</span>
                </button>
              );
            })}
          </nav>
        )}
      </div>
    </header>
  );
};
