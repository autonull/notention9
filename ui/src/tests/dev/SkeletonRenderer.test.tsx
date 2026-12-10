import {describe, expect, it} from 'vitest';
import {fireEvent, render, screen} from '@testing-library/react';
import type {UisgSkeleton} from '@notention/optimize/uisg';
import {SkeletonRenderer} from '../../dev/SkeletonRenderer';

const skeleton = (confirmationRequired: boolean): UisgSkeleton => ({
    version: 1,
    graphHash: 'test-hash',
    flows: [{
        id: 'flow.test',
        name: 'Test flow',
        intent: 'Test flow',
        status: 'implemented',
        steps: [{
            id: 'step.test.act',
            name: 'act',
            kind: 'action',
            target: {role: 'button', name: 'Act'},
            guardIds: [],
            effects: [{id: 'effect.test', name: 'Test effect', risk: 'consequential', reversibility: 'reversible', confirmationRequired}],
        }],
        guards: [],
        effects: [{id: 'effect.test', name: 'Test effect', risk: 'consequential', reversibility: 'reversible', confirmationRequired}],
        surfaces: [],
    }],
});

const skeletonState = () => window.__UISG_SKELETON__?.state() as { firedEffects: string[]; lastEffect: string | null };

describe('SkeletonRenderer run steps', () => {
    it('renders a run button for an effect step without an action and fires its effect', () => {
        render(<SkeletonRenderer skeleton={skeleton(false)}/>);
        fireEvent.click(screen.getByTestId('skeleton-run-step.test.act'));
        expect(skeletonState()).toMatchObject({firedEffects: ['effect.test'], lastEffect: 'effect.test'});
    });

    it('routes a confirmation-required effect through the modal before firing', () => {
        render(<SkeletonRenderer skeleton={skeleton(true)}/>);
        fireEvent.click(screen.getByTestId('skeleton-run-step.test.act'));
        expect(screen.getByRole('dialog', {name: 'Test effect'})).toBeTruthy();
        expect(skeletonState().firedEffects).toEqual([]);
        fireEvent.click(screen.getByRole('button', {name: 'Confirm'}));
        expect(skeletonState().firedEffects).toEqual(['effect.test']);
    });
});
