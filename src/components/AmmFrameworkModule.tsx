import React, { useState } from 'react';
import { AMM_PILLARS, AMM_DECISION_STEPS, AMM_ALLOCATION_DOCTRINES } from '../data/ammHandbookData';
import { AllocationDoctrine } from '../types/ethics';
import { BookOpen, CheckSquare, ShieldCheck, Layers, GitFork, ExternalLink, HelpCircle } from 'lucide-react';

export const AmmFrameworkModule: React.FC = () => {
  const [selectedDoctrine, setSelectedDoctrine] = useState<AllocationDoctrine>('egalitarian');
  const [activeStep, setActiveStep] = useState<number>(1);
  const [pillarAuditState, setPillarAuditState] = useState<Record<string, boolean>>({});

  const toggleCheck = (id: string) => {
    setPillarAuditState((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const currentStepData = AMM_DECISION_STEPS.find((s) => s.stepNumber === activeStep) || AMM_DECISION_STEPS[0];
  const doctrineData = AMM_ALLOCATION_DOCTRINES[selectedDoctrine];

  return (
    <div className="space-y-8">
      {/* Introduction Card */}
      <div className="bg-slate-900 text-white p-6 rounded-xl border border-slate-800">
        <div className="flex items-center gap-3 mb-2">
          <BookOpen className="w-5 h-5 text-blue-400" />
          <h2 className="text-lg font-bold tracking-tight">
            Cadre Déontologique de l'Association Médicale Mondiale (AMM)
          </h2>
        </div>
        <p className="text-xs text-slate-300 max-w-4xl leading-relaxed">
          Application des règles fondatrices du <em>Manuel d'Éthique Médicale</em> (3ᵉ édition, AMM) à la conception et à la gouvernance des algorithmes d'intelligence artificielle en santé.
        </p>
      </div>

      {/* 4 Pillars Interactive Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-blue-600" />
              Les 4 Piliers du Principalisme Médical Appliqués aux Algorithmes
            </h3>
            <p className="text-xs text-slate-500">
              Manuel d'Éthique Médicale AMM, Chapitres 1 & 2 (Beauchamp & Childress)
            </p>
          </div>
          <span className="text-xs font-semibold px-2.5 py-1 bg-blue-50 text-blue-700 rounded-lg border border-blue-200">
            Checklist d'Audit Déontologique
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {AMM_PILLARS.map((pillar) => {
            return (
              <div
                key={pillar.id}
                className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs space-y-3 flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="text-sm font-bold text-slate-900">{pillar.title}</h4>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-600 shrink-0">
                      {pillar.ammPageRef}
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed">
                    {pillar.definition}
                  </p>

                  <div className="p-3 bg-blue-50/60 rounded-lg border border-blue-100 text-[11px] text-blue-900 italic">
                    {pillar.ammQuote}
                  </div>

                  <div className="p-2.5 bg-slate-50 rounded-lg text-[11px] text-slate-700">
                    <strong className="text-slate-900 block mb-0.5">Exigence pour l'IA Clinique :</strong>
                    {pillar.clinicalImpactAI}
                  </div>
                </div>

                {/* Audit Checkboxes */}
                <div className="pt-2 border-t border-slate-100 space-y-1.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                    Points de vérification déontologique :
                  </span>
                  {pillar.auditQuestions.map((q, idx) => {
                    const checkId = `${pillar.id}-${idx}`;
                    const isChecked = !!pillarAuditState[checkId];
                    return (
                      <label
                        key={idx}
                        className="flex items-start gap-2 text-[11px] text-slate-700 cursor-pointer hover:text-slate-900"
                        onClick={() => toggleCheck(checkId)}
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => {}}
                          className="mt-0.5 rounded text-blue-600 focus:ring-blue-500"
                        />
                        <span className={isChecked ? 'line-through text-slate-400' : ''}>{q}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 4 Allocation Doctrines Section */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div>
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Layers className="w-5 h-5 text-teal-600" />
              Doctrines d'Allocation des Ressources Rares & d'Impartialité
            </h3>
            <p className="text-xs text-slate-500">
              Manuel de l'AMM, Chapitre 3 (p. 74-75) : Comment distribuer des lits, organes ou traitements coûteux ?
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(Object.keys(AMM_ALLOCATION_DOCTRINES) as AllocationDoctrine[]).map((key) => {
              const d = AMM_ALLOCATION_DOCTRINES[key];
              const isSelected = selectedDoctrine === key;
              return (
                <button
                  key={key}
                  onClick={() => setSelectedDoctrine(key)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                    isSelected
                      ? 'bg-teal-700 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {d.name.split(' ')[1]}
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Doctrine Details */}
        <div className="bg-slate-50 p-5 rounded-xl border border-slate-200 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h4 className="text-sm font-bold text-slate-900">{doctrineData.name}</h4>
            <span className="text-xs font-mono text-teal-800 font-semibold">{doctrineData.concept}</span>
          </div>

          <div className="p-3 bg-white rounded-lg border border-slate-200 text-xs text-slate-700 italic">
            {doctrineData.ammDescription}
          </div>

          <div className="p-3 bg-teal-50/60 rounded-lg border border-teal-200 text-xs text-teal-950 space-y-1">
            <strong className="block font-semibold">Comportement de l'Algorithme Décisionnel :</strong>
            <p>{doctrineData.aiBehavior}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs pt-1">
            <div className="p-3 bg-emerald-50 rounded-lg border border-emerald-200 text-emerald-900">
              <span className="font-bold block mb-1">Avantages :</span>
              {doctrineData.pros}
            </div>
            <div className="p-3 bg-rose-50 rounded-lg border border-rose-200 text-rose-900">
              <span className="font-bold block mb-1">Limites Déontologiques & Risques :</span>
              {doctrineData.cons}
            </div>
          </div>
        </div>
      </div>

      {/* 6-Step Decision Process Interactive Stepper */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
        <div>
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <GitFork className="w-5 h-5 text-indigo-600" />
            Le Processus Décisionnel Éthique en 6 Étapes (Manuel AMM p. 31)
          </h3>
          <p className="text-xs text-slate-500">
            Guide pas-à-pas pour la validation humaine et la supervision d'un algorithme clinique à haut risque
          </p>
        </div>

        {/* Step buttons */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
          {AMM_DECISION_STEPS.map((s) => {
            const isCurrent = s.stepNumber === activeStep;
            return (
              <button
                key={s.stepNumber}
                onClick={() => setActiveStep(s.stepNumber)}
                className={`p-2.5 rounded-xl border text-left transition-all ${
                  isCurrent
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                <span className="text-[10px] font-mono block opacity-80">Étape 0{s.stepNumber}</span>
                <span className="text-xs font-bold line-clamp-1">{s.title.split(' ')[0]}</span>
              </button>
            );
          })}
        </div>

        {/* Active Step Content */}
        <div className="bg-indigo-50/50 p-5 rounded-xl border border-indigo-100 space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-bold text-indigo-950">
              Étape {currentStepData.stepNumber} : {currentStepData.title}
            </h4>
            <span className="text-xs font-mono text-indigo-700 font-semibold">{currentStepData.ammReference}</span>
          </div>

          <p className="text-xs text-indigo-900 leading-relaxed">
            {currentStepData.description}
          </p>

          <div className="p-3 bg-white rounded-lg border border-indigo-200 text-xs text-slate-800 space-y-1">
            <strong className="text-indigo-900 block font-semibold">Gouvernance IA & Human-in-the-Loop :</strong>
            <p>{currentStepData.aiGuidance}</p>
          </div>

          <div className="space-y-1.5 pt-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-900 block">
              Plan d'Action Clinique Recommandé :
            </span>
            <ul className="grid grid-cols-1 md:grid-cols-3 gap-2">
              {currentStepData.actionableChecklist.map((item, idx) => (
                <li key={idx} className="p-2.5 bg-white rounded-lg border border-indigo-100 text-[11px] text-slate-700 flex items-start gap-1.5 shadow-2xs">
                  <CheckSquare className="w-3.5 h-3.5 text-indigo-600 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
