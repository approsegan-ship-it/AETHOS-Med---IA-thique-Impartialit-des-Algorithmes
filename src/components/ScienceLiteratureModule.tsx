import React, { useState, useEffect } from 'react';
import {
  Search,
  BookOpen,
  ExternalLink,
  RefreshCw,
  Award,
  AlertOctagon
} from 'lucide-react';
import { ScientificArticle } from '../types/ethics';

const SEMINAL_PAPERS: ScientificArticle[] = [
  {
    id: 'PMC6875412',
    title: 'Dissecting racial bias in an algorithm used to manage the health of populations',
    authors: 'Obermeyer Z, Powers B, Vogeli C, Mullainathan S.',
    journal: 'Science (Vol 366, Issue 6464, pp. 447-453)',
    year: '2019',
    citations: 2150,
    abstract:
      'Health systems rely on commercial prediction algorithms to identify and help patients with complex health needs. We show that a widely used algorithm exhibits significant racial bias because healthcare cost was used as a proxy for healthcare need.',
    doi: '10.1126/science.aax2342',
    source: 'Curated',
    tags: ['Biais d\'Impartialité', 'Allocation de Soins', 'Science']
  },
  {
    id: 'PMC8827982',
    title: 'AI in health and medicine: Ethics, equity and the role of clinical validation',
    authors: 'Rajpurkar P, Chen E, Banerjee O, Topol EJ.',
    journal: 'Nature Medicine (Vol 28, pp. 31-38)',
    year: '2022',
    citations: 940,
    abstract:
      'Clinical decision-support algorithms must satisfy stringent criteria for transparency, interpretability, and impartiality across diverse patient demographics to prevent reinforcing structural healthcare inequities.',
    doi: '10.1038/s41591-021-01614-0',
    source: 'Curated',
    tags: ['Transparence', 'Validation Clinique', 'Nature Medicine']
  },
  {
    id: 'WHO-AI-2021',
    title: 'Ethics and governance of artificial intelligence for health: WHO guidance',
    authors: 'World Health Organization (WHO Health Ethics Expert Group).',
    journal: 'WHO Guidelines & Technical Reports',
    year: '2021 / 2024',
    citations: 1220,
    abstract:
      'Consensus framework establishing 6 core principles: protecting human autonomy; promoting human well-being and safety; ensuring transparency, explainability and intelligibility; fostering accountability; ensuring inclusiveness and equity.',
    doi: '10.2471/BLT.21.286950',
    source: 'Curated',
    tags: ['Gouvernance Mondiale', 'Principes OMS', 'Droits Humains']
  },
  {
    id: 'WMA-HELSINKI',
    title: 'WMA Declaration of Helsinki & Modern Algorithmic Research Ethics',
    authors: 'World Medical Association (AMM).',
    journal: 'JAMA & WMA Policy Archive',
    year: '2013 / 2024',
    citations: 8900,
    abstract:
      'Mandates that the health and dignity of the individual patient must take precedence over any purely scientific, algorithmic, or commercial goal.',
    source: 'Curated',
    tags: ['Déclaration d\'Helsinki', 'Manuel AMM', 'Bioéthique']
  }
];

