import { create } from 'zustand';
import { WorkshopProgress } from '@/types';

interface ProgressStore {
  progress: WorkshopProgress;
  setCurrentStep: (stepId: string) => void;
  markStepCompleted: (stepId: string) => void;
  resetProgress: () => void;
}

const initialProgress: WorkshopProgress = {
  currentStep: 'welcome',
  completedSteps: [],
  startedAt: new Date(),
  lastUpdated: new Date()
};

export const useProgressStore = create<ProgressStore>((set) => ({
  progress: initialProgress,
  setCurrentStep: (stepId: string) =>
    set((state) => ({
      progress: {
        ...state.progress,
        currentStep: stepId,
        lastUpdated: new Date()
      }
    })),
  markStepCompleted: (stepId: string) =>
    set((state) => {
      const isAlreadyCompleted = state.progress.completedSteps.includes(stepId);
      return {
        progress: {
          ...state.progress,
          completedSteps: isAlreadyCompleted 
            ? state.progress.completedSteps 
            : [...state.progress.completedSteps, stepId],
          lastUpdated: new Date()
        }
      };
    }),
  resetProgress: () => set({ progress: initialProgress })
}));