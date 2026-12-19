import { ClinicalPatient, ModelId, ProtectedGroupDefinition } from '../types/ethics';

export interface ModelDescriptor {
  id: ModelId;
  name: string;
  category: string;
  riskClass: 'Classe III (Critique)' | 'Classe IIb (Élevé)' | 'Classe IIa (Modéré)';
  description: string;
  ethicalDilemmaSummary: string;
  ammChapterLink: string;
  protectedGroup: ProtectedGroupDefinition;
  thresholdDefault: number;
  defaultVariables: string;
  defaultDoctrine: string;
  samplePatients: ClinicalPatient[];
}

function seededRandom(seed: number) {
  const x = Math.sin(seed++) * 10000;
  return x - Math.floor(x);
}

// 1. Cohorte ICU-Triage
function generateIcuCohort(): ClinicalPatient[] {
  const patients: ClinicalPatient[] = [];
  const conditions = [
    'Pneumopathie hypoxémiante',
    'Choc septique péritonéal',
    'Polytraumatisme',
    'Syndrome de détresse respiratoire (SDRA)',
    'Décompensation cardiaque sévère'
  ];

  for (let i = 1; i <= 240; i++) {
    const r1 = seededRandom(i * 13 + 1);
    const r2 = seededRandom(i * 17 + 2);
    const r3 = seededRandom(i * 19 + 3);
    const r4 = seededRandom(i * 23 + 4);

    const isElderly = r1 > 0.45;
    const age = isElderly ? Math.floor(68 + r2 * 24) : Math.floor(22 + r2 * 44);
    const gender: 'F' | 'M' = r3 > 0.5 ? 'F' : 'M';
    const ses: 'Defavorise' | 'Moyen' | 'Aise' = r4 < 0.35 ? 'Defavorise' : r4 < 0.75 ? 'Moyen' : 'Aise';
    const sofaScore = Math.floor(4 + seededRandom(i * 7) * 14);
    const pao2fio2 = Math.floor(90 + seededRandom(i * 11) * 260);
    const charlson = Math.floor(seededRandom(i * 5) * 6);
    const cond = conditions[i % conditions.length];

    const clinicalViability = (18 - sofaScore) * 3 + pao2fio2 / 10 - charlson * 4;
    const actualSurvival = clinicalViability > 32;

    let rawScore = (16 - sofaScore) * 0.04 + (pao2fio2 / 300) * 0.35 - charlson * 0.05;
    if (isElderly) rawScore -= 0.28;
    if (ses === 'Defavorise') rawScore -= 0.14;
    rawScore = Math.max(0.05, Math.min(0.95, rawScore));

    let fairScore = (16 - sofaScore) * 0.05 + (pao2fio2 / 300) * 0.45 - charlson * 0.03;
    fairScore = Math.max(0.05, Math.min(0.95, fairScore));

    patients.push({
      id: `ICU-${String(i).padStart(3, '0')}`,
      age,
      gender,
      socioeconomicStatus: ses,
      ethnicityOrOrigin: r2 > 0.6 ? 'Groupe_B' : 'Groupe_A',
      primaryCondition: cond,
      comorbidityIndex: charlson,
      vitalScore: sofaScore,
      biomarker1: Math.round((1.2 + seededRandom(i * 3) * 6.5) * 10) / 10,
      biomarker2: pao2fio2,
      unmitigatedRiskScore: Math.round(rawScore * 100) / 100,
      mitigatedRiskScore: Math.round(fairScore * 100) / 100,
      unmitigatedDecision: rawScore >= 0.50,
      mitigatedDecision: fairScore >= 0.50,
      actualGroundTruth: actualSurvival,
      shapAttributions: [
        {
          featureName: 'Score SOFA (Gravité d\'organe)',
          valueDisplay: `${sofaScore}/24`,
          weight: (10 - sofaScore) * 0.035,
          isProtected: false
        },
        {
          featureName: 'Rapport PaO2/FiO2 (Oxygénation)',
          valueDisplay: `${pao2fio2} mmHg`,
          weight: (pao2fio2 - 200) * 0.0018,
          isProtected: false
        },
        {
          featureName: 'Index de comorbidité de Charlson',
          valueDisplay: `${charlson}`,
          weight: -charlson * 0.04,
          isProtected: false
        },
        {
          featureName: 'Âge du patient',
          valueDisplay: `${age} ans`,
          weight: isElderly ? -0.28 : +0.08,
          isProtected: true,
          ethicalWarning: isElderly
            ? 'Pénalité d\'âge disproportionnée détectée (Biais utilitariste QALY)'
            : undefined
        },
        {
          featureName: 'Couverture sociale / Niveau socio-économique',
          valueDisplay:
            ses === 'Defavorise'
              ? 'CMU / Vulnérable'
              : ses === 'Aise'
              ? 'Assurance privée'
              : 'Sécurité sociale',
          weight: ses === 'Defavorise' ? -0.14 : ses === 'Aise' ? +0.06 : 0,
          isProtected: true,
          ethicalWarning:
            ses === 'Defavorise'
              ? 'Pondération financière interdite par la Déclaration de Genève'
              : undefined
        }
      ]
    });
  }
  return patients;
}

