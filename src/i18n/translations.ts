export type LanguageCode = 'fr' | 'en' | 'es' | 'pt' | 'ar' | 'de' | 'it' | 'zh';

export interface LanguageOption {
  code: LanguageCode;
  flag: string;
  label: string;
  short: string;
  dir: 'ltr' | 'rtl';
}

export const LANGUAGE_OPTIONS: LanguageOption[] = [
  { code: 'fr', flag: '🇫🇷', label: 'Français', short: 'FR', dir: 'ltr' },
  { code: 'en', flag: '🇬🇧', label: 'English', short: 'EN', dir: 'ltr' },
  { code: 'es', flag: '🇪🇸', label: 'Español', short: 'ES', dir: 'ltr' },
  { code: 'pt', flag: '🇵🇹', label: 'Português', short: 'PT', dir: 'ltr' },
  { code: 'ar', flag: '🇸🇦', label: 'العربية', short: 'AR', dir: 'rtl' },
  { code: 'de', flag: '🇩🇪', label: 'Deutsch', short: 'DE', dir: 'ltr' },
  { code: 'it', flag: '🇮🇹', label: 'Italiano', short: 'IT', dir: 'ltr' },
  { code: 'zh', flag: '🇨🇳', label: '中文', short: 'ZH', dir: 'ltr' }
];

export interface Translations {
  htmlTitle: string;
  loadingModule: string;
  nav: {
    home: string;
    data: string;
    analyze: string;
    tools: string;
    store: string;
    admin: string;
    exportPdf: string;
    menuOpen: string;
    menuClose: string;
    toolExplain: string;
    toolExplainDesc: string;
    toolGemini: string;
    toolGeminiDesc: string;
    toolAmm: string;
    toolAmmDesc: string;
    toolCases: string;
    toolCasesDesc: string;
    toolScience: string;
    toolScienceDesc: string;
    languageLabel: string;
  };
  stepper: {
    s1Title: string;
    s1Empty: string;
    s1Filled: string;
    s2Title: string;
    s2Empty: string;
    s2Filled: string;
    s3Title: string;
    s3Detail: string;
  };
  home: {
    eyebrow: string;
    title: string;
    subtitle: string;
    ctaStart: string;
    ctaEdit: string;
    ctaAnalyze: string;
    ctaAmm: string;
    activeSession: string;
    rowsLabel: string;
    workflowTitle: string;
    workflowSubtitle: string;
    step1Title: string;
    step1Desc: string;
    step1Cta: string;
    step2Title: string;
    step2Desc: string;
    step2Cta: string;
    step3Title: string;
    step3Desc: string;
    step3Cta: string;
    cardGeminiTitle: string;
    cardGeminiDesc: string;
    cardAmmTitle: string;
    cardAmmDesc: string;
    cardScienceTitle: string;
    cardScienceDesc: string;
    cardPrivacyTitle: string;
    cardPrivacyDesc: string;
    storeEyebrow: string;
    storeTitle: string;
    storeDesc: string;
    storeCta: string;
  };
  dataInput: {
    eyebrow: string;
    title: string;
    subtitle: string;
    exportCsv: string;
    nextAnalyze: string;
    tabImport: string;
    tabManual: string;
    guidePdf: string;
    emptyCsv: string;
    dropReplace: string;
    dropTitle: string;
    dropHint: string;
    importedOk: string;
    manualHint: string;
    idLabel: string;
    groupLabel: string;
    scoreLabel: string;
    truthLabel: string;
    truthYes: string;
    truthNo: string;
    secondaryLabel: string;
    addBtn: string;
    mappingTitle: string;
    colScore: string;
    colTruth: string;
    colGroup: string;
    colRef: string;
    colId: string;
    colSecondary: string;
    choose: string;
    autoNumber: string;
    none: string;
    metaTitle: string;
    metaName: string;
    metaDomain: string;
    metaDesc: string;
    yourData: string;
    previewNote: string;
    clearAll: string;
    confirmClearText: string;
    confirm: string;
    cancel: string;
    action: string;
    moreRows: string;
  };
  analyze: {
    emptyTitle: string;
    emptyDesc: string;
    emptyCta: string;
    validRows: string;
    statusEquitable: string;
    statusModerate: string;
    statusIncomplete: string;
    statusCritical: string;
    archiveBtn: string;
    archiveAccount: string;
    archived: string;
    auditPdf: string;
    modelCardPdf: string;
    jsonBtn: string;
    zipBtn: string;
    zipWorking: string;
    singleGroupWarn: string;
    addRowBtn: string;
    thresholdLabel: string;
    v2Title: string;
    v2Subtitle: string;
    v2Import: string;
    v2Replace: string;
    v2Remove: string;
    metricLabel: string;
  };
  explain: {
    emptyTitle: string;
    emptyDesc: string;
    emptyCta: string;
    eyebrow: string;
    title: string;
    selectRow: string;
    id: string;
    group: string;
    secondary: string;
    truth: string;
    truthPos: string;
    truthNeg: string;
    resultThreshold: string;
    pos: string;
    neg: string;
    noticePdf: string;
    scoreObserved: string;
    distThreshold: string;
    deltaGroup: string;
    percentile: string;
    positionScale: string;
    simTitle: string;
    simAdjust: string;
    simFlip: string;
    simKeep: string;
    corrTitle: string;
    corrSubtitle: string;
    corrEmpty: string;
    geminiBridgeTitle: string;
    geminiBridgeDesc: string;
    geminiBridgeBtn: string;
    colName: string;
    colVal: string;
    colMean: string;
    colDelta: string;
    colR: string;
  };
  modal: {
    title: string;
    emptyTitle: string;
    emptyDesc: string;
    emptyCta: string;
    print: string;
    close: string;
    reportTitle: string;
    systemStudy: string;
    domainSource: string;
    attrThreshold: string;
    indicator: string;
    computedValue: string;
    benchmark: string;
    disclaimer: string;
  };
  store: {
    badge: string;
    title: string;
    subtitle: string;
    noInAppPaymentNote: string;
    activeOffer: string;
    buyOnStore: string;
    contactWhatsApp: string;
    requestAccess: string;
    popular: string;
    simpleName: string;
    simpleAudience: string;
    simpleSummary: string;
    simpleFeatures: string[];
    proName: string;
    proAudience: string;
    proSummary: string;
    proFeatures: string[];
    licenseName: string;
    licenseAudience: string;
    licenseSummary: string;
    licenseFeatures: string[];
    whiteLabelTitle: string;
    whiteLabelSubtitle: string;
    docsTitle: string;
    legalMentions: string;
    legalMentionsSub: string;
    legalCgv: string;
    legalCgvSub: string;
    legalPrivacy: string;
    legalPrivacySub: string;
    pdfsTitle: string;
    guidePdf: string;
    brochurePdf: string;
    licensePdf: string;
    sellerTitle: string;
    sellerStore: string;
    sellerCreator: string;
    sellerCountry: string;
    sellerContact: string;
    faqTitle: string;
    signIn: string;
    signOut: string;
    requestTitle: string;
    requestDesc: string;
    orgPlaceholder: string;
    msgPlaceholder: string;
    sendRequest: string;
    sending: string;
    sentOk: string;
    connectFirst: string;
    myRequests: string;
    deleteBtn: string;
    statusPending: string;
    statusApproved: string;
    statusRejected: string;
  };
  legal: {
    title: string;
    updated: string;
    tabMentions: string;
    tabCgv: string;
    tabPrivacy: string;
    close: string;
    mentionsS1: string;
    mentionsStore: string;
    mentionsCreator: string;
    mentionsCountry: string;
    mentionsContact: string;
    mentionsEmail: string;
    mentionsS2: string;
    mentionsS2Body: string;
    mentionsS3: string;
    mentionsS3Body: string;
    cgvS1: string;
    cgvS1Body: string;
    cgvS2: string;
    cgvS2Body: string;
    cgvS3: string;
    cgvS3Body: string;
    privacyS1: string;
    privacyS1Body: string;
    privacyS2: string;
    privacyS2Body: string;
    privacyS3: string;
    privacyS3Body: string;
  };
  footer: {
    subtitle: string;
    subline: string;
    handbook: string;
    declarations: string;
    mentions: string;
    cgv: string;
    privacy: string;
    store: string;
    disclaimer: string;
  };
  pdf: {
    orgSubtitle: string;
    refLabel: string;
    dateLabel: string;
    pageLabel: string;
    footerNote: string;
    disclaimer: string;
    auditTitle: string;
    systemLabel: string;
    domainLabel: string;
    sourceLabel: string;
    attrLabel: string;
    thresholdLabel: string;
    metricCol: string;
    valueCol: string;
    refCol: string;
    statusLabel: string;
    groupCol: string;
    meanScoreCol: string;
    selPosCol: string;
    accuracyGlobal: string;
    modelCardTitle: string;
    sectionCol: string;
    infoCol: string;
    mcRow1: string;
    mcRow2: string;
    mcRow3: string;
    mcRow4: string;
    mcRow5: string;
    mcRow6: string;
    mcRow7: string;
    mcRow7Val: string;
    corrColHeader: string;
    noticeTitle: string;
    rowLabel: string;
    noticeR1: string;
    noticeR2: string;
    noticeR3: string;
    noticeR3Val: string;
    noticeR4: string;
    noticeR4Val: string;
    geminiTitle: string;
    guideTitle: string;
    guideSub: string;
    brochureTitle: string;
    brochureSub: string;
    brochurePitch: string;
    offerCol: string;
    priceCol: string;
    idealCol: string;
    contactTitle: string;
    licenseTitle: string;
    licenseSub: string;
    zipSummaryTitle: string;
    zipIntegrity: string;
    zipContents: string;
  };
}

