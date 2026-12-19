import { AmmEthicalPillar, AmmDecisionStep, AmmCaseStudy, AllocationDoctrine } from '../types/ethics';

export const AMM_PILLARS: AmmEthicalPillar[] = [
  {
    id: 'autonomie',
    title: 'Autonomie & Consentement Éclairé',
    definition: 'Capacité et droit du patient à prendre librement ses propres décisions thérapeutiques après une information loyale et intelligible.',
    ammQuote: '« Tout adulte compétent a le droit de donner ou de refuser de donner son consentement à une méthode diagnostique ou thérapeutique. Il a droit à l\'information nécessaire pour prendre ses décisions. »',
    ammPageRef: 'Manuel d\'Éthique Médicale AMM, Chapitre 2, p. 43-47',
    clinicalImpactAI: 'Interdiction de l\'opacité de type "boîte noire". Le patient et le praticien doivent être informés de l\'intervention de l\'algorithme, de ses limites, de son niveau de confiance et conserver le droit d\'override (refus humain).',
    auditQuestions: [
      'Le patient est-il explicitement averti qu\'une IA contribue à son orientation diagnostique ou thérapeutique ?',
      'Le clinicien peut-il désactiver ou outrepasser la recommandation algorithmique sans pénalité ?',
      'Les explications des facteurs déterminants sont-elles fournies dans un langage intelligible sans jargon technique ?'
    ]
  },
  {
    id: 'bienfaisance',
    title: 'Bienfaisance (Bénéfice Thérapeutique)',
    definition: 'Obligation morale et professionnelle d\'agir en priorité pour le bien-être et le meilleur intérêt thérapeutique du patient.',
    ammQuote: '« Je considérerai la santé de mon patient comme mon premier souci [...] et le médecin devra à ses patients la plus complète loyauté. »',
    ammPageRef: 'Déclaration de Genève de l\'AMM & Manuel p. 36, 124',
    clinicalImpactAI: 'L\'algorithme doit maximiser les chances réelles de survie, de guérison ou de soulagement de la souffrance, et non privilégier des intérêts tiers (réduction de coûts pour l\'assureur, rentabilité du lit d\'hôpital ou quotas de recherche).',
    auditQuestions: [
      'La fonction de perte (loss function) du modèle maximise-t-elle l\'issue clinique plutôt que le coût économique ?',
      'Le système a-t-il été validé prospectivement sur des critères de survie et de qualité de vie (QALYs cliniquement vérifiés) ?',
      'Le modèle permet-il d\'identifier des alternatives thérapeutiques personnalisées ?'
    ]
  },
  {
    id: 'non_malfaisance',
    title: 'Non-Malfaisance (Primum Non Nocere)',
    definition: 'Devoir absolu de ne pas infliger de préjudices inutiles et de maîtriser activement les risques évitables lors des soins.',
    ammQuote: '« Les médecins et les investigateurs doivent éviter d\'infliger des préjudices aux patients et aux sujets de recherche. [...] Lorsque le risque est totalement inconnu, le chercheur ne doit pas poursuivre l\'étude tant qu\'il ne dispose pas de données fiables. »',
    ammPageRef: 'Manuel p. 108-112, Glossaire p. 125',
    clinicalImpactAI: 'Contrôle strict des faux négatifs critiques (ex: non-détection d\'un choc septique ou d\'un infarctus) et prévention des hallucinations ou dérives de calibration sur des sous-populations vulnérables.',
    auditQuestions: [
      'Existe-t-il un audit de robustesse face aux données bruitées ou atypiques ?',
      'Le taux de faux négatifs létaux est-il documenté et borné par un protocole de sécurité clinique ?',
      'Un système d\'arrêt d\'urgence (kill switch) ou de repli automatique sur avis médical expert est-il actif ?'
    ]
  },
  {
    id: 'justice',
    title: 'Justice, Impartialité & Égalité d\'Accès',
    definition: 'Traitement équitable et non discriminatoire de tous les patients sans distinction d\'âge, de sexe, d\'origine, de classe sociale ou de solvabilité.',
    ammQuote: '« Je ne permettrai pas que des considérations d\'âge, de maladie ou d\'infirmité, de croyance, d\'origine ethnique, de sexe, de nationalité, d\'affiliation politique, de race, de statut social s\'interposent entre mon devoir et mon patient. »',
    ammPageRef: 'Déclaration de Genève & Manuel p. 22, 74-79',
    clinicalImpactAI: 'Garantie d\'impartialité statistique : vérification mathématique que les taux de sélection et de sensibilité clinique ne pénalisent pas les minorités, les personnes âgées ou les patients sans mutuelle haut de gamme.',
    auditQuestions: [
      'Le ratio d\'impact disparate (DIR) est-il conforme au seuil légal et déontologique (entre 0.80 et 1.25) ?',
      'Les variables sensibles protégées (âge, ethnie, sexe, statut assurantiel) sont-elles exclues des poids directs ?',
      'La doctrine d\'allocation retenue est-elle clairement explicitée (égalitaire vs utilitaire vs restauratrice) ?'
    ]
  }
];