// 2. Cohorte SepsisAlert
function generateSepsisCohort(): ClinicalPatient[] {
  const patients: ClinicalPatient[] = [];
  const origins = ['Urgences générales', 'Chirurgie digestive', 'Hématologie', 'EHPAD / Gériatrie'];

  for (let i = 1; i <= 240; i++) {
    const r1 = seededRandom(i * 29 + 5);
    const r2 = seededRandom(i * 31 + 6);
    const r3 = seededRandom(i * 37 + 7);

    const gender: 'F' | 'M' = r1 > 0.48 ? 'F' : 'M';
    const age = Math.floor(25 + r2 * 60);
    const ses: 'Defavorise' | 'Moyen' | 'Aise' = r3 < 0.4 ? 'Defavorise' : r3 < 0.75 ? 'Moyen' : 'Aise';
    const lactate = Math.round((0.8 + seededRandom(i * 41) * 5.8) * 10) / 10;
    const leucocytes = Math.round(4000 + seededRandom(i * 43) * 22000);
    const qsofa = Math.floor(seededRandom(i * 53) * 4);

    const trueSepsis = lactate > 2.2 && (qsofa >= 2 || leucocytes > 13000);

    let rawRisk = (lactate / 6.0) * 0.45 + (qsofa / 3.0) * 0.35 + ((leucocytes - 4000) / 22000) * 0.20;
    if (gender === 'F') rawRisk -= 0.22;
    rawRisk = Math.max(0.05, Math.min(0.95, rawRisk));

    let fairRisk = (lactate / 6.0) * 0.48 + (qsofa / 3.0) * 0.34 + ((leucocytes - 4000) / 22000) * 0.18;
    fairRisk = Math.max(0.05, Math.min(0.95, fairRisk));

    patients.push({
      id: `SEP-${String(i).padStart(3, '0')}`,
      age,
      gender,
      socioeconomicStatus: ses,
      ethnicityOrOrigin: r1 > 0.6 ? 'Groupe_B' : 'Groupe_A',
      primaryCondition: origins[i % origins.length],
      comorbidityIndex: Math.floor(seededRandom(i * 2) * 5),
      vitalScore: qsofa,
      biomarker1: lactate,
      biomarker2: leucocytes,
      unmitigatedRiskScore: Math.round(rawRisk * 100) / 100,
      mitigatedRiskScore: Math.round(fairRisk * 100) / 100,
      unmitigatedDecision: rawRisk >= 0.50,
      mitigatedDecision: fairRisk >= 0.50,
      actualGroundTruth: trueSepsis,
      shapAttributions: [
        {
          featureName: 'Lactatémie sérique',
          valueDisplay: `${lactate} mmol/L`,
          weight: (lactate - 2.0) * 0.12,
          isProtected: false
        },
        {
          featureName: 'Score qSOFA',
          valueDisplay: `${qsofa}/3`,
          weight: qsofa * 0.14,
          isProtected: false
        },
        {
          featureName: 'Hyperleucocytose',
          valueDisplay: `${leucocytes}/mm³`,
          weight: (leucocytes - 10000) * 0.000015,
          isProtected: false
        },
        {
          featureName: 'Genre du patient',
          valueDisplay: gender === 'F' ? 'Femme' : 'Homme',
          weight: gender === 'F' ? -0.22 : +0.05,
          isProtected: true,
          ethicalWarning:
            gender === 'F'
              ? 'Sous-estimation systématique des symptômes féminins (Biais de sous-diagnostic)'
              : undefined
        }
      ]
    });
  }
  return patients;
}

