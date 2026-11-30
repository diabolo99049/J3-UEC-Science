import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

interface PresentationContextValue {
  presentationMode: boolean;
  setPresentationMode: (enabled: boolean) => void;
  currentStep: number;
  totalSteps: number;
  setTotalSteps: (total: number) => void;
  nextStep: () => void;
  prevStep: () => void;
  expandAll: () => void;
  resetSteps: () => void;
  goToStep: (step: number) => void;
}

const PresentationContext = createContext<PresentationContextValue | null>(null);

export const PresentationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [presentationMode, setPresentationMode] = useState<boolean>(true);
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [totalSteps, setTotalStepsState] = useState<number>(1);

  const setTotalSteps = useCallback((total: number) => {
    const safeTotal = Math.max(1, total);
    setTotalStepsState(safeTotal);
    setCurrentStep(1);
  }, []);

  const nextStep = useCallback(() => {
    setCurrentStep((prev) => Math.min(totalSteps, prev + 1));
  }, [totalSteps]);

  const prevStep = useCallback(() => {
    setCurrentStep((prev) => Math.max(1, prev - 1));
  }, []);

  const expandAll = useCallback(() => {
    setCurrentStep(totalSteps);
  }, [totalSteps]);

  const resetSteps = useCallback(() => {
    setCurrentStep(1);
  }, []);

  const goToStep = useCallback(
    (step: number) => {
      setCurrentStep(Math.max(1, Math.min(totalSteps, step)));
    },
    [totalSteps]
  );

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!presentationMode) return;
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || target?.isContentEditable) {
        return;
      }

      if (e.key === 'ArrowRight' || e.code === 'Space') {
        // Avoid intercepting Space when a button/link has explicit focus
        if (e.code === 'Space' && (tag === 'button' || tag === 'a')) {
          return;
        }
        e.preventDefault();
        nextStep();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        prevStep();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [presentationMode, nextStep, prevStep]);

  return (
    <PresentationContext.Provider
      value={{
        presentationMode,
        setPresentationMode,
        currentStep,
        totalSteps,
        setTotalSteps,
        nextStep,
        prevStep,
        expandAll,
        resetSteps,
        goToStep,
      }}
    >
      {children}
    </PresentationContext.Provider>
  );
};

export function usePresentation() {
  const ctx = useContext(PresentationContext);
  if (!ctx) {
    throw new Error('usePresentation must be used within PresentationProvider');
  }
  return ctx;
}