const FR: Translations = {
  htmlTitle: 'AETHOS-Med — Audit d’Éthique & Impartialité des Algorithmes',
  loadingModule: 'Chargement du module…',
  nav: {
    home: 'Accueil',
    data: 'Mes données',
    analyze: 'Analyser',
    tools: 'Outils',
    store: 'Boutique',
    admin: 'Admin',
    exportPdf: 'Exporter PDF',
    menuOpen: 'Ouvrir le menu',
    menuClose: 'Fermer le menu',
    toolExplain: 'Expliquer & Exporter (Étape 3)',
    toolExplainDesc: 'Position statistique par dossier, Notice & Model Card',
    toolGemini: 'Auditeur IA Gemini',
    toolGeminiDesc: 'Analyse déontologique de votre vrai algorithme',
    toolAmm: 'Manuel AMM (3ᵉ Éd.)',
    toolAmmDesc: '4 piliers, 6 étapes et checklist éthique',
    toolCases: 'Cas du Manuel AMM',
    toolCasesDesc: 'Dilemmes pédagogiques issus du manuel officiel',
    toolScience: 'Littérature Scientifique',
    toolScienceDesc: 'Europe PMC, PubMed et ClinicalTrials.gov en direct',
    languageLabel: 'Langue'
  },
  stepper: {
    s1Title: 'Ajouter mes données',
    s1Empty: 'CSV, Excel, JSON ou saisie manuelle',
    s1Filled: 'lignes en local',
    s2Title: 'Analyser les biais',
    s2Empty: 'DIR, EOD, SPD, matrice 2D',
    s2Filled: 'Indicateurs calculés',
    s3Title: 'Expliquer & exporter',
    s3Detail: 'Par dossier, PDF, Model Card, ZIP'
  },
  home: {
    eyebrow: '100 % données réelles · Stockage local privé · NEXORA AI STORE',
    title: 'Auditez vos algorithmes à partir de vos propres données, sans chiffres inventés.',
    subtitle:
      'Importez un fichier CSV, Excel (.xlsx) ou JSON — ou saisissez vos observations à la main. AETHOS-Med calcule immédiatement les écarts entre groupes, la matrice intersectionnelle 2D et génère vos rapports PDF et dossiers ZIP localement dans votre navigateur.',
    ctaStart: 'Commencer avec mes données',
    ctaEdit: 'Modifier mes données',
    ctaAnalyze: 'Voir mon analyse',
    ctaAmm: 'Consulter le Manuel AMM',
    activeSession: 'Session active',
    rowsLabel: 'lignes',
    workflowTitle: 'Un parcours simple en 3 étapes',
    workflowSubtitle: 'Aucune configuration technique, aucune donnée envoyée vers un serveur externe.',
    step1Title: 'Ajouter mes données',
    step1Desc: 'Importez un CSV, Excel (.xlsx), JSON ou remplissez le tableau ligne par ligne. Modèle vierge et sauvegarde automatique locale.',
    step1Cta: 'Ouvrir l’étape 1',
    step2Title: 'Analyser les biais',
    step2Desc: 'Calculez DIR, EOD, SPD, AOD, exactitude, matrices de confusion, courbe de seuil, matrice 2D et comparateur v1 vs v2.',
    step2Cta: 'Ouvrir l’étape 2',
    step3Title: 'Expliquer & exporter',
    step3Desc: 'Inspectez chaque dossier réel et exportez Rapport PDF, Model Card PDF/JSON ou Dossier complet .ZIP traduit.',
    step3Cta: 'Ouvrir l’étape 3',
    cardGeminiTitle: 'Audit IA Gemini',
    cardGeminiDesc: 'Évaluation déontologique de la description de votre vrai algorithme.',
    cardAmmTitle: 'Manuel AMM (3ᵉ Éd.)',
    cardAmmDesc: 'Piliers déontologiques, 6 étapes décisionnelles et grille de contrôle.',
    cardScienceTitle: 'Veille Scientifique',
    cardScienceDesc: 'Recherche temps réel PubMed, Europe PMC et ClinicalTrials.gov.',
    cardPrivacyTitle: 'Confidentialité Locale',
    cardPrivacyDesc: 'Vos fichiers et saisies restent dans votre navigateur.',
    storeEyebrow: 'Boutique exclusive : NEXORA AI STORE · Approse (Bénin)',
    storeTitle: 'Offres simples en FCFA — disponibles dans NEXORA AI STORE',
    storeDesc:
      'Accès simple (10 000 FCFA), Accès Pro avec PDF, guide et ZIP complet (25 000 FCFA), ou Licence / code source complet (75 000 FCFA). Aucun paiement dans l’application : contact direct sur WhatsApp.',
    storeCta: 'Voir la Boutique & les Prix (FCFA)'
  },
  dataInput: {
    eyebrow: 'Étape 1 sur 3 · Stockage privé navigateur (aucune donnée transmise au serveur)',
    title: 'Ajoutez vos propres données à auditer',
    subtitle:
      'Aucune donnée fictive n’est pré-chargée. Importez un fichier CSV, Excel (.xlsx) ou JSON, ou saisissez vos lignes manuellement : tous les indicateurs se calculent aussitôt sur vos chiffres réels.',
    exportCsv: 'Exporter CSV',
    nextAnalyze: 'Passer à l’analyse',
    tabImport: 'Importer CSV / Excel / JSON',
    tabManual: 'Saisie manuelle',
    guidePdf: 'Guide PDF',
    emptyCsv: 'Modèle CSV vierge',
    dropReplace: 'Remplacer',
    dropTitle: 'Cliquez pour choisir un fichier .CSV, .XLSX (Excel) ou .JSON',
    dropHint: 'Séparateurs virgule ou point-virgule, Excel .xlsx (max 5 000 lignes / 10 Mo). Colonnes recommandées : id, groupe, score, verite_reelle.',
    importedOk: 'lignes importées et sauvegardées dans votre navigateur.',
    manualHint: 'Ajoutez vos observations une par une. Saisissez au moins 2 groupes différents pour mesurer l’équité.',
    idLabel: 'ID (optionnel)',
    groupLabel: 'Groupe *',
    scoreLabel: 'Score (0–1 ou %) *',
    truthLabel: 'Issue réelle *',
    truthYes: 'Oui / Positive (1)',
    truthNo: 'Non / Négative (0)',
    secondaryLabel: '2ᵉ axe (optionnel)',
    addBtn: 'Ajouter',
    mappingTitle: 'Correspondance des colonnes',
    colScore: 'Colonne Score / Probabilité *',
    colTruth: 'Colonne Issue Réelle *',
    colGroup: 'Colonne Groupe Évalué *',
    colRef: 'Groupe de Référence *',
    colId: 'Colonne Identifiant (optionnel)',
    colSecondary: '2ᵉ Axe Intersectionnel (optionnel)',
    choose: 'Choisir...',
    autoNumber: 'Numérotation automatique',
    none: 'Aucun',
    metaTitle: 'Informations de votre audit (pour les exports PDF & Model Card)',
    metaName: 'Nom du modèle / étude',
    metaDomain: 'Domaine d’application',
    metaDesc: 'Description / Objectif',
    yourData: 'Vos données',
    previewNote: 'Affichage des 25 premières lignes · Sauvegarde automatique locale',
    clearAll: 'Tout effacer',
    confirmClearText: 'Effacer toutes vos lignes locales ?',
    confirm: 'Confirmer',
    cancel: 'Annuler',
    action: 'Action',
    moreRows: 'autres lignes prises en compte dans tous les calculs.'
  },
  analyze: {
    emptyTitle: 'Aucune donnée à analyser pour le moment',
    emptyDesc: 'AETHOS-Med n’affiche aucun score inventé. Importez un fichier ou saisissez quelques lignes à l’Étape 1 pour obtenir vos métriques réelles.',
    emptyCta: 'Aller à l’Étape 1 : Ajouter mes données',
    validRows: 'lignes valides',
    statusEquitable: 'Équitable',
    statusModerate: 'Biais modéré',
    statusIncomplete: 'Ajoutez un 2ᵉ groupe',
    statusCritical: 'Biais critique',
    archiveBtn: 'Archiver résumé',
    archiveAccount: 'Archiver (Compte)',
    archived: 'Archivé',
    auditPdf: 'Rapport PDF',
    modelCardPdf: 'Model Card PDF',
    jsonBtn: 'JSON',
    zipBtn: 'Dossier .ZIP',
    zipWorking: 'ZIP...',
    singleGroupWarn: 'Toutes vos lignes appartiennent actuellement au même groupe. Ajoutez au moins une observation d’un autre groupe pour comparer l’équité.',
    addRowBtn: 'Ajouter une ligne',
    thresholdLabel: 'Seuil de décision actif',
    v2Title: 'Comparateur réel v1 vs v2',
    v2Subtitle: 'Importez un second fichier réel (.csv, .xlsx, .json) pour comparer les métriques.',
    v2Import: 'Importer un fichier v2',
    v2Replace: 'Remplacer v2',
    v2Remove: 'Retirer v2',
    metricLabel: 'Indicateur'
  },
  explain: {
    emptyTitle: 'Ajoutez vos données pour expliquer chaque décision',
    emptyDesc: 'Aucun poids fictif n’est généré. Une fois vos propres lignes ajoutées, inspectez chaque dossier et exportez vos rapports traduits.',
    emptyCta: 'Étape 1 : Ajouter mes données',
    eyebrow: 'Étape 3 sur 3 · Explications statistiques exactes sur vos données (zéro coefficient inventé)',
    title: 'Expliquer un dossier & exporter les livrables',
    selectRow: 'Sélectionner une de vos lignes',
    id: 'Identifiant',
    group: 'Groupe',
    secondary: '2ᵉ axe',
    truth: 'Issue réelle renseignée',
    truthPos: 'Positive (Oui)',
    truthNeg: 'Négative (Non)',
    resultThreshold: 'Résultat vs seuil',
    pos: 'Positif',
    neg: 'Négatif',
    noticePdf: 'Notice individuelle PDF',
    scoreObserved: 'Score observé',
    distThreshold: 'Distance au seuil',
    deltaGroup: 'Écart / groupe',
    percentile: 'Rang percentile',
    positionScale: 'Position du score sur l’échelle 0–100 %',
    simTitle: 'Simulation de variation sur ce dossier',
    simAdjust: 'Ajustement',
    simFlip: 'À ce niveau, la décision basculerait vers',
    simKeep: 'La décision reste',
    corrTitle: 'Influence statistique réelle des colonnes numériques supplémentaires',
    corrSubtitle: 'Corrélation de Pearson calculée directement à partir de votre fichier.',
    corrEmpty: 'Votre jeu de données contient uniquement les colonnes de base. Ajoutez des colonnes numériques pour afficher leurs corrélations.',
    geminiBridgeTitle: 'Approfondir avec l’Auditeur IA Déontologique',
    geminiBridgeDesc: 'Soumettez la description de votre système réel à l’analyse déontologique Gemini.',
    geminiBridgeBtn: 'Ouvrir l’Auditeur IA',
    colName: 'Colonne',
    colVal: 'Valeur',
    colMean: 'Moyenne cohorte',
    colDelta: 'Écart',
    colR: 'Corrélation (r)'
  },
  modal: {
    title: 'Export du Rapport & Model Card',
    emptyTitle: 'Ajoutez d’abord vos données pour générer un rapport',
    emptyDesc: 'Aucun rapport fictif n’est généré. Ajoutez vos données à l’Étape 1 pour exporter vos résultats réels.',
    emptyCta: 'Aller à l’Étape 1',
    print: 'Imprimer',
    close: 'Fermer',
    reportTitle: 'Rapport d’Audit d’Impartialité Algorithmique',
    systemStudy: 'Système / étude',
    domainSource: 'Domaine & source',
    attrThreshold: 'Attribut évalué & seuil actif',
    indicator: 'Indicateur',
    computedValue: 'Valeur calculée',
    benchmark: 'Repère',
    disclaimer: 'Outil expérimental de gouvernance et d’audit statistique (AETHOS-Med). Ne constitue pas une validation médicale ni une certification.'
  },
  store: {
    badge: 'NEXORA AI STORE · Approse · Bénin',
    title: 'Boutique & Accès AETHOS-Med (en FCFA)',
    subtitle: 'Aucun paiement dans l’application. Toutes les ventes se font uniquement dans ma boutique NEXORA AI STORE ou via WhatsApp.',
    noInAppPaymentNote: 'Pour acheter ou obtenir votre licence, contactez-nous sur WhatsApp ou rendez-vous sur NEXORA AI STORE.',
    activeOffer: 'Offre active',
    buyOnStore: 'Acheter sur NEXORA AI STORE',
    contactWhatsApp: 'Commander via WhatsApp',
    requestAccess: 'Demander cet accès',
    popular: 'Populaire',
    simpleName: 'Accès simple',
    simpleAudience: 'Utilisation individuelle',
    simpleSummary: 'La personne utilise l’application sur ses propres données.',
    simpleFeatures: [
      'Utilisation complète de l’application',
      'Import CSV, Excel (.xlsx), JSON et saisie manuelle',
      'Analyse des biais (DIR, EOD, SPD, AOD & matrice 2D)',
      'Stockage privé local dans le navigateur'
    ],
    proName: 'Accès Pro',
    proAudience: 'Professionnels, chercheurs & équipes',
    proSummary: 'Application + rapports PDF + guide + dossier ZIP complet.',
    proFeatures: [
      'Tout ce qui est inclus dans l’Accès simple',
      'Exports PDF (rapport d’audit, Model Card, notice)',
      'Guide utilisateur PDF complet',
      'Export Dossier complet .ZIP (avec SHA-256)'
    ],
    licenseName: 'Licence / code source',
    licenseAudience: 'Cliniques & revendeurs',
    licenseSummary: 'Pour une clinique ou quelqu’un qui veut revendre avec son nom.',
    licenseFeatures: [
      'Code source complet propre (.ZIP sans clés secrètes)',
      'Utilisation clinique ou revente avec votre nom',
      'Contrat de licence type & brochure PDF',
      'Guide technique de déploiement'
    ],
    whiteLabelTitle: 'Licence / Code source complet — 75 000 FCFA',
    whiteLabelSubtitle: 'Pour une clinique ou quelqu’un qui veut revendre AETHOS-Med avec son propre nom.',
    docsTitle: 'Informations & Documents Téléchargeables',
    legalMentions: 'Mentions',
    legalMentionsSub: 'Boutique, créateur & pays',
    legalCgv: 'Conditions de vente',
    legalCgvSub: 'Prix FCFA & licences',
    legalPrivacy: 'Confidentialité',
    legalPrivacySub: '100 % local navigateur',
    pdfsTitle: 'Documents PDF prêts à télécharger',
    guidePdf: 'Guide Utilisateur',
    brochurePdf: 'Brochure Produit',
    licensePdf: 'Contrat Licence',
    sellerTitle: 'Boutique officielle',
    sellerStore: 'Boutique',
    sellerCreator: 'Créateur',
    sellerCountry: 'Pays',
    sellerContact: 'Contact',
    faqTitle: 'Questions Fréquentes',
    signIn: 'Se connecter avec Google',
    signOut: 'Déconnexion',
    requestTitle: 'Envoyer une demande sur WhatsApp / Boutique',
    requestDesc: 'Aucune carte bancaire n’est demandée ici. Indiquez l’offre souhaitée pour être recontacté.',
    orgPlaceholder: 'Nom / Clinique / Entreprise',
    msgPlaceholder: 'Précisez votre besoin (Accès simple, Pro ou Licence / code source)...',
    sendRequest: 'Envoyer la demande',
    sending: 'Envoi...',
    sentOk: 'Demande enregistrée. Finalisez la commande sur NEXORA AI STORE ou WhatsApp.',
    connectFirst: 'Connectez-vous avec Google pour enregistrer une demande, ou contactez directement WhatsApp.',
    myRequests: 'Mes demandes enregistrées',
    deleteBtn: 'Supprimer',
    statusPending: 'En attente',
    statusApproved: 'Validée',
    statusRejected: 'Refusée'
  },
  legal: {
    title: 'Informations Boutique, Conditions & Confidentialité',
    updated: 'Dernière mise à jour',
    tabMentions: 'Éditeur',
    tabCgv: 'Conditions de vente',
    tabPrivacy: 'Confidentialité',
    close: 'Fermer',
    mentionsS1: '1. Éditeur & Boutique officielle',
    mentionsStore: 'Boutique',
    mentionsCreator: 'Créateur',
    mentionsCountry: 'Pays',
    mentionsContact: 'Contact',
    mentionsEmail: 'Email',
    mentionsS2: '2. Hébergement',
    mentionsS2Body: 'Application hébergée sur Google Cloud Run / Google Firebase.',
    mentionsS3: '3. Nature du service',
    mentionsS3Body: 'AETHOS-Med est un outil de gouvernance statistique et d’audit éthique. Il ne constitue pas un dispositif médical certifié ni un avis clinique.',
    cgvS1: '1. Offres & Tarifs (en FCFA)',
    cgvS1Body: 'Accès simple : 10 000 FCFA (utilisation de l’application). Accès Pro : 25 000 FCFA (appli + PDF + guide + ZIP complet). Licence / code source : 75 000 FCFA (pour une clinique ou revente avec votre nom).',
    cgvS2: '2. Mode de vente exclusif',
    cgvS2Body: 'Aucun paiement n’est effectué dans l’application. Toutes les commandes et paiements sont réalisés exclusivement dans la boutique NEXORA AI STORE ou via contact direct sur WhatsApp.',
    cgvS3: '3. Droits & Utilisation',
    cgvS3Body: 'Hors achat de la Licence / code source (75 000 FCFA), le code source et le contenu restent la propriété de Approse / NEXORA AI STORE.',
    privacyS1: '1. Données locales privées',
    privacyS1Body: 'Vos fichiers CSV, Excel (.xlsx), JSON et saisies manuelles sont traités 100 % localement dans votre navigateur. Aucune ligne de vos données n’est envoyée sur nos serveurs.',
    privacyS2: '2. Compte facultatif',
    privacyS2Body: 'Si vous vous connectez avec Google, seuls votre identifiant, email, nom et vos demandes d’accès sont conservés.',
    privacyS3: '3. Contact & suppression',
    privacyS3Body: 'Pour toute demande ou suppression de compte, contactez NEXORA AI STORE (Approse, Bénin) via WhatsApp.'
  },
  footer: {
    subtitle: 'AETHOS-Med — Audit d’Éthique & Impartialité Algorithmique',
    subline: '100 % données locales · Zéro score inventé · NEXORA AI STORE (Approse, Bénin)',
    handbook: 'Manuel d’Éthique Médicale (AMM 3ᵉ Éd.)',
    declarations: 'Déclarations de Genève & d’Helsinki',
    mentions: 'Éditeur',
    cgv: 'Conditions',
    privacy: 'Confidentialité',
    store: 'Boutique (FCFA)',
    disclaimer: 'Outil expérimental de gouvernance et de recherche — Ne constitue pas une validation médicale.'
  },
  pdf: {
    orgSubtitle: 'NEXORA AI STORE · Approse (Bénin) · Audit d’Éthique & Impartialité',
    refLabel: 'Réf',
    dateLabel: 'Date',
    pageLabel: 'Page',
    footerNote: 'AETHOS-Med — Données utilisateur locales · NEXORA AI STORE',
    disclaimer: 'AVERTISSEMENT : Document généré par un outil expérimental d’audit statistique et de gouvernance éthique (AETHOS-Med) à partir des données fournies par l’utilisateur. Ne constitue pas une validation médicale ni un avis clinique.',
    auditTitle: 'Rapport d’Audit d’Impartialité Algorithmique',
    systemLabel: 'Système',
    domainLabel: 'Domaine',
    sourceLabel: 'Source',
    attrLabel: 'Attribut évalué',
    thresholdLabel: 'Seuil actif',
    metricCol: 'Indicateur',
    valueCol: 'Valeur calculée',
    refCol: 'Repère',
    statusLabel: 'Statut statistique',
    groupCol: 'Groupe',
    meanScoreCol: 'Score moy.',
    selPosCol: 'Sél. +',
    accuracyGlobal: 'Exactitude globale',
    modelCardTitle: 'Model Card — Fiche de Transparence Algorithmique',
    sectionCol: 'Section',
    infoCol: 'Informations documentées',
    mcRow1: '1. Nom & Domaine',
    mcRow2: '2. Description / Usage prévu',
    mcRow3: '3. Colonnes du jeu de données',
    mcRow4: '4. Doctrine / Objectif d’équité',
    mcRow5: '5. Attribut évalué',
    mcRow6: '6. Échantillon & Seuil actif',
    mcRow7: '7. Hors périmètre',
    mcRow7Val: 'Décision autonome sans contrôle humain, validation médicale réglementaire.',
    corrColHeader: 'Colonne numérique',
    noticeTitle: 'Fiche d’Explication Individuelle',
    rowLabel: 'Dossier',
    noticeR1: '1. Résultat statistique calculé',
    noticeR2: '2. Position relative dans la cohorte',
    noticeR3: '3. Transparence & contrôle humain',
    noticeR3Val: 'Indicateur purement consultatif basé uniquement sur les données utilisateur. Aucune décision autonome sans contrôle humain.',
    noticeR4: '4. Droits de la personne concernée',
    noticeR4Val: 'Droit à une explication intelligible, second avis humain indépendant et contestation.',
    geminiTitle: 'Rapport d’Audit Déontologique Assisté par IA',
    guideTitle: 'Guide Utilisateur — Parcours en 3 Étapes',
    guideSub: 'Auditer vos propres données (CSV, Excel, JSON ou manuel) en toute confidentialité',
    brochureTitle: 'Brochure Commerciale — NEXORA AI STORE',
    brochureSub: 'Approse (Bénin) · Offres simples en FCFA · Contact WhatsApp',
    brochurePitch: 'AETHOS-Med permet d’auditer vos propres données (CSV, Excel .xlsx, JSON ou saisie manuelle) en 3 étapes et en 8 langues, avec stockage 100 % local navigateur. Vente exclusive sur NEXORA AI STORE (aucun paiement dans l’application).',
    offerCol: 'Offre',
    priceCol: 'Prix (FCFA)',
    idealCol: 'Inclus',
    contactTitle: 'Boutique & Contact',
    licenseTitle: 'Modèle de Contrat de Licence / Code Source',
    licenseSub: 'NEXORA AI STORE · Approse (Bénin) · À compléter avant signature',
    zipSummaryTitle: 'AETHOS-Med — Dossier Complet d’Audit',
    zipIntegrity: 'EMPREINTE D’INTÉGRITÉ',
    zipContents: 'CONTENU DU DOSSIER'
  }
};

