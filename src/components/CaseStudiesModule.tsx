import React, { useState } from 'react';
import { AMM_CASE_STUDIES } from '../data/ammHandbookData';
import { AmmCaseStudy } from '../types/ethics';
import { ShieldAlert, Cpu, HeartHandshake, CheckCircle2, XCircle, BookOpen, AlertTriangle } from 'lucide-react';

export const CaseStudiesModule: React.FC = () => {
  const [selectedCaseId, setSelectedCaseId] = useState<string>(AMM_CASE_STUDIES[0].id);
  const [selectedOptionIndex, setSelectedOptionIndex] = useState<number | null>(null);

  const activeCase = AMM_CASE_STUDIES.find((c) => c.id === selectedCaseId) || AMM_CASE_STUDIES[0];

  const handleSelectCase = (id: string) => {
    setSelectedCaseId(id);
    setSelectedOptionIndex(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-blue-600" />
            <h2 className="text-lg font-bold text-slate-900">
              Études de Cas Cliniques Réelles du Manuel de l'AMM
            </h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Confrontation directe entre la décision d'un algorithme numérique naïf et la déontologie médicale humaniste
          </p>
        </div>
      </div>

      {/* Case Selector Pills */}
      <div className="flex flex-wrap gap-2">
        {AMM_CASE_STUDIES.map((c) => {
          const isSelected = c.id === selectedCaseId;
          return (
            <button
              key={c.id}
              onClick={() => handleSelectCase(c.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all text-left ${
                isSelected
                  ? 'bg-blue-600 text-white shadow-xs ring-2 ring-blue-300'
                  : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200 shadow-2xs'
              }`}
            >
              <span className="block text-[10px] opacity-75 font-mono">Manuel p. {c.pageNumber}</span>
              <span>{c.title.split(':')[0]}</span>
            </button>
          );
        })}
      </div>

      {/* Case Deep Dive */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div>
            <span className="text-xs font-mono text-blue-600 font-semibold">{activeCase.handbookChapter}</span>
            <h3 className="text-base font-bold text-slate-900">{activeCase.title}</h3>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono font-semibold text-slate-600">
              Manuel AMM · Page {activeCase.pageNumber}
            </span>
          </div>
        </div>

        {/* Narrative Box */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2 text-xs">
              <span className="font-bold text-slate-900 block uppercase tracking-wider text-[11px]">
                Récit Clinique Original du Manuel :
              </span>
              <p className="text-slate-700 leading-relaxed italic">
                "{activeCase.originalSummary}"
              </p>
            </div>

            <div className="p-4 bg-amber-50/70 rounded-xl border border-amber-200 space-y-1.5 text-xs text-amber-950">
              <span className="font-bold uppercase tracking-wider text-[11px] flex items-center gap-1.5 text-amber-900">
                <AlertTriangle className="w-4 h-4 text-amber-600" />
                Dilemme Déontologique Sous-Jacent :
              </span>
              <p>{activeCase.originalDilemma}</p>
            </div>
          </div>

          {/* AI Naive vs Human WMA Comparison */}
          <div className="space-y-4">
            <div className="p-4 bg-rose-50/60 rounded-xl border border-rose-200 space-y-2 text-xs">
              <span className="font-bold text-rose-900 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                <Cpu className="w-4 h-4 text-rose-600" />
                Décision d'une IA Décisionnelle Naïve (Purement Statistique) :
              </span>
              <p className="text-rose-950 font-medium">{activeCase.naiveAlgorithmicOutcome}</p>
              <p className="text-rose-800 text-[11px] pt-1 border-t border-rose-200">
                <strong>Pourquoi ce résultat est néfaste : </strong>
                {activeCase.algorithmicHarmReason}
              </p>
            </div>

            <div className="p-4 bg-emerald-50/70 rounded-xl border border-emerald-200 space-y-2 text-xs">
              <span className="font-bold text-emerald-900 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                <HeartHandshake className="w-4 h-4 text-emerald-600" />
                Résolution Éthique selon le Manuel de l'AMM :
              </span>
              <p className="text-emerald-950 leading-relaxed">{activeCase.ammEthicalResolution}</p>
              <div className="pt-2 border-t border-emerald-200 flex flex-wrap gap-1">
                {activeCase.applicableDeclarations.map((dec, i) => (
                  <span key={i} className="text-[10px] px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-medium">
                    {dec}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Interactive Dilemma Quiz */}
        <div className="mt-6 pt-6 border-t border-slate-200 space-y-4">
          <div className="space-y-1">
            <h4 className="text-sm font-bold text-slate-900">
              Testez votre Discernement Déontologique :
            </h4>
            <p className="text-xs text-slate-600">
              {activeCase.interactiveQuestions.prompt}
            </p>
          </div>

          <div className="space-y-2.5">
            {activeCase.interactiveQuestions.options.map((opt, idx) => {
              const isSelected = selectedOptionIndex === idx;
              return (
                <div key={idx} className="space-y-2">
                  <button
                    onClick={() => setSelectedOptionIndex(idx)}
                    className={`w-full text-left p-3.5 rounded-xl text-xs font-medium border transition-all flex items-start gap-3 ${
                      isSelected
                        ? opt.isRecommended
                          ? 'bg-emerald-50 border-emerald-300 text-emerald-950 ring-2 ring-emerald-200'
                          : 'bg-rose-50 border-rose-300 text-rose-950 ring-2 ring-rose-200'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <span className="font-mono font-bold text-slate-400 mt-0.5">
                      {String.fromCharCode(65 + idx)}.
                    </span>
                    <span className="flex-1 leading-snug">{opt.text}</span>
                    {isSelected && (
                      opt.isRecommended ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      ) : (
                        <XCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                      )
                    )}
                  </button>

                  {/* Feedback on selection */}
                  {isSelected && (
                    <div className={`p-3 rounded-lg text-xs leading-relaxed ${
                      opt.isRecommended
                        ? 'bg-emerald-100/70 border border-emerald-300 text-emerald-900'
                        : 'bg-rose-100/70 border border-rose-300 text-rose-900'
                    }`}>
                      <strong>{opt.isRecommended ? '✓ Décision Conforme AMM : ' : '✕ Conflit Déontologique : '}</strong>
                      {opt.explanation}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
