import { useState, useEffect, useCallback, useRef } from 'react';
import { useHelp, useHelpAnalytics } from '@/hooks';
import { StepExecutor, createStepExecutor, helpEngine, type StepExecutionContext, type StepResult } from '@/lib/helpConfig';
import { Button } from '../ui/Button';
import { cn } from '../../utils/ui';
import { 
  CheckCircleIcon, AlertCircleIcon, InfoIcon, 
  MousePointerClickIcon, KeyboardIcon, EyeIcon,
  ChevronLeftIcon, ChevronRightIcon, PlayIcon, PauseIcon,
  SkipForwardIcon, SkipBackIcon
} from '../ui/icons';
import type { HelpTopic, HelpStep, SpotlightConfig, HelpTarget } from '@notention/core/help';

function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mediaQuery.matches);
    const handler = (e: MediaQueryListEvent) => setReduced(e.matches);
    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, []);
  return reduced;
}

function useHighContrast(): boolean {
  const [highContrast, setHighContrast] = useState(false);
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-contrast: more)');
    setHighContrast(mediaQuery.matches);
    const handler = (e: MediaQueryListEvent) => setHighContrast(e.matches);
    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, []);
  return highContrast;
}

/** Sidebar chrome sits behind the View disclosure (TODO50 #3): a guided
 *  step targeting it opens the disclosure, so the executor's polling
 *  lookup finds the control on the next pass. */
function revealSidebarControls(testId: string): void {
  if (!testId.startsWith('arrange-')) return;
  const toggle = document.querySelector<HTMLElement>('[data-testid="sidebar-view-toggle"]');
  if (toggle && toggle.getAttribute('aria-expanded') !== 'true') toggle.click();
}

// Testids rendered only inside the note context rail (TODO50 #4/#8):
// the rail is invocation-only and its sections are collapsed by
// default, so a guided step targeting one of these opens the rail
// via the Context toggle and expands the containing section (same
// polling contract as above). Chat lives in a modal behind the
// rail's chat summary row.
const RAIL_TESTIDS = new Set([
  'note-context-pane', 'note-matches', 'note-replies',
  'note-status', 'note-timeline', 'missing-detail-prompt',
]);

function railSectionFor(target: HelpTarget): 'next' | 'matches' | 'replies' | 'chat' | 'rail' | null {
  const {testId, selector} = target;
  // Stepping onto a section toggle / the chat summary itself: open
  // the rail only — the step's own click does the expanding.
  if (testId === 'note-chat-open' || (testId !== undefined && /^note-section-(next|matches|replies)-toggle$/.test(testId))) return 'rail';
  if (testId === 'note-chat' || (selector !== undefined && selector.includes('note-chat'))) return 'chat';
  if (testId !== undefined) {
    if (testId.startsWith('next-step')) return 'next';
    if (testId.startsWith('match-') || (RAIL_TESTIDS.has(testId) && testId !== 'note-replies' && testId !== 'note-context-pane')) return 'matches';
    if (testId === 'note-replies' || testId === 'note-reply-input') return 'replies';
  }
  if (selector !== undefined && ['note-matches', 'match-card'].some(hint => selector.includes(hint))) return 'matches';
  return null;
}

function revealContextRail(target: HelpTarget): void {
  const section = railSectionFor(target);
  if (!section && target.testId !== 'note-context-pane') return;
  const toggle = document.querySelector<HTMLElement>('[data-testid="context-toggle"]');
  if (toggle && toggle.getAttribute('aria-pressed') !== 'true') toggle.click();
  if (!section || section === 'rail') return;
  if (section === 'chat') {
    if (!document.querySelector('[data-testid="note-chat"]')) {
      document.querySelector<HTMLElement>('[data-testid="note-chat-open"]')?.click();
    }
    return;
  }
  const sectionToggle = document.querySelector<HTMLElement>(`[data-testid="note-section-${section}-toggle"]`);
  if (sectionToggle && sectionToggle.getAttribute('aria-expanded') !== 'true') sectionToggle.click();
}

export interface HelpStepRendererProps {
  className?: string;
}