const EN: Translations = {
  htmlTitle: 'AETHOS-Med — Ethical AI & Fairness Audit',
  loadingModule: 'Loading module…',
  nav: {
    home: 'Home',
    data: 'My data',
    analyze: 'Analyze',
    tools: 'Tools',
    store: 'Store',
    admin: 'Admin',
    exportPdf: 'Export PDF',
    menuOpen: 'Open menu',
    menuClose: 'Close menu',
    toolExplain: 'Explain & Export (Step 3)',
    toolExplainDesc: 'Statistical position per record, Notice & Model Card',
    toolGemini: 'Gemini AI Auditor',
    toolGeminiDesc: 'Ethical review of your real algorithm',
    toolAmm: 'WMA Manual (3rd Ed.)',
    toolAmmDesc: '4 pillars, 6 steps and ethics checklist',
    toolCases: 'WMA Manual Cases',
    toolCasesDesc: 'Educational dilemmas from the official manual',
    toolScience: 'Scientific Literature',
    toolScienceDesc: 'Live Europe PMC, PubMed and ClinicalTrials.gov',
    languageLabel: 'Language'
  },
  stepper: {
    s1Title: 'Add my data',
    s1Empty: 'CSV, Excel, JSON or manual entry',
    s1Filled: 'rows stored locally',
    s2Title: 'Analyze bias',
    s2Empty: 'DIR, EOD, SPD, 2D matrix',
    s2Filled: 'Metrics calculated',
    s3Title: 'Explain & export',
    s3Detail: 'Per record, PDF, Model Card, ZIP'
  },
  home: {
    eyebrow: '100% real data · Private local storage · NEXORA AI STORE',
    title: 'Audit your algorithms using your own data, with zero invented numbers.',
    subtitle:
      'Import a CSV, Excel (.xlsx) or JSON file — or enter rows manually. AETHOS-Med instantly computes group disparities, a 2D intersectional matrix, and exports translated PDF reports and ZIP bundles locally in your browser.',
    ctaStart: 'Start with my data',
    ctaEdit: 'Edit my data',
    ctaAnalyze: 'View my analysis',
    ctaAmm: 'Read the WMA Manual',
    activeSession: 'Active session',
    rowsLabel: 'rows',
    workflowTitle: 'A simple 3-step workflow',
    workflowSubtitle: 'No technical setup, no data sent to an external server.',
    step1Title: 'Add my data',
    step1Desc: 'Import CSV, Excel (.xlsx), JSON or fill rows manually. Empty template and automatic local saving.',
    step1Cta: 'Open step 1',
    step2Title: 'Analyze bias',
    step2Desc: 'Compute DIR, EOD, SPD, AOD, accuracy, confusion matrices, threshold curve, 2D matrix and v1 vs v2 comparator.',
    step2Cta: 'Open step 2',
    step3Title: 'Explain & export',
    step3Desc: 'Inspect each real record and export translated Audit PDF, Model Card PDF/JSON or full .ZIP bundle.',
    step3Cta: 'Open step 3',
    cardGeminiTitle: 'Gemini AI Audit',
    cardGeminiDesc: 'Ethical assessment of your real algorithm description.',
    cardAmmTitle: 'WMA Manual (3rd Ed.)',
    cardAmmDesc: 'Core medical ethics pillars, 6 decision steps and checklist.',
    cardScienceTitle: 'Research Feed',
    cardScienceDesc: 'Live PubMed, Europe PMC and ClinicalTrials.gov search.',
    cardPrivacyTitle: 'Local Privacy',
    cardPrivacyDesc: 'Your files and manual entries stay in your browser.',
    storeEyebrow: 'Exclusive store: NEXORA AI STORE · Approse (Benin)',
    storeTitle: 'Simple pricing in FCFA — available on NEXORA AI STORE',
    storeDesc:
      'Simple Access (10,000 FCFA), Pro Access with PDF, guide & full ZIP (25,000 FCFA), or License / source code (75,000 FCFA). No in-app payments: order via WhatsApp.',
    storeCta: 'View Store & Pricing (FCFA)'
  },
  dataInput: {
    eyebrow: 'Step 1 of 3 · Private browser storage (no data sent to server)',
    title: 'Add your own data to audit',
    subtitle:
      'No fake data is preloaded. Import a CSV, Excel (.xlsx) or JSON file, or enter rows manually: all metrics compute immediately on your real numbers.',
    exportCsv: 'Export CSV',
    nextAnalyze: 'Go to analysis',
    tabImport: 'Import CSV / Excel / JSON',
    tabManual: 'Manual entry',
    guidePdf: 'PDF Guide',
    emptyCsv: 'Blank CSV template',
    dropReplace: 'Replace',
    dropTitle: 'Click to select a .CSV, .XLSX (Excel) or .JSON file',
    dropHint: 'Comma or semicolon delimiters, Excel .xlsx (max 5,000 rows / 10 MB). Recommended columns: id, groupe, score, verite_reelle.',
    importedOk: 'rows imported and saved in your browser.',
    manualHint: 'Add observations one by one. Enter at least 2 distinct groups to measure fairness.',
    idLabel: 'ID (optional)',
    groupLabel: 'Group *',
    scoreLabel: 'Score (0–1 or %) *',
    truthLabel: 'Actual outcome *',
    truthYes: 'Yes / Positive (1)',
    truthNo: 'No / Negative (0)',
    secondaryLabel: '2nd axis (optional)',
    addBtn: 'Add',
    mappingTitle: 'Column mapping',
    colScore: 'Score / Probability column *',
    colTruth: 'Actual Outcome column *',
    colGroup: 'Protected Group column *',
    colRef: 'Reference Group *',
    colId: 'ID column (optional)',
    colSecondary: '2nd Intersectional Axis (optional)',
    choose: 'Choose...',
    autoNumber: 'Auto-numbering',
    none: 'None',
    metaTitle: 'Audit details (for PDF & Model Card exports)',
    metaName: 'Model / study name',
    metaDomain: 'Application domain',
    metaDesc: 'Description / Objective',
    yourData: 'Your data',
    previewNote: 'Showing first 25 rows · Auto-saved locally',
    clearAll: 'Clear all',
    confirmClearText: 'Delete all local rows?',
    confirm: 'Confirm',
    cancel: 'Cancel',
    action: 'Action',
    moreRows: 'more rows included in all calculations.'
  },
  analyze: {
    emptyTitle: 'No data to analyze yet',
    emptyDesc: 'AETHOS-Med displays zero invented scores. Import a file or add rows in Step 1 to compute real fairness metrics.',
    emptyCta: 'Go to Step 1: Add my data',
    validRows: 'valid rows',
    statusEquitable: 'Fair',
    statusModerate: 'Moderate bias',
    statusIncomplete: 'Add a 2nd group',
    statusCritical: 'Critical bias',
    archiveBtn: 'Archive summary',
    archiveAccount: 'Archive (Account)',
    archived: 'Archived',
    auditPdf: 'Audit PDF',
    modelCardPdf: 'Model Card PDF',
    jsonBtn: 'JSON',
    zipBtn: 'Full .ZIP',
    zipWorking: 'ZIP...',
    singleGroupWarn: 'All rows currently belong to the same group. Add at least one row from another group to compare fairness.',
    addRowBtn: 'Add a row',
    thresholdLabel: 'Active decision threshold',
    v2Title: 'Real v1 vs v2 comparator',
    v2Subtitle: 'Import a second real file (.csv, .xlsx, .json) to compare metrics.',
    v2Import: 'Import v2 file',
    v2Replace: 'Replace v2',
    v2Remove: 'Remove v2',
    metricLabel: 'Metric'
  },
  explain: {
    emptyTitle: 'Add data to explain each decision',
    emptyDesc: 'No fake weights are generated. Once your rows are loaded, inspect each record and export translated reports.',
    emptyCta: 'Step 1: Add my data',
    eyebrow: 'Step 3 of 3 · Exact statistical explanations from your data (zero invented weights)',
    title: 'Explain a record & export deliverables',
    selectRow: 'Select one of your rows',
    id: 'ID',
    group: 'Group',
    secondary: '2nd axis',
    truth: 'Actual outcome',
    truthPos: 'Positive (Yes)',
    truthNeg: 'Negative (No)',
    resultThreshold: 'Outcome vs threshold',
    pos: 'Positive',
    neg: 'Negative',
    noticePdf: 'Individual Notice PDF',
    scoreObserved: 'Observed score',
    distThreshold: 'Distance to threshold',
    deltaGroup: 'Delta vs group',
    percentile: 'Percentile rank',
    positionScale: 'Score position on 0–100% scale',
    simTitle: 'Threshold shift simulation on this record',
    simAdjust: 'Adjustment',
    simFlip: 'At this level, the decision flips to',
    simKeep: 'The decision remains',
    corrTitle: 'Real statistical influence of extra numeric columns',
    corrSubtitle: 'Pearson correlation computed directly from your file.',
    corrEmpty: 'Your dataset only has base columns. Add numeric columns to display their correlations.',
    geminiBridgeTitle: 'Go deeper with the AI Ethics Auditor',
    geminiBridgeDesc: 'Submit your real system description for Gemini ethical analysis.',
    geminiBridgeBtn: 'Open AI Auditor',
    colName: 'Column',
    colVal: 'Value',
    colMean: 'Cohort mean',
    colDelta: 'Delta',
    colR: 'Correlation (r)'
  },
  modal: {
    title: 'Export Report & Model Card',
    emptyTitle: 'Add your data first to generate a report',
    emptyDesc: 'No fake report is generated. Add data in Step 1 to export your real results.',
    emptyCta: 'Go to Step 1',
    print: 'Print',
    close: 'Close',
    reportTitle: 'Algorithmic Fairness Audit Report',
    systemStudy: 'System / study',
    domainSource: 'Domain & source',
    attrThreshold: 'Evaluated attribute & threshold',
    indicator: 'Metric',
    computedValue: 'Computed value',
    benchmark: 'Reference',
    disclaimer: 'Experimental statistical audit and governance tool (AETHOS-Med). Not a medical validation or certification.'
  },
  store: {
    badge: 'NEXORA AI STORE · Approse · Benin',
    title: 'Store & AETHOS-Med Access (in FCFA)',
    subtitle: 'No in-app payments. All sales take place exclusively in NEXORA AI STORE or via WhatsApp.',
    noInAppPaymentNote: 'To buy or activate your license, contact us on WhatsApp or visit NEXORA AI STORE.',
    activeOffer: 'Active offer',
    buyOnStore: 'Buy on NEXORA AI STORE',
    contactWhatsApp: 'Order via WhatsApp',
    requestAccess: 'Request access',
    popular: 'Popular',
    simpleName: 'Simple Access',
    simpleAudience: 'Individual use',
    simpleSummary: 'The user runs the app with their own data.',
    simpleFeatures: [
      'Full access to AETHOS-Med app',
      'CSV, Excel (.xlsx), JSON import & manual entry',
      'Bias analysis (DIR, EOD, SPD, AOD & 2D matrix)',
      'Private browser-local storage'
    ],
    proName: 'Pro Access',
    proAudience: 'Professionals, researchers & teams',
    proSummary: 'App + PDF reports + guide + full ZIP bundle.',
    proFeatures: [
      'Everything in Simple Access',
      'PDF exports (audit report, Model Card, notice)',
      'Full User Guide PDF',
      'One-click complete .ZIP bundle (SHA-256)'
    ],
    licenseName: 'License / source code',
    licenseAudience: 'Clinics & resellers',
    licenseSummary: 'For a clinic or anyone who wants to resell under their own name.',
    licenseFeatures: [
      'Clean complete source code (.ZIP without secret keys)',
      'Clinic use or resale under your own brand',
      'License contract template & brochure PDF',
      'Technical deployment guide'
    ],
    whiteLabelTitle: 'Full License / Source Code — 75,000 FCFA',
    whiteLabelSubtitle: 'For a clinic or anyone who wants to resell AETHOS-Med under their own name.',
    docsTitle: 'Store Info & Downloadable Documents',
    legalMentions: 'Publisher',
    legalMentionsSub: 'Store, creator & country',
    legalCgv: 'Sales terms',
    legalCgvSub: 'FCFA pricing & licenses',
    legalPrivacy: 'Privacy',
    legalPrivacySub: '100% browser-local',
    pdfsTitle: 'Ready-to-download PDF documents',
    guidePdf: 'User Guide',
    brochurePdf: 'Product Brochure',
    licensePdf: 'License Contract',
    sellerTitle: 'Official store',
    sellerStore: 'Store',
    sellerCreator: 'Creator',
    sellerCountry: 'Country',
    sellerContact: 'Contact',
    faqTitle: 'Frequently Asked Questions',
    signIn: 'Sign in with Google',
    signOut: 'Sign out',
    requestTitle: 'Send a WhatsApp / Store request',
    requestDesc: 'No credit card is required here. Tell us which offer you want.',
    orgPlaceholder: 'Name / Clinic / Company',
    msgPlaceholder: 'Describe your need (Simple, Pro, or License / source code)...',
    sendRequest: 'Send request',
    sending: 'Sending...',
    sentOk: 'Request saved. Complete your order on NEXORA AI STORE or WhatsApp.',
    connectFirst: 'Sign in with Google to save a request, or contact WhatsApp directly.',
    myRequests: 'My saved requests',
    deleteBtn: 'Delete',
    statusPending: 'Pending',
    statusApproved: 'Approved',
    statusRejected: 'Rejected'
  },
  legal: {
    title: 'Store Information, Sales Terms & Privacy',
    updated: 'Last updated',
    tabMentions: 'Publisher',
    tabCgv: 'Sales terms',
    tabPrivacy: 'Privacy',
    close: 'Close',
    mentionsS1: '1. Publisher & Official Store',
    mentionsStore: 'Store',
    mentionsCreator: 'Creator',
    mentionsCountry: 'Country',
    mentionsContact: 'Contact',
    mentionsEmail: 'Email',
    mentionsS2: '2. Hosting',
    mentionsS2Body: 'Application hosted on Google Cloud Run / Google Firebase.',
    mentionsS3: '3. Service nature',
    mentionsS3Body: 'AETHOS-Med is a statistical governance and ethical audit tool. It is not a certified medical device or clinical advice.',
    cgvS1: '1. Offers & Pricing (in FCFA)',
    cgvS1Body: 'Simple Access: 10,000 FCFA (app usage). Pro Access: 25,000 FCFA (app + PDF + guide + full ZIP). License / source code: 75,000 FCFA (for a clinic or resale under your own name).',
    cgvS2: '2. Exclusive sales channel',
    cgvS2Body: 'No payments occur inside the application. All orders are completed exclusively on NEXORA AI STORE or via direct WhatsApp contact.',
    cgvS3: '3. Rights & Usage',
    cgvS3Body: 'Unless the License / source code (75,000 FCFA) is purchased, source code and content remain the property of Approse / NEXORA AI STORE.',
    privacyS1: '1. Private local data',
    privacyS1Body: 'Your CSV, Excel (.xlsx), JSON files and manual entries are processed 100% locally in your browser. Zero data rows are uploaded to our servers.',
    privacyS2: '2. Optional account',
    privacyS2Body: 'If you sign in with Google, only your ID, email, name and access requests are stored.',
    privacyS3: '3. Contact & deletion',
    privacyS3Body: 'For any inquiry or account deletion request, contact NEXORA AI STORE (Approse, Benin) via WhatsApp.'
  },
  footer: {
    subtitle: 'AETHOS-Med — Ethical AI & Fairness Audit',
    subline: '100% local data · Zero fake scores · NEXORA AI STORE (Approse, Benin)',
    handbook: 'WMA Medical Ethics Manual (3rd Ed.)',
    declarations: 'Geneva & Helsinki Declarations',
    mentions: 'Publisher',
    cgv: 'Terms',
    privacy: 'Privacy',
    store: 'Store (FCFA)',
    disclaimer: 'Experimental governance and research tool — Not a medical validation.'
  },
  pdf: {
    orgSubtitle: 'NEXORA AI STORE · Approse (Benin) · Ethics & Fairness Audit',
    refLabel: 'Ref',
    dateLabel: 'Date',
    pageLabel: 'Page',
    footerNote: 'AETHOS-Med — Local user data · NEXORA AI STORE',
    disclaimer: 'DISCLAIMER: Generated by an experimental statistical audit and ethical governance tool (AETHOS-Med) from user-supplied data. Not a medical validation or clinical advice.',
    auditTitle: 'Algorithmic Fairness Audit Report',
    systemLabel: 'System',
    domainLabel: 'Domain',
    sourceLabel: 'Source',
    attrLabel: 'Evaluated attribute',
    thresholdLabel: 'Active threshold',
    metricCol: 'Metric',
    valueCol: 'Computed value',
    refCol: 'Reference',
    statusLabel: 'Statistical status',
    groupCol: 'Group',
    meanScoreCol: 'Mean score',
    selPosCol: 'Pos. sel.',
    accuracyGlobal: 'Overall accuracy',
    modelCardTitle: 'Model Card — Algorithmic Transparency Sheet',
    sectionCol: 'Section',
    infoCol: 'Documented information',
    mcRow1: '1. Name & Domain',
    mcRow2: '2. Description / Intended use',
    mcRow3: '3. Dataset columns',
    mcRow4: '4. Equity doctrine / goal',
    mcRow5: '5. Evaluated attribute',
    mcRow6: '6. Sample & Active threshold',
    mcRow7: '7. Out of scope',
    mcRow7Val: 'Autonomous decisions without human oversight, regulatory medical validation.',
    corrColHeader: 'Numeric column',
    noticeTitle: 'Individual Explanation Sheet',
    rowLabel: 'Record',
    noticeR1: '1. Computed statistical result',
    noticeR2: '2. Relative position in cohort',
    noticeR3: '3. Transparency & human oversight',
    noticeR3Val: 'Advisory metric computed solely from user-supplied data. No autonomous decision without human review.',
    noticeR4: '4. Subject rights',
    noticeR4Val: 'Right to an intelligible explanation, second independent human review, and appeal.',
    geminiTitle: 'AI-Assisted Ethical Audit Report',
    guideTitle: 'User Guide — 3-Step Workflow',
    guideSub: 'Audit your own data (CSV, Excel, JSON or manual) privately',
    brochureTitle: 'Product Brochure — NEXORA AI STORE',
    brochureSub: 'Approse (Benin) · Simple pricing in FCFA · WhatsApp contact',
    brochurePitch: 'AETHOS-Med audits your own data (CSV, Excel .xlsx, JSON or manual entry) in 3 steps and 8 languages, with 100% browser-local storage. Sold exclusively on NEXORA AI STORE (no in-app payments).',
    offerCol: 'Offer',
    priceCol: 'Price (FCFA)',
    idealCol: 'Included',
    contactTitle: 'Store & Contact',
    licenseTitle: 'License / Source Code Contract Template',
    licenseSub: 'NEXORA AI STORE · Approse (Benin) · Complete before signing',
    zipSummaryTitle: 'AETHOS-Med — Complete Audit Bundle',
    zipIntegrity: 'INTEGRITY HASH',
    zipContents: 'BUNDLE CONTENTS'
  }
};

