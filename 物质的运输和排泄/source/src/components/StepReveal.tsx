import React, { useEffect, useRef } from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';
import { usePresentation } from '../context/PresentationContext';
import { useLanguage } from '../context/LanguageContext';

interface StepRevealProps {
  step: number;
  title?: string;
  accentColor?: string;
  children: React.ReactNode;
}

export const StepReveal: React.FC<StepRevealProps> = ({
  step,
  accentColor = '#0F172A',
  children,
}) => {
  const { presentationMode, currentStep, totalSteps, nextStep } = usePresentation();
  const { t } = useLanguage();
  const cardRef = useRef<HTMLDivElement | null>(null);

  const isVisible = !presentationMode || step <= currentStep;
  const isCurrent = presentationMode && step === currentStep;
  const hasMore = presentationMode && step === currentStep && currentStep < totalSteps;

  useEffect(() => {
    if (presentationMode && step === currentStep && step > 1 && cardRef.current) {
      const timer = setTimeout(() => {
        cardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [presentationMode, step, currentStep]);

  if (!isVisible) return null;

  return (
    <div
      ref={cardRef}
      className={`teaching-step animate-step-in rounded-2xl bg-white p-6 sm:p-7 shadow-sm transition-all ${
        isCurrent
          ? 'ring-2 ring-offset-2 ring-slate-900/15 border border-slate-300'
          : 'border border-slate-200'
      }`}
      style={isCurrent ? { borderLeftWidth: '5px', borderLeftColor: accentColor } : undefined}
    >
      {children}

      {hasMore && (
        <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4">
          <span className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-700">
            <Sparkles className="h-4 w-4 text-amber-500" />
            <span>
              {t(
                '演示模式：按键盘 → 或空格键继续揭露下一知识点',
                'Presentation Mode: Press → or Space to reveal the next concept'
              )}
            </span>
          </span>
          <button
            type="button"
            onClick={nextStep}
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-base font-semibold text-white hover:bg-slate-800 transition"
          >
            <span>
              {t('继续下一节', 'Next Section')} ({currentStep}/{totalSteps})
            </span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
};