export function HelpStepRenderer({ className }: HelpStepRendererProps) {
  const { 
    currentTopic, 
    currentTopicId, 
    getProgress, 
    startTopic,
    updateStep,
    advanceStep,
    completeTopic,
    resetTopic,
    recordEvent 
  } = useHelp();
  const { trackStepRetry, trackAbandon } = useHelpAnalytics();
  
  const [executor, setExecutor] = useState<StepExecutor | null>(null);
  const [currentStepResult, setCurrentStepResult] = useState<StepResult | null>(null);
  const [isExecuting, setIsExecuting] = useState(false);
  const [showSpotlight, setShowSpotlight] = useState<{ target: HelpTarget; style?: string } | null>(null);
  const [announcement, setAnnouncement] = useState<string>('');
  
  const progress = currentTopicId ? getProgress(currentTopicId) : undefined;
  const executorRef = useRef<StepExecutor | null>(null);
  const startedTopicRef = useRef<string | null>(null);
  const executorLocaleRef = useRef<string | null>(null);
  // The executor owns step navigation; progress.currentStepIndex only
  // seeds it (resume) and persists advances. Reading the executor here
  // keeps the displayed step in sync with next/previous/skip.
  const currentStepIndex = executor
    ? executor.getContext().currentStepIndex
    : progress?.currentStepIndex ?? 0;
  const currentStep = currentTopic?.steps?.[currentStepIndex];
  const isTopicComplete = progress?.completedAt;
  
  const previousStepIndexRef = useRef(currentStepIndex);
  const liveRegionRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const highContrast = useHighContrast();

  useEffect(() => {
    if (!currentTopicId) return;
    if (!executorRef.current) {
      const exec = createStepExecutor(helpEngine, {
        onSpotlight: (config) => setShowSpotlight(config),
        onStepComplete: (stepId, success) => {
          const topicId = startedTopicRef.current;
          if (!topicId) return;
          recordEvent({ type: success ? 'step_complete' : 'step_fail', topicId, stepId, metadata: { stepId } });
        },
        getState: () => undefined,
        // Proportional visible bottom for arrival scrolling (#55): only
        // a bottom-anchored sheet (mobile) obscures the lower viewport;
        // the desktop side panel and the modal-open top bar do not.
        getVisibleBottom: () => {
          const rect = document.querySelector('[data-testid="help-overlay"]')?.getBoundingClientRect();
          return rect && rect.bottom >= window.innerHeight - 1 && rect.height < window.innerHeight
            ? rect.top
            : window.innerHeight;
        },
        findElement: (target) => {
          if (target.testId) {
            const element = document.querySelector<HTMLElement>(`[data-testid="${target.testId}"]`);
            if (!element) {
              revealSidebarControls(target.testId);
              revealContextRail(target);
            }
            return element;
          }
          if (target.selector) {
            const element = document.querySelector<HTMLElement>(target.selector);
            if (!element) revealContextRail(target);
            return element;
          }
          if (target.role && target.name) {
            const element = document.querySelector<HTMLElement>(`[role="${target.role}"][aria-label="${target.name}"]`);
            if (!element) revealContextRail(target);
            return element;
          }
          return null;
        },
      });
      executorRef.current = exec;
      setExecutor(exec);
    }
    if (startedTopicRef.current !== currentTopicId) {
      const topic = currentTopic;
      // Steps-less index entry (catalogue just switched; reload in
      // flight): wait for the full topic before starting (#52).
      if (!topic?.steps?.length) return;
      startedTopicRef.current = currentTopicId;
      executorLocaleRef.current = topic.locale ?? null;
      const exec = executorRef.current;
      startTopic(currentTopicId);
      setIsExecuting(true);
      void (async () => {
        await exec.startTopic(currentTopicId);
        const resumeIndex = getProgress(currentTopicId)?.currentStepIndex ?? 0;
        const resumeStepId = topic.steps[resumeIndex]?.id;
        const result = resumeIndex > 0 && resumeStepId
          ? await exec.jumpToStep(resumeStepId)
          : await exec.executeCurrentStep();
        setCurrentStepResult(result);
        setIsExecuting(false);
      })();
    }
  }, [currentTopicId, currentTopic, executor, startTopic, getProgress, recordEvent]);

  // Mid-tour locale switch (#52, TODO49 decision 9): when the loaded
  // topic's locale changes under an open tour, swap the executor's copy
  // to the new-language topic at the same step without re-executing it.
  useEffect(() => {
    const exec = executorRef.current;
    if (!exec || !currentTopicId || startedTopicRef.current !== currentTopicId) return;
    if (!currentTopic?.steps?.length) return;
    const locale = currentTopic.locale ?? null;
    if (executorLocaleRef.current && executorLocaleRef.current !== locale) {
      if (exec.reloadTopic(currentTopicId)) executorLocaleRef.current = locale;
    }
  }, [currentTopic, currentTopicId, executor]);

  useEffect(() => {
    // Announce step change for screen readers
    if (currentStep && currentStepIndex !== previousStepIndexRef.current) {
      setAnnouncement(`Step ${currentStepIndex + 1} of ${currentTopic?.steps?.length}: ${currentStep.title}. ${currentStep.description}`);
      previousStepIndexRef.current = currentStepIndex;
    }
  }, [currentStepIndex, currentStep, currentTopic]);

  // Manual advance only: steps execute on arrival (startTopic/jump/
  // nextStep/previousStep), the user confirms with Continue or skips a
  // step whose target/validation is unavailable in this view. A skip
  // records abandonment and persists the new index without marking the
  // step completed; advancing past the last step completes the topic.
  const advance = useCallback(async (skip: boolean) => {
    const exec = executorRef.current;
    if (!exec || !currentTopicId || !currentStep || !currentTopic) return;
    setIsExecuting(true);
    if (skip) {
      trackAbandon(currentTopicId, currentStep.id, currentStepIndex);
    } else if (currentStepResult?.success) {
      updateStep(currentTopicId, currentStepIndex, currentStep.id);
    }
    const result = await exec.nextStep();
    setCurrentStepResult(result);
    const nextIndex = exec.getContext().currentStepIndex;
    if (nextIndex >= currentTopic.steps.length) {
      completeTopic(currentTopicId);
      recordEvent({ type: 'topic_complete', topicId: currentTopicId });
    } else {
      advanceStep(currentTopicId, nextIndex);
    }
    setIsExecuting(false);
  }, [currentTopicId, currentTopic, currentStep, currentStepIndex, currentStepResult, updateStep, advanceStep, completeTopic, recordEvent, trackAbandon]);

  const handleNext = useCallback(() => advance(false), [advance]);
  const handleSkip = useCallback(() => advance(true), [advance]);

  const handlePrevious = useCallback(async () => {
    const exec = executorRef.current;
    if (!exec || !currentTopicId) return;
    setIsExecuting(true);
    const result = await exec.previousStep();
    setCurrentStepResult(result);
    advanceStep(currentTopicId, exec.getContext().currentStepIndex);
    setIsExecuting(false);
  }, [currentTopicId, advanceStep]);

  const handleRetry = useCallback(async () => {
    const exec = executorRef.current;
    if (!exec || !currentTopicId || !currentStep) return;
    trackStepRetry(currentTopicId, currentStep.id);
    setIsExecuting(true);
    const result = await exec.executeCurrentStep();
    setCurrentStepResult(result);
    setIsExecuting(false);
  }, [currentTopicId, currentStep, trackStepRetry]);

  const handleReset = useCallback(() => {
    if (!currentTopicId) return;
    resetTopic(currentTopicId);
    setCurrentStepResult(null);
    executorRef.current?.abort();
    executorRef.current = null;
    startedTopicRef.current = null;
    executorLocaleRef.current = null;
    setExecutor(null);
  }, [currentTopicId, resetTopic]);

  if (!currentTopic) {
    return (
      <div 
        className={cn('help-step-renderer', className, highContrast && 'high-contrast', reducedMotion && 'reduced-motion')}
        role="region"
        aria-label="Help step renderer - no topic selected"
      >
        <div className="text-center py-8 text-[var(--app-muted)]">
          <InfoIcon className="w-12 h-12 mx-auto mb-4 text-[var(--app-muted)]" aria-hidden="true" />
          <p className="text-lg">Select a topic to see step-by-step guidance</p>
        </div>
      </div>
    );
  }

  // Catalogue switched and the full topic is still reloading: show a
  // loading state instead of dereferencing the index entry's missing
  // steps (#52, TODO49 decision 9).
  if (!currentTopic.steps?.length) {
    return (
      <div
        className={cn('help-step-renderer', className, highContrast && 'high-contrast', reducedMotion && 'reduced-motion')}
        role="region"
        aria-label="Help step renderer - loading topic"
        data-testid="help-step-loading"
      >
        <div className="text-center py-8 text-[var(--app-muted)]">
          <p className="text-lg">Loading topic…</p>
        </div>
      </div>
    );
  }

  if (isTopicComplete) {
    return (
      <div 
        className={cn('help-step-renderer', className, highContrast && 'high-contrast', reducedMotion && 'reduced-motion')}
        role="region"
        aria-label={`${currentTopic?.title} - Completed`}
      >
        <div className="text-center py-12">
          <CheckCircleIcon className="w-16 h-16 mx-auto mb-4 text-[var(--color-success)]" aria-hidden="true" />
          <h3 className="text-xl font-bold text-[var(--app-text)] mb-2">Topic Completed!</h3>
          <p className="text-[var(--app-text-secondary)] mb-6">Great job! You've completed all steps in this topic.</p>
          <div className="flex justify-center gap-3">
            <Button 
              variant="secondary" 
              onClick={handleReset} 
              data-testid="step-reset"
              aria-label="Restart this topic from the beginning"
            >
              Restart Topic
            </Button>
            <Button 
              onClick={() => recordEvent({ type: 'topic_start', topicId: currentTopicId ?? undefined })} 
              data-testid="step-next-topic"
              aria-label="Start another topic"
            >
              Next Topic
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (!currentStep) {
    return null;
  }

  const stepProgress = (currentStepIndex + 1) / currentTopic.steps.length * 100;

  const renderStepContent = () => {
    switch (currentStep.type) {
      case 'action':
        return (
          <div className="space-y-4">
            <div className="p-4 rounded-lg bg-[var(--app-surface)] border border-[var(--app-line)]">
              <div className="flex items-start gap-3">
                <div className={cn(
                  'flex-shrink-0 w-10 h-10 rounded-lg flex items-center justify-center',
                  currentStep.action?.type === 'click' && 'bg-[var(--app-accent-soft)] text-[var(--app-accent)]',
                  currentStep.action?.type === 'fill' && 'bg-[var(--color-info-soft)] text-[var(--color-info)]',
                  currentStep.action?.type === 'wait' && 'bg-[var(--color-warning-soft)] text-[var(--color-warning)]',
                )}>
                  {currentStep.action?.type === 'click' && <MousePointerClickIcon className="w-5 h-5" />}
                  {currentStep.action?.type === 'fill' && <KeyboardIcon className="w-5 h-5" />}
                  {currentStep.action?.type === 'wait' && <InfoIcon className="w-5 h-5" />}
                </div>
                <div className="flex-1">
                  <p className="font-medium text-[var(--app-text)]">{currentStep.title}</p>
                  <p className="text-[var(--app-text-secondary)] mt-1">{currentStep.description}</p>
                </div>
              </div>
            </div>
            
            <div className="flex gap-2">
              <Button
                onClick={isExecuting ? undefined : (currentStepResult?.success ? handleNext : handleSkip)}
                disabled={isExecuting}
                data-testid="step-next"
                aria-label={isExecuting ? 'Step executing, please wait' : currentStepResult?.success ? 'Continue to next step' : 'Skip this step'}
                aria-disabled={isExecuting}
              >
                {isExecuting ? (
                  <>
                    <div className={cn('w-4 h-4 border-2 border-current border-t-transparent rounded-full mr-2', reducedMotion ? '' : 'animate-spin')} aria-hidden="true" />
                    <span className="sr-only">Executing step</span>
                    Executing...
                  </>
                ) : currentStepResult?.success ? (
                  <>
                    <CheckCircleIcon className="w-4 h-4 mr-2" aria-hidden="true" />
                    Continue
                  </>
                ) : (
                  <>
                    <SkipForwardIcon className="w-4 h-4 mr-2" aria-hidden="true" />
                    Skip Step
                  </>
                )}
              </Button>
              
              {!currentStepResult?.success && (
                <Button variant="outline" onClick={handleRetry} data-testid="step-retry" aria-label="Retry this step">
                  <ChevronLeftIcon className="w-4 h-4 mr-1" aria-hidden="true" />
                  Retry
                </Button>
              )}
            </div>
          </div>
        );

      case 'explanation':
        return (
          <div className="space-y-4">
            <div className="p-4 rounded-lg bg-[var(--app-accent-soft)] border border-[var(--app-accent)]">
              <div className="flex items-start gap-3">
                <InfoIcon className="flex-shrink-0 w-6 h-6 text-[var(--app-accent)] mt-0.5" />
                <div className="flex-1">
                  <p className="font-medium text-[var(--app-text)]">{currentStep.title}</p>
                  <p className="text-[var(--app-text-secondary)] mt-1">{currentStep.description}</p>
                </div>
              </div>
            </div>
            
            {currentStep.spotlight && (
              <div className="p-3 rounded-lg bg-[var(--app-surface)] border border-[var(--app-line)]">
                <p className="text-sm text-[var(--app-text-secondary)]">
                  <EyeIcon className="w-4 h-4 inline mr-1" />
                  This step highlights a UI element. Look for the spotlight indicator.
                </p>
              </div>
            )}
            
            <div className="flex gap-2">
              <Button 
                variant="secondary" 
                onClick={handlePrevious} 
                disabled={currentStepIndex === 0} 
                data-testid="step-prev"
                aria-label="Go to previous step"
                aria-disabled={currentStepIndex === 0}
              >
                <ChevronLeftIcon className="w-4 h-4 mr-1" aria-hidden="true" />
                Back
              </Button>
              <Button 
                onClick={handleNext} 
                data-testid="step-next"
                aria-label="Continue to next step"
              >
                Continue <ChevronRightIcon className="w-4 h-4 ml-1" aria-hidden="true" />
              </Button>
            </div>
          </div>
        );

      case 'validation':
        return (
          <div className="space-y-4">
            <div className="p-4 rounded-lg bg-[var(--app-surface)] border border-[var(--app-line)]">
              <div className="flex items-start gap-3">
                <div className={cn(
                  'flex-shrink-0 w-10 h-10 rounded-lg flex items-center justify-center',
                  currentStepResult?.success ? 'bg-[var(--color-success-soft)] text-[var(--color-success)]' : 'bg-[var(--color-warning-soft)] text-[var(--color-warning)]'
                )}>
                  {currentStepResult?.success ? <CheckCircleIcon className="w-5 h-5" /> : <AlertCircleIcon className="w-5 h-5" />}
                </div>
                <div className="flex-1">
                  <p className="font-medium text-[var(--app-text)]">{currentStep.title}</p>
                  <p className="text-[var(--app-text-secondary)] mt-1">{currentStep.description}</p>
                </div>
              </div>
            </div>
            
            {currentStepResult && !currentStepResult.success && (
              <div className="p-3 rounded-lg bg-[var(--color-error-soft)] border border-[var(--color-error)]">
                <p className="text-sm text-[var(--color-error-text)]">
                  <AlertCircleIcon className="w-4 h-4 inline mr-1" />
                  {currentStepResult.error || 'Validation failed. Please try again.'}
                </p>
              </div>
            )}
            
            <div className="flex gap-2">
              <Button 
                variant="secondary" 
                onClick={handlePrevious} 
                disabled={currentStepIndex === 0} 
                data-testid="step-prev"
                aria-label="Go to previous step"
                aria-disabled={currentStepIndex === 0}
              >
                <ChevronLeftIcon className="w-4 h-4 mr-1" aria-hidden="true" />
                Back
              </Button>
              {currentStepResult?.success ? (
                <Button 
                  onClick={handleNext} 
                  data-testid="step-next"
                  aria-label="Continue to next step"
                >
                  Continue <ChevronRightIcon className="w-4 h-4 ml-1" aria-hidden="true" />
                </Button>
              ) : (
                <>
                  <Button
                    onClick={handleRetry}
                    variant="outline"
                    data-testid="step-retry"
                    aria-label="Try this step again"
                  >
                    <ChevronLeftIcon className="w-4 h-4 mr-1" aria-hidden="true" />
                    Try Again
                  </Button>
                  <Button
                    onClick={handleSkip}
                    variant="ghost"
                    data-testid="step-skip"
                    aria-label="Skip this validation step"
                  >
                    <SkipForwardIcon className="w-4 h-4 mr-1" aria-hidden="true" />
                    Skip Step
                  </Button>
                </>
              )}
            </div>
          </div>
        );

      default:
        return (
          <div className="p-4 text-center text-[var(--app-muted)]">
            Step type not yet supported: {currentStep.type}
          </div>
        );
    }
  };

  return (
    <div 
      ref={containerRef}
      className={cn('help-step-renderer space-y-4', className, highContrast && 'high-contrast', reducedMotion && 'reduced-motion')}
      role="region"
      aria-label={`${currentTopic?.title} - Step ${currentStepIndex + 1} of ${currentTopic?.steps.length}`}
      aria-live="polite"
    >
      {/* Live region for screen reader announcements */}
      <div 
        ref={liveRegionRef}
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className="sr-only"
      >
        {announcement}
      </div>
      
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-sm text-[var(--app-muted)]">
            Step {currentStepIndex + 1} of {currentTopic.steps.length}
          </span>
          <div className="w-32 h-1.5 bg-[var(--app-line)] rounded-full overflow-hidden" role="progressbar" aria-valuenow={Math.round(stepProgress)} aria-valuemin={0} aria-valuemax={100} aria-label="Step progress">
            <div 
              className={cn('h-full bg-[var(--app-accent)]', reducedMotion ? 'transition-none' : 'transition-all duration-300')}
              style={{ width: `${stepProgress}%` }}
            />
          </div>
        </div>
      </div>

      {showSpotlight && (
        <div className="fixed inset-0 z-50 pointer-events-none" data-testid="spotlight-overlay" aria-hidden="true">
          {(() => {
            const element = showSpotlight.target.testId 
              ? document.querySelector(`[data-testid="${showSpotlight.target.testId}"]`)
              : showSpotlight.target.selector
                ? document.querySelector(showSpotlight.target.selector)
                : showSpotlight.target.role && showSpotlight.target.name
                  ? document.querySelector(`[role="${showSpotlight.target.role}"][aria-label="${showSpotlight.target.name}"]`)
                  : null;
            
            if (!element) return null;
            
            const rect = element.getBoundingClientRect();
            return (
              <div 
                className="absolute pointer-events-none"
                style={{
                  top: rect.top,
                  left: rect.left,
                  width: rect.width,
                  height: rect.height,
                }}
              >
                <div className={cn(
                  'absolute inset-0 rounded-lg border-2 border-[var(--app-accent)] shadow-[0_0_0_624.9375rem_rgba(0,0,0,0.5)]',
                  reducedMotion ? '' : 'animate-pulse'
                )} />
                <div className="absolute -top-8 left-1/2 -translate-x-1/2 px-2 py-1 bg-[var(--app-accent)] text-[var(--app-accent-text)] text-xs rounded whitespace-nowrap">
                  {currentStep?.spotlight?.position || 'Focus here'}
                </div>
              </div>
            );
          })()}
        </div>
      )}

      <div className="p-4 rounded-lg bg-[var(--app-surface)] border border-[var(--app-line)]">
        {renderStepContent()}
      </div>

      <div className="flex items-center justify-between pt-2">
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={handleReset} 
          data-testid="step-reset-topic"
          aria-label="Restart this topic from the beginning"
        >
          Restart Topic
        </Button>
        <span className="text-xs text-[var(--app-muted)]" aria-hidden="true">
          {currentStep.type === 'action' ? 'Action' : 
           currentStep.type === 'explanation' ? 'Explanation' :
           currentStep.type === 'validation' ? 'Validation' : 'Other'}
        </span>
      </div>
    </div>
  );
}