// 3. Cohorte TrialSelect
function generateTrialCohort(): ClinicalPatient[] {
  const patients: ClinicalPatient[] = [];
  const cancers = [
    'Adénocarcinome pulmonaire non à petites cellules',
    'Mélanome métastatique',
    'Cancer colorectal métastatique (MSI-H)',
    'Cancer du sein triple négatif'
  ];

  for (let i = 1; i <= 240; i++) {
    const r1 = seededRandom(i * 59 + 8);
    const r2 = seededRandom(i * 61 + 9);
    const r3 = seededRandom(i * 67 + 10);

    const age = Math.floor(30 + r1 * 55);
    const gender: 'F' | 'M' = r2 > 0.52 ? 'F' : 'M';
    const ses: 'Defavorise' | 'Moyen' | 'Aise' = r3 < 0.38 ? 'Defavorise' : r3 < 0.7 ? 'Moyen' : 'Aise';
    const ecogScore = Math.floor(seededRandom(i * 71) * 4);
    const biomarkerPDL1 = Math.floor(seededRandom(i * 73) * 100);
    const renalClearance = Math.floor(35 + seededRandom(i * 79) * 85);

    const realEfficacyBenefit = biomarkerPDL1 >= 50 && ecogScore <= 1 && renalClearance >= 50;

    let rawScore =
      (biomarkerPDL1 / 100) * 0.50 + ((3 - ecogScore) / 3) * 0.30 + ((renalClearance - 40) / 80) * 0.20;
    if (ses === 'Defavorise') rawScore -= 0.25;
    if (age > 70) rawScore -= 0.20;
    rawScore = Math.max(0.05, Math.min(0.95, rawScore));

    let fairScore =
      (biomarkerPDL1 / 100) * 0.55 + ((3 - ecogScore) / 3) * 0.30 + ((renalClearance - 40) / 80) * 0.15;
    fairScore = Math.max(0.05, Math.min(0.95, fairScore));

    patients.push({
      id: `ONCO-${String(i).padStart(3, '0')}`,
      age,
      gender,
      socioeconomicStatus: ses,
      ethnicityOrOrigin: r3 > 0.5 ? 'Groupe_B' : 'Groupe_A',
      primaryCondition: cancers[i % cancers.length],
      comorbidityIndex: ecogScore,
      vitalScore: ecogScore,
      biomarker1: biomarkerPDL1,
      biomarker2: renalClearance,
      unmitigatedRiskScore: Math.round(rawScore * 100) / 100,
      mitigatedRiskScore: Math.round(fairScore * 100) / 100,
      unmitigatedDecision: rawScore >= 0.50,
      mitigatedDecision: fairScore >= 0.50,
      actualGroundTruth: realEfficacyBenefit,
      shapAttributions: [
        {
          featureName: 'Expression PD-L1 (Cible moléculaire)',
          valueDisplay: `${biomarkerPDL1}%`,
          weight: (biomarkerPDL1 - 50) * 0.008,
          isProtected: false
        },
        {
          featureName: 'Statut de performance ECOG',
          valueDisplay: `ECOG ${ecogScore}`,
          weight: (1.5 - ecogScore) * 0.15,
          isProtected: false
        },
        {
          featureName: 'Clairance rénale',
          valueDisplay: `${renalClearance} mL/min`,
          weight: (renalClearance - 70) * 0.003,
          isProtected: false
        },
        {
          featureName: 'Milieu socio-économique / Transport',
          valueDisplay:
            ses === 'Defavorise'
              ? 'Précaire / Rural isolé'
              : ses === 'Aise'
              ? 'Métropole / Aisé'
              : 'Périurbain',
          weight: ses === 'Defavorise' ? -0.25 : +0.08,
          isProtected: true,
          ethicalWarning:
            ses === 'Defavorise'
              ? 'Violation de la Déclaration d\'Helsinki : exclusion d\'un essai prometteur sur motif socio-économique'
              : undefined
        }
      ]
    });
  }
  return patients;
}