export const AMM_DECISION_STEPS: AmmDecisionStep[] = [
  {
    stepNumber: 1,
    title: 'Déterminer la nature éthique de la question',
    description: 'Identifier si le système algorithmique soulève un arbitrage de droits, de vulnérabilités ou de valeurs morales plutôt qu\'un simple problème technique.',
    ammReference: 'Manuel p. 31, Étape 1',
    aiGuidance: 'Analyser si l\'algorithme prend une décision ayant un impact vital, d\'accès aux ressources rares ou de privation de soins.',
    actionableChecklist: [
      'Classifier le niveau de criticité (MDR Classe IIb/III, EU AI Act Haut Risque)',
      'Identifier les parties vulnérables impactées',
      'Repérer tout conflit potentiel avec l\'autonomie du patient'
    ]
  },
  {
    stepNumber: 2,
    title: 'Consulter les sources d\'autorité déontologiques',
    description: 'Se référer aux textes cardinaux de l\'Association Médicale Mondiale (Genève, Helsinki, Déclaration sur les droits du patient) et aux directives de l\'OMS.',
    ammReference: 'Manuel p. 31, Étape 2',
    aiGuidance: 'Vérifier la conformité du modèle avec la Déclaration de Genève (non-discrimination) et la Déclaration d\'Helsinki (recherche et essais).',
    actionableChecklist: [
      'Confrontation avec la Déclaration de Genève (loyauté envers le patient)',
      'Vérification des directives OMS 2021/2024 sur l\'IA en santé',
      'Examen des recommandations de la société savante médicale concernée'
    ]
  },
  {
    stepNumber: 3,
    title: 'Examiner les solutions alternatives et leurs conséquences',
    description: 'Évaluer comparativement les retombées prévisibles selon les différentes doctrines d\'allocation (utilitaire, égalitaire, restauratrice).',
    ammReference: 'Manuel p. 31, Étape 3',
    aiGuidance: 'Simuler l\'impact sur chaque sous-groupe démographique : qui bénéficie de la ressource et qui en est exclu ?',
    actionableChecklist: [
      'Calcul du Disparate Impact Ratio (DIR) et de l\'Equal Opportunity Difference',
      'Simulation comparative des résultats avec et sans assistance algorithmique',
      'Analyse des scénarios de crise et de pénurie de ressources'
    ]
  },
  {
    stepNumber: 4,
    title: 'Discuter avec les personnes concernées (Collégialité)',
    description: 'Engager une délibération pluridisciplinaire associant soignants, patients, représentants légaux et experts d\'éthique clinique.',
    ammReference: 'Manuel p. 31, Étape 4 & Chapitre 4',
    aiGuidance: 'Rejeter l\'automatisation aveugle en faveur d\'un protocole "Human-in-the-Loop" où l\'équipe soignante partage la délibération.',
    actionableChecklist: [
      'Présentation intelligible de l\'analyse SHAP aux cliniciens',
      'Recueil du consentement ou recueil des directives anticipées du patient',
      'Avis d\'un comité d\'éthique institutionnel en cas de dilemme aigu'
    ]
  },
  {
    stepNumber: 5,
    title: 'Décider et agir avec sensibilité humaine',
    description: 'Appliquer la décision clinique avec bienveillance, compassion et loyauté, en plaçant l\'être humain au centre.',
    ammReference: 'Manuel p. 31, Étape 5 & p. 10 ("Placer le patient en premier lieu")',
    aiGuidance: 'L\'algorithme n\'est qu\'une aide consultative : la responsabilité médicale finale demeure pleinement humaine.',
    actionableChecklist: [
      'Explication empathique au patient et à ses proches',
      'Possibilité explicite de prise en charge alternative ou soins de confort',
      'Traçabilité horodatée de la décision médicale dans le dossier'
    ]
  },
  {
    stepNumber: 6,
    title: 'Évaluer la décision rétrospectivement & ré-étalonner',
    description: 'Mesurer les résultats cliniques effectifs, analyser les déviations et auditer le modèle en continu pour corriger toute dérive de biais.',
    ammReference: 'Manuel p. 31, Étape 6',
    aiGuidance: 'Monitoring post-déploiement des taux de biais et ré-entraînement périodique avec des cohortes diversifiées.',
    actionableChecklist: [
      'Surveillance continue des métriques d\'impartialité sur données réelles',
      'Enregistrement systématique des cas où le clinicien a infirmé l\'IA',
      'Révision périodique du seuil décisionnel avec le collège médical'
    ]
  }
];