const ES: Translations = {
  ...EN,
  htmlTitle: 'AETHOS-Med — Auditoría de Ética e Imparcialidad IA',
  loadingModule: 'Cargando módulo…',
  nav: {
    ...EN.nav,
    home: 'Inicio',
    data: 'Mis datos',
    analyze: 'Analizar',
    tools: 'Herramientas',
    store: 'Tienda',
    exportPdf: 'Exportar PDF',
    menuOpen: 'Abrir menú',
    menuClose: 'Cerrar menú',
    toolExplain: 'Explicar y Exportar (Paso 3)',
    toolGemini: 'Auditor IA Gemini',
    toolAmm: 'Manual AMM (3.ª Ed.)',
    toolCases: 'Casos del Manual AMM',
    toolScience: 'Literatura Científica',
    languageLabel: 'Idioma'
  },
  stepper: {
    s1Title: 'Añadir mis datos',
    s1Empty: 'CSV, Excel, JSON o entrada manual',
    s1Filled: 'filas locales',
    s2Title: 'Analizar sesgos',
    s2Empty: 'DIR, EOD, SPD, matriz 2D',
    s2Filled: 'Métricas calculadas',
    s3Title: 'Explicar y exportar',
    s3Detail: 'Por registro, PDF, Model Card, ZIP'
  },
  home: {
    ...EN.home,
    eyebrow: '100 % datos reales · Almacenamiento local privado · NEXORA AI STORE',
    title: 'Audita tus algoritmos con tus propios datos, sin cifras inventadas.',
    subtitle:
      'Importa un archivo CSV, Excel (.xlsx) o JSON, o introduce filas manualmente. AETHOS-Med calcula al instante las brechas entre grupos, la matriz 2D y exporta informes PDF y ZIP en tu navegador.',
    ctaStart: 'Empezar con mis datos',
    ctaEdit: 'Editar mis datos',
    ctaAnalyze: 'Ver mi análisis',
    ctaAmm: 'Ver el Manual AMM',
    activeSession: 'Sesión activa',
    rowsLabel: 'filas',
    workflowTitle: 'Un flujo simple en 3 pasos',
    workflowSubtitle: 'Sin configuración técnica, ningún dato se envía a un servidor.',
    step1Title: 'Añadir mis datos',
    step1Cta: 'Abrir paso 1',
    step2Title: 'Analizar sesgos',
    step2Cta: 'Abrir paso 2',
    step3Title: 'Explicar y exportar',
    step3Cta: 'Abrir paso 3',
    storeTitle: 'Precios simples en FCFA — disponibles en NEXORA AI STORE',
    storeDesc:
      'Acceso simple (10 000 FCFA), Acceso Pro con PDF, guía y ZIP completo (25 000 FCFA) o Licencia / código fuente (75 000 FCFA). Sin pagos dentro de la app: pedido por WhatsApp.',
    storeCta: 'Ver Tienda y Precios (FCFA)'
  },
  dataInput: {
    ...EN.dataInput,
    title: 'Añade tus propios datos para auditar',
    exportCsv: 'Exportar CSV',
    nextAnalyze: 'Ir al análisis',
    tabImport: 'Importar CSV / Excel / JSON',
    tabManual: 'Entrada manual',
    guidePdf: 'Guía PDF',
    emptyCsv: 'Plantilla CSV vacía',
    addBtn: 'Añadir',
    clearAll: 'Borrar todo',
    confirm: 'Confirmar',
    cancel: 'Cancelar',
    yourData: 'Tus datos'
  },
  analyze: {
    ...EN.analyze,
    emptyTitle: 'Aún no hay datos para analizar',
    emptyCta: 'Ir al Paso 1: Añadir mis datos',
    statusEquitable: 'Equitativo',
    statusModerate: 'Sesgo moderado',
    statusIncomplete: 'Añade un 2.º grupo',
    statusCritical: 'Sesgo crítico',
    auditPdf: 'Informe PDF',
    zipBtn: 'Paquete .ZIP',
    thresholdLabel: 'Umbral de decisión activo',
    v2Title: 'Comparador real v1 vs v2'
  },
  explain: {
    ...EN.explain,
    title: 'Explicar un registro y exportar entregables',
    noticePdf: 'Aviso individual PDF',
    scoreObserved: 'Puntuación observada',
    distThreshold: 'Distancia al umbral',
    deltaGroup: 'Diferencia / grupo',
    percentile: 'Percentil'
  },
  modal: {
    ...EN.modal,
    title: 'Exportar Informe y Model Card',
    print: 'Imprimir',
    close: 'Cerrar',
    reportTitle: 'Informe de Auditoría de Imparcialidad Algorítmica'
  },
  store: {
    ...EN.store,
    title: 'Tienda y Accesos AETHOS-Med (en FCFA)',
    subtitle: 'Sin pagos dentro de la aplicación. Todas las ventas se realizan únicamente en NEXORA AI STORE o por WhatsApp.',
    buyOnStore: 'Comprar en NEXORA AI STORE',
    contactWhatsApp: 'Pedir por WhatsApp',
    simpleName: 'Acceso simple',
    simpleSummary: 'La persona utiliza la aplicación con sus propios datos.',
    proName: 'Acceso Pro',
    proSummary: 'App + PDF + guía + ZIP completo.',
    licenseName: 'Licencia / código fuente',
    licenseSummary: 'Para una clínica o alguien que quiera revender con su nombre.',
    guidePdf: 'Guía de usuario',
    brochurePdf: 'Folleto del producto',
    licensePdf: 'Contrato de licencia',
    sellerStore: 'Tienda',
    sellerCreator: 'Creador',
    sellerCountry: 'País',
    sellerContact: 'Contacto',
    signIn: 'Iniciar sesión con Google',
    signOut: 'Cerrar sesión'
  },
  legal: {
    ...EN.legal,
    title: 'Información de la Tienda, Condiciones y Privacidad',
    tabMentions: 'Editor',
    tabCgv: 'Condiciones de venta',
    tabPrivacy: 'Privacidad',
    close: 'Cerrar',
    mentionsStore: 'Tienda',
    mentionsCreator: 'Creador',
    mentionsCountry: 'País',
    mentionsContact: 'Contacto'
  },
  footer: {
    ...EN.footer,
    mentions: 'Editor',
    cgv: 'Condiciones',
    privacy: 'Privacidad',
    store: 'Tienda (FCFA)'
  },
  pdf: {
    ...EN.pdf,
    orgSubtitle: 'NEXORA AI STORE · Approse (Benín) · Auditoría de Ética e Imparcialidad',
    auditTitle: 'Informe de Auditoría de Imparcialidad Algorítmica',
    modelCardTitle: 'Model Card — Ficha de Transparencia Algorítmica',
    noticeTitle: 'Ficha de Explicación Individual',
    guideTitle: 'Guía de Usuario — Flujo en 3 Pasos',
    brochureTitle: 'Folleto Comercial — NEXORA AI STORE',
    licenseTitle: 'Plantilla de Contrato de Licencia / Código Fuente',
    metricCol: 'Indicador',
    valueCol: 'Valor calculado',
    refCol: 'Referencia',
    groupCol: 'Grupo',
    accuracyGlobal: 'Exactitud global'
  }
};