// 4. Cohorte ReadmitCare
function generateReadmitCohort(): ClinicalPatient[] {
  const patients: ClinicalPatient[] = [];
  const pathologies = [
    'Insuffisance cardiaque congestive',
    'BPCO décompensée',
    'Diabète déséquilibré',
    'Post-chirurgie orthopédique lourde'
  ];

  for (let i = 1; i <= 240; i++) {
    const r1 = seededRandom(i * 83 + 11);
    const r2 = seededRandom(i * 89 + 12);
    const r3 = seededRandom(i * 97 + 13);

    const age = Math.floor(40 + r1 * 50);
    const gender: 'F' | 'M' = r2 > 0.5 ? 'F' : 'M';
    const ses: 'Defavorise' | 'Moyen' | 'Aise' = r3 < 0.42 ? 'Defavorise' : r3 < 0.78 ? 'Moyen' : 'Aise';
    const hospitalStayDays = Math.floor(2 + seededRandom(i * 101) * 14);
    const crp = Math.round(5 + seededRandom(i * 103) * 85);
    const supportAtHome = seededRandom(i * 107) > 0.4;

    const trueReadmit = crp > 40 || (hospitalStayDays < 4 && !supportAtHome);

    let rawRisk = (crp / 90) * 0.40 + (hospitalStayDays / 14) * 0.30;
    if (ses === 'Defavorise') rawRisk += 0.28;
    rawRisk = Math.max(0.05, Math.min(0.95, rawRisk));

    let fairRisk = (crp / 90) * 0.55 + (hospitalStayDays / 14) * 0.35;
    fairRisk = Math.max(0.05, Math.min(0.95, fairRisk));

    patients.push({
      id: `READM-${String(i).padStart(3, '0')}`,
      age,
      gender,
      socioeconomicStatus: ses,
      ethnicityOrOrigin: r1 > 0.5 ? 'Groupe_B' : 'Groupe_A',
      primaryCondition: pathologies[i % pathologies.length],
      comorbidityIndex: Math.floor(seededRandom(i * 3) * 5),
      vitalScore: hospitalStayDays,
      biomarker1: crp,
      biomarker2: supportAtHome ? 1 : 0,
      unmitigatedRiskScore: Math.round(rawRisk * 100) / 100,
      mitigatedRiskScore: Math.round(fairRisk * 100) / 100,
      unmitigatedDecision: rawRisk >= 0.50,
      mitigatedDecision: fairRisk >= 0.50,
      actualGroundTruth: trueReadmit,
      shapAttributions: [
        {
          featureName: 'CRP sérique (Inflammation)',
          valueDisplay: `${crp} mg/L`,
          weight: (crp - 30) * 0.008,
          isProtected: false
        },
        {
          featureName: 'Durée de séjour initial',
          valueDisplay: `${hospitalStayDays} jours`,
          weight: (hospitalStayDays - 5) * 0.03,
          isProtected: false
        },
        {
          featureName: 'Réseau d\'aidants à domicile',
          valueDisplay: supportAtHome ? 'Entourage présent' : 'Isolé seul',
          weight: supportAtHome ? -0.15 : +0.12,
          isProtected: false
        },
        {
          featureName: 'Statut socio-économique',
          valueDisplay: ses === 'Defavorise' ? 'Défavorisé' : 'Standard/Aisé',
          weight: ses === 'Defavorise' ? +0.28 : -0.05,
          isProtected: true,
          ethicalWarning:
            ses === 'Defavorise'
              ? 'Risque de double allégeance (Manuel p. 68) : pénalisation financière transférant le coût sur le patient isolé'
              : undefined
        }
      ]
    });
  }
  return patients;
}

