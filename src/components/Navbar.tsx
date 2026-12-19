import React, { useState } from 'react';
import {
  LayoutDashboard,
  Scale,
  Eye,
  BookOpen,
  ShieldCheck,
  Search,
  Sparkles,
  FileText,
  CreditCard,
  Shield,
  Menu,
  X
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export type TabKey =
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
  const { user, profile, isAdmin } = useAuth();

  const tabs: { id: TabKey; label: string; icon: React.ElementType }[] = [
    { id: 'dashboard', label: 'Synthèse', icon: LayoutDashboard },
    { id: 'fairness', label: 'Audit & Biais', icon: Scale },
    { id: 'explainability', label: 'SHAP / XAI', icon: Eye },
    { id: 'amm-framework', label: 'Manuel AMM', icon: BookOpen },
    { id: 'case-studies', label: 'Cas Cliniques', icon: ShieldCheck },
    { id: 'science', label: 'Littérature', icon: Search },
    { id: 'gemini-audit', label: 'Audit IA', icon: Sparkles },
    { id: 'subscription', label: user ? `Offres (${profile?.plan?.toUpperCase() || 'FREE'})` : 'Tarifs & Licence', icon: CreditCard }
  ];

  if (isAdmin) {
    tabs.push({ id: 'admin', label: 'Admin', icon: Shield });
  }

  const handleSelect = (id: TabKey) => {
    onSelectTab(id);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200 no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14 gap-3">
          {/* Zone 1: Brand */}
          <button
            type="button"
            onClick={() => handleSelect('dashboard')}
            className="flex items-center gap-2.5 text-left shrink-0 focus:outline-none group"
          >
            <div className="w-8 h-8 rounded-lg bg-slate-900 text-white flex items-center justify-center group-hover:bg-blue-700 transition-colors">
              <Scale className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-base text-slate-900 tracking-tight">AETHOS-Med</span>
                <span className="hidden sm:inline text-[11px] font-mono text-slate-400">· AMM 3ᵉ Éd.</span>
              </div>
              <p className="text-[11px] text-slate-500 hidden 2xl:block leading-none mt-0.5">
                Observatoire d'Éthique & Impartialité Clinique
              </p>
            </div>
          </button>

          {/* Zone 2: Desktop Primary Nav */}
          <nav className="hidden xl:flex items-center gap-1 overflow-x-auto" aria-label="Navigation principale">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleSelect(tab.id)}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                    isActive
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-white' : 'text-slate-500'}`} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Primary Action + Mobile Toggle */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenReport}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 transition-colors whitespace-nowrap"
            >
              <FileText className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Certificat PDF</span>
              <span className="sm:hidden">PDF</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
              className="xl:hidden p-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Tablet Horizontal Nav */}
        <nav
          className="hidden md:flex xl:hidden items-center gap-1 overflow-x-auto pb-2 pt-0.5"
          aria-label="Navigation secondaire"
        >
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleSelect(tab.id)}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                  isActive
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <nav
            className="md:hidden pb-3 pt-1 border-t border-slate-100 grid grid-cols-2 gap-1.5"
            aria-label="Menu mobile"
          >
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleSelect(tab.id)}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold text-left transition-colors ${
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