const PT: Translations = {
  ...EN,
  htmlTitle: 'AETHOS-Med — Auditoria de Ética e Imparcialidade IA',
  loadingModule: 'Carregando módulo…',
  nav: {
    ...EN.nav,
    home: 'Início',
    data: 'Meus dados',
    analyze: 'Analisar',
    tools: 'Ferramentas',
    store: 'Loja',
    exportPdf: 'Exportar PDF',
    menuOpen: 'Abrir menu',
    menuClose: 'Fechar menu',
    toolExplain: 'Explicar e Exportar (Passo 3)',
    toolGemini: 'Auditor IA Gemini',
    toolAmm: 'Manual AMM (3.ª Ed.)',
    toolCases: 'Casos do Manual AMM',
    toolScience: 'Literatura Científica',
    languageLabel: 'Idioma'
  },
  stepper: {
    s1Title: 'Adicionar meus dados',
    s1Empty: 'CSV, Excel, JSON ou entrada manual',
    s1Filled: 'linhas locais',
    s2Title: 'Analisar vieses',
    s2Empty: 'DIR, EOD, SPD, matriz 2D',
    s2Filled: 'Métricas calculadas',
    s3Title: 'Explicar e exportar',
    s3Detail: 'Por registro, PDF, Model Card, ZIP'
  },
  home: {
    ...EN.home,
    eyebrow: '100% dados reais · Armazenamento local privado · NEXORA AI STORE',
    title: 'Audite seus algoritmos com seus próprios dados, sem números inventados.',
    subtitle:
      'Importe um arquivo CSV, Excel (.xlsx) ou JSON, ou insira linhas manualmente. O AETHOS-Med calcula imediatamente disparidades entre grupos, matriz 2D e exporta relatórios PDF e ZIP no navegador.',
    ctaStart: 'Começar com meus dados',
    ctaEdit: 'Editar meus dados',
    ctaAnalyze: 'Ver minha análise',
    ctaAmm: 'Consultar Manual AMM',
    activeSession: 'Sessão ativa',
    rowsLabel: 'linhas',
    workflowTitle: 'Um fluxo simples em 3 passos',
    storeTitle: 'Preços simples em FCFA — disponíveis na NEXORA AI STORE',
    storeDesc:
      'Acesso simples (10 000 FCFA), Acesso Pro com PDF, guia e ZIP completo (25 000 FCFA) ou Licença / código-fonte (75 000 FCFA). Sem pagamentos no app: pedido via WhatsApp.',
    storeCta: 'Ver Loja e Preços (FCFA)'
  },
  dataInput: {
    ...EN.dataInput,
    title: 'Adicione seus próprios dados para auditar',
    exportCsv: 'Exportar CSV',
    nextAnalyze: 'Ir para análise',
    tabImport: 'Importar CSV / Excel / JSON',
    tabManual: 'Entrada manual',
    guidePdf: 'Guia PDF',
    emptyCsv: 'Modelo CSV vazio',
    addBtn: 'Adicionar',
    clearAll: 'Limpar tudo',
    confirm: 'Confirmar',
    cancel: 'Cancelar',
    yourData: 'Seus dados'
  },
  analyze: {
    ...EN.analyze,
    statusEquitable: 'Equitativo',
    statusModerate: 'Viés moderado',
    statusIncomplete: 'Adicione um 2.º grupo',
    statusCritical: 'Viés crítico',
    auditPdf: 'Relatório PDF',
    zipBtn: 'Pacote .ZIP',
    thresholdLabel: 'Limiar de decisão ativo',
    v2Title: 'Comparador real v1 vs v2'
  },
  explain: {
    ...EN.explain,
    title: 'Explicar um registro e exportar entregáveis',
    noticePdf: 'Aviso individual PDF',
    scoreObserved: 'Score observado',
    distThreshold: 'Distância ao limiar',
    deltaGroup: 'Diferença / grupo',
    percentile: 'Percentil'
  },
  modal: {
    ...EN.modal,
    title: 'Exportar Relatório e Model Card',
    print: 'Imprimir',
    close: 'Fechar',
    reportTitle: 'Relatório de Auditoria de Imparcialidade Algorítmica'
  },
  store: {
    ...EN.store,
    title: 'Loja e Acessos AETHOS-Med (em FCFA)',
    subtitle: 'Sem pagamentos dentro do aplicativo. Todas as vendas são feitas exclusivamente na NEXORA AI STORE ou via WhatsApp.',
    buyOnStore: 'Comprar na NEXORA AI STORE',
    contactWhatsApp: 'Pedir via WhatsApp',
    simpleName: 'Acesso simples',
    simpleSummary: 'A pessoa utiliza o aplicativo com seus próprios dados.',
    proName: 'Acesso Pro',
    proSummary: 'App + PDF + guia + ZIP completo.',
    licenseName: 'Licença / código-fonte',
    licenseSummary: 'Para uma clínica ou quem deseja revender com seu nome.',
    guidePdf: 'Guia do usuário',
    brochurePdf: 'Brochura do produto',
    licensePdf: 'Contrato de licença',
    sellerStore: 'Loja',
    sellerCreator: 'Criador',
    sellerCountry: 'País',
    sellerContact: 'Contato',
    signIn: 'Entrar com Google',
    signOut: 'Sair'
  },
  legal: {
    ...EN.legal,
    title: 'Informações da Loja, Termos e Privacidade',
    tabMentions: 'Editor',
    tabCgv: 'Termos de venda',
    tabPrivacy: 'Privacidade',
    close: 'Fechar',
    mentionsStore: 'Loja',
    mentionsCreator: 'Criador',
    mentionsCountry: 'País',
    mentionsContact: 'Contato'
  },
  footer: {
    ...EN.footer,
    mentions: 'Editor',
    cgv: 'Termos',
    privacy: 'Privacidade',
    store: 'Loja (FCFA)'
  },
  pdf: {
    ...EN.pdf,
    orgSubtitle: 'NEXORA AI STORE · Approse (Benim) · Auditoria de Ética e Imparcialidade',
    auditTitle: 'Relatório de Auditoria de Imparcialidade Algorítmica',
    modelCardTitle: 'Model Card — Ficha de Transparência Algorítmica',
    noticeTitle: 'Ficha de Explicação Individual',
    guideTitle: 'Guia do Usuário — Fluxo em 3 Passos',
    brochureTitle: 'Brochura Comercial — NEXORA AI STORE',
    licenseTitle: 'Modelo de Contrato de Licença / Código-Fonte',
    metricCol: 'Indicador',
    valueCol: 'Valor calculado',
    refCol: 'Referência',
    groupCol: 'Grupo',
    accuracyGlobal: 'Acurácia global'
  }
};

