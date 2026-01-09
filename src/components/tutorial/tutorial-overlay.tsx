'use client';

import React, { useEffect, useState, useRef } from 'react';
import { useTutorial } from './tutorial-provider';
import { X, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface Position {
  top: number;
  left: number;
  width: number;
  height: number;
}

export function TutorialOverlay() {
  const { isActive, currentTutorial, currentStepIndex, nextStep, prevStep, skipTutorial } = useTutorial();
  const [targetPosition, setTargetPosition] = useState<Position | null>(null);
  const [popoverPosition, setPopoverPosition] = useState<{ top: number; left: number }>({ top: 0, left: 0 });
  const [isMobile, setIsMobile] = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);

  const currentStep = currentTutorial?.steps[currentStepIndex];
  const totalSteps = currentTutorial?.steps.length || 0;
  const isLastStep = currentStepIndex === totalSteps - 1;
  const isFirstStep = currentStepIndex === 0;

  // Track mobile screen size
  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 640);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    if (!isActive || !currentStep) {
      setTargetPosition(null);
      return;
    }

    const findTarget = () => {
      const target = document.querySelector(currentStep.targetSelector);
      if (target) {
        const rect = target.getBoundingClientRect();
        const scrollY = window.scrollY;
        const scrollX = window.scrollX;
        
        setTargetPosition({
          top: rect.top + scrollY,
          left: rect.left + scrollX,
          width: rect.width,
          height: rect.height,
        });

        // Scroll element into view
        target.scrollIntoView({ behavior: 'smooth', block: 'center' });
      } else {
        // Element not found, skip to next step or complete
        console.warn(`Tutorial target not found: ${currentStep.targetSelector}`);
        setTargetPosition(null);
      }
    };

    // Small delay to allow DOM to render
    const timer = setTimeout(findTarget, 100);
    
    // Recalculate on resize/scroll
    window.addEventListener('resize', findTarget);
    window.addEventListener('scroll', findTarget);

    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', findTarget);
      window.removeEventListener('scroll', findTarget);
    };
  }, [isActive, currentStep]);

  // Calculate popover position
  useEffect(() => {
    if (!targetPosition || !popoverRef.current) return;

    const popoverRect = popoverRef.current.getBoundingClientRect();
    const padding = 16;
    const position = currentStep?.position || 'bottom';

    let top = 0;
    let left = 0;

    switch (position) {
      case 'top':
        top = targetPosition.top - popoverRect.height - padding;
        left = targetPosition.left + (targetPosition.width / 2) - (popoverRect.width / 2);
        break;
      case 'bottom':
        top = targetPosition.top + targetPosition.height + padding;
        left = targetPosition.left + (targetPosition.width / 2) - (popoverRect.width / 2);
        break;
      case 'left':
        top = targetPosition.top + (targetPosition.height / 2) - (popoverRect.height / 2);
        left = targetPosition.left - popoverRect.width - padding;
        break;
      case 'right':
        top = targetPosition.top + (targetPosition.height / 2) - (popoverRect.height / 2);
        left = targetPosition.left + targetPosition.width + padding;
        break;
    }

    // Ensure popover stays within viewport
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;
    const scrollY = window.scrollY;

    if (left < padding) left = padding;
    if (left + popoverRect.width > viewportWidth - padding) {
      left = viewportWidth - popoverRect.width - padding;
    }
    if (top < scrollY + padding) top = scrollY + padding;
    if (top + popoverRect.height > scrollY + viewportHeight - padding) {
      top = scrollY + viewportHeight - popoverRect.height - padding;
    }


    setPopoverPosition({ top, left });
  }, [targetPosition, currentStep?.position]);

  if (!isActive || !currentStep) return null;

  return (
    <>
      {/* Spotlight overlay - uses box-shadow to create a "cutout" effect */}
      {targetPosition ? (
        <div
          className="fixed inset-0 z-[9998] pointer-events-auto"
          onClick={skipTutorial}
          style={{
            boxShadow: `
              0 0 0 4px rgba(212, 175, 55, 0.8),
              0 0 0 9999px rgba(0, 0, 0, 0.75)
            `,
            top: targetPosition.top - 8,
            left: targetPosition.left - 8,
            width: targetPosition.width + 16,
            height: targetPosition.height + 16,
            borderRadius: '12px',
            position: 'fixed',
          }}
        />
      ) : (
        <div 
          className="fixed inset-0 z-[9998] bg-black/75" 
          onClick={skipTutorial} 
        />
      )}

      {/* Highlight ring around target */}
      {targetPosition && (
        <div
          className="fixed z-[9999] rounded-xl pointer-events-none"
          style={{
            top: targetPosition.top - 8,
            left: targetPosition.left - 8,
            width: targetPosition.width + 16,
            height: targetPosition.height + 16,
            boxShadow: '0 0 0 4px rgba(212, 175, 55, 0.9), 0 0 20px rgba(212, 175, 55, 0.4)',
            animation: 'pulse 2s ease-in-out infinite',
          }}
        />
      )}

      {/* Popover - fixed at bottom on mobile, positioned relative to element on desktop */}
      <div
        ref={popoverRef}
        className={cn(
          "fixed z-[10000] bg-white rounded-xl shadow-2xl border border-brand/10 overflow-hidden animate-fade-up-soft",
          isMobile ? "left-4 right-4 bottom-4" : "w-[380px]"
        )}
        style={
          isMobile
            ? {}
            : {
                top: popoverPosition.top,
                left: Math.max(16, Math.min(popoverPosition.left, window?.innerWidth - 400 || popoverPosition.left)),
              }
        }
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-brand to-brand-accent p-2.5 sm:p-4 text-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 sm:gap-2">
              <Sparkles className="h-3.5 w-3.5 sm:h-5 sm:w-5" />
              <span className="text-[10px] sm:text-sm font-medium opacity-90">
                Step {currentStepIndex + 1} of {totalSteps}
              </span>
            </div>
            <button
              onClick={skipTutorial}
              className="p-0.5 sm:p-1 hover:bg-white/20 rounded-full transition-colors"
            >
              <X className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </button>
          </div>
          <h3 className="text-sm sm:text-lg font-bold mt-1.5 sm:mt-2 font-playfair-display">{currentStep.title}</h3>
        </div>

        {/* Content */}
        <div className="p-2.5 sm:p-4">
          <p className="text-slate-gray text-[11px] sm:text-sm leading-relaxed">{currentStep.description}</p>
        </div>

        {/* Progress dots */}
        <div className="flex justify-center gap-1 sm:gap-1.5 pb-2 sm:pb-3">
          {Array.from({ length: totalSteps }).map((_, i) => (
            <div
              key={i}
              className={cn(
                'w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full transition-all',
                i === currentStepIndex
                  ? 'bg-brand-accent w-4 sm:w-6'
                  : i < currentStepIndex
                  ? 'bg-brand'
                  : 'bg-gray-200'
              )}
            />
          ))}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between p-3 sm:p-4 border-t border-gray-100 bg-gray-50/50">
          <Button
            variant="ghost"
            size="sm"
            onClick={skipTutorial}
            className="text-slate-gray hover:text-brand text-xs sm:text-sm px-2 sm:px-3"
          >
            Skip
          </Button>
          <div className="flex gap-2">
            {!isFirstStep && (
              <Button
                variant="outline"
                size="sm"
                onClick={prevStep}
                className="btn-outline-gold text-xs sm:text-sm px-2 sm:px-3"
              >
                <ChevronLeft className="h-3 w-3 sm:h-4 sm:w-4 mr-0.5 sm:mr-1" />
                Back
              </Button>
            )}
            <Button
              size="sm"
              onClick={nextStep}
              className="btn-gradient-primary text-xs sm:text-sm px-3 sm:px-4"
            >
              {isLastStep ? 'Finish' : 'Next'}
              {!isLastStep && <ChevronRight className="h-3 w-3 sm:h-4 sm:w-4 ml-0.5 sm:ml-1" />}
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}
