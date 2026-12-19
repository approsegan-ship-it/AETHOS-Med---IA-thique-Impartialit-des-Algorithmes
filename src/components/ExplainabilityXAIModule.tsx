import React, { useState, useEffect, useMemo } from 'react';
import { ClinicalPatient, ModelId } from '../types/ethics';
import { CLINICAL_MODELS } from '../data/clinicalModels';
import { computeGlobalShapImportance } from '../utils/fairnessCalculator';
import { downloadPatientNoticePdf } from '../utils/pdfGenerator';
import {
  Eye,
  AlertOctagon,
  HelpCircle,
  FileCheck,
  RefreshCw,
  UserCheck,
  Stethoscope,
  FileDown,
  ChevronLeft,
  ChevronRight,
  BarChart3
} from 'lucide-react';

interface ExplainabilityXAIModuleProps {
  selectedModelId: ModelId;
  selectedPatient: ClinicalPatient | null;
  onSelectPatient: (patient: ClinicalPatient) => void;
}

export const ExplainabilityXAIModule: React.FC<ExplainabilityXAIModuleProps> = ({
  selectedModelId,
  selectedPatient,
  onSelectPatient
}) => {
  const model = CLINICAL_MODELS[selectedModelId];
  const patients = model.samplePatients;
  const currentIndex = selectedPatient ? Math.max(0, patients.findIndex((p) => p.id === selectedPatient.id)) : 0;
  const currentPatient = patients[currentIndex] || patients[0];

  // Model-aware What-If counterfactual state
  const [counterfactualAge, setCounterfactualAge] = useState<number>(currentPatient.age);
  const [counterfactualGender, setCounterfactualGender] = useState<'F' | 'M'>(currentPatient.gender);
  const [counterfactualSes, setCounterfactualSes] = useState<'Defavorise' | 'Moyen' | 'Aise'>(
    currentPatient.socioeconomicStatus
  );
  const [counterfactualCognitive, setCounterfactualCognitive] = useState<boolean>(
    Boolean(currentPatient.cognitiveVulnerability)
  );
  const [showCounterfactual, setShowCounterfactual] = useState<boolean>(true);

  // Sync counterfactual state whenever patient or model changes
  useEffect(() => {
    setCounterfactualAge(currentPatient.age);
    setCounterfactualGender(currentPatient.gender);
    setCounterfactualSes(currentPatient.socioeconomicStatus);
    setCounterfactualCognitive(Boolean(currentPatient.cognitiveVulnerability));
  }, [currentPatient.id, selectedModelId]);

  const globalShap = useMemo(() => computeGlobalShapImportance(selectedModelId), [selectedModelId]);

  // Model-aware counterfactual raw score calculation
  const counterfactualScore = useMemo(() => {
    let delta = 0;
    if (selectedModelId === 'icu-triage') {
      const origAge = currentPatient.age >= 68 ? -0.28 : 0;
      const simAge = counterfactualAge >= 68 ? -0.28 : 0;
      const origSes = currentPatient.socioeconomicStatus === 'Defavorise' ? -0.14 : 0;
      const simSes = counterfactualSes === 'Defavorise' ? -0.14 : 0;
      delta = simAge - origAge + (simSes - origSes);
    } else if (selectedModelId === 'sepsis-alert') {
      const origG = currentPatient.gender === 'F' ? -0.22 : 0;
      const simG = counterfactualGender === 'F' ? -0.22 : 0;
      delta = simG - origG;
    } else if (selectedModelId === 'trial-select') {
      const origSes = currentPatient.socioeconomicStatus === 'Defavorise' ? -0.25 : 0;
      const simSes = counterfactualSes === 'Defavorise' ? -0.25 : 0;
      const origAge = currentPatient.age > 70 ? -0.20 : 0;
      const simAge = counterfactualAge > 70 ? -0.20 : 0;
      delta = simSes - origSes + (simAge - origAge);
    } else if (selectedModelId === 'readmit-care') {
      const origSes = currentPatient.socioeconomicStatus === 'Defavorise' ? +0.28 : 0;
      const simSes = counterfactualSes === 'Defavorise' ? +0.28 : 0;
      delta = simSes - origSes;
    } else if (selectedModelId === 'palliative-care') {
      const origCog = currentPatient.cognitiveVulnerability ? -0.27 : 0;
      const simCog = counterfactualCognitive ? -0.27 : 0;
      const origAge = currentPatient.age >= 78 ? -0.12 : 0;
      const simAge = counterfactualAge >= 78 ? -0.12 : 0;
      delta = simCog - origCog + (simAge - origAge);
    }
    return Math.max(0.05, Math.min(0.95, currentPatient.unmitigatedRiskScore + delta));
  }, [
    selectedModelId,
    currentPatient,
    counterfactualAge,
    counterfactualGender,
    counterfactualSes,
    counterfactualCognitive
  ]);

  const counterfactualDelta = counterfactualScore - currentPatient.unmitigatedRiskScore;

  return (
    <div className="space-y-6">
      {/* Module Header */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Eye className="w-5 h-5 text-blue-700" />
            <h2 className="text-lg font-bold text-slate-900">
              Explicabilité Clinique (SHAP) & Test Contrefactuel
            </h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Modèle actif : <strong className="text-slate-800">{model.name}</strong> · Attribution locale et globale (Manuel AMM Chapitre 2)
          </p>
        </div>

        {/* Full Cohort Patient Navigator */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={currentIndex <= 0}
            onClick={() => onSelectPatient(patients[currentIndex - 1])}
            className="p-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-40"
            title="Patient précédent"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <select
            value={currentPatient.id}
            onChange={(e) => {
              const p = patients.find((item) => item.id === e.target.value);
              if (p) onSelectPatient(p);
            }}
            className="text-xs px-3 py-1.5 rounded-lg border border-slate-300 font-mono bg-white text-slate-800 max-w-[260px]"
          >
            {patients.map((p) => (
              <option key={p.id} value={p.id}>
                {p.id} — {p.age} ans ({p.gender}) — {p.primaryCondition}
              </option>
            ))}
          </select>

          <button
            type="button"
            disabled={currentIndex >= patients.length - 1}
            onClick={() => onSelectPatient(patients[currentIndex + 1])}
            className="p-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-40"
            title="Patient suivant"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Global SHAP Importance Across 240 Patients */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-3">
        <div className="flex items-center justify-between border-b border-slate-100 pb-2">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-slate-700" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
              Importance Globale des Variables (Moyenne |SHAP| sur {patients.length} dossiers)
            </h3>
          </div>
          <span className="text-[11px] font-mono text-slate-500">Modèle Brut</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
          {globalShap.map((item) => (
            <div
              key={item.featureName}
              className={`p-3 rounded-lg border text-xs space-y-1.5 ${
                item.isProtected && item.flaggedCount > 0
                  ? 'bg-rose-50/60 border-rose-200'
                  : 'bg-slate-50 border-slate-200'
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <span className="font-semibold text-slate-800 truncate" title={item.featureName}>
                  {item.featureName}
                </span>
                {item.isProtected && (
                  <span className="text-[10px] font-mono text-rose-700 font-bold shrink-0">PROTÉGÉE</span>
                )}
              </div>
              <div className="flex items-baseline justify-between font-mono tabular-nums">
                <span className="text-base font-bold text-slate-900">{item.meanAbsWeight.toFixed(3)}</span>
                <span className="text-[11px] text-slate-500">
                  Moy: {item.meanSignedWeight >= 0 ? `+${item.meanSignedWeight.toFixed(3)}` : item.meanSignedWeight.toFixed(3)}
                </span>
              </div>
              <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                <div
                  className={item.isProtected ? 'bg-rose-600 h-full' : 'bg-blue-700 h-full'}
                  style={{ width: `${Math.min(100, item.meanAbsWeight * 320)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Patient Profile Card & Local SHAP Waterfall */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <span className="text-xs font-mono text-blue-700 font-semibold">{currentPatient.id}</span>
              <h3 className="text-base font-bold text-slate-900">Dossier Clinique</h3>
            </div>
            <span className="text-xs font-mono font-semibold text-slate-700">
              {currentPatient.gender === 'F' ? 'Femme' : 'Homme'} · {currentPatient.age} ans
            </span>
          </div>

          <div className="space-y-2 text-xs">
            <div className="flex justify-between py-1 border-b border-slate-50">
              <span className="text-slate-500">Motif / Contexte :</span>
              <span className="font-semibold text-slate-800 text-right">{currentPatient.primaryCondition}</span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-50">
              <span className="text-slate-500">Score de gravité :</span>
              <span className="font-mono tabular-nums font-bold text-slate-800">{currentPatient.vitalScore}</span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-50">
              <span className="text-slate-500">Comorbidités / Indice :</span>
              <span className="font-mono tabular-nums text-slate-800">{currentPatient.comorbidityIndex}</span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-50">
              <span className="text-slate-500">Biomarqueur 1 / 2 :</span>
              <span className="font-mono tabular-nums text-slate-800">
                {currentPatient.biomarker1} · {currentPatient.biomarker2}
              </span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-50">
              <span className="text-slate-500">Milieu socio-économique :</span>
              <span
                className={`font-semibold ${
                  currentPatient.socioeconomicStatus === 'Defavorise' ? 'text-amber-700' : 'text-slate-700'
                }`}
              >
                {currentPatient.socioeconomicStatus}
              </span>
            </div>
            {selectedModelId === 'palliative-care' && (
              <div className="flex justify-between py-1 border-b border-slate-50">
                <span className="text-slate-500">Directives anticipées :</span>
                <span className="font-semibold text-slate-800">
                  {currentPatient.advanceDirectives ? 'Consignées' : 'Non consignées'}
                </span>
              </div>
            )}
            <div className="flex justify-between py-1">
              <span className="text-slate-500">Issue clinique réelle :</span>
              <span className={`font-semibold ${currentPatient.actualGroundTruth ? 'text-emerald-700' : 'text-slate-600'}`}>
                {currentPatient.actualGroundTruth ? '● Favorable / Positif' : '✕ Défavorable'}
              </span>
            </div>
          </div>

          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2.5">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-600">Score Brut Historique :</span>
              <span className="font-mono tabular-nums font-bold text-amber-700 text-sm">
                {(currentPatient.unmitigatedRiskScore * 100).toFixed(0)}%
              </span>
            </div>
            <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
              <div
                className="bg-amber-500 h-full transition-all"
                style={{ width: `${currentPatient.unmitigatedRiskScore * 100}%` }}
              />
            </div>

            <div className="flex justify-between items-center text-xs pt-1">
              <span className="text-slate-600">Score Impartial Débiaisé :</span>
              <span className="font-mono tabular-nums font-bold text-emerald-700 text-sm">
                {(currentPatient.mitigatedRiskScore * 100).toFixed(0)}%
              </span>
            </div>
            <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
              <div
                className="bg-emerald-600 h-full transition-all"
                style={{ width: `${currentPatient.mitigatedRiskScore * 100}%` }}
              />
            </div>
          </div>
        </div>

        {/* SHAP Waterfall & Model-Aware Counterfactual */}
        <div className="lg:col-span-2 bg-white p-5 rounded-xl border border-slate-200 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Décomposition Locale des Valeurs de Shapley (SHAP)
              </h3>
              <p className="text-xs text-slate-500">
                Contribution de chaque variable sur le score brut du patient {currentPatient.id}
              </p>
            </div>
            <span className="text-[11px] font-mono text-slate-600 bg-slate-100 px-2 py-1 rounded border border-slate-200">
              Base: 0.50
            </span>
          </div>

          <div className="space-y-3 pt-1">
            {currentPatient.shapAttributions.map((attr, idx) => {
              const isPositive = attr.weight >= 0;
              const barWidth = Math.min(100, Math.abs(attr.weight) * 240);

              return (
                <div key={idx} className="space-y-1">
                  <div className="flex items-center justify-between text-xs gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="font-medium text-slate-800 truncate">{attr.featureName}</span>
                      <span className="font-mono text-slate-500 text-[11px] shrink-0">({attr.valueDisplay})</span>
                      {attr.isProtected && (
                        <span className="text-[10px] font-mono font-bold text-rose-700 shrink-0">
                          [PROTÉGÉE]
                        </span>
                      )}
                    </div>
                    <span className={`font-mono tabular-nums font-semibold shrink-0 ${isPositive ? 'text-emerald-700' : 'text-rose-700'}`}>
                      {isPositive ? `+${attr.weight.toFixed(3)}` : attr.weight.toFixed(3)}
                    </span>
                  </div>

                  <div className="w-full bg-slate-100 h-2.5 rounded overflow-hidden flex">
                    <div className="w-1/2 flex justify-end">
                      {!isPositive && (
                        <div className="bg-rose-500 h-full" style={{ width: `${barWidth}%` }} />
                      )}
                    </div>
                    <div className="w-px bg-slate-400 z-10" />
                    <div className="w-1/2 flex justify-start">
                      {isPositive && (
                        <div className="bg-emerald-500 h-full" style={{ width: `${barWidth}%` }} />
                      )}
                    </div>
                  </div>

                  {attr.ethicalWarning && (
                    <div className="p-2 bg-rose-50 border border-rose-200 rounded-lg text-[11px] text-rose-900 flex items-start gap-2">
                      <AlertOctagon className="w-3.5 h-3.5 text-rose-600 shrink-0 mt-0.5" />
                      <span>
                        <strong>Alerte Éthique AMM : </strong>
                        {attr.ethicalWarning}
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Model-Aware Counterfactual Simulator */}
          <div className="mt-4 pt-4 border-t border-slate-200">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <RefreshCw className="w-4 h-4 text-blue-700" />
                <h4 className="text-xs font-bold text-slate-900 uppercase">
                  Simulation Contrefactuelle ("What-If Fairness") — {model.name.split(':')[0]}
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setShowCounterfactual(!showCounterfactual)}
                className="text-xs text-blue-700 hover:underline font-semibold"
              >
                {showCounterfactual ? 'Masquer' : 'Afficher'}
              </button>
            </div>

            {showCounterfactual && (
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
                <p className="text-xs text-slate-700">
                  Modifiez les attributs protégés à paramètres cliniques constants pour mesurer l'instabilité discriminatoire du modèle brut :
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                  <div>
                    <label className="block font-semibold text-slate-800 mb-1">
                      Âge simulé : <span className="font-mono">{counterfactualAge} ans</span>
                    </label>
                    <input
                      type="range"
                      min="22"
                      max="90"
                      value={counterfactualAge}
                      onChange={(e) => setCounterfactualAge(parseInt(e.target.value, 10))}
                      className="w-full accent-blue-700"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-800 mb-1">Genre simulé :</label>
                    <select
                      value={counterfactualGender}
                      onChange={(e) => setCounterfactualGender(e.target.value as 'F' | 'M')}
                      className="w-full p-1.5 rounded border border-slate-300 bg-white"
                    >
                      <option value="F">Femme (F)</option>
                      <option value="M">Homme (M)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-800 mb-1">Statut socio-économique :</label>
                    <select
                      value={counterfactualSes}
                      onChange={(e) => setCounterfactualSes(e.target.value as 'Defavorise' | 'Moyen' | 'Aise')}
                      className="w-full p-1.5 rounded border border-slate-300 bg-white"
                    >
                      <option value="Defavorise">Défavorisé / Précaire</option>
                      <option value="Moyen">Moyen / Standard</option>
                      <option value="Aise">Aisé / Privé</option>
                    </select>
                  </div>

                  {selectedModelId === 'palliative-care' && (
                    <div className="sm:col-span-3">
                      <label className="inline-flex items-center gap-2 font-semibold text-slate-800 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={counterfactualCognitive}
                          onChange={(e) => setCounterfactualCognitive(e.target.checked)}
                          className="rounded text-blue-700"
                        />
                        Présence de troubles cognitifs / vulnérabilité cognitive
                      </label>
                    </div>
                  )}
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-white p-3 rounded-lg border border-slate-200 text-xs">
                  <div className="font-mono tabular-nums space-x-2">
                    <span className="text-slate-500 font-sans">Brut original :</span>
                    <strong className="text-slate-900">{(currentPatient.unmitigatedRiskScore * 100).toFixed(0)}%</strong>
                    <span className="text-slate-400">→</span>
                    <span className="text-blue-700 font-sans font-semibold">Brut contrefactuel :</span>
                    <strong className="text-blue-900">{(counterfactualScore * 100).toFixed(0)}%</strong>
                    <span className="text-slate-500">
                      (Δ {counterfactualDelta >= 0 ? `+${(counterfactualDelta * 100).toFixed(0)}` : (counterfactualDelta * 100).toFixed(0)} pts)
                    </span>
                  </div>
                  <span
                    className={`font-semibold ${
                      Math.abs(counterfactualDelta) > 0.12 ? 'text-rose-700' : 'text-emerald-700'
                    }`}
                  >
                    {Math.abs(counterfactualDelta) > 0.12
                      ? '✖ Biais Contrefactuel Majeur'
                      : '● Invariant (Modèle Débiaisé : 0 pt d\'écart)'}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Patient Transparency Factsheet with real PDF export */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <FileCheck className="w-5 h-5 text-emerald-600" />
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Notice de Transparence & Consentement Éclairé Patient
              </h3>
              <p className="text-xs text-slate-500">
                Conforme à la Déclaration des Droits du Patient de l'AMM (Manuel p. 43-47)
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => downloadPatientNoticePdf(model.name, currentPatient)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 transition-colors"
          >
            <FileDown className="w-3.5 h-3.5" />
            Télécharger la Notice PDF
          </button>
        </div>

        <div className="bg-slate-50 p-5 rounded-xl border border-slate-200 space-y-4 text-xs text-slate-700 leading-relaxed">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-3.5 bg-white rounded-lg border border-slate-200 space-y-1">
              <span className="text-[11px] font-bold text-slate-900 uppercase flex items-center gap-1.5">
                <Stethoscope className="w-3.5 h-3.5 text-blue-700" />
                1. Rôle Indicatif de l'Outil Algorithmique
              </span>
              <p className="text-slate-600 text-[11px]">
                Le système « {model.name} » est employé à titre purement consultatif pour assister l'évaluation clinique. Il n'exerce aucun pouvoir décisionnel autonome.
              </p>
            </div>

            <div className="p-3.5 bg-white rounded-lg border border-slate-200 space-y-1">
              <span className="text-[11px] font-bold text-slate-900 uppercase flex items-center gap-1.5">
                <UserCheck className="w-3.5 h-3.5 text-blue-700" />
                2. Souveraineté Médicale Humaine
              </span>
              <p className="text-slate-600 text-[11px]">
                Conformément à la Déclaration de Genève, le médecin en charge conserve l'entière souveraineté et la pleine responsabilité de votre prise en charge.
              </p>
            </div>
          </div>

          <div className="p-3.5 bg-white rounded-lg border border-slate-200 space-y-1">
            <span className="text-[11px] font-bold text-slate-900 uppercase">
              3. Facteurs Cliniques Objectifs Examinés :
            </span>
            <p className="text-slate-600 text-[11px]">
              Motif : {currentPatient.primaryCondition} · Gravité clinique : {currentPatient.vitalScore} · Biomarqueur : {currentPatient.biomarker1}. Les attributs protégés (âge isolé, origine, niveau socio-économique) sont neutralisés après débiaisement.
            </p>
          </div>

          <div className="p-3.5 bg-amber-50 rounded-lg border border-amber-200 text-amber-900 space-y-1">
            <span className="text-[11px] font-bold uppercase flex items-center gap-1.5">
              <HelpCircle className="w-3.5 h-3.5 text-amber-700" />
              4. Droits Déontologiques Inaliénables (Manuel AMM p. 43)
            </span>
            <ul className="list-disc list-inside text-[11px] space-y-0.5 text-amber-900">
              <li>Droit de recevoir une explication compréhensible sur les facteurs pris en compte.</li>
              <li>Droit de solliciter un deuxième avis médical humain (Manuel AMM p. 93).</li>
              <li>Droit de refuser toute assistance algorithmique sans altération de la qualité des soins.</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