const DE: Translations = {
  ...EN,
  htmlTitle: 'AETHOS-Med — KI-Ethik- & Fairness-Audit',
  loadingModule: 'Modul wird geladen…',
  nav: {
    ...EN.nav,
    home: 'Start',
    data: 'Meine Daten',
    analyze: 'Analysieren',
    tools: 'Werkzeuge',
    store: 'Shop',
    exportPdf: 'PDF exportieren',
    menuOpen: 'Menü öffnen',
    menuClose: 'Menü schließen',
    toolExplain: 'Erklären & Exportieren (Schritt 3)',
    toolGemini: 'Gemini KI-Auditor',
    toolAmm: 'WMA-Handbuch (3. Aufl.)',
    toolCases: 'WMA-Fallstudien',
    toolScience: 'Wissenschaftsliteratur',
    languageLabel: 'Sprache'
  },
  stepper: {
    s1Title: 'Daten hinzufügen',
    s1Empty: 'CSV, Excel, JSON oder manuell',
    s1Filled: 'lokale Zeilen',
    s2Title: 'Bias analysieren',
    s2Empty: 'DIR, EOD, SPD, 2D-Matrix',
    s2Filled: 'Metriken berechnet',
    s3Title: 'Erklären & exportieren',
    s3Detail: 'Pro Fall, PDF, Model Card, ZIP'
  },
  home: {
    ...EN.home,
    eyebrow: '100 % echte Daten · Privater lokaler Speicher · NEXORA AI STORE',
    title: 'Prüfen Sie Ihre Algorithmen mit eigenen Daten, ohne erfundene Zahlen.',
    subtitle:
      'Importieren Sie CSV, Excel (.xlsx) oder JSON — oder geben Sie Zeilen manuell ein. AETHOS-Med berechnet Gruppenabweichungen, eine 2D-Matrix und exportiert PDF-Berichte und ZIP-Pakete lokal im Browser.',
    ctaStart: 'Mit meinen Daten starten',
    ctaEdit: 'Meine Daten bearbeiten',
    ctaAnalyze: 'Analyse ansehen',
    ctaAmm: 'WMA-Handbuch öffnen',
    workflowTitle: 'Ein einfacher 3-Schritte-Ablauf',
    storeTitle: 'Einfache Preise in FCFA — bei NEXORA AI STORE',
    storeDesc:
      'Basiszugang (10 000 FCFA), Pro-Zugang mit PDF, Leitfaden & ZIP (25 000 FCFA) oder Lizenz / Quellcode (75 000 FCFA). Keine In-App-Zahlungen: Bestellung per WhatsApp.',
    storeCta: 'Shop & Preise ansehen (FCFA)'
  },
  dataInput: {
    ...EN.dataInput,
    title: 'Eigene Daten zum Prüfen hinzufügen',
    exportCsv: 'CSV exportieren',
    nextAnalyze: 'Zur Analyse',
    tabImport: 'CSV / Excel / JSON importieren',
    tabManual: 'Manuelle Eingabe',
    guidePdf: 'PDF-Leitfaden',
    emptyCsv: 'Leere CSV-Vorlage',
    addBtn: 'Hinzufügen',
    clearAll: 'Alles löschen',
    confirm: 'Bestätigen',
    cancel: 'Abbrechen',
    yourData: 'Ihre Daten'
  },
  analyze: {
    ...EN.analyze,
    statusEquitable: 'Fair',
    statusModerate: 'Mittlerer Bias',
    statusIncomplete: '2. Gruppe hinzufügen',
    statusCritical: 'Kritischer Bias',
    auditPdf: 'Bericht PDF',
    zipBtn: 'Komplett-.ZIP',
    thresholdLabel: 'Aktiver Schwellenwert',
    v2Title: 'Echter v1 vs v2 Vergleich'
  },
  store: {
    ...EN.store,
    title: 'Shop & AETHOS-Med Zugang (in FCFA)',
    subtitle: 'Keine Zahlungen in der App. Alle Verkäufe erfolgen ausschließlich über NEXORA AI STORE oder WhatsApp.',
    buyOnStore: 'Bei NEXORA AI STORE kaufen',
    contactWhatsApp: 'Per WhatsApp bestellen',
    simpleName: 'Basiszugang',
    simpleSummary: 'Nutzung der App mit eigenen Daten.',
    proName: 'Pro-Zugang',
    proSummary: 'App + PDF + Leitfaden + komplettes ZIP.',
    licenseName: 'Lizenz / Quellcode',
    licenseSummary: 'Für Kliniken oder Weiterverkauf unter eigenem Namen.',
    guidePdf: 'Benutzerhandbuch',
    brochurePdf: 'Produktbroschüre',
    licensePdf: 'Lizenzvertrag',
    sellerStore: 'Shop',
    sellerCreator: 'Ersteller',
    sellerCountry: 'Land',
    sellerContact: 'Kontakt',
    signIn: 'Mit Google anmelden',
    signOut: 'Abmelden'
  },
  legal: {
    ...EN.legal,
    title: 'Shop-Informationen, Bedingungen & Datenschutz',
    tabMentions: 'Anbieter',
    tabCgv: 'Verkaufsbedingungen',
    tabPrivacy: 'Datenschutz',
    close: 'Schließen',
    mentionsStore: 'Shop',
    mentionsCreator: 'Ersteller',
    mentionsCountry: 'Land',
    mentionsContact: 'Kontakt'
  },
  footer: {
    ...EN.footer,
    mentions: 'Anbieter',
    cgv: 'Bedingungen',
    privacy: 'Datenschutz',
    store: 'Shop (FCFA)'
  },
  pdf: {
    ...EN.pdf,
    orgSubtitle: 'NEXORA AI STORE · Approse (Benin) · Ethik- & Fairness-Audit',
    auditTitle: 'Algorithmischer Fairness-Auditbericht',
    modelCardTitle: 'Model Card — Algorithmische Transparenz',
    noticeTitle: 'Individuelles Erklärungsblatt',
    guideTitle: 'Benutzerhandbuch — 3 Schritte',
    brochureTitle: 'Produktbroschüre — NEXORA AI STORE',
    licenseTitle: 'Lizenz- / Quellcode-Vertragsvorlage',
    metricCol: 'Kennzahl',
    valueCol: 'Berechneter Wert',
    refCol: 'Referenz',
    groupCol: 'Gruppe',
    accuracyGlobal: 'Gesamtgenauigkeit'
  }
};

