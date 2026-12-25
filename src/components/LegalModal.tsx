import React, { useState, useEffect } from 'react';
import { X, Scale, FileText, ShieldCheck } from 'lucide-react';
import { COMMERCIAL_SELLER_INFO } from '../config/commercialConfig';
import { useLanguage } from '../contexts/LanguageContext';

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
  const { t } = useLanguage();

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
                {t.legal.title}
              </h2>
              <p className="text-[11px] text-slate-500">
                {COMMERCIAL_SELLER_INFO.storeName} · {COMMERCIAL_SELLER_INFO.creatorName} ({COMMERCIAL_SELLER_INFO.country}) · {t.legal.updated} : {COMMERCIAL_SELLER_INFO.lastUpdated}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.legal.close}
            className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-6 pt-3 border-b border-slate-200 flex flex-wrap gap-2 bg-slate-50">
          {[
            { id: 'mentions' as LegalTab, label: t.legal.tabMentions, icon: FileText },
            { id: 'cgv' as LegalTab, label: t.legal.tabCgv, icon: Scale },
            { id: 'rgpd' as LegalTab, label: t.legal.tabPrivacy, icon: ShieldCheck }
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
          {activeTab === 'mentions' && (
            <div className="space-y-4">
              <section className="space-y-1.5">
                <h3 className="text-sm font-bold text-slate-900">{t.legal.mentionsS1}</h3>
                <ul className="list-disc list-inside space-y-1 text-slate-700">
                  <li><strong>{t.legal.mentionsStore} :</strong> {COMMERCIAL_SELLER_INFO.storeName}</li>
                  <li><strong>{t.legal.mentionsCreator} :</strong> {COMMERCIAL_SELLER_INFO.creatorName}</li>
                  <li><strong>{t.legal.mentionsCountry} :</strong> {COMMERCIAL_SELLER_INFO.country}</li>
                  <li>
                    <strong>{t.legal.mentionsContact} :</strong> {COMMERCIAL_SELLER_INFO.contactChannel}
                    {COMMERCIAL_SELLER_INFO.whatsappNumber ? ` (${COMMERCIAL_SELLER_INFO.whatsappNumber})` : ''}
                  </li>
                  <li><strong>{t.legal.mentionsEmail} :</strong> {COMMERCIAL_SELLER_INFO.contactEmail}</li>
                </ul>
              </section>

              <section className="space-y-1.5">
                <h3 className="text-sm font-bold text-slate-900">{t.legal.mentionsS2}</h3>
                <p>{t.legal.mentionsS2Body}</p>
              </section>

              <section className="space-y-1.5">
                <h3 className="text-sm font-bold text-slate-900">{t.legal.mentionsS3}</h3>
                <p>{t.legal.mentionsS3Body}</p>
              </section>
            </div>
          )}

          {activeTab === 'cgv' && (
            <div className="space-y-4">
              <section className="space-y-1.5">
                <h3 className="text-sm font-bold text-slate-900">{t.legal.cgvS1}</h3>
                <p>{t.legal.cgvS1Body}</p>
              </section>

              <section className="space-y-1.5">
                <h3 className="text-sm font-bold text-slate-900">{t.legal.cgvS2}</h3>
                <p>{t.legal.cgvS2Body}</p>
              </section>

              <section className="space-y-1.5">
                <h3 className="text-sm font-bold text-slate-900">{t.legal.cgvS3}</h3>
                <p>{t.legal.cgvS3Body}</p>
              </section>
            </div>
          )}

          {activeTab === 'rgpd' && (
            <div className="space-y-4">
              <section className="space-y-1.5">
                <h3 className="text-sm font-bold text-slate-900">{t.legal.privacyS1}</h3>
                <p>{t.legal.privacyS1Body}</p>
              </section>

              <section className="space-y-1.5">
                <h3 className="text-sm font-bold text-slate-900">{t.legal.privacyS2}</h3>
                <p>{t.legal.privacyS2Body}</p>
              </section>

              <section className="space-y-1.5">
                <h3 className="text-sm font-bold text-slate-900">{t.legal.privacyS3}</h3>
                <p>{t.legal.privacyS3Body}</p>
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
            {t.legal.close}
          </button>
        </div>
      </div>
    </div>
  );
};
