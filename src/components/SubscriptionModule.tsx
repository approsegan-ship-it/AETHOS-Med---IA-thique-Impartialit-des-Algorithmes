import React, { useEffect, useState, useRef } from 'react';
import {
  collection,
  query,
  where,
  onSnapshot,
  addDoc,
  deleteDoc,
  doc,
  serverTimestamp
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { useAuth, PlanTier } from '../contexts/AuthContext';
import {
  SAAS_PLANS,
  WHITE_LABEL_OFFER,
  COMMERCIAL_FAQ,
  COMMERCIAL_SELLER_INFO,
  EXTERNAL_STORE_CONFIG,
  safeExternalUrl
} from '../config/commercialConfig';
import { LegalTab } from './LegalModal';
import {
  downloadCommercialBrochurePdf,
  downloadLicenseTemplatePdf,
  downloadUserGuidePdf
} from '../utils/pdfGenerator';
import {
  CheckCircle2,
  CreditCard,
  ShieldCheck,
  Sparkles,
  LogIn,
  LogOut,
  Building2,
  Clock,
  Trash2,
  Send,
  Briefcase,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Scale,
  ArrowRight,
  FileDown
} from 'lucide-react';

interface UpgradeRequestDoc {
  id: string;
  ownerId: string;
  ownerEmail: string;
  organization: string;
  requestedPlan: 'pro' | 'enterprise';
  justification: string;
  status: 'pending' | 'approved' | 'rejected';
  reviewedBy: string;
  createdAt?: any;
}

interface AuditLogDoc {
  id: string;
  auditType: string;
  modelName: string;
  summaryScore: number;
  status: string;
  threshold: number;
  summaryText: string;
  createdAt?: any;
}

export type CommercialInquiryType =
  | 'saas-pro'
  | 'saas-enterprise'
  | 'white-label'
  | 'site-acquisition'
  | 'demo';

interface CommercialInquiryDoc {
  id: string;
  ownerId: string;
  ownerEmail: string;
  fullName: string;
  organization: string;
  inquiryType: CommercialInquiryType;
  budgetOrPlan: string;
  message: string;
  status: 'new' | 'contacted' | 'qualified' | 'closed';
  adminNotes: string;
  createdAt?: any;
}

interface BillingStatusResponse {
  stripeConfigured: boolean;
  currency: string;
  configuredPlans: string[];
}

interface SubscriptionModuleProps {
  onOpenLegal?: (tab: LegalTab) => void;
}

const INQUIRY_TYPE_LABELS: Record<CommercialInquiryType, string> = {
  'saas-pro': 'Souscription SaaS Pro Gouvernance',
  'saas-enterprise': 'Licence Établissement / CHU',
  'white-label': 'Licence Marque Blanche (Déploiement Dédié)',
  'site-acquisition': 'Offre d\'Acquisition Complète du Site',
  demo: 'Demande de Démonstration / Devis B2B'
};

export const SubscriptionModule: React.FC<SubscriptionModuleProps> = ({ onOpenLegal }) => {
  const { user, profile, loading, authError, signInWithGoogle, signOutUser, updateOrganization, getIdToken } =
    useAuth();

  const inquiryFormRef = useRef<HTMLFormElement | null>(null);

  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annual'>('annual');
  const [billingStatus, setBillingStatus] = useState<BillingStatusResponse | null>(null);
  const [checkoutLoadingKey, setCheckoutLoadingKey] = useState<string | null>(null);
  const [checkoutUrl, setCheckoutUrl] = useState<string | null>(null);
  const [checkoutNotice, setCheckoutNotice] = useState<string | null>(null);

  const [orgInput, setOrgInput] = useState<string>('');
  const [orgSaved, setOrgSaved] = useState<boolean>(false);

  // Upgrade Request State
  const [requestedPlan, setRequestedPlan] = useState<'pro' | 'enterprise'>('pro');
  const [reqOrg, setReqOrg] = useState<string>('');
  const [justification, setJustification] = useState<string>('');
  const [submittingReq, setSubmittingReq] = useState<boolean>(false);
  const [reqMessage, setReqMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Commercial / Acquisition Inquiry State
  const [inquiryType, setInquiryType] = useState<CommercialInquiryType>('site-acquisition');
  const [inqFullName, setInqFullName] = useState<string>('');
  const [inqOrg, setInqOrg] = useState<string>('');
  const [inqBudget, setInqBudget] = useState<string>('Licence Source / Cession complète');
  const [inqMessage, setInqMessage] = useState<string>('');
  const [submittingInq, setSubmittingInq] = useState<boolean>(false);
  const [inqFeedback, setInqFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const [myRequests, setMyRequests] = useState<UpgradeRequestDoc[]>([]);
  const [myAudits, setMyAudits] = useState<AuditLogDoc[]>([]);
  const [myInquiries, setMyInquiries] = useState<CommercialInquiryDoc[]>([]);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  // Detect return from Stripe Checkout if query param is present
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const checkoutState = params.get('checkout');
    if (checkoutState === 'success') {
      setCheckoutNotice(
        'Paiement Stripe enregistré. Votre abonnement ou licence sera activé après vérification administrative.'
      );
    } else if (checkoutState === 'cancelled') {
      setCheckoutNotice('Paiement Stripe annulé. Vous pouvez réessayer ou soumettre une demande de devis B2B.');
    }
  }, []);

  // Fetch real server billing configuration
  useEffect(() => {
    let active = true;
    fetch('/api/billing/status')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data) setBillingStatus(data);
      })
      .catch(() => {
        // Non-blocking: Stripe simply remains marked unconfigured
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (profile?.organization) {
      setOrgInput(profile.organization);
      if (!reqOrg) setReqOrg(profile.organization);
      if (!inqOrg) setInqOrg(profile.organization);
    }
    if (profile?.displayName && !inqFullName) {
      setInqFullName(profile.displayName);
    }
  }, [profile?.organization, profile?.displayName]);

  useEffect(() => {
    if (!user) {
      setMyRequests([]);
      setMyAudits([]);
      setMyInquiries([]);
      return;
    }

    const reqQuery = query(collection(db, 'upgradeRequests'), where('ownerId', '==', user.uid));
    const unsubReqs = onSnapshot(
      reqQuery,
      (snap) => {
        const list: UpgradeRequestDoc[] = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<UpgradeRequestDoc, 'id'>)
        }));
        setMyRequests(list);
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'upgradeRequests')
    );

    const auditQuery = query(collection(db, 'auditLogs'), where('ownerId', '==', user.uid));
    const unsubAudits = onSnapshot(
      auditQuery,
      (snap) => {
        const list: AuditLogDoc[] = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<AuditLogDoc, 'id'>)
        }));
        setMyAudits(list);
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'auditLogs')
    );

    const inqQuery = query(collection(db, 'commercialInquiries'), where('ownerId', '==', user.uid));
    const unsubInqs = onSnapshot(
      inqQuery,
      (snap) => {
        const list: CommercialInquiryDoc[] = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<CommercialInquiryDoc, 'id'>)
        }));
        setMyInquiries(list);
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'commercialInquiries')
    );

    return () => {
      unsubReqs();
      unsubAudits();
      unsubInqs();
    };
  }, [user?.uid]);

  const scrollToInquiry = (type: CommercialInquiryType, budgetLabel: string) => {
    setInquiryType(type);
    setInqBudget(budgetLabel);
    setInqFeedback(null);
    inquiryFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const handleStartStripeCheckout = async (planKey: string) => {
    setCheckoutNotice(null);
    setCheckoutUrl(null);
    if (!user) {
      await signInWithGoogle();
      return;
    }

    setCheckoutLoadingKey(planKey);
    try {
      const token = await getIdToken();
      const res = await fetch('/api/billing/create-checkout-session', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({ planKey })
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setCheckoutNotice(
          data.message ||
            'Paiement Stripe indisponible sur cet environnement. Utilisez le formulaire commercial B2B ci-dessous.'
        );
        return;
      }

      if (data.url) {
        setCheckoutUrl(data.url);
        setCheckoutNotice(
          'Session Stripe Checkout créée. Cliquez sur le lien ci-dessous pour finaliser le paiement sécurisé.'
        );
      }
    } catch {
      setCheckoutNotice('Erreur réseau lors de la création de la session Stripe.');
    } finally {
      setCheckoutLoadingKey(null);
    }
  };

  const handleSaveOrg = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateOrganization(orgInput);
    setOrgSaved(true);
    setTimeout(() => setOrgSaved(false), 2500);
  };

  const handleSubmitUpgrade = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setReqMessage(null);

    const cleanOrg = reqOrg.trim().slice(0, 160);
    const cleanJust = justification.trim().slice(0, 1000);

    if (cleanOrg.length < 2) {
      setReqMessage({ type: 'err', text: 'Veuillez indiquer le nom de votre établissement (min. 2 caractères).' });
      return;
    }
    if (cleanJust.length < 10) {
      setReqMessage({
        type: 'err',
        text: 'Veuillez préciser votre cas d\'usage clinique ou institutionnel (min. 10 caractères).'
      });
      return;
    }

    setSubmittingReq(true);
    try {
      await addDoc(collection(db, 'upgradeRequests'), {
        ownerId: user.uid,
        ownerEmail: (user.email || 'user@aethos-med.org').slice(0, 254),
        organization: cleanOrg,
        requestedPlan,
        justification: cleanJust,
        status: 'pending',
        reviewedBy: '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      setJustification('');
      setReqMessage({
        type: 'ok',
        text: 'Demande d\'activation enregistrée. Un administrateur AETHOS-Med l\'examinera depuis la console d\'administration.'
      });
    } catch (err: any) {
      setReqMessage({ type: 'err', text: err?.message || 'Erreur lors de l\'envoi de la demande.' });
    } finally {
      setSubmittingReq(false);
    }
  };

  const handleSubmitInquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    setInqFeedback(null);

    if (!user) {
      await signInWithGoogle();
      return;
    }

    const cleanName = inqFullName.trim().slice(0, 120);
    const cleanOrg = inqOrg.trim().slice(0, 160);
    const cleanBudget = inqBudget.trim().slice(0, 100) || INQUIRY_TYPE_LABELS[inquiryType];
    const cleanMsg = inqMessage.trim().slice(0, 2000);

    if (cleanName.length < 2) {
      setInqFeedback({ type: 'err', text: 'Indiquez votre nom et prénom (min. 2 caractères).' });
      return;
    }
    if (cleanOrg.length < 2) {
      setInqFeedback({ type: 'err', text: 'Indiquez votre société, CHU ou organisme (min. 2 caractères).' });
      return;
    }
    if (cleanMsg.length < 10) {
      setInqFeedback({
        type: 'err',
        text: 'Précisez votre besoin ou proposition commerciale (min. 10 caractères).'
      });
      return;
    }

    setSubmittingInq(true);
    try {
      await addDoc(collection(db, 'commercialInquiries'), {
        ownerId: user.uid,
        ownerEmail: (user.email || 'user@aethos-med.org').slice(0, 254),
        fullName: cleanName,
        organization: cleanOrg,
        inquiryType,
        budgetOrPlan: cleanBudget,
        message: cleanMsg,
        status: 'new',
        adminNotes: '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      setInqMessage('');
      setInqFeedback({
        type: 'ok',
        text: 'Votre demande commerciale a été enregistrée et transmise à la console d\'administration.'
      });
    } catch (err: any) {
      setInqFeedback({
        type: 'err',
        text: err?.message || 'Impossible d\'enregistrer la demande commerciale.'
      });
    } finally {
      setSubmittingInq(false);
    }
  };

  const handleDeleteAudit = async (auditId: string) => {
    try {
      await deleteDoc(doc(db, 'auditLogs', auditId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `auditLogs/${auditId}`);
    }
  };

  return (
    <div className="space-y-8">
      {/* Executive Commercial Proposition & Account Bar */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span>Commercialisation SaaS B2B</span>
              <span aria-hidden="true">·</span>
              <span>Licences Marque Blanche</span>
              <span aria-hidden="true">·</span>
              <span>Cession d'Actif Clé en Main</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight text-balance">
              Souscrivez à AETHOS-Med ou acquérez la plateforme complète
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Commercialisez l'observatoire d'impartialité clinique par abonnements mensuels/annuels pour comités d'éthique et éditeurs d'IA médicale, ou proposez l'acquisition complète de la plateforme prête à déployer.
            </p>
          </div>

          <div className="shrink-0">
            {loading ? (
              <span className="text-xs font-mono text-slate-500">Vérification de session...</span>
            ) : user ? (
              <div className="flex items-center gap-3 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5">
                <div>
                  <div className="text-xs font-bold text-slate-900">{profile?.displayName || user.email}</div>
                  <div className="text-[11px] font-mono text-slate-500">
                    {user.email} · Forfait : <strong className="text-blue-700 uppercase">{profile?.plan || 'free'}</strong>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={signOutUser}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-300 bg-white hover:bg-slate-100 text-slate-800 whitespace-nowrap shrink-0"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Déconnexion
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={signInWithGoogle}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white transition-colors whitespace-nowrap shrink-0"
              >
                <LogIn className="w-4 h-4" />
                Se connecter avec Google
              </button>
            )}
          </div>
        </div>

        {/* Commercial Readiness Indicators (Verifiable Technical Facts) */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-4 border-t border-slate-100 text-xs">
          <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
            <span className="text-[11px] text-slate-500 block">Actif Technique</span>
            <strong className="text-slate-900">CSV + Manuel · Zéro donnée fictive</strong>
          </div>
          <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
            <span className="text-[11px] text-slate-500 block">Confidentialité RGPD</span>
            <strong className="text-slate-900">100 % local navigateur</strong>
          </div>
          <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
            <span className="text-[11px] text-slate-500 block">Encaissement (0 € frais fixes)</span>
            <strong className={billingStatus?.stripeConfigured || safeExternalUrl(EXTERNAL_STORE_CONFIG.proUrl) ? 'text-emerald-700' : 'text-slate-900'}>
              {safeExternalUrl(EXTERNAL_STORE_CONFIG.proUrl)
                ? `${EXTERNAL_STORE_CONFIG.storePlatformLabel} actif`
                : billingStatus?.stripeConfigured
                ? 'Stripe Checkout Actif'
                : 'Boutique externe / Devis B2B'}
            </strong>
          </div>
          <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
            <span className="text-[11px] text-slate-500 block">Conformité Légale</span>
            {onOpenLegal ? (
              <button
                type="button"
                onClick={() => onOpenLegal('cgv')}
                className="font-semibold text-blue-700 hover:underline text-left"
              >
                CGV, Mentions &amp; RGPD inclus
              </button>
            ) : (
              <strong className="text-slate-900">CGV, Mentions &amp; RGPD inclus</strong>
            )}
          </div>
        </div>
      </div>

      {authError && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800">{authError}</div>
      )}

      {checkoutNotice && (
        <div className="p-4 bg-blue-50 border border-blue-200 rounded-xl text-xs text-blue-950 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <span>{checkoutNotice}</span>
          {checkoutUrl && (
            <a
              href={checkoutUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white font-semibold shrink-0 whitespace-nowrap"
            >
              <span>Ouvrir Stripe Checkout</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
        </div>
      )}

      {/* Billing Cycle Selector */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-slate-900">Grille Tarifaire SaaS &amp; Licences</h2>
          <p className="text-xs text-slate-500">
            Tarifs HT indicatifs · Facturation mensuelle flexible ou engagement annuel (-20 %).
          </p>
        </div>

        <div className="inline-flex items-center p-1 bg-slate-100 rounded-lg border border-slate-200 self-start">
          <button
            type="button"
            onClick={() => setBillingCycle('monthly')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
              billingCycle === 'monthly' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Facturation Mensuelle
          </button>
          <button
            type="button"
            onClick={() => setBillingCycle('annual')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
              billingCycle === 'annual' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Annuel (-20 %)
          </button>
        </div>
      </div>

      {/* 3 SaaS Plans Matrix */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {SAAS_PLANS.map((plan) => {
          const isCurrent = profile?.plan === plan.id;
          const activePrice =
            billingCycle === 'annual' ? plan.annualMonthlyPriceEur : plan.monthlyPriceEur;
          const stripeKey =
            billingCycle === 'annual' ? plan.stripeAnnualKey : plan.stripeMonthlyKey;
          const canPayStripe = Boolean(
            stripeKey &&
              billingStatus?.stripeConfigured &&
              billingStatus.configuredPlans.includes(stripeKey)
          );

          return (
            <div
              key={plan.id}
              className={`bg-white p-5 rounded-xl border flex flex-col justify-between space-y-5 ${
                isCurrent
                  ? 'border-blue-700 ring-1 ring-blue-700/20'
                  : plan.badge
                  ? 'border-slate-900'
                  : 'border-slate-200'
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between text-[11px] font-mono text-slate-500">
                  <span className="uppercase">{plan.id}</span>
                  {isCurrent ? (
                    <span className="font-bold text-blue-700">Forfait Actif</span>
                  ) : plan.badge ? (
                    <span className="font-semibold text-slate-900">{plan.badge}</span>
                  ) : null}
                </div>

                <div>
                  <h3 className="text-base font-bold text-slate-900">{plan.name}</h3>
                  <p className="text-xs text-slate-500 mt-0.5">{plan.audience}</p>
                </div>

                <div className="pt-1 pb-3 border-b border-slate-100">
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-2xl font-extrabold font-mono tabular-nums text-slate-900">
                      {activePrice === 0 ? '0 €' : `${activePrice} €`}
                    </span>
                    <span className="text-xs text-slate-500">
                      {activePrice === 0
                        ? '/ mois'
                        : billingCycle === 'annual'
                        ? 'HT / mois (facturé à l\'année)'
                        : 'HT / mois'}
                    </span>
                  </div>
                  <div className="text-xs font-semibold text-blue-700 mt-1">{plan.quotaLabel}</div>
                </div>

                <ul className="space-y-2 text-xs text-slate-700">
                  {plan.features.map((feat, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {plan.id !== 'free' ? (
                <div className="space-y-2 pt-2">
                  {(() => {
                    const externalPlanUrl = safeExternalUrl(
                      plan.id === 'pro' ? EXTERNAL_STORE_CONFIG.proUrl : EXTERNAL_STORE_CONFIG.enterpriseUrl
                    );
                    if (!externalPlanUrl) return null;
                    return (
                      <a
                        href={externalPlanUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full py-2 px-3 rounded-lg text-xs font-semibold bg-emerald-700 hover:bg-emerald-800 text-white inline-flex items-center justify-center gap-1.5 transition-colors"
                      >
                        <span>Acheter sur {EXTERNAL_STORE_CONFIG.storePlatformLabel}</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    );
                  })()}

                  {canPayStripe && stripeKey && (
                    <button
                      type="button"
                      disabled={isCurrent || checkoutLoadingKey === stripeKey}
                      onClick={() => handleStartStripeCheckout(stripeKey)}
                      className="w-full py-2 px-3 rounded-lg text-xs font-semibold bg-blue-700 hover:bg-blue-800 text-white disabled:opacity-50 transition-colors"
                    >
                      {checkoutLoadingKey === stripeKey
                        ? 'Ouverture Stripe...'
                        : isCurrent
                        ? 'Forfait déjà actif'
                        : 'Payer en ligne (Stripe)'}
                    </button>
                  )}

                  <button
                    type="button"
                    disabled={isCurrent}
                    onClick={() => {
                      setRequestedPlan(plan.id as 'pro' | 'enterprise');
                      scrollToInquiry(
                        plan.id === 'pro' ? 'saas-pro' : 'saas-enterprise',
                        `${plan.name} — ${activePrice} € HT/mois (${billingCycle === 'annual' ? 'Annuel' : 'Mensuel'})`
                      );
                    }}
                    className={`w-full py-2 px-3 rounded-lg text-xs font-semibold transition-colors disabled:opacity-50 ${
                      canPayStripe ||
                      safeExternalUrl(
                        plan.id === 'pro' ? EXTERNAL_STORE_CONFIG.proUrl : EXTERNAL_STORE_CONFIG.enterpriseUrl
                      )
                        ? 'border border-slate-300 bg-white hover:bg-slate-50 text-slate-800'
                        : 'bg-slate-900 hover:bg-slate-800 text-white'
                    }`}
                  >
                    {isCurrent
                      ? 'Forfait déjà actif'
                      : canPayStripe ||
                        safeExternalUrl(
                          plan.id === 'pro' ? EXTERNAL_STORE_CONFIG.proUrl : EXTERNAL_STORE_CONFIG.enterpriseUrl
                        )
                      ? 'Demander un devis / bon de commande'
                      : `Souscrire / Demander ${plan.name}`}
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => !user && signInWithGoogle()}
                  disabled={Boolean(user)}
                  className="w-full py-2 px-3 rounded-lg text-xs font-semibold border border-slate-200 bg-slate-50 text-slate-700 disabled:opacity-70"
                >
                  {user ? 'Compte Découverte actif' : 'Créer un compte gratuit'}
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* Turnkey Site Acquisition & White-Label Asset Card */}
      <div className="bg-slate-900 text-white p-6 rounded-xl border border-slate-800">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          <div className="lg:col-span-2 space-y-3">
            <div className="flex items-center gap-2 text-xs font-mono text-blue-300">
              <Briefcase className="w-4 h-4" />
              <span>Cession d'Actif Numérique &amp; Marque Blanche</span>
            </div>
            <h2 className="text-xl font-bold text-white text-balance">{WHITE_LABEL_OFFER.title}</h2>
            <p className="text-xs text-slate-300 leading-relaxed max-w-2xl">{WHITE_LABEL_OFFER.subtitle}</p>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 text-xs text-slate-200">
              {WHITE_LABEL_OFFER.includedAssets.map((asset, i) => (
                <li key={i} className="flex items-start gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                  <span>{asset}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-slate-800 p-5 rounded-xl border border-slate-700 space-y-4">
            <div>
              <span className="text-[11px] font-mono text-slate-400 block">Valorisation &amp; Licence</span>
              <div className="text-sm font-bold text-white mt-1">{WHITE_LABEL_OFFER.indicativePrice}</div>
            </div>

            <div className="space-y-2">
              {(() => {
                const extAcq = safeExternalUrl(EXTERNAL_STORE_CONFIG.siteAcquisitionUrl);
                if (!extAcq) return null;
                return (
                  <a
                    href={extAcq}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-2.5 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <span>Voir l'annonce d'acquisition</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                );
              })()}

              {(() => {
                const extSource = safeExternalUrl(EXTERNAL_STORE_CONFIG.sourceLicenseUrl);
                if (!extSource) return null;
                return (
                  <a
                    href={extSource}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-2.5 px-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <span>Acheter Licence Source ({EXTERNAL_STORE_CONFIG.storePlatformLabel})</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                );
              })()}

              {billingStatus?.stripeConfigured &&
                billingStatus.configuredPlans.includes('white_label_license') && (
                  <button
                    type="button"
                    disabled={checkoutLoadingKey === 'white_label_license'}
                    onClick={() => handleStartStripeCheckout('white_label_license')}
                    className="w-full py-2.5 px-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors"
                  >
                    Régler la Licence Source (Stripe)
                  </button>
                )}

              <button
                type="button"
                onClick={() =>
                  scrollToInquiry('site-acquisition', 'Acquisition complète du site / Cession IP')
                }
                className="w-full py-2.5 px-3 rounded-lg bg-white hover:bg-slate-100 text-slate-900 text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors"
              >
                <span>Faire une offre d'acquisition</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={() =>
                  scrollToInquiry('white-label', 'Licence Marque Blanche (Déploiement dédié)')
                }
                className="w-full py-2 px-3 rounded-lg border border-slate-600 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-colors"
              >
                Demander une licence Marque Blanche
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Commercial Lead / Acquisition Offer Form + Authenticated Account Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Commercial / Acquisition / Demo Inquiry Form */}
        <form
          ref={inquiryFormRef}
          onSubmit={handleSubmitInquiry}
          className="bg-white p-6 rounded-xl border border-slate-200 space-y-4 text-xs"
        >
          <div className="border-b border-slate-100 pb-3">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-blue-700" />
              <span>Contact Commercial, Devis B2B &amp; Offre d'Acquisition</span>
            </h3>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Enregistré de manière sécurisée dans Firestore et suivi directement depuis votre espace et l'administration.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Objet de la demande *</label>
              <select
                value={inquiryType}
                onChange={(e) => setInquiryType(e.target.value as CommercialInquiryType)}
                className="w-full p-2 rounded-lg border border-slate-300 bg-white"
              >
                {(Object.keys(INQUIRY_TYPE_LABELS) as CommercialInquiryType[]).map((key) => (
                  <option key={key} value={key}>
                    {INQUIRY_TYPE_LABELS[key]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Forfait ou Budget envisagé *</label>
              <input
                type="text"
                value={inqBudget}
                onChange={(e) => setInqBudget(e.target.value)}
                maxLength={100}
                placeholder="Ex. 99 €/mois, Licence 4 900 €..."
                className="w-full p-2 rounded-lg border border-slate-300"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Nom &amp; Prénom *</label>
              <input
                type="text"
                value={inqFullName}
                onChange={(e) => setInqFullName(e.target.value)}
                maxLength={120}
                placeholder="Dr / M. / Mme..."
                className="w-full p-2 rounded-lg border border-slate-300"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Société / Établissement *</label>
              <input
                type="text"
                value={inqOrg}
                onChange={(e) => setInqOrg(e.target.value)}
                maxLength={160}
                placeholder="CHU, Société MedTech, Investisseur..."
                className="w-full p-2 rounded-lg border border-slate-300"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Détails de votre projet ou proposition *
            </label>
            <textarea
              rows={3}
              value={inqMessage}
              onChange={(e) => setInqMessage(e.target.value)}
              maxLength={2000}
              placeholder="Précisez vos besoins (nombre de licences, marque blanche, conditions de rachat ou calendrier souhaité)..."
              className="w-full p-2 rounded-lg border border-slate-300"
            />
          </div>

          {inqFeedback && (
            <div
              className={`p-3 rounded-lg border ${
                inqFeedback.type === 'ok'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  : 'bg-rose-50 border-rose-200 text-rose-900'
              }`}
            >
              {inqFeedback.text}
            </div>
          )}

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
            <span className="text-[11px] text-slate-500">
              Contact direct :{' '}
              <a href={`mailto:${COMMERCIAL_SELLER_INFO.contactEmail}`} className="text-blue-700 hover:underline">
                {COMMERCIAL_SELLER_INFO.contactEmail}
              </a>
            </span>

            <button
              type="submit"
              disabled={submittingInq}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white font-semibold disabled:opacity-50 whitespace-nowrap shrink-0"
            >
              <Send className="w-3.5 h-3.5" />
              <span>
                {!user
                  ? 'Connexion Google pour envoyer'
                  : submittingInq
                  ? 'Envoi...'
                  : 'Envoyer la demande'}
              </span>
            </button>
          </div>

          {myInquiries.length > 0 && (
            <div className="pt-3 border-t border-slate-100 space-y-2">
              <span className="font-bold text-slate-700 block">Vos demandes commerciales ({myInquiries.length}) :</span>
              {myInquiries.map((inq) => (
                <div
                  key={inq.id}
                  className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="font-semibold text-slate-900 truncate">
                      {INQUIRY_TYPE_LABELS[inq.inquiryType]}
                    </div>
                    <div className="text-[11px] text-slate-500 truncate">
                      {inq.organization} · {inq.budgetOrPlan}
                    </div>
                  </div>
                  <span className="font-mono font-bold text-[11px] text-blue-700 uppercase shrink-0">
                    {inq.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </form>

        {/* Right Column: Account Quota + Upgrade Request or Legal & FAQ */}
        <div className="space-y-6">
          {user && profile ? (
            <>
              <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-blue-700" />
                    Consommation Quota IA Gemini
                  </h3>
                  <span className="font-mono tabular-nums text-xs font-bold text-slate-800">
                    {profile.aiQuotaUsed} / {profile.aiQuotaLimit} audits
                  </span>
                </div>

                <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all ${
                      profile.aiQuotaUsed >= profile.aiQuotaLimit ? 'bg-rose-600' : 'bg-blue-700'
                    }`}
                    style={{
                      width: `${Math.min(100, (profile.aiQuotaUsed / Math.max(1, profile.aiQuotaLimit)) * 100)}%`
                    }}
                  />
                </div>

                <form onSubmit={handleSaveOrg} className="pt-2 flex flex-col sm:flex-row gap-2 text-xs">
                  <div className="relative flex-1">
                    <Building2 className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      type="text"
                      value={orgInput}
                      onChange={(e) => setOrgInput(e.target.value)}
                      placeholder="Nom de votre hôpital / comité d'éthique..."
                      maxLength={160}
                      className="w-full pl-8 pr-3 py-2 rounded-lg border border-slate-300"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-semibold shrink-0"
                  >
                    {orgSaved ? 'Enregistré' : 'Enregistrer établissement'}
                  </button>
                </form>
              </div>

              <form onSubmit={handleSubmitUpgrade} className="bg-white p-5 rounded-xl border border-slate-200 space-y-3 text-xs">
                <div className="border-b border-slate-100 pb-2">
                  <h3 className="text-sm font-bold text-slate-900">
                    Demande d'Activation Rapide Pro / Institution
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Activation directe de votre compte après validation par l'administrateur AETHOS-Med.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Forfait souhaité</label>
                    <select
                      value={requestedPlan}
                      onChange={(e) => setRequestedPlan(e.target.value as 'pro' | 'enterprise')}
                      className="w-full p-2 rounded-lg border border-slate-300 bg-white"
                    >
                      <option value="pro">Pro Gouvernance (50 audits IA/mois)</option>
                      <option value="enterprise">Institution / CHU (Illimité)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Établissement / Organisme</label>
                    <input
                      type="text"
                      value={reqOrg}
                      onChange={(e) => setReqOrg(e.target.value)}
                      placeholder="CHU, CPP, Laboratoire..."
                      maxLength={160}
                      className="w-full p-2 rounded-lg border border-slate-300"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Justification déontologique / besoins d'audit
                  </label>
                  <textarea
                    rows={2}
                    value={justification}
                    onChange={(e) => setJustification(e.target.value)}
                    placeholder="Décrivez brièvement les algorithmes ou protocoles à auditer..."
                    maxLength={1000}
                    className="w-full p-2 rounded-lg border border-slate-300"
                  />
                </div>

                {reqMessage && (
                  <div
                    className={`p-2.5 rounded-lg border ${
                      reqMessage.type === 'ok'
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                        : 'bg-rose-50 border-rose-200 text-rose-900'
                    }`}
                  >
                    {reqMessage.text}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submittingReq}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-semibold disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5" />
                  {submittingReq ? 'Envoi...' : 'Demander l\'activation du compte'}
                </button>

                {myRequests.length > 0 && (
                  <div className="pt-3 border-t border-slate-100 space-y-2">
                    <span className="font-bold text-slate-700 block">Vos demandes de forfait :</span>
                    {myRequests.map((r) => (
                      <div
                        key={r.id}
                        className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between gap-2"
                      >
                        <div>
                          <span className="font-semibold text-slate-900 uppercase">{r.requestedPlan}</span>
                          <span className="text-slate-500 ml-2">{r.organization}</span>
                        </div>
                        <span
                          className={`font-mono font-bold text-[11px] ${
                            r.status === 'approved'
                              ? 'text-emerald-700'
                              : r.status === 'rejected'
                              ? 'text-rose-700'
                              : 'text-amber-700'
                          }`}
                        >
                          {r.status.toUpperCase()}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </form>
            </>
          ) : (
            <div className="bg-white p-6 rounded-xl border border-slate-200 space-y-4">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <Scale className="w-4 h-4 text-blue-700" />
                <span>Documents Légaux &amp; Garanties pour l'Acheteur</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                La plateforme inclut les cadres contractuels B2B indispensables pour exploiter ou céder le service en conformité européenne :
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                {onOpenLegal && (
                  <>
                    <button
                      type="button"
                      onClick={() => onOpenLegal('mentions')}
                      className="p-3 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 font-semibold text-slate-900 text-left"
                    >
                      Mentions Légales
                      <span className="block text-[11px] font-normal text-slate-500 mt-0.5">
                        Éditeur &amp; hébergement
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenLegal('cgv')}
                      className="p-3 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 font-semibold text-slate-900 text-left"
                    >
                      CGV / CGU B2B
                      <span className="block text-[11px] font-normal text-slate-500 mt-0.5">
                        Licences &amp; responsabilités
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenLegal('rgpd')}
                      className="p-3 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 font-semibold text-slate-900 text-left"
                    >
                      Politique RGPD
                      <span className="block text-[11px] font-normal text-slate-500 mt-0.5">
                        Zéro transfert patient
                      </span>
                    </button>
                  </>
                )}
              </div>

              <div className="pt-3 border-t border-slate-100 space-y-2">
                <div className="text-[11px] font-semibold text-slate-600">
                  Documents PDF prêts à télécharger
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => downloadUserGuidePdf()}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 font-semibold text-slate-800"
                  >
                    <FileDown className="w-3.5 h-3.5 text-blue-700 shrink-0" />
                    <span>Guide Utilisateur</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => downloadCommercialBrochurePdf()}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 font-semibold text-slate-800"
                  >
                    <FileDown className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                    <span>Brochure Produit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => downloadLicenseTemplatePdf()}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 font-semibold text-slate-800"
                  >
                    <FileDown className="w-3.5 h-3.5 text-slate-700 shrink-0" />
                    <span>Contrat Licence</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Commercial FAQ Accordion */}
          <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-3">
            <h3 className="text-sm font-bold text-slate-900">Questions Fréquentes (Vente, Facturation &amp; RGPD)</h3>
            <div className="divide-y divide-slate-100">
              {COMMERCIAL_FAQ.map((item, idx) => {
                const isOpen = openFaqIdx === idx;
                return (
                  <div key={idx} className="py-2.5">
                    <button
                      type="button"
                      onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                      className="w-full flex items-center justify-between gap-2 text-left text-xs font-semibold text-slate-900"
                    >
                      <span>{item.q}</span>
                      {isOpen ? (
                        <ChevronUp className="w-4 h-4 text-slate-500 shrink-0" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" />
                      )}
                    </button>
                    {isOpen && <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">{item.a}</p>}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Saved Audit Logs History (Authenticated) */}
      {user && profile && (
        <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-3">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Clock className="w-4 h-4 text-slate-700" />
              Historique de Vos Audits Sauvegardés ({myAudits.length})
            </h3>
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
          </div>

          {myAudits.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-500 bg-slate-50 rounded-lg border border-slate-100">
              Aucun audit archivé pour l'instant. Lancez un audit dans l'Auditeur IA Gemini ou sauvegardez un audit d'impartialité.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[360px] overflow-y-auto">
              {myAudits.map((log) => (
                <div
                  key={log.id}
                  className="p-3 rounded-lg border border-slate-200 bg-slate-50 space-y-1 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-slate-900 truncate">{log.modelName}</span>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="font-mono font-bold text-blue-700">{log.summaryScore}/100</span>
                      <button
                        type="button"
                        onClick={() => handleDeleteAudit(log.id)}
                        title="Supprimer cet audit"
                        className="text-slate-400 hover:text-rose-600"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <div className="text-[11px] font-mono text-slate-500">
                    Type : {log.auditType} · Statut : {log.status} · Seuil : {log.threshold.toFixed(2)}
                  </div>
                  <p className="text-[11px] text-slate-700 line-clamp-2">{log.summaryText}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
