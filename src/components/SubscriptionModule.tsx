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
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import {
  STORE_PLANS,
  COMMERCIAL_FAQ,
  COMMERCIAL_SELLER_INFO,
  EXTERNAL_STORE_CONFIG,
  buildWhatsAppLink,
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
  ShieldCheck,
  LogIn,
  LogOut,
  Trash2,
  Send,
  Briefcase,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Scale,
  FileDown,
  MessageCircle,
  Store
} from 'lucide-react';

interface UpgradeRequestDoc {
  id: string;
  ownerId: string;
  ownerEmail: string;
  requestedPlan: string;
  organization: string;
  message: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt?: any;
}

interface SubscriptionModuleProps {
  onOpenLegal?: (tab: LegalTab) => void;
}

export const SubscriptionModule: React.FC<SubscriptionModuleProps> = ({ onOpenLegal }) => {
  const { user, profile, signInWithGoogle, signOutUser } = useAuth();
  const { lang, t } = useLanguage();
  const requestFormRef = useRef<HTMLDivElement | null>(null);

  const [requests, setRequests] = useState<UpgradeRequestDoc[]>([]);
  const [selectedOffer, setSelectedOffer] = useState<string>('Accès Pro — 25 000 FCFA');
  const [organization, setOrganization] = useState<string>('');
  const [message, setMessage] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);
  const [submitOk, setSubmitOk] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  useEffect(() => {
    if (!user) {
      setRequests([]);
      return;
    }
    const q = query(collection(db, 'upgrade_requests'), where('ownerId', '==', user.uid));
    const unsub = onSnapshot(
      q,
      (snap) => {
        const list: UpgradeRequestDoc[] = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<UpgradeRequestDoc, 'id'>)
        }));
        setRequests(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'upgrade_requests')
    );
    return () => unsub();
  }, [user]);

  const handleSelectOffer = (label: string) => {
    setSelectedOffer(label);
    requestFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const handleSubmitRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSubmitting(true);
    setSubmitError('');
    setSubmitOk(false);
    try {
      const mappedTier = selectedOffer.toLowerCase().includes('75')
        ? 'enterprise'
        : selectedOffer.toLowerCase().includes('25')
        ? 'pro'
        : 'pro';
      await addDoc(collection(db, 'upgrade_requests'), {
        ownerId: user.uid,
        ownerEmail: user.email || '',
        requestedPlan: mappedTier,
        organization: organization.trim() || 'NEXORA Client',
        message: `[${selectedOffer}] ${message.trim()}`.slice(0, 1200),
        status: 'pending',
        createdAt: serverTimestamp()
      });
      setSubmitOk(true);
      setMessage('');
    } catch (err: any) {
      setSubmitError(err?.message || 'Erreur');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteRequest = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'upgrade_requests', id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `upgrade_requests/${id}`);
    }
  };

  const storeHomeUrl = safeExternalUrl(EXTERNAL_STORE_CONFIG.storeHomeUrl);
  const waGeneral = buildWhatsAppLink(
    `Bonjour Approse / NEXORA AI STORE, je souhaite des informations sur AETHOS-Med.`
  );

  const planCopy = {
    simple: {
      name: t.store.simpleName,
      audience: t.store.simpleAudience,
      summary: t.store.simpleSummary,
      features: t.store.simpleFeatures
    },
    pro: {
      name: t.store.proName,
      audience: t.store.proAudience,
      summary: t.store.proSummary,
      features: t.store.proFeatures
    },
    license: {
      name: t.store.licenseName,
      audience: t.store.licenseAudience,
      summary: t.store.licenseSummary,
      features: t.store.licenseFeatures
    }
  };

  return (
    <div className="space-y-8">
      {/* Header Banner — NEXORA AI STORE (Zero In-App Payment) */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-blue-700">
              <Store className="w-4 h-4" />
              <span>{t.store.badge}</span>
            </div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">{t.store.title}</h1>
            <p className="text-xs sm:text-sm text-slate-600 max-w-2xl">{t.store.subtitle}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {waGeneral && (
              <a
                href={waGeneral}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white transition-colors whitespace-nowrap"
              >
                <MessageCircle className="w-4 h-4" />
                <span>{t.store.contactWhatsApp}</span>
              </a>
            )}
            {user ? (
              <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs">
                <span className="font-semibold text-slate-800 truncate max-w-[160px]">
                  {profile?.displayName || user.email}
                </span>
                <button
                  type="button"
                  onClick={signOutUser}
                  className="inline-flex items-center gap-1 text-slate-600 hover:text-slate-900"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>{t.store.signOut}</span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={signInWithGoogle}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-white whitespace-nowrap"
              >
                <LogIn className="w-4 h-4" />
                <span>{t.store.signIn}</span>
              </button>
            )}
          </div>
        </div>

        {/* Seller Info Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-4 border-t border-slate-100 text-xs">
          <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
            <span className="text-[11px] text-slate-500 block">{t.store.sellerStore}</span>
            <strong className="text-slate-900">{COMMERCIAL_SELLER_INFO.storeName}</strong>
          </div>
          <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
            <span className="text-[11px] text-slate-500 block">{t.store.sellerCreator}</span>
            <strong className="text-slate-900">{COMMERCIAL_SELLER_INFO.creatorName}</strong>
          </div>
          <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
            <span className="text-[11px] text-slate-500 block">{t.store.sellerCountry}</span>
            <strong className="text-slate-900">{COMMERCIAL_SELLER_INFO.country}</strong>
          </div>
          <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
            <span className="text-[11px] text-slate-500 block">{t.store.sellerContact}</span>
            <strong className="text-emerald-700">
              {COMMERCIAL_SELLER_INFO.contactChannel}
              {COMMERCIAL_SELLER_INFO.whatsappNumber ? ` (${COMMERCIAL_SELLER_INFO.whatsappNumber})` : ''}
            </strong>
          </div>
        </div>
      </div>

      {/* 3 FCFA Offers (NO in-app payment) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {STORE_PLANS.map((plan) => {
          const copy = planCopy[plan.id];
          const externalUrl = safeExternalUrl(EXTERNAL_STORE_CONFIG[plan.storeKey]) || storeHomeUrl;
          const waPlanUrl = buildWhatsAppLink(
            `Bonjour ${COMMERCIAL_SELLER_INFO.storeName}, je souhaite commander : ${copy.name} (${plan.priceFormatted}).`
          );
          const isPro = plan.id === 'pro';

          return (
            <div
              key={plan.id}
              className={`bg-white rounded-xl p-6 flex flex-col justify-between space-y-5 border ${
                isPro ? 'border-blue-600 ring-1 ring-blue-600/20' : 'border-slate-200'
              }`}
            >
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[11px] text-slate-500 block">{copy.audience}</span>
                    <h2 className="text-lg font-bold text-slate-900 mt-0.5">{copy.name}</h2>
                  </div>
                  {plan.badge && (
                    <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-800 border border-blue-200 text-[10px] font-bold">
                      {t.store.popular}
                    </span>
                  )}
                </div>

                <div>
                  <div className="text-3xl font-extrabold font-mono tabular-nums text-slate-900">
                    {plan.priceFormatted}
                  </div>
                  <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{copy.summary}</p>
                </div>

                <ul className="space-y-2 text-xs text-slate-700 pt-2 border-t border-slate-100">
                  {copy.features.map((feat, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-2 pt-2">
                {externalUrl && (
                  <a
                    href={externalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`w-full py-2.5 px-4 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors ${
                      isPro
                        ? 'bg-blue-700 hover:bg-blue-800 text-white'
                        : 'bg-slate-900 hover:bg-slate-800 text-white'
                    }`}
                  >
                    <span>{t.store.buyOnStore}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}

                {waPlanUrl ? (
                  <a
                    href={waPlanUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-2.5 px-4 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white transition-colors"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>{t.store.contactWhatsApp}</span>
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleSelectOffer(`${copy.name} — ${plan.priceFormatted}`)}
                    className={`w-full py-2.5 px-4 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors ${
                      isPro
                        ? 'bg-blue-700 hover:bg-blue-800 text-white'
                        : 'bg-slate-900 hover:bg-slate-800 text-white'
                    }`}
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>{t.store.requestAccess}</span>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* License / Source Code Highlight Banner */}
      <div className="bg-slate-900 text-white p-6 rounded-xl border border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 text-xs font-mono text-blue-300">
            <Briefcase className="w-4 h-4" />
            <span>{COMMERCIAL_SELLER_INFO.storeName} · {COMMERCIAL_SELLER_INFO.creatorName}</span>
          </div>
          <h2 className="text-xl font-bold">{t.store.whiteLabelTitle}</h2>
          <p className="text-xs text-slate-300 leading-relaxed">{t.store.whiteLabelSubtitle}</p>
        </div>
        <div className="flex flex-wrap gap-2 shrink-0">
          <button
            type="button"
            onClick={() => downloadLicenseTemplatePdf(lang)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-white hover:bg-slate-100 text-slate-900 text-xs font-bold"
          >
            <FileDown className="w-4 h-4" />
            <span>{t.store.licensePdf}</span>
          </button>
        </div>
      </div>

      {/* Order / WhatsApp Contact Form + Documents & FAQ */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <div ref={requestFormRef} className="bg-white p-6 rounded-xl border border-slate-200 space-y-4">
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <MessageCircle className="w-4 h-4 text-emerald-700" />
              <span>{t.store.requestTitle}</span>
            </h3>
            <p className="text-xs text-slate-600">{t.store.requestDesc}</p>
          </div>

          {user ? (
            <form onSubmit={handleSubmitRequest} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">{t.store.activeOffer}</label>
                <select
                  value={selectedOffer}
                  onChange={(e) => setSelectedOffer(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white font-semibold"
                >
                  {STORE_PLANS.map((p) => (
                    <option key={p.id} value={`${planCopy[p.id].name} — ${p.priceFormatted}`}>
                      {planCopy[p.id].name} — {p.priceFormatted}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <input
                  type="text"
                  value={organization}
                  onChange={(e) => setOrganization(e.target.value)}
                  placeholder={t.store.orgPlaceholder}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300"
                />
              </div>
              <div>
                <textarea
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={t.store.msgPlaceholder}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300"
                />
              </div>
              {submitError && <div className="text-rose-700 font-medium">{submitError}</div>}
              {submitOk && <div className="text-emerald-700 font-medium">{t.store.sentOk}</div>}
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-semibold disabled:opacity-50"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{submitting ? t.store.sending : t.store.sendRequest}</span>
              </button>
            </form>
          ) : (
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-3 text-xs text-slate-700">
              <p>{t.store.connectFirst}</p>
              <button
                type="button"
                onClick={signInWithGoogle}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-semibold"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>{t.store.signIn}</span>
              </button>
            </div>
          )}

          {requests.length > 0 && (
            <div className="pt-4 border-t border-slate-100 space-y-2 text-xs">
              <div className="font-bold text-slate-800">{t.store.myRequests}</div>
              {requests.map((r) => (
                <div
                  key={r.id}
                  className="p-3 rounded-lg bg-slate-50 border border-slate-200 flex items-start justify-between gap-2"
                >
                  <div className="space-y-0.5 min-w-0">
                    <div className="font-semibold text-slate-900 truncate">{r.organization}</div>
                    <div className="text-slate-600 break-words">{r.message}</div>
                    <span className="inline-block text-[10px] font-bold uppercase text-blue-700">
                      {r.status === 'approved'
                        ? t.store.statusApproved
                        : r.status === 'rejected'
                        ? t.store.statusRejected
                        : t.store.statusPending}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteRequest(r.id)}
                    aria-label={t.store.deleteBtn}
                    className="p-1.5 rounded text-slate-400 hover:text-rose-700 hover:bg-rose-50 shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-5">
          {/* Downloadable PDFs & Store Info */}
          <div className="bg-white p-6 rounded-xl border border-slate-200 space-y-4">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <Scale className="w-4 h-4 text-blue-700" />
              <span>{t.store.docsTitle}</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
              {onOpenLegal && (
                <>
                  <button
                    type="button"
                    onClick={() => onOpenLegal('mentions')}
                    className="p-3 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 font-semibold text-slate-900 text-start"
                  >
                    {t.store.legalMentions}
                    <span className="block text-[11px] font-normal text-slate-500 mt-0.5">
                      {t.store.legalMentionsSub}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenLegal('cgv')}
                    className="p-3 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 font-semibold text-slate-900 text-start"
                  >
                    {t.store.legalCgv}
                    <span className="block text-[11px] font-normal text-slate-500 mt-0.5">
                      {t.store.legalCgvSub}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenLegal('rgpd')}
                    className="p-3 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 font-semibold text-slate-900 text-start"
                  >
                    {t.store.legalPrivacy}
                    <span className="block text-[11px] font-normal text-slate-500 mt-0.5">
                      {t.store.legalPrivacySub}
                    </span>
                  </button>
                </>
              )}
            </div>

            <div className="pt-3 border-t border-slate-100 space-y-2">
              <div className="text-[11px] font-semibold text-slate-600">{t.store.pdfsTitle}</div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => downloadUserGuidePdf(lang)}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 font-semibold text-slate-800"
                >
                  <FileDown className="w-3.5 h-3.5 text-blue-700 shrink-0" />
                  <span>{t.store.guidePdf}</span>
                </button>
                <button
                  type="button"
                  onClick={() => downloadCommercialBrochurePdf(lang)}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 font-semibold text-slate-800"
                >
                  <FileDown className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                  <span>{t.store.brochurePdf}</span>
                </button>
                <button
                  type="button"
                  onClick={() => downloadLicenseTemplatePdf(lang)}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 font-semibold text-slate-800"
                >
                  <FileDown className="w-3.5 h-3.5 text-slate-700 shrink-0" />
                  <span>{t.store.licensePdf}</span>
                </button>
              </div>
            </div>
          </div>

          {/* FAQ */}
          <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-3">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-blue-700" />
              <span>{t.store.faqTitle}</span>
            </h3>
            <div className="divide-y divide-slate-100">
              {COMMERCIAL_FAQ.map((item, idx) => {
                const open = openFaqIndex === idx;
                return (
                  <div key={idx} className="py-2.5">
                    <button
                      type="button"
                      onClick={() => setOpenFaqIndex(open ? null : idx)}
                      className="w-full flex items-center justify-between gap-2 text-start text-xs font-semibold text-slate-900"
                    >
                      <span>{item.q}</span>
                      {open ? (
                        <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                      )}
                    </button>
                    {open && <p className="text-xs text-slate-600 mt-2 leading-relaxed">{item.a}</p>}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
