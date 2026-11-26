import React from 'react';
import { CheckCircle2, Circle, Loader2, Sparkles, ShieldCheck } from 'lucide-react';

export type GenerationStep = 'idle' | 'analyzing' | 'competitors' | 'generating' | 'auditing' | 'complete';

interface ProgressBarProps {
  currentStep: GenerationStep;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({ currentStep }) => {
  if (currentStep === 'idle') return null;

  const steps = [
    { key: 'analyzing', title: 'Product & Brand Analysis', desc: 'Extracting variants, computed styles & palette' },
    { key: 'competitors', title: 'Competitor Intelligence', desc: 'Crawling 8 Indian D2C leaders & extracting patterns' },
    { key: 'generating', title: 'Generating 4 Design Directions', desc: 'Story Led, Benefit Grid, Social Proof & Offer' },
    { key: 'auditing', title: 'Memory Check & SEO/AEO/GEO QA', desc: 'Verifying layout uniqueness & rich result schemas' },
  ];

  const getStepStatus = (stepKey: string) => {
    const order = ['analyzing', 'competitors', 'generating', 'auditing', 'complete'];
    const currentIndex = order.indexOf(currentStep);
    const stepIndex = order.indexOf(stepKey);

    if (currentStep === 'complete' || currentIndex > stepIndex) return 'done';
    if (currentIndex === stepIndex) return 'active';
    return 'pending';
  };

  return (
    <div className="bg-slate-900/90 border-b border-slate-800 py-6 px-4">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-indigo-400 animate-pulse" />
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-400">
              {currentStep === 'complete' ? 'Generation Complete & Ready for Review' : 'Live Generation Pipeline Active'}
            </span>
          </div>
          {currentStep === 'complete' && (
            <span className="flex items-center gap-1.5 text-xs font-semibold text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>All 4 Designs Passed Quality Bar</span>
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {steps.map((s, idx) => {
            const status = getStepStatus(s.key);
            return (
              <div
                key={s.key}
                className={`p-3.5 rounded-xl border transition-all ${
                  status === 'done'
                    ? 'bg-slate-800/40 border-emerald-500/30'
                    : status === 'active'
                    ? 'bg-indigo-950/40 border-indigo-500/60 shadow-lg shadow-indigo-500/10'
                    : 'bg-slate-900/40 border-slate-800/80 opacity-60'
                }`}
              >
                <div className="flex items-center gap-2.5 mb-1.5">
                  {status === 'done' ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  ) : status === 'active' ? (
                    <Loader2 className="w-4 h-4 text-indigo-400 animate-spin shrink-0" />
                  ) : (
                    <Circle className="w-4 h-4 text-slate-600 shrink-0" />
                  )}
                  <span className={`text-xs font-bold ${status === 'active' ? 'text-indigo-300' : status === 'done' ? 'text-emerald-300' : 'text-slate-400'}`}>
                    Step {idx + 1}: {s.title}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 pl-6 leading-relaxed">
                  {s.desc}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
