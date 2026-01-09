'use client';

import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';

// Tutorial step definition
export interface TutorialStep {
  id: string;
  targetSelector: string;
  title: string;
  description: string;
  position?: 'top' | 'bottom' | 'left' | 'right';
}

// Tutorial definition
export interface Tutorial {
  id: string;
  name: string;
  steps: TutorialStep[];
}

// Context state
interface TutorialContextState {
  // State
  isActive: boolean;
  currentTutorial: Tutorial | null;
  currentStepIndex: number;
  completedTutorials: string[];
  
  // Actions
  startTutorial: (tutorial: Tutorial) => void;
  nextStep: () => void;
  prevStep: () => void;
  skipTutorial: () => void;
  completeTutorial: () => void;
  resetAllTutorials: () => void;
  hasTutorialCompleted: (tutorialId: string) => boolean;
}

const STORAGE_KEY = 'elivra_completed_tutorials';

const TutorialContext = createContext<TutorialContextState | undefined>(undefined);

export function TutorialProvider({ children }: { children: ReactNode }) {
  const [isActive, setIsActive] = useState(false);
  const [currentTutorial, setCurrentTutorial] = useState<Tutorial | null>(null);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [completedTutorials, setCompletedTutorials] = useState<string[]>([]);
  const [isHydrated, setIsHydrated] = useState(false);

  // Load completed tutorials from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        setCompletedTutorials(JSON.parse(stored));
      }
    } catch (e) {
      console.error('Error loading tutorial state:', e);
    }
    setIsHydrated(true);
  }, []);

  // Save to localStorage whenever completedTutorials changes
  useEffect(() => {
    if (isHydrated) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(completedTutorials));
      } catch (e) {
        console.error('Error saving tutorial state:', e);
      }
    }
  }, [completedTutorials, isHydrated]);

  const startTutorial = useCallback((tutorial: Tutorial) => {
    if (completedTutorials.includes(tutorial.id)) {
      return; // Already completed
    }
    setCurrentTutorial(tutorial);
    setCurrentStepIndex(0);
    setIsActive(true);
  }, [completedTutorials]);

  const nextStep = useCallback(() => {
    if (!currentTutorial) return;
    
    if (currentStepIndex < currentTutorial.steps.length - 1) {
      setCurrentStepIndex(prev => prev + 1);
    } else {
      // Last step - complete the tutorial inline to avoid circular dependency
      if (!completedTutorials.includes(currentTutorial.id)) {
        setCompletedTutorials(prev => [...prev, currentTutorial.id]);
      }
      setIsActive(false);
      setCurrentTutorial(null);
      setCurrentStepIndex(0);
    }
  }, [currentTutorial, currentStepIndex, completedTutorials]);

  const prevStep = useCallback(() => {
    if (currentStepIndex > 0) {
      setCurrentStepIndex(prev => prev - 1);
    }
  }, [currentStepIndex]);

  const completeTutorial = useCallback(() => {
    if (currentTutorial && !completedTutorials.includes(currentTutorial.id)) {
      setCompletedTutorials(prev => [...prev, currentTutorial.id]);
    }
    setIsActive(false);
    setCurrentTutorial(null);
    setCurrentStepIndex(0);
  }, [currentTutorial, completedTutorials]);

  const skipTutorial = useCallback(() => {
    completeTutorial();
  }, [completeTutorial]);

  const resetAllTutorials = useCallback(() => {
    setCompletedTutorials([]);
    setIsActive(false);
    setCurrentTutorial(null);
    setCurrentStepIndex(0);
  }, []);

  const hasTutorialCompleted = useCallback((tutorialId: string) => {
    return completedTutorials.includes(tutorialId);
  }, [completedTutorials]);

  return (
    <TutorialContext.Provider
      value={{
        isActive,
        currentTutorial,
        currentStepIndex,
        completedTutorials,
        startTutorial,
        nextStep,
        prevStep,
        skipTutorial,
        completeTutorial,
        resetAllTutorials,
        hasTutorialCompleted,
      }}
    >
      {children}
    </TutorialContext.Provider>
  );
}

export function useTutorial() {
  const context = useContext(TutorialContext);
  if (context === undefined) {
    throw new Error('useTutorial must be used within a TutorialProvider');
  }
  return context;
}