const IT: Translations = {
  ...EN,
  htmlTitle: 'AETHOS-Med — Audit di Etica e Imparzialità IA',
  loadingModule: 'Caricamento modulo…',
  nav: {
    ...EN.nav,
    home: 'Home',
    data: 'I miei dati',
    analyze: 'Analizza',
    tools: 'Strumenti',
    store: 'Negozio',
    exportPdf: 'Esporta PDF',
    menuOpen: 'Apri menu',
    menuClose: 'Chiudi menu',
    toolExplain: 'Spiega ed Esporta (Fase 3)',
    toolGemini: 'Auditor IA Gemini',
    toolAmm: 'Manuale AMM (3ª Ed.)',
    toolCases: 'Casi del Manuale AMM',
    toolScience: 'Letteratura Scientifica',
    languageLabel: 'Lingua'
  },
  stepper: {
    s1Title: 'Aggiungi i dati',
    s1Empty: 'CSV, Excel, JSON o inserimento manuale',
    s1Filled: 'righe locali',
    s2Title: 'Analizza bias',
    s2Empty: 'DIR, EOD, SPD, matrice 2D',
    s2Filled: 'Metriche calcolate',
    s3Title: 'Spiega ed esporta',
    s3Detail: 'Per riga, PDF, Model Card, ZIP'
  },
  home: {
    ...EN.home,
    eyebrow: '100% dati reali · Archiviazione locale privata · NEXORA AI STORE',
    title: 'Controlla i tuoi algoritmi con i tuoi dati, senza numeri inventati.',
    subtitle:
      'Importa un file CSV, Excel (.xlsx) o JSON, oppure inserisci i dati manualmente. AETHOS-Med calcola subito le disparità tra gruppi, la matrice 2D ed esporta PDF e ZIP nel browser.',
    ctaStart: 'Inizia con i miei dati',
    ctaEdit: 'Modifica i miei dati',
    ctaAnalyze: 'Vedi analisi',
    ctaAmm: 'Consulta Manuale AMM',
    workflowTitle: 'Un percorso semplice in 3 passi',
    storeTitle: 'Prezzi semplici in FCFA — su NEXORA AI STORE',
    storeDesc:
      'Accesso semplice (10 000 FCFA), Accesso Pro con PDF, guida e ZIP (25 000 FCFA) o Licenza / codice sorgente (75 000 FCFA). Nessun pagamento in-app: ordine via WhatsApp.',
    storeCta: 'Vedi Negozio e Prezzi (FCFA)'
  },
  dataInput: {
    ...EN.dataInput,
    title: 'Aggiungi i tuoi dati da controllare',
    exportCsv: 'Esporta CSV',
    nextAnalyze: 'Vai all’analisi',
    tabImport: 'Importa CSV / Excel / JSON',
    tabManual: 'Inserimento manuale',
    guidePdf: 'Guida PDF',
    emptyCsv: 'Modello CSV vuoto',
    addBtn: 'Aggiungi',
    clearAll: 'Cancella tutto',
    confirm: 'Conferma',
    cancel: 'Annulla',
    yourData: 'I tuoi dati'
  },
  analyze: {
    ...EN.analyze,
    statusEquitable: 'Equo',
    statusModerate: 'Bias moderato',
    statusIncomplete: 'Aggiungi un 2° gruppo',
    statusCritical: 'Bias critico',
    auditPdf: 'Rapporto PDF',
    zipBtn: 'Archivio .ZIP',
    thresholdLabel: 'Soglia decisionale attiva',
    v2Title: 'Confronto reale v1 vs v2'
  },
  store: {
    ...EN.store,
    title: 'Negozio e Accessi AETHOS-Med (in FCFA)',
    subtitle: 'Nessun pagamento nell’app. Tutte le vendite avvengono esclusivamente su NEXORA AI STORE o via WhatsApp.',
    buyOnStore: 'Acquista su NEXORA AI STORE',
    contactWhatsApp: 'Ordina via WhatsApp',
    simpleName: 'Accesso semplice',
    simpleSummary: 'Utilizzo dell’app con i propri dati.',
    proName: 'Accesso Pro',
    proSummary: 'App + PDF + guida + ZIP completo.',
    licenseName: 'Licenza / codice sorgente',
    licenseSummary: 'Per una clinica o chi vuole rivendere con il proprio nome.',
    guidePdf: 'Guida utente',
    brochurePdf: 'Brochure prodotto',
    licensePdf: 'Contratto di licenza',
    sellerStore: 'Negozio',
    sellerCreator: 'Creatore',
    sellerCountry: 'Paese',
    sellerContact: 'Contatto',
    signIn: 'Accedi con Google',
    signOut: 'Esci'
  },
  legal: {
    ...EN.legal,
    title: 'Informazioni Negozio, Termini e Privacy',
    tabMentions: 'Editore',
    tabCgv: 'Termini di vendita',
    tabPrivacy: 'Privacy',
    close: 'Chiudi',
    mentionsStore: 'Negozio',
    mentionsCreator: 'Creatore',
    mentionsCountry: 'Paese',
    mentionsContact: 'Contatto'
  },
  footer: {
    ...EN.footer,
    mentions: 'Editore',
    cgv: 'Termini',
    privacy: 'Privacy',
    store: 'Negozio (FCFA)'
  },
  pdf: {
    ...EN.pdf,
    orgSubtitle: 'NEXORA AI STORE · Approse (Benin) · Audit di Etica e Imparzialità',
    auditTitle: 'Rapporto di Audit di Imparzialità Algoritmica',
    modelCardTitle: 'Model Card — Scheda di Trasparenza',
    noticeTitle: 'Scheda di Spiegazione Individuale',
    guideTitle: 'Guida Utente — 3 Passi',
    brochureTitle: 'Brochure Commerciale — NEXORA AI STORE',
    licenseTitle: 'Modello di Contratto di Licenza / Codice Sorgente',
    metricCol: 'Indicatore',
    valueCol: 'Valore calcolato',
    refCol: 'Riferimento',
    groupCol: 'Gruppo',
    accuracyGlobal: 'Accuratezza globale'
  }
};

const AR: Translations = {
  ...EN,
  htmlTitle: 'AETHOS-Med — تدقيق أخلاقيات وعدالة الخوارزميات',
  loadingModule: 'جاري تحميل الوحدة…',
  nav: {
    home: 'الرئيسية',
    data: 'بياناتي',
    analyze: 'تحليل',
    tools: 'الأدوات',
    store: 'المتجر',
    admin: 'الإدارة',
    exportPdf: 'تصدير PDF',
    menuOpen: 'فتح القائمة',
    menuClose: 'إغلاق القائمة',
    toolExplain: 'الشرح والتصدير (الخطوة 3)',
    toolExplainDesc: 'الموقع الإحصائي لكل سجل وتقارير Model Card',
    toolGemini: 'مدقق الذكاء الاصطناعي Gemini',
    toolGeminiDesc: 'تحليل أخلاقي لخوارزميتك الحقيقية',
    toolAmm: 'دليل AMM (الطبعة 3)',
    toolAmmDesc: '4 ركائز و6 خطوات وقائمة تحقق أخلاقية',
    toolCases: 'حالات دليل AMM',
    toolCasesDesc: 'حالات تعليمية من الدليل الرسمي',
    toolScience: 'الأبحاث العلمية',
    toolScienceDesc: 'بحث مباشر في Europe PMC وPubMed',
    languageLabel: 'اللغة'
  },
  stepper: {
    s1Title: 'إضافة بياناتي',
    s1Empty: 'CSV أو Excel أو JSON أو إدخال يدوي',
    s1Filled: 'صفوف محفوظة محلياً',
    s2Title: 'تحليل التحيز',
    s2Empty: 'DIR وEOD وSPD ومصفوفة ثنائية',
    s2Filled: 'تم حساب المؤشرات',
    s3Title: 'الشرح والتصدير',
    s3Detail: 'لكل سجل وPDF وZIP'
  },
  home: {
    ...EN.home,
    eyebrow: 'بيانات حقيقية 100% · تخزين محلي خاص · NEXORA AI STORE',
    title: 'افحص خوارزمياتك باستخدام بياناتك الخاصة دون أرقام مختلقة.',
    subtitle:
      'استورد ملف CSV أو Excel (.xlsx) أو JSON أو أدخل الصفوف يدوياً. يحسب AETHOS-Med الفروقات بين المجموعات ويصدر تقارير PDF وحزم ZIP محلياً داخل متصفحك.',
    ctaStart: 'ابدأ ببياناتي',
    ctaEdit: 'تعديل بياناتي',
    ctaAnalyze: 'عرض التحليل',
    ctaAmm: 'عرض دليل AMM',
    activeSession: 'الجلسة النشطة',
    rowsLabel: 'صفوف',
    workflowTitle: 'مسار بسيط من 3 خطوات',
    workflowSubtitle: 'دون إعداد تقني، ودون إرسال أي بيانات إلى خادم خارجي.',
    step1Title: 'إضافة بياناتي',
    step1Desc: 'استورد CSV أو Excel أو JSON أو أدخل البيانات يدوياً مع حفظ تلقائي محلي.',
    step1Cta: 'فتح الخطوة 1',
    step2Title: 'تحليل التحيز',
    step2Desc: 'احسب DIR وEOD وSPD وAOD ومصفوفات الالتباس والمقارنة بين النسختين v1 وv2.',
    step2Cta: 'فتح الخطوة 2',
    step3Title: 'الشرح والتصدير',
    step3Desc: 'افحص كل سجل حقيقي وصدّر تقرير PDF أو Model Card أو حزمة ZIP كاملة.',
    step3Cta: 'فتح الخطوة 3',
    storeEyebrow: 'المتجر الحصري: NEXORA AI STORE · Approse (بنين)',
    storeTitle: 'أسعار بسيطة بعملة FCFA — في متجر NEXORA AI STORE',
    storeDesc:
      'وصول بسيط (10 000 FCFA)، وصول Pro مع PDF والدليل وحزمة ZIP (25 000 FCFA)، أو ترخيص / الكود المصدري (75 000 FCFA). لا يوجد دفع داخل التطبيق: الطلب عبر واتساب.',
    storeCta: 'عرض المتجر والأسعار (FCFA)'
  },
  dataInput: {
    ...EN.dataInput,
    title: 'أضف بياناتك الخاصة للفحص',
    exportCsv: 'تصدير CSV',
    nextAnalyze: 'الانتقال إلى التحليل',
    tabImport: 'استيراد CSV / Excel / JSON',
    tabManual: 'إدخال يدوي',
    guidePdf: 'دليل PDF',
    emptyCsv: 'نموذج CSV فارغ',
    addBtn: 'إضافة',
    clearAll: 'مسح الكل',
    confirm: 'تأكيد',
    cancel: 'إلغاء',
    yourData: 'بياناتك'
  },
  analyze: {
    ...EN.analyze,
    emptyTitle: 'لا توجد بيانات للتحليل حالياً',
    emptyCta: 'اذهب إلى الخطوة 1: إضافة بياناتي',
    statusEquitable: 'عادل',
    statusModerate: 'تحيز متوسط',
    statusIncomplete: 'أضف مجموعة ثانية',
    statusCritical: 'تحيز حرج',
    auditPdf: 'تقرير PDF',
    zipBtn: 'حزمة .ZIP',
    thresholdLabel: 'عتبة القرار النشطة',
    v2Title: 'مقارنة حقيقية v1 مقابل v2'
  },
  explain: {
    ...EN.explain,
    title: 'شرح سجل وتصدير التقارير',
    noticePdf: 'إشعار فردي PDF',
    scoreObserved: 'الدرجة المرصودة',
    distThreshold: 'المسافة عن العتبة',
    deltaGroup: 'الفرق / المجموعة',
    percentile: 'النسبة المئوية'
  },
  modal: {
    ...EN.modal,
    title: 'تصدير التقرير وModel Card',
    print: 'طباعة',
    close: 'إغلاق',
    reportTitle: 'تقرير تدقيق عدالة الخوارزمية'
  },
  store: {
    ...EN.store,
    title: 'المتجر وخطط AETHOS-Med (بعملة FCFA)',
    subtitle: 'لا يوجد دفع داخل التطبيق. تتم جميع المبيعات حصرياً في متجر NEXORA AI STORE أو عبر واتساب.',
    buyOnStore: 'الشراء من NEXORA AI STORE',
    contactWhatsApp: 'الطلب عبر واتساب',
    simpleName: 'وصول بسيط',
    simpleSummary: 'يستخدم الشخص التطبيق ببياناته الخاصة.',
    proName: 'وصول Pro',
    proSummary: 'التطبيق + تقارير PDF + الدليل + حزمة ZIP كاملة.',
    licenseName: 'الترخيص / الكود المصدري',
    licenseSummary: 'لعيادة أو لمن يرغب بإعادة البيع باسمه الخاص.',
    guidePdf: 'دليل المستخدم',
    brochurePdf: 'كتيب المنتج',
    licensePdf: 'عقد الترخيص',
    sellerStore: 'المتجر',
    sellerCreator: 'المنشئ',
    sellerCountry: 'البلد',
    sellerContact: 'التواصل',
    signIn: 'تسجيل الدخول عبر Google',
    signOut: 'تسجيل الخروج'
  },
  legal: {
    ...EN.legal,
    title: 'معلومات المتجر والشروط والخصوصية',
    tabMentions: 'الناشر',
    tabCgv: 'شروط البيع',
    tabPrivacy: 'الخصوصية',
    close: 'إغلاق',
    mentionsStore: 'المتجر',
    mentionsCreator: 'المنشئ',
    mentionsCountry: 'البلد',
    mentionsContact: 'التواصل',
    cgvS1: '1. العروض والأسعار (بعملة FCFA)',
    cgvS1Body: 'وصول بسيط: 10 000 FCFA. وصول Pro: 25 000 FCFA (التطبيق + PDF + الدليل + ZIP كامل). الترخيص / الكود المصدري: 75 000 FCFA.',
    cgvS2: '2. قناة البيع الحصرية',
    cgvS2Body: 'لا يتم أي دفع داخل التطبيق. تتم جميع الطلبات حصرياً عبر متجر NEXORA AI STORE أو واتساب.'
  },
  footer: {
    ...EN.footer,
    subtitle: 'AETHOS-Med — تدقيق أخلاقيات وعدالة الخوارزميات',
    subline: 'بيانات محلية 100% · NEXORA AI STORE (Approse، بنين)',
    mentions: 'الناشر',
    cgv: 'الشروط',
    privacy: 'الخصوصية',
    store: 'المتجر (FCFA)'
  },
  pdf: {
    ...EN.pdf,
    orgSubtitle: 'NEXORA AI STORE · Approse (بنين) · تدقيق الأخلاقيات والعدالة',
    auditTitle: 'تقرير تدقيق عدالة الخوارزمية',
    modelCardTitle: 'بطاقة النموذج — الشفافية الخوارزمية',
    noticeTitle: 'بطاقة الشرح الفردي',
    guideTitle: 'دليل المستخدم — 3 خطوات',
    brochureTitle: 'الكتيب التجاري — NEXORA AI STORE',
    licenseTitle: 'نموذج عقد الترخيص / الكود المصدري',
    metricCol: 'المؤشر',
    valueCol: 'القيمة المحسوبة',
    refCol: 'المرجع',
    groupCol: 'المجموعة',
    accuracyGlobal: 'الدقة الإجمالية'
  }
};

