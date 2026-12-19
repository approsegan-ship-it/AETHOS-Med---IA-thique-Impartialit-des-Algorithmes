import React, { useEffect, useState } from 'react';
import {
  collection,
  onSnapshot,
  updateDoc,
  doc,
  serverTimestamp,
  writeBatch
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { useAuth, PlanTier, UserProfile, UserRole } from '../contexts/AuthContext';
import {
  EXTERNAL_STORE_CONFIG,
  SELLER_LISTING_COPY,
  safeExternalUrl
} from '../config/commercialConfig';
import { Shield, Users, Check, X, RefreshCw, Activity, Copy, Store } from 'lucide-react';

interface AdminUpgradeRequest {
  id: string;
  ownerId: string;
  ownerEmail: string;
  organization: string;
  requestedPlan: 'pro' | 'enterprise';
  justification: string;
  status: 'pending' | 'approved' | 'rejected';
  reviewedBy: string;
}

interface AdminAuditRecord {
  id: string;
  ownerEmail: string;
  auditType: string;
  modelName: string;
  summaryScore: number;
  status: string;
}

interface AdminCommercialInquiry {
  id: string;
  ownerEmail: string;
  fullName: string;
  organization: string;
  inquiryType: string;
  budgetOrPlan: string;
  message: string;
  status: 'new' | 'contacted' | 'qualified' | 'closed';
  adminNotes: string;
}

const PLAN_QUOTA_DEFAULTS: Record<PlanTier, number> = {
  free: 3,
  pro: 50,
  enterprise: 9999
};

export const AdminDashboardModule: React.FC = () => {
  const { user, isAdmin, isBootstrappedAdmin } = useAuth();

  const [usersList, setUsersList] = useState<UserProfile[]>([]);
  const [requestsList, setRequestsList] = useState<AdminUpgradeRequest[]>([]);
  const [auditLogs, setAuditLogs] = useState<AdminAuditRecord[]>([]);
  const [inquiriesList, setInquiriesList] = useState<AdminCommercialInquiry[]>([]);
  const [actionStatus, setActionStatus] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const handleCopyText = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      setActionStatus('Copie automatique bloquée par le navigateur : sélectionnez le texte manuellement.');
    }
  };

  useEffect(() => {
    if (!user || !isAdmin || !isBootstrappedAdmin) return;

    const unsubUsers = onSnapshot(
      collection(db, 'users'),
      (snap) => {
        setUsersList(snap.docs.map((d) => d.data() as UserProfile));
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'users')
    );

    const unsubReqs = onSnapshot(
      collection(db, 'upgradeRequests'),
      (snap) => {
        setRequestsList(
          snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AdminUpgradeRequest, 'id'>) }))
        );
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'upgradeRequests')
    );

    const unsubAudits = onSnapshot(
      collection(db, 'auditLogs'),
      (snap) => {
        setAuditLogs(
          snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AdminAuditRecord, 'id'>) }))
        );
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'auditLogs')
    );

    const unsubInqs = onSnapshot(
      collection(db, 'commercialInquiries'),
      (snap) => {
        setInquiriesList(
          snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AdminCommercialInquiry, 'id'>) }))
        );
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'commercialInquiries')
    );

    return () => {
      unsubUsers();
      unsubReqs();
      unsubAudits();
      unsubInqs();
    };
  }, [user?.uid, isAdmin, isBootstrappedAdmin]);

  if (!user || !isAdmin) {
    return (
      <div className="bg-white p-8 rounded-xl border border-slate-200 text-center space-y-2">
        <Shield className="w-8 h-8 text-rose-600 mx-auto" />
        <h2 className="text-base font-bold text-slate-900">Accès Administrateur Restreint</h2>
        <p className="text-xs text-slate-600">
          Cette console est réservée aux administrateurs autorisés de la plateforme AETHOS-Med.
        </p>
      </div>
    );
  }

  const handleUpdateUserPlan = async (targetUid: string, newPlan: PlanTier, newRole: UserRole) => {
    const path = `users/${targetUid}`;
    try {
      await updateDoc(doc(db, 'users', targetUid), {
        plan: newPlan,
        role: newRole,
        aiQuotaLimit: PLAN_QUOTA_DEFAULTS[newPlan],
        updatedAt: serverTimestamp()
      });
      setActionStatus(`Profil mis à jour (${newPlan.toUpperCase()}, rôle ${newRole}).`);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  };

  const handleResetQuota = async (targetUid: string) => {
    const path = `users/${targetUid}`;
    try {
      await updateDoc(doc(db, 'users', targetUid), {
        aiQuotaUsed: 0,
        updatedAt: serverTimestamp()
      });
      setActionStatus('Quota IA réinitialisé à 0.');
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  };

  const handleReviewUpgrade = async (req: AdminUpgradeRequest, decision: 'approved' | 'rejected') => {
    try {
      const batch = writeBatch(db);
      batch.update(doc(db, 'upgradeRequests', req.id), {
        status: decision,
        reviewedBy: user.uid,
        updatedAt: serverTimestamp()
      });

      if (decision === 'approved') {
        batch.update(doc(db, 'users', req.ownerId), {
          plan: req.requestedPlan,
          aiQuotaLimit: PLAN_QUOTA_DEFAULTS[req.requestedPlan],
          updatedAt: serverTimestamp()
        });
      }
      await batch.commit();
      setActionStatus(
        decision === 'approved'
          ? `Demande approuvée : ${req.ownerEmail} passe au forfait ${req.requestedPlan.toUpperCase()}.`
          : `Demande de ${req.ownerEmail} refusée.`
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `upgradeRequests/${req.id}`);
    }
  };

  const handleUpdateInquiryStatus = async (
    inqId: string,
    newStatus: 'new' | 'contacted' | 'qualified' | 'closed'
  ) => {
    const path = `commercialInquiries/${inqId}`;
    try {
      await updateDoc(doc(db, 'commercialInquiries', inqId), {
        status: newStatus,
        updatedAt: serverTimestamp()
      });
      setActionStatus(`Statut de la demande commerciale mis à jour : ${newStatus.toUpperCase()}.`);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  };

  const pendingRequests = requestsList.filter((r) => r.status === 'pending');
  const openInquiries = inquiriesList.filter((i) => i.status === 'new' || i.status === 'qualified');

  return (
    <div className="space-y-6">
      <div className="bg-slate-900 text-white p-6 rounded-xl border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-blue-300 uppercase">
            <Shield className="w-4 h-4" />
            <span>Administration RBAC · AETHOS-Med</span>
          </div>
          <h2 className="text-lg font-bold mt-1">Console de Gestion Commerciale &amp; Audits</h2>
          <p className="text-xs text-slate-300">
            Supervision des comptes, validation des abonnements, offres d'acquisition et traçabilité globale.
          </p>
        </div>

        <div className="grid grid-cols-4 gap-2.5 text-center font-mono tabular-nums text-xs">
          <div className="bg-slate-800 px-3 py-2 rounded-lg border border-slate-700">
            <span className="text-[10px] text-slate-400 block">Comptes</span>
            <strong className="text-base">{usersList.length}</strong>
          </div>
          <div className="bg-slate-800 px-3 py-2 rounded-lg border border-slate-700">
            <span className="text-[10px] text-slate-400 block">Forfaits</span>
            <strong className="text-base text-amber-400">{pendingRequests.length}</strong>
          </div>
          <div className="bg-slate-800 px-3 py-2 rounded-lg border border-slate-700">
            <span className="text-[10px] text-slate-400 block">Leads B2B</span>
            <strong className="text-base text-blue-300">{openInquiries.length}</strong>
          </div>
          <div className="bg-slate-800 px-3 py-2 rounded-lg border border-slate-700">
            <span className="text-[10px] text-slate-400 block">Audits</span>
            <strong className="text-base text-emerald-400">{auditLogs.length}</strong>
          </div>
        </div>
      </div>

      {actionStatus && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-900 font-medium">
          {actionStatus}
        </div>
      )}

      {/* Zero-Fee Seller Kit for Gumroad / Payhip / Shopify / Flippa / Acquire */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Store className="w-4 h-4 text-blue-700" />
              <span>Kit Vendeur — Mise en Boutique Directe (0 € / mois de frais fixes)</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Textes prêts à copier-coller pour Gumroad, Payhip, Lemon Squeezy, Shopify Starter, Flippa ou Acquire.com.
              Consultez aussi le fichier <span className="font-mono font-semibold text-slate-700">SELLER_KIT.md</span>.
            </p>
          </div>
          <span className="text-[11px] font-mono font-semibold px-2.5 py-1 rounded border bg-slate-50 border-slate-200 text-slate-700 shrink-0">
            Liens HTTPS actifs :{' '}
            {
              [
                safeExternalUrl(EXTERNAL_STORE_CONFIG.proUrl),
                safeExternalUrl(EXTERNAL_STORE_CONFIG.enterpriseUrl),
                safeExternalUrl(EXTERNAL_STORE_CONFIG.sourceLicenseUrl),
                safeExternalUrl(EXTERNAL_STORE_CONFIG.siteAcquisitionUrl)
              ].filter(Boolean).length
            }{' '}
            / 4
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 text-xs">
          {[
            { key: 'titleFr', label: 'Titre Boutique (FR)', value: SELLER_LISTING_COPY.titleFr },
            { key: 'titleEn', label: 'Listing Title (EN)', value: SELLER_LISTING_COPY.titleEn },
            { key: 'taglineFr', label: 'Accroche courte (FR)', value: SELLER_LISTING_COPY.taglineFr },
            { key: 'taglineEn', label: 'Short Tagline (EN)', value: SELLER_LISTING_COPY.taglineEn },
            { key: 'descFr', label: 'Description complète (FR)', value: SELLER_LISTING_COPY.descriptionFr },
            { key: 'descEn', label: 'Full Description (EN)', value: SELLER_LISTING_COPY.descriptionEn }
          ].map((item) => (
            <div key={item.key} className="p-3 rounded-lg border border-slate-200 bg-slate-50 flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-slate-800">{item.label}</span>
                <button
                  type="button"
                  onClick={() => handleCopyText(item.key, item.value)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-slate-300 bg-white hover:bg-slate-100 text-[11px] font-semibold text-slate-800"
                >
                  {copiedKey === item.key ? (
                    <>
                      <Check className="w-3 h-3 text-emerald-600" />
                      <span>Copié</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" />
                      <span>Copier</span>
                    </>
                  )}
                </button>
              </div>
              <p className="text-[11px] text-slate-600 whitespace-pre-line line-clamp-4">{item.value}</p>
            </div>
          ))}
        </div>

        <div className="p-3 rounded-lg bg-blue-50/60 border border-blue-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-blue-950">
          <span>
            <strong>Mots-clés SEO / Tags :</strong>{' '}
            <span className="font-mono text-[11px]">{SELLER_LISTING_COPY.tags}</span>
          </span>
          <button
            type="button"
            onClick={() => handleCopyText('tags', SELLER_LISTING_COPY.tags)}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-blue-300 bg-white hover:bg-blue-50 text-[11px] font-semibold text-blue-800 shrink-0"
          >
            <Copy className="w-3 h-3" />
            <span>{copiedKey === 'tags' ? 'Copié' : 'Copier les tags'}</span>
          </button>
        </div>

        <p className="text-[11px] text-slate-500">
          Pour activer vos boutons d'achat direct sur la page Boutique, collez simplement vos liens produits{' '}
          <span className="font-mono">https://</span> dans{' '}
          <span className="font-mono font-semibold text-slate-700">src/config/commercialConfig.ts</span> (objet{' '}
          <span className="font-mono">EXTERNAL_STORE_CONFIG</span>). Aucune clé API ni abonnement payant requis.
        </p>
      </div>

      {/* Commercial Inquiries & Acquisition Offers */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-3">
        <h3 className="text-sm font-bold text-slate-900">
          Leads Commerciaux, Devis &amp; Offres d'Acquisition ({inquiriesList.length})
        </h3>
        {inquiriesList.length === 0 ? (
          <p className="text-xs text-slate-500">Aucune demande commerciale ou offre d'acquisition reçue pour l'instant.</p>
        ) : (
          <div className="space-y-2.5">
            {inquiriesList.map((inq) => (
              <div
                key={inq.id}
                className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-slate-900">{inq.fullName}</span>
                    <span className="text-slate-500">({inq.ownerEmail})</span>
                    <span className="font-mono text-blue-700 font-bold">{inq.inquiryType}</span>
                    <span className="text-slate-600">· {inq.organization}</span>
                    <span className="font-mono text-slate-700">· {inq.budgetOrPlan}</span>
                  </div>
                  <p className="text-slate-600">{inq.message}</p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <select
                    aria-label={`Statut de la demande de ${inq.fullName}`}
                    value={inq.status}
                    onChange={(e) =>
                      handleUpdateInquiryStatus(
                        inq.id,
                        e.target.value as 'new' | 'contacted' | 'qualified' | 'closed'
                      )
                    }
                    className="text-[11px] px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white font-mono font-semibold"
                  >
                    <option value="new">new</option>
                    <option value="contacted">contacted</option>
                    <option value="qualified">qualified</option>
                    <option value="closed">closed</option>
                  </select>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Upgrade Requests Queue */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-3">
        <h3 className="text-sm font-bold text-slate-900">
          Demandes de Mise à Niveau d'Abonnement ({requestsList.length})
        </h3>
        {requestsList.length === 0 ? (
          <p className="text-xs text-slate-500">Aucune demande soumise pour le moment.</p>
        ) : (
          <div className="space-y-2.5">
            {requestsList.map((req) => (
              <div
                key={req.id}
                className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-slate-900">{req.ownerEmail}</span>
                    <span className="font-mono text-blue-700 font-bold uppercase">{req.requestedPlan}</span>
                    <span className="text-slate-500">· {req.organization}</span>
                    <span
                      className={`font-mono font-bold ${
                        req.status === 'approved'
                          ? 'text-emerald-700'
                          : req.status === 'rejected'
                          ? 'text-rose-700'
                          : 'text-amber-700'
                      }`}
                    >
                      [{req.status.toUpperCase()}]
                    </span>
                  </div>
                  <p className="text-slate-600">{req.justification}</p>
                </div>

                {req.status === 'pending' && (
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleReviewUpgrade(req, 'approved')}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold"
                    >
                      <Check className="w-3.5 h-3.5" />
                      Approuver
                    </button>
                    <button
                      type="button"
                      onClick={() => handleReviewUpgrade(req, 'rejected')}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-semibold"
                    >
                      <X className="w-3.5 h-3.5" />
                      Refuser
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Users Management Table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center gap-2">
          <Users className="w-4 h-4 text-blue-700" />
          <h3 className="text-sm font-bold text-slate-900">Comptes Utilisateurs & Quotas</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 text-slate-600 uppercase text-[10px] font-semibold border-b border-slate-200">
              <tr>
                <th className="px-4 py-3">Utilisateur</th>
                <th className="px-4 py-3">Établissement</th>
                <th className="px-4 py-3">Rôle</th>
                <th className="px-4 py-3">Forfait</th>
                <th className="px-4 py-3 text-right">Quota IA</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {usersList.map((u) => (
                <tr key={u.uid} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <div className="font-semibold text-slate-900">{u.displayName}</div>
                    <div className="text-[11px] font-mono text-slate-500">{u.email}</div>
                  </td>
                  <td className="px-4 py-3 text-slate-700">{u.organization}</td>
                  <td className="px-4 py-3 font-mono font-semibold">{u.role}</td>
                  <td className="px-4 py-3 font-mono uppercase text-blue-700 font-bold">{u.plan}</td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums">
                    {u.aiQuotaUsed} / {u.aiQuotaLimit}
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap space-x-1.5">
                    <select
                      aria-label={`Changer forfait de ${u.email}`}
                      value={u.plan}
                      onChange={(e) => handleUpdateUserPlan(u.uid, e.target.value as PlanTier, u.role)}
                      className="text-[11px] px-2 py-1 rounded border border-slate-300 bg-white font-mono"
                    >
                      <option value="free">free</option>
                      <option value="pro">pro</option>
                      <option value="enterprise">enterprise</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => handleResetQuota(u.uid)}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded border border-slate-200 bg-white hover:bg-slate-100 text-[11px]"
                      title="Réinitialiser le compteur IA"
                    >
                      <RefreshCw className="w-3 h-3" />
                      Reset
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Global Platform Audit Logs */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center gap-2">
          <Activity className="w-4 h-4 text-emerald-600" />
          <h3 className="text-sm font-bold text-slate-900">Journal Global des Audits Enregistrés</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 text-slate-600 uppercase text-[10px] font-semibold border-b border-slate-200">
              <tr>
                <th className="px-4 py-2.5">Auteur</th>
                <th className="px-4 py-2.5">Type</th>
                <th className="px-4 py-2.5">Modèle</th>
                <th className="px-4 py-2.5 text-right">Score</th>
                <th className="px-4 py-2.5">Statut</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {auditLogs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50">
                  <td className="px-4 py-2.5 font-mono text-[11px]">{log.ownerEmail}</td>
                  <td className="px-4 py-2.5 font-mono">{log.auditType}</td>
                  <td className="px-4 py-2.5 font-semibold text-slate-900">{log.modelName}</td>
                  <td className="px-4 py-2.5 text-right font-mono tabular-nums font-bold text-blue-700">
                    {log.summaryScore}/100
                  </td>
                  <td className="px-4 py-2.5 font-mono text-[11px]">{log.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