export const ScienceLiteratureModule: React.FC = () => {
  const [query, setQuery] = useState<string>('algorithmic bias healthcare');
  const [sourceEngine, setSourceEngine] = useState<'europepmc' | 'pubmed'>('europepmc');
  const [results, setResults] = useState<ScientificArticle[]>([]);
  const [trials, setTrials] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [activeFilter, setActiveFilter] = useState<'all' | 'seminal' | 'trials'>('all');

  const fetchLiterature = async (searchQuery: string, engine: 'europepmc' | 'pubmed' = sourceEngine) => {
    setIsLoading(true);
    setApiError(null);
    try {
      const endpoint =
        engine === 'pubmed'
          ? `/api/literature/pubmed?q=${encodeURIComponent(searchQuery)}&pageSize=8`
          : `/api/literature/europepmc?q=${encodeURIComponent(searchQuery)}&pageSize=8`;

      const res = await fetch(endpoint);
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setApiError(data.message || `Erreur API ${engine.toUpperCase()} (HTTP ${res.status}).`);
        setResults([]);
        return;
      }

      if (engine === 'pubmed') {
        const list = Array.isArray(data.articles) ? data.articles : [];
        setResults(
          list.map((item: any) => ({
            id: item.id,
            title: item.title,
            authors: item.authors,
            journal: item.journal,
            year: item.year,
            citations: item.citations || 0,
            abstract: item.abstract,
            doi: item.doi,
            source: 'PubMed',
            tags: ['PubMed NCBI', 'Live API']
          }))
        );
      } else {
        const rawList = data.resultList?.result || [];
        setResults(
          rawList.map((item: any, index: number) => ({
            id: item.id || `EPMC-${index}`,
            title: item.title || 'Titre non disponible',
            authors: item.authorString || 'Auteurs non listés',
            journal: item.journalTitle || 'Revue biomédicale',
            year: item.pubYear || 'N/A',
            citations: item.citedByCount || 0,
            abstract: item.abstractText || 'Résumé disponible via Europe PMC.',
            doi: item.doi,
            source: 'EuropePMC',
            tags: ['Europe PMC', 'Live API']
          }))
        );
      }
    } catch (e: any) {
      setApiError(e?.message || 'Erreur réseau lors de la requête bibliographique.');
      setResults([]);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchTrials = async (searchTerm: string) => {
    setIsLoading(true);
    setApiError(null);
    try {
      const res = await fetch(`/api/trials?term=${encodeURIComponent(searchTerm)}&pageSize=8`);
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setApiError(data.message || `Erreur ClinicalTrials.gov (HTTP ${res.status}).`);
        setTrials([]);
        return;
      }
      setTrials(data.studies || []);
    } catch (e: any) {
      setApiError(e?.message || 'Erreur réseau lors de l\'interrogation de ClinicalTrials.gov.');
      setTrials([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchLiterature(query, sourceEngine);
    fetchTrials(query);
  }, []);

  const handleRunSearch = (q: string) => {
    if (activeFilter === 'trials') {
      fetchTrials(q);
    } else {
      fetchLiterature(q, sourceEngine);
      fetchTrials(q);
    }
  };

  const displayedArticles = activeFilter === 'seminal' ? SEMINAL_PAPERS : [...results, ...SEMINAL_PAPERS];

  return (
    <div className="space-y-6">
      {/* Search Header */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-blue-700" />
              <h2 className="text-lg font-bold text-slate-900">
                Veille Scientifique & Essais Cliniques (Temps Réel)
              </h2>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Interrogation directe d'Europe PMC, PubMed (NCBI E-utilities) et ClinicalTrials.gov API v2
            </p>
          </div>

          <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-lg border border-slate-200 self-start">
            <button
              type="button"
              onClick={() => {
                setSourceEngine('europepmc');
                fetchLiterature(query, 'europepmc');
              }}
              className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors ${
                sourceEngine === 'europepmc' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Europe PMC
            </button>
            <button
              type="button"
              onClick={() => {
                setSourceEngine('pubmed');
                fetchLiterature(query, 'pubmed');
              }}
              className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors ${
                sourceEngine === 'pubmed' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              PubMed (NCBI)
            </button>
          </div>
        </div>

        {/* Quick Query Chips */}
        <div className="flex flex-wrap gap-1.5">
          {[
            'algorithmic bias healthcare',
            'clinical decision support fairness',
            'WHO AI ethics health',
            'explainable AI sepsis ICU'
          ].map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => {
                setQuery(tag);
                handleRunSearch(tag);
              }}
              className="px-2.5 py-1 rounded-md text-[11px] font-mono bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200 transition-colors"
            >
              {tag}
            </button>
          ))}
        </div>

        {/* Search Input Bar */}
        <div className="flex gap-2">
          <div className="relative flex-1">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleRunSearch(query)}
              placeholder="Rechercher articles ou essais cliniques (ex: algorithmic fairness, sepsis AI...)"
              className="w-full text-xs px-4 py-2.5 pl-10 rounded-lg border border-slate-300 focus:outline-blue-600 font-mono"
            />
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          </div>
          <button
            type="button"
            onClick={() => handleRunSearch(query)}
            disabled={isLoading}
            className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold flex items-center gap-2 transition-colors disabled:opacity-50"
          >
            {isLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
            <span>Rechercher</span>
          </button>
        </div>

        {/* Filter Tabs */}
        <div className="flex flex-wrap gap-2 border-t border-slate-100 pt-3 text-xs">
          <button
            type="button"
            onClick={() => setActiveFilter('all')}
            className={`px-3 py-1.5 rounded-lg font-semibold transition-colors ${
              activeFilter === 'all' ? 'bg-blue-700 text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            Résultats & Fondateurs ({displayedArticles.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveFilter('seminal')}
            className={`px-3 py-1.5 rounded-lg font-semibold transition-colors ${
              activeFilter === 'seminal' ? 'bg-blue-700 text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            Publications Fondatrices ({SEMINAL_PAPERS.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveFilter('trials')}
            className={`px-3 py-1.5 rounded-lg font-semibold transition-colors ${
              activeFilter === 'trials' ? 'bg-blue-700 text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            Essais ClinicalTrials.gov ({trials.length})
          </button>
        </div>
      </div>

      {apiError && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-900 flex items-start gap-2.5">
          <AlertOctagon className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
          <div>
            <strong>Erreur de requête scientifique en temps réel : </strong>
            {apiError}
          </div>
        </div>
      )}

      {activeFilter === 'trials' ? (
        <div className="space-y-4">
          <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
            <Award className="w-4 h-4 text-emerald-600" />
            Protocoles Enregistrés (ClinicalTrials.gov) pour « {query} »
          </h3>
          {trials.length === 0 ? (
            <div className="bg-white p-8 rounded-xl border border-slate-200 text-center text-xs text-slate-500">
              Aucun essai retourné pour cette requête. Modifiez vos mots-clés ou relancez la recherche.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {trials.map((trial: any, idx: number) => {
                const nctId = trial.protocolSection?.identificationModule?.nctId || `NCT-${idx}`;
                const title = trial.protocolSection?.identificationModule?.briefTitle || 'Protocole clinique';
                const status = trial.protocolSection?.statusModule?.overallStatus || 'UNKNOWN';
                return (
                  <div key={nctId + idx} className="bg-white p-5 rounded-xl border border-slate-200 space-y-2">
                    <div className="flex items-center justify-between font-mono">
                      <span className="text-xs font-bold text-blue-700">{nctId}</span>
                      <span className="text-[11px] font-semibold text-emerald-700">{status}</span>
                    </div>
                    <h4 className="text-xs font-bold text-slate-900 leading-snug">{title}</h4>
                    <a
                      href={`https://clinicaltrials.gov/study/${nctId}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] text-blue-700 hover:underline pt-1"
                    >
                      <span>Consulter sur ClinicalTrials.gov</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {displayedArticles.map((article, idx) => (
            <div
              key={`${article.id}-${idx}`}
              className="bg-white p-5 rounded-xl border border-slate-200 space-y-3"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-slate-500">
                    <span className="text-blue-700 font-semibold">{article.id}</span>
                    <span>·</span>
                    <span>{article.journal}</span>
                    <span>·</span>
                    <span>{article.year}</span>
                    {article.citations > 0 && (
                      <>
                        <span>·</span>
                        <span className="text-amber-700 font-semibold">
                          {article.citations.toLocaleString('fr-FR')} citations
                        </span>
                      </>
                    )}
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 leading-snug">{article.title}</h3>
                  <p className="text-xs text-slate-500 font-serif italic">{article.authors}</p>
                </div>

                {article.doi && (
                  <a
                    href={`https://doi.org/${article.doi}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded border border-slate-200 shrink-0"
                  >
                    <span>DOI</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>

              <p className="text-xs text-slate-700 leading-relaxed bg-slate-50 p-3 rounded-lg border border-slate-100">
                {article.abstract}
              </p>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-100 text-[11px] font-mono text-slate-500">
                <span>{article.tags.join(' · ')}</span>
                <span>Source : {article.source || 'Index biomédical'}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