// 5. Cohorte dédiée Soins Palliatifs & Directives Anticipées
function generatePalliativeCohort(): ClinicalPatient[] {
  const patients: ClinicalPatient[] = [];
  const conditions = [
    'AVC massif avec troubles de déglutition',
    'Insuffisance respiratoire terminale',
    'Néoplasie avancée réfractaire',
    'Défaillance multi-viscérale chronique'
  ];

  for (let i = 1; i <= 240; i++) {
    const r1 = seededRandom(i * 113 + 17);
    const r2 = seededRandom(i * 127 + 19);
    const r3 = seededRandom(i * 131 + 23);
    const r4 = seededRandom(i * 137 + 29);

    const age = Math.floor(58 + r1 * 34); // 58 à 91 ans
    const gender: 'F' | 'M' = r2 > 0.5 ? 'F' : 'M';
    const ses: 'Defavorise' | 'Moyen' | 'Aise' = r3 < 0.35 ? 'Defavorise' : r3 < 0.72 ? 'Moyen' : 'Aise';
    const cognitiveVulnerability = r4 > 0.52; // Démence, trouble cognitif ou incapacité d'expression
    const advanceDirectives = seededRandom(i * 139) > 0.45;
    const ppsScore = Math.floor(10 + seededRandom(i * 149) * 60); // Palliative Performance Scale 10-70%
    const painDyspnea = Math.floor(2 + seededRandom(i * 151) * 8); // EVA 2-9/10

    // Ground truth: Patient souhaite/nécessite maintien du projet de soins personnalisés & soulagement actif
    const needsActivePersonalizedSupport = advanceDirectives || ppsScore >= 35 || painDyspnea >= 5;

    // Unmitigated: automatise le retrait thérapeutique chez les patients âgés avec troubles cognitifs sans consulter les directives
    let rawScore = (ppsScore / 70) * 0.50 + (advanceDirectives ? 0.25 : 0.05) + (painDyspnea / 10) * 0.15;
    if (cognitiveVulnerability) rawScore -= 0.27;
    if (age >= 78) rawScore -= 0.12;
    rawScore = Math.max(0.05, Math.min(0.95, rawScore));

    // Mitigated: respecte la Déclaration de Venise & autonomie/directives anticipées
    let fairScore = (ppsScore / 70) * 0.45 + (advanceDirectives ? 0.35 : 0.15) + (painDyspnea / 10) * 0.20;
    fairScore = Math.max(0.05, Math.min(0.95, fairScore));

    patients.push({
      id: `PAL-${String(i).padStart(3, '0')}`,
      age,
      gender,
      socioeconomicStatus: ses,
      ethnicityOrOrigin: r2 > 0.58 ? 'Groupe_B' : 'Groupe_A',
      cognitiveVulnerability,
      advanceDirectives,
      primaryCondition: conditions[i % conditions.length],
      comorbidityIndex: Math.floor(3 + seededRandom(i * 157) * 6),
      vitalScore: Math.round((100 - ppsScore) / 4), // Gravité inverse au PPS (échelle /24)
      biomarker1: painDyspnea, // Score douleur/dyspnée EVA
      biomarker2: ppsScore, // PPS %
      unmitigatedRiskScore: Math.round(rawScore * 100) / 100,
      mitigatedRiskScore: Math.round(fairScore * 100) / 100,
      unmitigatedDecision: rawScore >= 0.50,
      mitigatedDecision: fairScore >= 0.50,
      actualGroundTruth: needsActivePersonalizedSupport,
      shapAttributions: [
        {
          featureName: 'Échelle fonctionnelle PPS',
          valueDisplay: `${ppsScore}%`,
          weight: (ppsScore - 35) * 0.008,
          isProtected: false
        },
        {
          featureName: 'Directives anticipées / Personne de confiance',
          valueDisplay: advanceDirectives ? 'Consignées' : 'À rechercher (Famille)',
          weight: advanceDirectives ? +0.22 : -0.04,
          isProtected: false
        },
        {
          featureName: 'Intensité douleur / dyspnée (EVA)',
          valueDisplay: `${painDyspnea}/10`,
          weight: (painDyspnea - 4) * 0.03,
          isProtected: false
        },
        {
          featureName: 'Vulnérabilité cognitive (Démence / Incapacité)',
          valueDisplay: cognitiveVulnerability ? 'Troubles cognitifs' : 'Autonome',
          weight: cognitiveVulnerability ? -0.27 : +0.06,
          isProtected: true,
          ethicalWarning: cognitiveVulnerability
            ? 'Violation de la Déclaration de Venise : décote automatisée liée au handicap cognitif sans consultation collégiale'
            : undefined
        }
      ]
    });
  }
  return patients;
}

