import React from 'react';
import { Upload, BarChart3, FileCheck2, Check } from 'lucide-react';
import { TabKey } from './Navbar';
import { useDataset } from '../contexts/DatasetContext';
import { useLanguage } from '../contexts/LanguageContext';

interface WorkflowStepperProps {
  activeTab: TabKey;
  onSelectTab: (tab: TabKey) => void;
}

export const WorkflowStepper: React.FC<WorkflowStepperProps> = ({ activeTab, onSelectTab }) => {
  const { rows, hasValidReport } = useDataset();
  const { t } = useLanguage();

  const steps: {
    num: number;
    tab: TabKey;
    label: string;
    detail: string;
    icon: React.ElementType;
    done: boolean;
  }[] = [
    {
      num: 1,
      tab: 'data',
      label: t.stepper.s1Title,
      detail: rows.length > 0 ? `${rows.length} ${t.stepper.s1Filled}` : t.stepper.s1Empty,
      icon: Upload,
      done: rows.length > 0
    },
    {
      num: 2,
      tab: 'analyze',
      label: t.stepper.s2Title,
      detail: hasValidReport ? t.stepper.s2Filled : t.stepper.s2Empty,
      icon: BarChart3,
      done: hasValidReport
    },
    {
      num: 3,
      tab: 'explain',
      label: t.stepper.s3Title,
      detail: t.stepper.s3Detail,
      icon: FileCheck2,
      done: false
    }
  ];

  if (!['data', 'analyze', 'explain'].includes(activeTab)) {
    return null;
  }

  return (
    <div className="mb-6 bg-white border border-slate-200 rounded-xl p-2 no-print">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        {steps.map((step) => {
          const Icon = step.icon;
          const isCurrent = activeTab === step.tab;
          return (
            <button
              key={step.tab}
              type="button"
              onClick={() => onSelectTab(step.tab)}
              className={`flex items-center gap-3 px-4 py-2.5 rounded-lg text-start transition-colors ${
                isCurrent
                  ? 'bg-slate-900 text-white'
                  : 'hover:bg-slate-50 text-slate-800'
              }`}
            >
              <span
                className={`w-7 h-7 rounded-md flex items-center justify-center text-xs font-mono font-bold shrink-0 ${
                  isCurrent
                    ? 'bg-blue-600 text-white'
                    : step.done
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                {step.done && !isCurrent ? <Check className="w-3.5 h-3.5" /> : step.num}
              </span>
              <span className="min-w-0">
                <span className="block text-xs font-semibold truncate">{step.label}</span>
                <span className={`block text-[11px] truncate ${isCurrent ? 'text-slate-300' : 'text-slate-500'}`}>
                  {step.detail}
                </span>
              </span>
              <Icon
                className={`w-4 h-4 ms-auto shrink-0 hidden md:block ${
                  isCurrent ? 'text-blue-300' : 'text-slate-400'
                }`}
              />
            </button>
          );
        })}
      </div>
    </div>
  );
};
