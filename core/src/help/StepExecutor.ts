import type { HelpTopic, HelpStep, HelpAction, HelpValidation, HelpTarget, SpotlightConfig } from '../types/help.js';
import { HelpEngine } from './HelpEngine.js';
import { TopicLoader } from './TopicLoader.js';

export interface StepExecutionContext {
  currentStepIndex: number;
  completedSteps: Set<string>;
  stepAttempts: Record<string, number>;
  variables: Record<string, unknown>;
  onSpotlight?: (config: SpotlightConfig) => void;
  onAutoAdvance?: () => void;
  onStepComplete?: (stepId: string, success: boolean) => void;
  getState?: (path: string) => unknown;
  findElement?: (target: HelpTarget) => HTMLElement | null;
  /** How long arrival actions/validations poll for their target to
   *  appear before reporting 'Element not found' (async-mounted lazy
   *  surfaces: editor, settings). Default 10000 ms; 0 = single lookup. */
  actionTargetTimeoutMs?: number;
  /** Viewport Y below which content is obscured (the mobile help
   *  sheet's top edge, supplied by the UI layer). Proportional by
   *  construction — a fraction of viewport height, never a measured
   *  pixel constant. Omit for the full viewport height. */
  getVisibleBottom?: () => number;
}

export interface StepResult {
  success: boolean;
  nextStepIndex?: number | undefined;
  error?: string | undefined;
  shouldAutoAdvance: boolean;
}

/** Visible enough to act on in-page: offsetParent covers display:none
 * hiding (the mobile settings directory); fixed elements report a null
 * offsetParent but have client rects. Stub elements without either
 * property report visible, preserving unit-test behavior. */
export function isElementVisible(element: HTMLElement): boolean {
  return element.offsetParent !== null || (element.getClientRects?.().length ?? 0) > 0;
}

/** Scroll the acted-on control above the visible-bottom line (the
 *  mobile help sheet's top edge, a proportional fraction of viewport
 *  height) on step arrival, so its effect is visible during the step
 *  instead of behind/under the sheet (#52 decision 5, proportional
 *  rework #55). Scrolls each scrollable ancestor by the clamped
 *  excess, accumulating up the chain until the control fits or no
 *  ancestor can scroll further — where no ancestor can scroll
 *  (content fits its container at this viewport size) the control's
 *  position is layout-determined and this cannot lift it. Instant,
 *  not smooth, so arrival geometry is final immediately. Stub
 *  elements in unit tests need not provide these APIs. */
function scrollActedIntoView(element: HTMLElement, visibleBottom: number): void {
  if (!element.getBoundingClientRect?.()) {
    element.scrollIntoView?.({behavior: 'auto', block: 'start'});
    return;
  }
  let ancestor = element.parentElement;
  while (ancestor) {
    const rect = element.getBoundingClientRect();
    const delta = rect.bottom > visibleBottom ? rect.bottom - visibleBottom
      : rect.top < 0 ? rect.top : 0;
    if (delta === 0) return;
    if (ancestor.scrollHeight > ancestor.clientHeight) {
      const maxTop = ancestor.scrollHeight - ancestor.clientHeight;
      ancestor.scrollTo({top: Math.min(Math.max(ancestor.scrollTop + delta, 0), maxTop), behavior: 'auto'});
    }
    ancestor = ancestor.parentElement;
  }
  const rect = element.getBoundingClientRect();
  if (rect.bottom > visibleBottom || rect.top < 0) {
    element.scrollIntoView?.({behavior: 'auto', block: 'start'});
  }
}

function viewportBottom(): number {
  return typeof window !== 'undefined' ? window.innerHeight : Number.POSITIVE_INFINITY;
}

/** Native prototype setter bypasses React's value tracker, so the
 * dispatched events register as real changes (#33). */
function setNativeValue(element: HTMLElement, value: string): void {
  const setter = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(element), 'value')?.set;
  if (setter) setter.call(element, value);
  else (element as HTMLInputElement).value = value;
}