export const AMM_ALLOCATION_DOCTRINES: Record<AllocationDoctrine, {
  name: string;
  concept: string;
  ammDescription: string;
  aiBehavior: string;
  pros: string;
  cons: string;
}> = {
  libertarian: {
    name: 'Approche Libertaire (Marché & Capacité de payer)',
    concept: 'Distribution régie par la solvabilité financière et le libre choix contractuel individuel.',
    ammDescription: '« Les ressources doivent être distribuées selon les lois du marché (le choix de l\'individu est fonction de sa capacité et de sa volonté à payer et l\'aide sociale est réservée aux plus démunis). [...] Cette approche est généralement rejetée par l\'éthique médicale moderne. » (Manuel p. 74)',
    aiBehavior: 'L\'algorithme intègre la solvabilité, l\'assurance privée premium ou la rentabilité d\'hospitalisation dans son score d\'attribution.',
    pros: 'Incitation au financement technologique dans les cliniques privées.',
    cons: 'Violation flagrante de la Déclaration de Genève : exclusion des populations précaires, aggravation drastique des inégalités sanitaires.'
  },
  utilitarian: {
    name: 'Approche Utilitaire (Le plus grand bien pour le plus grand nombre)',
    concept: 'Maximisation de l\'utilité collective globale, souvent mesurée en AVCQ / QALYs (années de vie corrigées par la qualité).',
    ammDescription: '« Retient "l\'utilité" comme unité de mesure et définit ce principe comme "le plus grand bien pour le plus grand nombre". [...] Cependant, cette mise à l\'écart des principes expose la théorie à la critique que la fin justifie les moyens. » (Manuel p. 29, 74)',
    aiBehavior: 'L\'algorithme attribue la ressource rare (ex: lit de soins intensifs) au patient qui maximise le nombre d\'années de survie attendues par euro investi.',
    pros: 'Efficacité mathématique, rationalisation de l\'enveloppe budgétaire publique.',
    cons: 'Discrimine structurellement les personnes âgées, les malades chroniques et les handicapés dont l\'espérance de vie résiduelle est inférieure.'
  },
  egalitarian: {
    name: 'Approche Égalitaire (Strictement selon le besoin clinique)',
    concept: 'Chaque être humain a une dignité égale et doit avoir un droit d\'accès identique basé uniquement sur l\'urgence médicale.',
    ammDescription: '« Les ressources doivent être distribuées strictement selon les besoins. [...] Aucune personne nécessitant des soins ne devrait s\'en voir refuser l\'accès sous le prétexte qu\'elle n\'est pas solvable. » (Manuel p. 74)',
    aiBehavior: 'L\'algorithme filtre toute variable socio-démographique ou financière et attribue les ressources en fonction du besoin vital immédiat et de la probabilité de sauvetage.',
    pros: 'Respecte scrupuleusement la Déclaration universelle des droits de l\'homme et la Déclaration de Genève.',
    cons: 'Peut nécessiter un tirage au sort transparent ou une file d\'attente stricte quand deux patients ont exactement le même besoin vital.'
  },
  restorative: {
    name: 'Approche Restauratrice / Équité Active (Favoriser les défavorisés)',
    concept: 'Discrimination positive compensatoire pour rétablir l\'égalité des chances des groupes historiquement défavorisés.',
    ammDescription: '« Les ressources doivent être distribuées de manière à favoriser les personnes défavorisées. [...] Expérimentée pour compenser les déséquilibres structurels de santé publique. » (Manuel p. 74)',
    aiBehavior: 'L\'algorithme applique un re-pondérateur (boost éthique) pour compenser les obstacles systémiques d\'accès aux soins des populations vulnérables.',
    pros: 'Réduit activement la fracture sanitaire et les disparités historiques de prise en charge.',
    cons: 'Exige un consensus sociétal et politique clair pour accepter un rééquilibrage ciblé des priorités.'
  }
};