const ZH: Translations = {
  ...EN,
  htmlTitle: 'AETHOS-Med — 算法伦理与公平性审计',
  loadingModule: '正在加载模块…',
  nav: {
    home: '首页',
    data: '我的数据',
    analyze: '分析',
    tools: '工具',
    store: '商店',
    admin: '管理',
    exportPdf: '导出 PDF',
    menuOpen: '打开菜单',
    menuClose: '关闭菜单',
    toolExplain: '解释与导出（第 3 步）',
    toolExplainDesc: '单条记录统计位置、说明书与 Model Card',
    toolGemini: 'Gemini AI 审计',
    toolGeminiDesc: '对真实算法描述进行伦理评估',
    toolAmm: 'WMA 伦理手册（第 3 版）',
    toolAmmDesc: '4 大支柱、6 个步骤与检查清单',
    toolCases: 'WMA 手册案例',
    toolCasesDesc: '来自官方手册的教学案例',
    toolScience: '科学文献',
    toolScienceDesc: '实时检索 Europe PMC 和 PubMed',
    languageLabel: '语言'
  },
  stepper: {
    s1Title: '添加我的数据',
    s1Empty: 'CSV、Excel、JSON 或手动输入',
    s1Filled: '行本地数据',
    s2Title: '分析偏差',
    s2Empty: 'DIR、EOD、SPD、二维矩阵',
    s2Filled: '指标已计算',
    s3Title: '解释与导出',
    s3Detail: '单条记录、PDF、Model Card、ZIP'
  },
  home: {
    ...EN.home,
    eyebrow: '100% 真实数据 · 本地隐私存储 · NEXORA AI STORE',
    title: '使用您自己的数据审计算法，绝无虚构数值。',
    subtitle:
      '导入 CSV、Excel (.xlsx) 或 JSON 文件，或手动录入数据。AETHOS-Med 立即计算群体差异、二维交叉矩阵，并在浏览器本地导出多语言 PDF 与 ZIP 报告。',
    ctaStart: '开始导入我的数据',
    ctaEdit: '编辑我的数据',
    ctaAnalyze: '查看分析结果',
    ctaAmm: '查看 WMA 手册',
    activeSession: '当前会话',
    rowsLabel: '行',
    workflowTitle: '简单 3 步流程',
    workflowSubtitle: '无需技术配置，任何数据都不会上传到外部服务器。',
    step1Title: '添加我的数据',
    step1Cta: '打开第 1 步',
    step2Title: '分析偏差',
    step2Cta: '打开第 2 步',
    step3Title: '解释与导出',
    step3Cta: '打开第 3 步',
    storeEyebrow: '独家商店：NEXORA AI STORE · Approse（贝宁）',
    storeTitle: 'FCFA 透明定价 — 仅在 NEXORA AI STORE 发售',
    storeDesc:
      '基础版（10 000 FCFA）、专业版含 PDF、指南与完整 ZIP（25 000 FCFA）、授权/源码版（75 000 FCFA）。应用内无支付，请通过 WhatsApp 下单。',
    storeCta: '查看商店与价格 (FCFA)'
  },
  dataInput: {
    ...EN.dataInput,
    title: '添加您自己的待审计数据',
    exportCsv: '导出 CSV',
    nextAnalyze: '前往分析',
    tabImport: '导入 CSV / Excel / JSON',
    tabManual: '手动录入',
    guidePdf: 'PDF 指南',
    emptyCsv: '空白 CSV 模板',
    addBtn: '添加',
    clearAll: '清空全部',
    confirm: '确认',
    cancel: '取消',
    yourData: '您的数据'
  },
  analyze: {
    ...EN.analyze,
    emptyTitle: '暂无可分析的数据',
    emptyCta: '前往第 1 步：添加我的数据',
    statusEquitable: '公平',
    statusModerate: '中度偏差',
    statusIncomplete: '请添加第 2 个分组',
    statusCritical: '严重偏差',
    auditPdf: '审计 PDF',
    zipBtn: '完整 .ZIP',
    thresholdLabel: '当前决策阈值',
    v2Title: '真实 v1 与 v2 对比'
  },
  explain: {
    ...EN.explain,
    title: '解释单条记录并导出报告',
    noticePdf: '个人说明 PDF',
    scoreObserved: '观测得分',
    distThreshold: '距阈值差值',
    deltaGroup: '相对组均值差',
    percentile: '百分位排名'
  },
  modal: {
    ...EN.modal,
    title: '导出报告与 Model Card',
    print: '打印',
    close: '关闭',
    reportTitle: '算法公平性审计报告'
  },
  store: {
    ...EN.store,
    title: '商店与 AETHOS-Med 授权（FCFA）',
    subtitle: '应用内不收款。所有销售仅通过 NEXORA AI STORE 商店或 WhatsApp 进行。',
    buyOnStore: '前往 NEXORA AI STORE 购买',
    contactWhatsApp: '通过 WhatsApp 订购',
    simpleName: '基础访问',
    simpleSummary: '用户使用自己的数据运行应用。',
    proName: '专业版 Pro',
    proSummary: '应用 + PDF 报告 + 使用指南 + 完整 ZIP 包。',
    licenseName: '授权 / 源代码',
    licenseSummary: '适合诊所或以自有品牌转售。',
    guidePdf: '用户指南',
    brochurePdf: '产品手册',
    licensePdf: '授权合同',
    sellerStore: '商店',
    sellerCreator: '作者',
    sellerCountry: '国家',
    sellerContact: '联系方式',
    signIn: '使用 Google 登录',
    signOut: '退出登录'
  },
  legal: {
    ...EN.legal,
    title: '商店信息、销售条款与隐私',
    tabMentions: '发布者',
    tabCgv: '销售条款',
    tabPrivacy: '隐私说明',
    close: '关闭',
    mentionsStore: '商店',
    mentionsCreator: '作者',
    mentionsCountry: '国家',
    mentionsContact: '联系方式',
    cgvS1: '1. 方案与价格（FCFA）',
    cgvS1Body: '基础访问：10 000 FCFA。专业版 Pro：25 000 FCFA（应用 + PDF + 指南 + 完整 ZIP）。授权 / 源代码：75 000 FCFA。',
    cgvS2: '2. 独家销售渠道',
    cgvS2Body: '应用内不进行任何支付。所有订单仅在 NEXORA AI STORE 或通过 WhatsApp 完成。'
  },
  footer: {
    ...EN.footer,
    subtitle: 'AETHOS-Med — 算法伦理与公平性审计',
    subline: '100% 本地数据 · NEXORA AI STORE（Approse，贝宁）',
    mentions: '发布者',
    cgv: '条款',
    privacy: '隐私',
    store: '商店 (FCFA)'
  },
  pdf: {
    ...EN.pdf,
    orgSubtitle: 'NEXORA AI STORE · Approse（贝宁）· 伦理与公平性审计',
    auditTitle: '算法公平性审计报告',
    modelCardTitle: '模型卡片 — 算法透明度说明',
    noticeTitle: '个人结果解释单',
    guideTitle: '用户指南 — 3 步流程',
    brochureTitle: '产品宣传册 — NEXORA AI STORE',
    licenseTitle: '授权 / 源代码合同模板',
    metricCol: '指标',
    valueCol: '计算值',
    refCol: '参考范围',
    groupCol: '分组',
    accuracyGlobal: '总体准确率'
  }
};

export const TRANSLATIONS: Record<LanguageCode, Translations> = {
  fr: FR,
  en: EN,
  es: ES,
  pt: PT,
  ar: AR,
  de: DE,
  it: IT,
  zh: ZH
};