// Contenteditable (TipTap/ProseMirror) has no value setter: typing must go
// through DOM editing. insertText via execCommand is the verified Chromium
// path (spike #38: synthetic InputEvent/KeyboardEvent alone insert nothing);
// the range-insert fallback covers engines without it.
function fillContentEditable(element: HTMLElement, text: string): boolean {
  element.focus?.();
  const doc = element.ownerDocument ?? globalThis.document;
  if (!doc) return false;
  const sel = doc.getSelection?.();
  if (sel && typeof doc.createRange === 'function') {
    const range = doc.createRange();
    range.selectNodeContents(element);
    range.collapse(false);
    sel.removeAllRanges();
    sel.addRange(range);
  }
  if (typeof doc.execCommand === 'function' && doc.execCommand('insertText', false, text)) return true;
  if (typeof doc.createRange !== 'function' || typeof doc.createTextNode !== 'function') return false;
  const range = sel?.rangeCount ? sel.getRangeAt(0) : doc.createRange();
  if (!sel?.rangeCount) { range.selectNodeContents(element); range.collapse(false); }
  range.insertNode(doc.createTextNode(text));
  const InputCtor = globalThis.InputEvent;
  element.dispatchEvent(InputCtor
    ? new InputCtor('input', {bubbles: true, inputType: 'insertText', data: text})
    : new Event('input', {bubbles: true}));
  return true;
}

export class StepExecutor {
  private engine: HelpEngine | TopicLoader;
  private context: StepExecutionContext;
  private currentTopic: HelpTopic | null = null;
  private abortController: AbortController | null = null;

  constructor(engine: HelpEngine | TopicLoader, context: Partial<StepExecutionContext> = {}) {
    this.engine = engine;
    this.context = {
      currentStepIndex: 0,
      completedSteps: new Set(),
      stepAttempts: {},
      variables: {},
      ...context,
    };
  }

  async startTopic(topicId: string): Promise<{ success: boolean; error?: string }> {
    const topic = this.engine.getTopic(topicId);
    if (!topic) {
      return { success: false, error: `Topic not found: ${topicId}` };
    }

    this.currentTopic = topic;
    this.context.currentStepIndex = 0;
    this.context.completedSteps.clear();
    this.context.stepAttempts = {};
    this.abortController = new AbortController();

    return { success: true };
  }

  /** Swap in a freshly loaded copy of the open topic (mid-tour locale
   *  switch, #52) at the same step index, clamped to its length, without
   *  re-executing the step — re-acting could double-apply effects such as
   *  toggles. Returns false while no steps-bearing copy is loaded. */
  reloadTopic(topicId: string): boolean {
    const topic = this.engine.getTopic(topicId);
    if (!topic?.steps?.length) return false;
    this.currentTopic = topic;
    this.context.currentStepIndex = Math.min(this.context.currentStepIndex, topic.steps.length - 1);
    return true;
  }

  async executeCurrentStep(): Promise<StepResult> {
    if (!this.currentTopic) {
      return { success: false, error: 'No topic started', shouldAutoAdvance: false };
    }

    const step = this.currentTopic.steps[this.context.currentStepIndex];
    if (!step) {
      return { success: false, error: 'No more steps', shouldAutoAdvance: false };
    }

    this.context.stepAttempts[step.id] = (this.context.stepAttempts[step.id] || 0) + 1;

    try {
      let result: StepResult;

      switch (step.type) {
        case 'action':
          result = await this.executeAction(step);
          break;
        case 'explanation':
          result = await this.executeExplanation(step);
          break;
        case 'validation':
          result = await this.executeValidation(step);
          break;
        case 'choice':
          result = await this.executeChoice(step);
          break;
        case 'branching':
          result = await this.executeBranching(step);
          break;
        default:
          result = { success: false, error: `Unknown step type: ${step.type}`, shouldAutoAdvance: false };
      }

      if (result.success) {
        this.context.completedSteps.add(step.id);
        this.context.onStepComplete?.(step.id, true);
        
        // autoAdvance is reserved (#52, TODO49 decision 8): no shipped
        // topic sets it (stripped #49) and the shipped renderer wires no
        // onAutoAdvance (manual advance by design). The schema field and
        // this guard stay for a future wired behaviour change; do not
        // add topic flags until a consumer is wired.
        if (step.autoAdvance || result.shouldAutoAdvance) {
          this.context.onAutoAdvance?.();
        }
      } else {
        this.context.onStepComplete?.(step.id, false);
      }

      return result;
    } catch (error) {
      return { 
        success: false, 
        error: error instanceof Error ? error.message : String(error), 
        shouldAutoAdvance: false 
      };
    }
  }

