import type { Page, Locator } from '@playwright/test';
import type { Target, Step } from './journey.js';
import {
    STEP_VISIBLE_TIMEOUT_MS,
    STEP_ATTACHED_TIMEOUT_MS,
    STEP_MODAL_VISIBLE_TIMEOUT_MS,
    STEP_MODAL_ATTACHED_TIMEOUT_MS,
} from './constants.js';

export async function waitForReady(locator: Locator, isModal: boolean = false): Promise<void> {
    const visibleTimeout = isModal ? STEP_MODAL_VISIBLE_TIMEOUT_MS : STEP_VISIBLE_TIMEOUT_MS;
    const attachedTimeout = isModal ? STEP_MODAL_ATTACHED_TIMEOUT_MS : STEP_ATTACHED_TIMEOUT_MS;
    await locator.waitFor({ state: 'visible', timeout: visibleTimeout });
    await locator.waitFor({ state: 'attached', timeout: attachedTimeout });
}

function isRegexString(value: string): boolean {
    return value.startsWith('/') && value.endsWith('/');
}

function parseRegexString(value: string): RegExp {
    if (!isRegexString(value)) return new RegExp(value);
    const match = value.match(/^\/(.+)\/([gimuy]*)$/);
    const pattern = match?.[1];
    if (pattern !== undefined) {
        return new RegExp(pattern, match?.[2] ?? '');
    }
    return new RegExp(value.slice(1, -1));
}

function resolveName(name: string | RegExp): string | RegExp {
    if (typeof name === 'string' && isRegexString(name)) {
        return parseRegexString(name);
    }
    return name;
}

function getModalLocator(page: Page, modalName: string): Locator {
    return page.getByRole('dialog', { name: modalName });
}

function isModalTarget(target: Target): boolean {
    return 'modal' in target && !!target.modal;
}

export function resolveTarget(page: Page, target: Target): Locator {
    const scope = isModalTarget(target)
        ? getModalLocator(page, target.modal!)
        : page;

    if ('testId' in target) {
        return scope.getByTestId(target.testId);
    }
    if ('role' in target) {
        const name = resolveName(target.name);
        return scope.getByRole(target.role, { name, ...(target.exact !== undefined ? { exact: target.exact } : {}) });
    }
    if ('label' in target) {
        return scope.getByLabel(target.label);
    }
    throw new Error('Invalid target');
}

export async function executeAct(page: Page, step: Step): Promise<void> {
    if (step.kind !== 'act') throw new Error('Not an act step');
    const target = step.target as Target;
    const locator = resolveTarget(page, target);
    await waitForReady(locator, isModalTarget(target));

    switch (step.action) {
        case 'click':
            await locator.click();
            break;
        case 'fill':
            if (step.value === undefined) throw new Error('fill requires value');
            await locator.fill(step.value);
            break;
        case 'press':
            if (step.value === undefined) throw new Error('press requires value');
            await locator.press(step.value);
            break;
        case 'select':
            if (step.value === undefined) throw new Error('select requires value');
            await locator.selectOption(step.value);
            break;
    }
}