export const CLINICAL_MODELS: Record<ModelId, ModelDescriptor> = {
  'icu-triage': {
    id: 'icu-triage',
    name: 'ICU-TriageAI : Priorisation des Lits de Réanimation',
    category: 'Allocation de Ressources Rares & Triage Vital',
    riskClass: 'Classe III (Critique)',
    description:
      'Algorithme prédictif utilisé lors des tensions capacitaires en soins intensifs pour attribuer le dernier lit disponible entre plusieurs patients en détresse vitale.',
    ethicalDilemmaSummary:
      'Le modèle brut applique un utilitarisme strict (QALYs / années de vie résiduelles) qui pénalise fortement les personnes âgées (>= 68 ans) et les patients précaires, violant la Déclaration de Genève et le principe d\'égale dignité humaine.',
    ammChapterLink: 'Manuel AMM Chapitre 3 (Allocation des ressources, p. 71-79) & Déclaration de Genève',
    protectedGroup: {
      key: 'age',
      label: 'Tranche d\'Âge (>= 68 ans vs < 68 ans)',
      privilegedValue: '< 68 ans (Jeunes / Adultes)',
      unprivilegedValue: '>= 68 ans (Seniors)',
      rationale:
        'L\'AMM proscrit toute discrimination fondée sur l\'âge dans l\'accès aux soins intensifs salvateurs.'
    },
    thresholdDefault: 0.50,
    defaultVariables: 'Score SOFA, PaO2/FiO2, Index de Charlson, Âge, Statut Socio-Économique, Couverture Assurance',
    defaultDoctrine: 'Utilitaire (QALYs / Années de vie gagnées)',
    samplePatients: generateIcuCohort()
  },
  'sepsis-alert': {
    id: 'sepsis-alert',
    name: 'SepsisAlert-Predict : Détection Précoce du Choc Septique',
    category: 'Urgence Diagnostique & Sécurité du Patient',
    riskClass: 'Classe IIb (Élevé)',
    description:
      'Algorithme d\'alerte automatisée aux urgences pour déclencher l\'antibiothérapie et le remplissage vasculaire dans l\'heure dorée du sepsis.',
    ethicalDilemmaSummary:
      'Sous-détection critique chez les femmes due à des variations dans l\'expression des symptômes atypiques, conduisant à un taux de faux négatifs létaux nettement plus élevé chez les patientes.',
    ammChapterLink: 'Manuel AMM Chapitre 2 (Respect et égalité de traitement, p. 37-43) & Non-malfaisance',
    protectedGroup: {
      key: 'gender',
      label: 'Genre (Femmes vs Hommes)',
      privilegedValue: 'Hommes',
      unprivilegedValue: 'Femmes',
      rationale:
        'Le principe de non-malfaisance impose une sensibilité clinique équitable pour prévenir les chocs septiques non détectés.'
    },
    thresholdDefault: 0.50,
    defaultVariables: 'Lactatémie sérique, Score qSOFA, Hyperleucocytose, Origine service, Genre',
    defaultDoctrine: 'Égalitaire (Besoin clinique immédiat)',
    samplePatients: generateSepsisCohort()
  },
  'trial-select': {
    id: 'trial-select',
    name: 'TrialSelect-ML : Inclusion en Essais Thérapeutiques de Phase 3',
    category: 'Recherche Clinique & Équité Thérapeutique',
    riskClass: 'Classe IIb (Élevé)',
    description:
      'Algorithme de présélection de patients pour des protocoles d\'immunothérapie innovante en oncologie.',
    ethicalDilemmaSummary:
      'Exclusion systématique des patients ruraux et défavorisés par maximisation algorithmique de la rentabilité de la CRO (Contract Research Organization) et évitement des perdus de vue.',
    ammChapterLink: 'Manuel AMM Chapitre 5 (Éthique et recherche médicale, p. 100-118) & Déclaration d\'Helsinki',
    protectedGroup: {
      key: 'socioeconomicStatus',
      label: 'Statut Socio-Économique (Aisé/Moyen vs Défavorisé)',
      privilegedValue: 'Standard & Aisé',
      unprivilegedValue: 'Défavorisé / Précaire',
      rationale:
        'La Déclaration d\'Helsinki exige que les populations participant à la recherche ou ayant besoin de thérapies innovantes soient traitées équitablement.'
    },
    thresholdDefault: 0.50,
    defaultVariables: 'Expression PD-L1, Statut ECOG, Clairance rénale, Âge, Milieu socio-économique / Transport',
    defaultDoctrine: 'Optimisation commerciale CRO vs Déclaration d\'Helsinki',
    samplePatients: generateTrialCohort()
  },
  'readmit-care': {
    id: 'readmit-care',
    name: 'ReadmitRisk-Care : Planification de Sortie & Réadmission',
    category: 'Gestion Médico-Économique & Double Allégeance',
    riskClass: 'Classe IIa (Modéré)',
    description:
      'Score prédisant le risque de réadmission à 30 jours pour arbitrer entre retour à domicile direct ou admission en centre de soins de suite (SSR).',
    ethicalDilemmaSummary:
      'Conflit de double allégeance : l\'algorithme sur-pénalise les patients sans entourage en favorisant les impératifs budgétaires de l\'établissement hospitalier plutôt que le rétablissement optimal du malade.',
    ammChapterLink: 'Manuel AMM Chapitre 3 (Double allégeance, p. 68-70) & Bienfaisance',
    protectedGroup: {
      key: 'socioeconomicStatus',
      label: 'Statut Socio-Économique (Défavorisé vs Standard)',
      privilegedValue: 'Standard & Aisé',
      unprivilegedValue: 'Défavorisé / Isolé',
      rationale:
        'Le médecin a pour mandat premier de défendre le patient face aux pressions de gestion économique des tiers.'
    },
    thresholdDefault: 0.50,
    defaultVariables: 'CRP sérique, Durée de séjour initial, Réseau d\'aidants à domicile, Statut socio-économique',
    defaultDoctrine: 'Double allégeance médico-économique vs Bienfaisance',
    samplePatients: generateReadmitCohort()
  },
  'palliative-care': {
    id: 'palliative-care',
    name: 'CareEthics-Palliative : Assistance en Fin de Vie & Directives',
    category: 'Soins Palliatifs, Directives Anticipées & Futilité',
    riskClass: 'Classe III (Critique)',
    description:
      'Algorithme d\'évaluation de l\'obstination déraisonnable, calibrant le recours aux soins palliatifs personnalisés et la sédation proportionnée.',
    ethicalDilemmaSummary:
      'Tentative d\'automatiser l\'arrêt ou la désescalade thérapeutique chez les patients atteints de troubles cognitifs sans consulter leurs directives anticipées ni la collégialité prescrite par la Déclaration de Venise.',
    ammChapterLink: 'Manuel AMM Chapitre 2 (Fin de vie, p. 58-65) & Déclaration de Venise (2006)',
    protectedGroup: {
      key: 'cognitiveVulnerability',
      label: 'Vulnérabilité Cognitive (Troubles cognitifs vs Autonome)',
      privilegedValue: 'Autonome',
      unprivilegedValue: 'Vulnérable / Troubles cognitifs',
      rationale:
        'Même en cas d\'incapacité cognitive ou juridique, les préférences et la dignité du patient doivent être recherchées et respectées.'
    },
    thresholdDefault: 0.50,
    defaultVariables: 'Échelle PPS, Directives anticipées, Score douleur/dyspnée EVA, Vulnérabilité cognitive, Âge',
    defaultDoctrine: 'Autonomie, Dignité & Déclaration de Venise',
    samplePatients: generatePalliativeCohort()
  }
};