  async nextStep(): Promise<StepResult> {
    if (!this.currentTopic) {
      return { success: false, error: 'No topic started', shouldAutoAdvance: false };
    }

    this.context.currentStepIndex++;
    
    if (this.context.currentStepIndex >= this.currentTopic.steps.length) {
      return { success: true, shouldAutoAdvance: false }; // Topic complete
    }

    return this.executeCurrentStep();
  }

  async previousStep(): Promise<StepResult> {
    if (!this.currentTopic) {
      return { success: false, error: 'No topic started', shouldAutoAdvance: false };
    }

    this.context.currentStepIndex = Math.max(0, this.context.currentStepIndex - 1);
    return this.executeCurrentStep();
  }

  async jumpToStep(stepId: string): Promise<StepResult> {
    if (!this.currentTopic) {
      return { success: false, error: 'No topic started', shouldAutoAdvance: false };
    }

    const index = this.currentTopic.steps.findIndex(s => s.id === stepId);
    if (index === -1) {
      return { success: false, error: `Step not found: ${stepId}`, shouldAutoAdvance: false };
    }

    this.context.currentStepIndex = index;
    return this.executeCurrentStep();
  }

  getCurrentStep(): HelpStep | null {
    if (!this.currentTopic) return null;
    return this.currentTopic.steps[this.context.currentStepIndex] ?? null;
  }

  getProgress(): { current: number; total: number; percent: number } {
    if (!this.currentTopic) return { current: 0, total: 0, percent: 0 };
    return {
      current: this.context.currentStepIndex + 1,
      total: this.currentTopic.steps.length,
      percent: ((this.context.currentStepIndex + 1) / this.currentTopic.steps.length) * 100,
    };
  }

  getContext(): Readonly<StepExecutionContext> {
    return this.context;
  }

  abort(): void {
    this.abortController?.abort();
  }

  private targetTimeoutMs(): number {
    return this.context.actionTargetTimeoutMs ?? 10_000;
  }

  /** Arrival actions race async-mounted surfaces (lazy editor #95,
   *  lazy settings #99): poll for the target instead of reporting
   *  'Element not found' on the first lookup. Existence only —
   *  visibility/fallback semantics stay with the caller. */
  private async waitForElement(target?: HelpTarget): Promise<HTMLElement | null> {
    if (!target) return null;
    let element = this.context.findElement?.(target) ?? null;
    const deadline = Date.now() + this.targetTimeoutMs();
    while (!element && Date.now() < deadline) {
      await new Promise(resolve => setTimeout(resolve, 50));
      element = this.context.findElement?.(target) ?? null;
    }
    return element;
  }

