import React, { useState, useEffect } from 'react';
import { X, Scale, FileText, ShieldCheck, AlertTriangle } from 'lucide-react';
import { COMMERCIAL_SELLER_INFO } from '../config/commercialConfig';

export type LegalTab = 'mentions' | 'cgv' | 'rgpd';

interface LegalModalProps {
  isOpen: boolean;
  initialTab?: LegalTab;
  onClose: () => void;
}

export const LegalModal: React.FC<LegalModalProps> = ({
  isOpen,
  initialTab = 'mentions',
  onClose
}) => {
  const [activeTab, setActiveTab] = useState<LegalTab>(initialTab);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab, isOpen]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-modal-title"
    >
      <div className="bg-white border border-slate-200 rounded-xl max-w-3xl w-full max-h-[88vh] flex flex-col overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Scale className="w-5 h-5 text-blue-700" />
            <div>
              <h2 id="legal-modal-title" className="text-base font-bold text-slate-900">
                Informations Légales, CGV &amp; Conformité RGPD
              </h2>
              <p className="text-[11px] text-slate-500">
                {COMMERCIAL_SELLER_INFO.brandName} · Dernière mise à jour : {COMMERCIAL_SELLER_INFO.lastUpdated}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer les informations légales"
            className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-6 pt-3 border-b border-slate-200 flex flex-wrap gap-2 bg-slate-50">
          {[
            { id: 'mentions' as LegalTab, label: 'Mentions Légales', icon: FileText },
            { id: 'cgv' as LegalTab, label: 'CGV / CGU B2B', icon: Scale },
            { id: 'rgpd' as LegalTab, label: 'Confidentialité & RGPD', icon: ShieldCheck }
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border-b-2 transition-colors ${
                  active
                    ? 'border-blue-700 text-blue-800 bg-white rounded-t-lg'
                    : 'border-transparent text-slate-600 hover:text-slate-900'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div className="p-6 overflow-y-auto space-y-4 text-xs text-slate-700 leading-relaxed">
          <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-amber-950 flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <p>
              <strong>Personnalisation éditeur :</strong> Avant la mise en ligne commerciale finale, complétez les champs entre crochets dans le fichier de configuration commerciale (<code className="font-mono">src/config/commercialConfig.ts</code>) avec vos coordonnées légales (SIRET, raison sociale, siège social).
            </p>
          </div>

          {activeTab === 'mentions' && (
            <div className="space-y-4">
              <section className="space-y-1.5">
                <h3 className="text-sm font-bold text-slate-900">1. Éditeur de la Plateforme</h3>
                <p>
                  La plateforme <strong>{COMMERCIAL_SELLER_INFO.brandName}</strong> est éditée par :{' '}
                  <strong>{COMMERCIAL_SELLER_INFO.legalEntityName}</strong>, {COMMERCIAL_SELLER_INFO.legalForm}.
                </p>
                <ul className="list-disc list-inside space-y-1 text-slate-600">
                  <li>SIRET : {COMMERCIAL_SELLER_INFO.siret}</li>
                  <li>TVA : {COMMERCIAL_SELLER_INFO.vatNumber}</li>
                  <li>Siège social : {COMMERCIAL_SELLER_INFO.headquarters}</li>
                  <li>Directeur de la publication : {COMMERCIAL_SELLER_INFO.publicationDirector}</li>
                  <li>Contact commercial &amp; support : {COMMERCIAL_SELLER_INFO.contactEmail}</li>
                </ul>
              </section>

              <section className="space-y-1.5">
                <h3 className="text-sm font-bold text-slate-900">2. Hébergement &amp; Infrastructure</h3>
                <p>
                  L'application et la base de données applicative sont hébergées sur{' '}
                  <strong>{COMMERCIAL_SELLER_INFO.hostingProvider}</strong>.
                </p>
              </section>

              <section className="space-y-1.5">
                <h3 className="text-sm font-bold text-slate-900">3. Nature Non-Médicale du Service</h3>
                <p>
                  AETHOS-Med est un outil logiciel d'audit statistique, d'explicabilité algorithmique et de documentation déontologique. Il ne constitue en aucun cas un dispositif médical (DM / SaMD) au sens du Règlement (UE) 2017/745, ni un outil de diagnostic ou de décision thérapeutique.
                </p>
              </section>
            </div>
          )}

          {activeTab === 'cgv' && (
            <div className="space-y-4">
              <section className="space-y-1.5">
                <h3 className="text-sm font-bold text-slate-900">1. Objet &amp; Champ d'Application</h3>
                <p>
                  Les présentes Conditions Générales de Vente et d'Utilisation (CGV/CGU) régissent l'accès aux abonnements SaaS (<em>Découverte</em>, <em>Pro Gouvernance</em>, <em>Institution / CHU</em>) ainsi que les licences Marque Blanche ou cessions d'actifs numériques de la plateforme {COMMERCIAL_SELLER_INFO.brandName}.
                </p>
              </section>

              <section className="space-y-1.5">
                <h3 className="text-sm font-bold text-slate-900">2. Tarifs, Abonnements &amp; Paiement</h3>
                <p>
                  Les tarifs sont exprimés en euros (€) hors taxes ou TTC selon le statut fiscal de l'éditeur. Les abonnements payants donnent accès aux quotas d'audit IA Gemini étendus, à l'importation de jeux de données CSV/JSON externes et à l'archivage historique. Les paiements par carte peuvent être traités via Stripe Checkout lorsqu'il est activé, ou par bon de commande / virement après validation administrative.
                </p>
              </section>

              <section className="space-y-1.5">
                <h3 className="text-sm font-bold text-slate-900">3. Résiliation &amp; Propriété Intellectuelle</h3>
                <p>
                  Les abonnements mensuels ou annuels sont résiliables avant la date de renouvellement. Hors contrat spécifique de cession complète ou de licence source Marque Blanche signé entre les parties, l'ensemble du code source, de la méthodologie visuelle et des contenus reste la propriété exclusive de l'éditeur.
                </p>
              </section>

              <section className="space-y-1.5">
                <h3 className="text-sm font-bold text-slate-900">4. Limitation de Responsabilité</h3>
                <p>
                  L'utilisateur (établissement, chercheur, praticien ou éditeur) demeure seul responsable de l'interprétation des métriques d'équité (DIR, EOD, SPD, AOD) et de la validation réglementaire finale de ses propres algorithmes cliniques.
                </p>
              </section>
            </div>
          )}

          {activeTab === 'rgpd' && (
            <div className="space-y-4">
              <section className="space-y-1.5">
                <h3 className="text-sm font-bold text-slate-900">1. Traitement Local des Jeux de Données CSV / JSON</h3>
                <p>
                  Conformément au principe de minimisation des données (RGPD), l'analyse statistique de vos fichiers CSV ou JSON dans le Détecteur de Biais est effectuée <strong>100 % localement dans le navigateur de l'utilisateur</strong>. Aucune ligne patient ni donnée de santé issue de vos fichiers n'est transférée vers nos serveurs ou stockée dans Firestore.
                </p>
              </section>

              <section className="space-y-1.5">
                <h3 className="text-sm font-bold text-slate-900">2. Données de Compte &amp; Commerciales Collectées</h3>
                <p>
                  Lorsque vous vous connectez via Google (Firebase Authentication), nous conservons uniquement votre identifiant, votre adresse email vérifiée, votre nom affiché, le nom de votre établissement, votre niveau d'abonnement, vos journaux d'audits enregistrés et vos demandes commerciales.
                </p>
              </section>

              <section className="space-y-1.5">
                <h3 className="text-sm font-bold text-slate-900">3. Vos Droits (Accès, Rectification, Suppression)</h3>
                <p>
                  Vous pouvez supprimer individuellement vos rapports d'audits depuis votre espace compte, ou exercer vos droits d'accès, de rectification et d'effacement complet en écrivant à : <strong>{COMMERCIAL_SELLER_INFO.contactEmail}</strong>.
                </p>
              </section>
            </div>
          )}
        </div>

        <div className="px-6 py-3 bg-slate-50 border-t border-slate-200 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-xs font-semibold bg-slate-900 text-white hover:bg-slate-800"
          >
            Fermer
          </button>
        </div>
      </div>
    </div>
  );
};