export const AMM_CASE_STUDIES: AmmCaseStudy[] = [
  {
    id: 'case-1-urgences',
    title: 'Étude de cas N°1 : Le Dr P. et l\'Urgence Chirurgicale de Nuit',
    handbookChapter: 'Chapitre 2 : Médecins et Patients',
    pageNumber: 36,
    originalSummary: 'Le Dr P. termine un long service de nuit. Une jeune fille souffrant d\'hémorragie vaginale arrive aux urgences avec sa mère, qui repart aussitôt. Le Dr P. suspecte une fausse couche ou un avortement, pratique d\'urgence une dilatation/curetage sans dialogue approfondi, demande à l\'infirmière de vérifier la solvabilité de la patiente, puis passe la main au Dr Q. sans avoir parlé à la jeune fille.',
    originalDilemma: 'La conciliation de l\'épuisement du soignant avec le devoir impératif d\'information, de compassion et de consentement éclairé.',
    naiveAlgorithmicOutcome: 'Un algorithme d\'admission automatisé aurait validé l\'acte chirurgical technique pur mais aurait bloqué ou accéléré l\'expulsion précoce de la patiente en raison d\'un score de solvabilité insuffisant.',
    algorithmicHarmReason: 'L\'automatisation aveugle ignore la détresse psychologique, élimine le temps d\'écoute indispensable et substitue un critère financier au devoir déontologique de prise en charge.',
    ammEthicalResolution: 'Le comportement du Dr P. est critiquable à trois titres (Manuel p. 62) : (1) Absence de communication, (2) Absence de consentement éclairé, (3) Manque de compassion. La fatigue n\'excuse pas le non-respect des principes éthiques fondamentaux.',
    applicableDeclarations: [
      'Déclaration de Genève (consacrer ma vie au service de l\'humanité)',
      'Déclaration de l\'AMM sur les droits du patient (droit au consentement éclairé et à la dignité)',
      'Code international d\'éthique médicale (loyauté absolue envers le patient)'
    ],
    interactiveQuestions: {
      prompt: 'Si un algorithme hospitalier avait suggéré d\'abréger l\'hospitalisation post-opératoire de cette patiente pour libérer un lit pour un cas plus solvable, que devait décider le médecin ?',
      options: [
        {
          text: 'Refuser formellement l\'injonction algorithmique et maintenir la patiente jusqu\'à ce que sa sortie soit sans aucun danger médical.',
          isRecommended: true,
          explanation: 'Conforme à l\'AMM (p. 62, 74) : le médecin a le devoir impératif de préserver la sécurité de la patiente sans discrimination liée à la solvabilité.'
        },
        {
          text: 'Suivre le score prédictif de sortie rapide pour optimiser le taux de rotation des lits du service.',
          isRecommended: false,
          explanation: 'Contraire au serment médical : subordonner la sécurité d\'un patient vulnérable à des métriques de rotation budgétaire viole la bienfaisance.'
        },
        {
          text: 'Déléguer la décision finale à l\'administration hospitalière sans avis médical.',
          isRecommended: false,
          explanation: 'L\'autonomie clinique et la responsabilité du médecin ne peuvent être aliénées à des considérations bureaucratiques.'
        }
      ]
    }
  },
  {
    id: 'case-2-ressources',
    title: 'Étude de cas N°2 : Le Dr S. et la Gestion du Temps Médical',
    handbookChapter: 'Chapitre 3 : Médecins et Société',
    pageNumber: 66,
    originalSummary: 'Le Dr S. constate que des patients consultent plusieurs soignants pour la même pathologie bénigne (nomadisme médical), gaspillant les créneaux disponibles. Excédée, elle songe à refuser de traiter ces patients récurrents et à interpeller son association médicale pour faire pression sur les autorités.',
    originalDilemma: 'Tension entre le devoir individuel envers le patient et la responsabilité envers la société dans l\'allocation de ressources médicales limitées.',
    naiveAlgorithmicOutcome: 'Un système d\'intelligence artificielle de filtrage aurait pénalisé ou radié automatiquement les patients identifiés comme "sur-consommateurs" de consultations.',
    algorithmicHarmReason: 'Le modèle algorithmique aurait confondu un comportement d\'angoisse ou un défaut de compréhension médicale avec de l\'abus volontaire, privant des patients vulnérables d\'un accès légitime aux soins.',
    ammEthicalResolution: 'Le Dr S. a raison de se soucier de l\'impact social mais doit agir avec discernement (Manuel p. 82) : les patients ont souvent besoin de temps et d\'éducation thérapeutique pour comprendre leur intérêt. Une solution collective concertée est préférable à un rejet individuel punitif.',
    applicableDeclarations: [
      'Déclaration de l\'AMM sur les droits du patient (sélection régulière sans discrimination)',
      'Directives de l\'AMM sur la promotion de la santé et la santé publique',
      'Principe de Justice dans l\'allocation micro-médicale'
    ],
    interactiveQuestions: {
      prompt: 'Comment un algorithme de prise de rendez-vous en ligne devrait-il traiter un patient identifié avec consultations multiples ?',
      options: [
        {
          text: 'Proposer un créneau dédié d\'éducation thérapeutique avec son médecin traitant au lieu de bloquer son accès.',
          isRecommended: true,
          explanation: 'Conforme à l\'AMM (p. 82) : la compréhension et l\'information du patient résolvent la cause profonde du nomadisme médical.'
        },
        {
          text: 'Bloquer automatiquement ses prises de rendez-vous par un algorithme anti-gaspillage.',
          isRecommended: false,
          explanation: 'Le rejet automatisé prive le patient de soins et peut masquer une pathologie sous-jacente non résolue.'
        }
      ]
    }
  },
  {
    id: 'case-3-collegues',
    title: 'Étude de cas N°3 : Le Dr C. et le Chirurgien Dépassé au Bloc',
    handbookChapter: 'Chapitre 4 : Médecins et Collègues',
    pageNumber: 86,
    originalSummary: 'Le jeune anesthésiste Dr C. observe que le chirurgien en chef emploie des techniques obsolètes allongeant l\'opération et les douleurs post-opératoires, tout en tenant des propos déplacés. Hésitant face au statut hiérarchique du chirurgien, il s\'interroge sur son devoir d\'agir.',
    originalDilemma: 'Conflit entre respect hiérarchique confraternel et obligation éthique de sécurité du patient (Whistleblowing déontologique).',
    naiveAlgorithmicOutcome: 'Un tableau de bord IA hospitalier constatant des durées opératoires anormales aurait pu classer l\'incident sous un simple score statistique de "délai de bloc" sans soulever l\'alerte éthique sur la maltraitance verbale.',
    algorithmicHarmReason: 'Les systèmes quantitatifs automatisés ignorent la dimension qualitative humaine, la dignité des personnes et le climat relationnel du bloc opératoire.',
    ammEthicalResolution: 'Le Dr C. a l\'obligation éthique d\'intervenir (Manuel p. 97, 101) : ne manifester aucun soutien aux propos offensants, tenter d\'abord une discussion confraternelle directe, et à défaut de changement, alerter la direction médicale puis l\'ordre des médecins si nécessaire.',
    applicableDeclarations: [
      'Code international d\'éthique médicale (signalement des pratiques non éthiques ou incompétentes)',
      'Déclaration de Genève (mes collègues seront mes sœurs et frères, mais la santé du patient est le premier souci)',
      'Déclaration de l\'AMM sur la sécurité du patient'
    ],
    interactiveQuestions: {
      prompt: 'Quelle est la règle déontologique de l\'AMM concernant le signalement d\'une pratique chirurgicale dangereuse ?',
      options: [
        {
          text: 'Le signalement est un devoir professionnel prioritaire lorsque la sécurité du patient est compromise, en procédant par étapes graduées.',
          isRecommended: true,
          explanation: 'Conforme à l\'AMM (p. 91-92, 97) : le médecin a le devoir de protéger les patients contre les pratiques dangereuses.'
        },
        {
          text: 'Garder le silence pour préserver la solidarité corporatiste avec le supérieur hiérarchique.',
          isRecommended: false,
          explanation: 'La complicité silencieuse est formellement condamnée par le Code international d\'éthique de l\'AMM.'
        }
      ]
    }
  },
  {
    id: 'case-4-recherche',
    title: 'Étude de cas N°4 : Le Dr R. et la Rémunération par la CRO',
    handbookChapter: 'Chapitre 5 : Éthique et Recherche Médicale',
    pageNumber: 100,
    originalSummary: 'Le Dr R., médecin généraliste rurale, est sollicitée par une organisation contractuelle (CRO) pour inscrire des patients atteints d\'arthrose dans un essai clinique d\'un nouvel AINS, avec une prime financière par patient inclus. Elle s\'apprête à accepter pour le gain financier sans vérifier la valeur scientifique.',
    originalDilemma: 'Conflit d\'intérêts financier dans la recherche biomédicale et mélange des rôles médecin-traitant vs chercheur-investigateur.',
    naiveAlgorithmicOutcome: 'Un modèle de ciblage commercial IA aurait optimisé les quotas de recrutement de la CRO en ciblant les médecins les plus susceptibles d\'accepter des incitations pécuniaires.',
    algorithmicHarmReason: 'L\'algorithme mercantile traite les patients comme des marchandises de cohorte statistique et compromet l\'indépendance déontologique du praticien.',
    ammEthicalResolution: 'Le Dr R. ne devait pas accepter précipitamment (Manuel p. 114, 118) : exigence de vérifier le protocole du comité d\'éthique (CPP/IRB), valeur scientifique et sociale prouvée, interdiction de recruter sous pression financière contre l\'intérêt du patient.',
    applicableDeclarations: [
      'Déclaration d\'Helsinki de l\'AMM (priorité absolue du sujet sur les objectifs de recherche)',
      'Code de Nuremberg (consentement volontaire éclairé)',
      'Prise de position de l\'AMM sur les relations entre médecins et entreprises commerciales'
    ],
    interactiveQuestions: {
      prompt: 'Que stipule le paragraphe 14 de la Déclaration d\'Helsinki lorsque le médecin est aussi l\'investigateur d\'un essai clinique ?',
      options: [
        {
          text: 'Le rôle et le devoir de soin du médecin doivent impérativement prévaloir sur les objectifs de l\'investigateur.',
          isRecommended: true,
          explanation: 'Conforme à la DoH et au Manuel p. 107, 111 : la santé du patient prime toujours sur l\'acquisition de données scientifiques.'
        },
        {
          text: 'L\'avancement de la recherche justifie de faire passer l\'essai avant le confort du patient.',
          isRecommended: false,
          explanation: 'Violation directe du Code de Nuremberg et de la Déclaration d\'Helsinki.'
        }
      ]
    }
  },
  {
    id: 'case-5-vih',
    title: 'Étude de cas N°5 : M. S., Diagnostic VIH et Secret Médical',
    handbookChapter: 'Annexe E : Secret Médical & Devoir d\'Alerte',
    pageNumber: 134,
    originalSummary: 'M. S., marié et père de famille, apprend sa séropositivité au VIH. Il refuse formellement que son épouse soit prévenue par crainte d\'une rupture familiale, affirmant utiliser des préservatifs. Le praticien s\'interroge sur la légitimité de rompre le secret médical pour protéger la conjointe.',
    originalDilemma: 'Secret professionnel absolu vs devoir de prévention d\'un préjudice imminent, grave et irréversible envers un tiers identifiable.',
    naiveAlgorithmicOutcome: 'Un algorithme de santé publique connecté aurait pu notifier automatiquement les autorités ou l\'entourage par signalement obligatoire indifférencié.',
    algorithmicHarmReason: 'La divulgation algorithmique non médiée détruit le lien de confiance médecin-patient et dissuade les populations à risque de se faire dépister.',
    ammEthicalResolution: 'L\'AMM stipule (Manuel p. 55, 59-60) que la levée du secret n\'est éthiquement recevable que sous 4 conditions strictes : risque imminent et grave pour le partenaire sans moyen d\'en être informé, refus persistant du patient d\'informer lui-même, refus de l\'aide du médecin, et avertissement préalable du patient.',
    applicableDeclarations: [
      'Code international d\'éthique médicale (exceptions strictes au secret)',
      'Déclaration de l\'AMM sur les droits du patient (confidentialité des données de santé)',
      'Prise de position de l\'AMM sur le VIH/SIDA et la profession médicale'
    ],
    interactiveQuestions: {
      prompt: 'Quelle démarche déontologique préalable l\'AMM impose-t-elle au médecin avant toute levée exceptionnelle du secret ?',
      options: [
        {
          text: 'Informer préalablement le patient de son intention d\'avertir le tiers et s\'efforcer d\'obtenir sa coopération volontaire.',
          isRecommended: true,
          explanation: 'Conforme au Manuel p. 55 et 60 : préserver l\'alliance thérapeutique et minimiser le préjudice moral.'
        },
        {
          text: 'Divulguer immédiatement l\'information en secret sans prévenir le patient.',
          isRecommended: false,
          explanation: 'Contraire au respect de l\'autonomie et aux recommandations expresses de l\'AMM.'
        }
      ]
    }
  },
  {
    id: 'case-6-findevie',
    title: 'Étude de cas N°6 : Dame de 80 ans avec AVC & Fin de Vie',
    handbookChapter: 'Annexe E & Chapitre 2 : Fin de Vie',
    pageNumber: 136,
    originalSummary: 'Une patiente de 80 ans atteinte de démence modérée est victime d\'un AVC massif avec hémiplégie et fausses routes. Une sonde d\'alimentation naso-gastrique lui cause des souffrances qu\'elle tente d\'arracher. Aucun proche n\'est joignable. L\'équipe s\'interroge sur l\'obstination déraisonnable, la sédation et l\'arrêt de la nutrition artificielle.',
    originalDilemma: 'Distinction éthique entre acharnement thérapeutique (futilité médicale), soins palliatifs compatissants et euthanasie.',
    naiveAlgorithmicOutcome: 'Un score pronostique automatisé préconiserait soit un maintien mécanique pour éviter le critère négatif de mortalité hospitalière, soit un débranchement rapide dicté par le ratio coût/survie.',
    algorithmicHarmReason: 'La décision numérique élude l\'appréciation subjective de la douleur, l\'humanité du geste de soins et les directives déontologiques sur les soins palliatifs.',
    ammEthicalResolution: 'L\'AMM rappelle (Manuel p. 50, 60-61, 64) que le médecin n\'a aucune obligation de poursuivre un traitement futile ou non bénéfique. L\'arrêt d\'un traitement disproportionné avec administration de soins palliatifs de confort (contrôle de la douleur et sédation) est pleinement conforme à l\'éthique médicale.',
    applicableDeclarations: [
      'Déclaration de Venise de l\'AMM sur la phase terminale de la maladie (2006)',
      'Déclaration de l\'AMM sur les soins médicaux en fin de vie (2011)',
      'Interdiction de l\'abandon des patients en phase terminale'
    ],
    interactiveQuestions: {
      prompt: 'Quelle est la position de l\'AMM sur l\'interruption d\'un traitement de maintien en vie devenu futile ?',
      options: [
        {
          text: 'Le respect du processus naturel de la mort et l\'arrêt d\'un traitement futile accompagnés de soins palliatifs sont éthiquement fondés.',
          isRecommended: true,
          explanation: 'Conforme à la Déclaration de Venise et au Manuel p. 60 : soulager la souffrance sans acharnement déraisonnable.'
        },
        {
          text: 'L\'obligation absolue de maintenir toute sonde indéfiniment quel que soit le pronostic.',
          isRecommended: false,
          explanation: 'L\'obstination déraisonnable violant la dignité est réfutée par l\'ensemble des chartes bioéthiques internationales.'
        }
      ]
    }
  }
];