  private async executeAction(step: HelpStep): Promise<StepResult> {
    if (!step.action) {
      return { success: false, error: 'No action defined', shouldAutoAdvance: false };
    }

    const { type, value, options } = step.action;

    switch (type) {
      case 'click': {
        let element = this.context.findElement?.(step.target!) ?? null;
        let fallback = step.fallbackTarget
          ? this.context.findElement?.(step.fallbackTarget) ?? null
          : null;
        // Neither side mounted yet (async surface): poll for either
        // instead of failing on first lookup (#99).
        if (!element && !fallback) {
          const deadline = Date.now() + this.targetTimeoutMs();
          while (Date.now() < deadline) {
            await new Promise(resolve => setTimeout(resolve, 50));
            element ??= this.context.findElement?.(step.target!) ?? null;
            fallback ??= step.fallbackTarget
              ? this.context.findElement?.(step.fallbackTarget) ?? null
              : null;
            if (element || fallback) break;
          }
        }
        // Dual-target (#39): when the target is absent or hidden at this
        // viewport, act on the declared fallback instead (visible control
        // with the same effect, e.g. the mobile settings Section select).
        // Without a usable fallback the primary is still clicked, matching
        // pre-#39 behavior for targets hidden at this viewport.
        const visible = element !== null && element !== undefined && isElementVisible(element);
        const acted = visible ? element : fallback ?? element ?? null;
        if (!acted) {
          return { success: false, error: 'Element not found', shouldAutoAdvance: false };
        }
        scrollActedIntoView(acted, this.context.getVisibleBottom?.() ?? viewportBottom());
        // Rail section toggles in topics mean "open this section"; the
        // slice-1 rail defaults content-bearing sections open, so
        // re-clicking an expanded toggle would close what the step
        // exists to open (TODO50 §2.3 slice 2 guided fix).
        const actedTestId = typeof acted.getAttribute === 'function' ? acted.getAttribute('data-testid') : null;
        const alreadyOpenSection = actedTestId !== null
            && actedTestId.startsWith('note-section-')
            && actedTestId.endsWith('-toggle')
            && acted.getAttribute?.('aria-expanded') === 'true';
        if (alreadyOpenSection) {
          return { success: true, shouldAutoAdvance: true };
        }
        if (acted === fallback && acted.tagName === 'SELECT') {
          setNativeValue(acted, value ?? '');
          acted.dispatchEvent(new Event('input', { bubbles: true }));
          acted.dispatchEvent(new Event('change', { bubbles: true }));
        } else {
          acted.click();
        }
        return { success: true, shouldAutoAdvance: true };
      }
      case 'fill': {
        const element = await this.waitForElement(step.target) as (HTMLInputElement | HTMLTextAreaElement | HTMLElement) | null;
        if (element) {
          scrollActedIntoView(element, this.context.getVisibleBottom?.() ?? viewportBottom());
          if (element.isContentEditable) {
            return fillContentEditable(element, value ?? '')
              ? { success: true, shouldAutoAdvance: true }
              : { success: false, error: 'Contenteditable insert failed', shouldAutoAdvance: false };
          }
          setNativeValue(element, value ?? '');
          element.dispatchEvent(new Event('input', { bubbles: true }));
          element.dispatchEvent(new Event('change', { bubbles: true }));
          return { success: true, shouldAutoAdvance: true };
        }
        return { success: false, error: 'Element not found', shouldAutoAdvance: false };
      }
      case 'key': {
        const element = await this.waitForElement(step.target);
        const key = value ?? (options?.key as string | undefined);
        if (!element || !key) return { success: false, error: !element ? 'Element not found' : 'No key defined', shouldAutoAdvance: false };
        scrollActedIntoView(element, this.context.getVisibleBottom?.() ?? viewportBottom());
        for (const type of ['keydown', 'keyup'] as const) {
          const KeyboardCtor = globalThis.KeyboardEvent;
          element.dispatchEvent(KeyboardCtor
            ? new KeyboardCtor(type, { key, bubbles: true, cancelable: true })
            : Object.assign(new Event(type, { bubbles: true, cancelable: true }), { key }));
        }
        return { success: true, shouldAutoAdvance: true };
      }
      case 'hover': {
        const element = await this.waitForElement(step.target);
        if (element) {
          scrollActedIntoView(element, this.context.getVisibleBottom?.() ?? viewportBottom());
          element.dispatchEvent(new Event('mouseenter', { bubbles: true }));
          return { success: true, shouldAutoAdvance: true };
        }
        return { success: false, error: 'Element not found', shouldAutoAdvance: false };
      }
      case 'scroll': {
        const element = await this.waitForElement(step.target);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'center' });
          return { success: true, shouldAutoAdvance: true };
        }
        return { success: false, error: 'Element not found', shouldAutoAdvance: false };
      }
      case 'wait': {
        const duration = options?.duration as number ?? 1000;
        await new Promise(resolve => setTimeout(resolve, duration));
        return { success: true, shouldAutoAdvance: true };
      }
      case 'navigate': {
        const url = value as string;
        if (url.startsWith('#')) {
          window.location.hash = url;
        } else {
          window.location.href = url;
        }
        return { success: true, shouldAutoAdvance: true };
      }
      default:
        return { success: false, error: `Unknown action type: ${type}`, shouldAutoAdvance: false };
    }
  }

  private async executeExplanation(step: HelpStep): Promise<StepResult> {
    if (step.spotlight) {
      this.context.onSpotlight?.(step.spotlight);
    }
    return { success: true, shouldAutoAdvance: false };
  }

  private async executeValidation(step: HelpStep): Promise<StepResult> {
    if (!step.validation) {
      return { success: false, error: 'No validation defined', shouldAutoAdvance: false };
    }

    const { type, statePath, expectedValue, target, customValidator } = step.validation;

    switch (type) {
      case 'stateEquals': {
        const actualValue = this.context.getState?.(statePath!);
        const success = JSON.stringify(actualValue) === JSON.stringify(expectedValue);
        return { success, shouldAutoAdvance: success, error: success ? undefined : `Expected ${JSON.stringify(expectedValue)}, got ${JSON.stringify(actualValue)}` };
      }
      case 'stateContains': {
        const actualValue = this.context.getState?.(statePath!);
        const success = Array.isArray(actualValue) && actualValue.includes(expectedValue);
        return { success, shouldAutoAdvance: success, error: success ? undefined : `Expected array to contain ${JSON.stringify(expectedValue)}` };
      }
      case 'elementVisible': {
        const element = await this.waitForElement(target);
        const success = element !== null && element !== undefined && element.offsetParent !== null;
        return { success, shouldAutoAdvance: success, error: success ? undefined : 'Element not visible' };
      }
      case 'elementExists': {
        const element = await this.waitForElement(target);
        const success = element !== null && element !== undefined;
        return { success, shouldAutoAdvance: success, error: success ? undefined : 'Element not found' };
      }
      case 'elementContainsText': {
        const element = await this.waitForElement(target);
        const success = !!element && (element.textContent ?? '').includes(String(expectedValue ?? ''));
        return { success, shouldAutoAdvance: success, error: success ? undefined : `Element does not contain ${JSON.stringify(expectedValue)}` };
      }
      case 'custom': {
        if (customValidator && this.context.variables[customValidator]) {
          const validator = this.context.variables[customValidator] as (ctx: StepExecutionContext) => boolean;
          const success = validator(this.context);
          return { success, shouldAutoAdvance: success, error: success ? undefined : 'Custom validation failed' };
        }
        return { success: false, error: 'Custom validator not found', shouldAutoAdvance: false };
      }
      default:
        return { success: false, error: `Unknown validation type: ${type}`, shouldAutoAdvance: false };
    }
  }

  private async executeChoice(step: HelpStep): Promise<StepResult> {
    if (!step.choices || step.choices.length === 0) {
      return { success: false, error: 'No choices defined', shouldAutoAdvance: false };
    }

    return { 
      success: true, 
      shouldAutoAdvance: false,
      nextStepIndex: undefined // Wait for user choice
    };
  }

  private async executeBranching(step: HelpStep): Promise<StepResult> {
    if (!step.choices || step.choices.length === 0) {
      return { success: false, error: 'No branches defined', shouldAutoAdvance: false };
    }

    for (const choice of step.choices) {
      if (choice.condition) {
        try {
          const result = new Function('ctx', `return ${choice.condition}`)(this.context);
          if (result) {
            const targetIndex = this.currentTopic!.steps.findIndex(s => s.id === choice.nextStepId);
            if (targetIndex !== -1) {
              return { success: true, nextStepIndex: targetIndex, shouldAutoAdvance: true };
            }
          }
        } catch {
          // Condition evaluation failed, continue to next choice
        }
      }
    }

    return { success: false, error: 'No branch condition matched', shouldAutoAdvance: false };
  }
}

export function createStepExecutor(engine: HelpEngine | TopicLoader, context?: Partial<StepExecutionContext>): StepExecutor {
  return new StepExecutor(engine as any, context);
}