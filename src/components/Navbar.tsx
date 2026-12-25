import React, { useState, useRef, useEffect } from 'react';
import {
  Home,
  Upload,
  BarChart3,
  FileCheck2,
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
import { useLanguage } from '../contexts/LanguageContext';
import { LanguageSelector } from './LanguageSelector';

export type TabKey =
  | 'home'
  | 'data'
  | 'analyze'
  | 'explain'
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
  const [toolsOpen, setToolsOpen] = useState(false);
  const navRef = useRef<HTMLDivElement | null>(null);
  const { user, profile, isAdmin } = useAuth();
  const { t } = useLanguage();

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setToolsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (id: TabKey) => {
    onSelectTab(id);
    setToolsOpen(false);
    setMobileMenuOpen(false);
  };

  const toolItems: { id: TabKey; label: string; desc: string; icon: React.ElementType }[] = [
    { id: 'explain', label: t.nav.toolExplain, desc: t.nav.toolExplainDesc, icon: FileCheck2 },
    { id: 'gemini-audit', label: t.nav.toolGemini, desc: t.nav.toolGeminiDesc, icon: Sparkles },
    { id: 'amm-framework', label: t.nav.toolAmm, desc: t.nav.toolAmmDesc, icon: BookOpen },
    { id: 'case-studies', label: t.nav.toolCases, desc: t.nav.toolCasesDesc, icon: ShieldCheck },
    { id: 'science', label: t.nav.toolScience, desc: t.nav.toolScienceDesc, icon: Search }
  ];

  const isToolsActive = ['explain', 'gemini-audit', 'amm-framework', 'case-studies', 'science'].includes(activeTab);

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200 no-print" ref={navRef}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4 h-14">
          {/* Zone 1: Clean single-line brand wordmark */}
          <button
            type="button"
            onClick={() => handleSelect('home')}
            className="text-lg font-bold tracking-tight text-slate-900 hover:text-blue-700 transition-colors whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
          >
            AETHOS-Med
          </button>

          {/* Zone 2: Concise single-line navigation links */}
          <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-slate-600" aria-label={t.nav.home}>
            <button
              type="button"
              onClick={() => handleSelect('home')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                activeTab === 'home'
                  ? 'border-slate-900 text-slate-900 font-semibold'
                  : 'border-transparent hover:text-slate-900'
              }`}
            >
              {t.nav.home}
            </button>

            <button
              type="button"
              onClick={() => handleSelect('data')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                activeTab === 'data'
                  ? 'border-slate-900 text-slate-900 font-semibold'
                  : 'border-transparent hover:text-slate-900'
              }`}
            >
              {t.nav.data}
            </button>

            <button
              type="button"
              onClick={() => handleSelect('analyze')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                activeTab === 'analyze'
                  ? 'border-slate-900 text-slate-900 font-semibold'
                  : 'border-transparent hover:text-slate-900'
              }`}
            >
              {t.nav.analyze}
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setToolsOpen((v) => !v)}
                aria-expanded={toolsOpen}
                className={`inline-flex items-center gap-1 whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                  isToolsActive
                    ? 'border-slate-900 text-slate-900 font-semibold'
                    : 'border-transparent hover:text-slate-900'
                }`}
              >
                <span>{t.nav.tools}</span>
                <ChevronDown className="w-3.5 h-3.5" />
              </button>

              {toolsOpen && (
                <div className="absolute start-0 top-full mt-2 w-80 bg-white border border-slate-200 rounded-xl shadow-lg p-2 z-50">
                  {toolItems.map((item) => {
                    const Icon = item.icon;
                    const active = activeTab === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleSelect(item.id)}
                        className={`w-full text-start p-2.5 rounded-lg flex items-start gap-2.5 transition-colors ${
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
              {user ? `${t.nav.store} (${profile?.plan?.toUpperCase() || 'FREE'})` : t.nav.store}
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
                {t.nav.admin}
              </button>
            )}
          </nav>

          {/* Zone 3: Language Flag Selector + Primary PDF Action + Mobile Toggle */}
          <div className="flex items-center gap-2 shrink-0">
            <LanguageSelector />

            <button
              type="button"
              onClick={onOpenReport}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
            >
              <FileText className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{t.nav.exportPdf}</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? t.nav.menuClose : t.nav.menuOpen}
              className="lg:hidden p-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <nav
            className="lg:hidden pb-4 pt-2 border-t border-slate-100 grid grid-cols-2 gap-1.5"
            aria-label="Menu mobile"
          >
            {[
              { id: 'home' as TabKey, label: t.nav.home, icon: Home },
              { id: 'data' as TabKey, label: `1. ${t.nav.data}`, icon: Upload },
              { id: 'analyze' as TabKey, label: `2. ${t.nav.analyze}`, icon: BarChart3 },
              { id: 'explain' as TabKey, label: t.nav.toolExplain, icon: FileCheck2 },
              { id: 'gemini-audit' as TabKey, label: t.nav.toolGemini, icon: Sparkles },
              { id: 'amm-framework' as TabKey, label: t.nav.toolAmm, icon: BookOpen },
              { id: 'case-studies' as TabKey, label: t.nav.toolCases, icon: ShieldCheck },
              { id: 'science' as TabKey, label: t.nav.toolScience, icon: Search },
              { id: 'subscription' as TabKey, label: t.nav.store, icon: ShoppingBag },
              ...(isAdmin ? [{ id: 'admin' as TabKey, label: t.nav.admin, icon: Shield }] : [])
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleSelect(tab.id)}
                  className={`flex items-center gap-2 px-3 py-2.5 rounded-lg text-xs font-semibold text-start transition-colors ${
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
