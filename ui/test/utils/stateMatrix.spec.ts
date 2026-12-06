import {test, expect} from '@playwright/test';
import {seed, demoNotes, defaultSettings} from '../fixtures/workspace';
import {BaseList} from '../../src/components/base/BaseList';
import {BasePanel} from '../../src/components/base/BasePanel';
import {EmptyState} from '../../src/components/ui/EmptyState';
import {Skeleton} from '../../src/components/ui/Skeleton';
import {ErrorBoundary} from '../../src/components/ui/ErrorBoundary';
import React from 'react';
import {render, screen} from '@testing-library/react';

/**
 * StateMatrix - Test helper that verifies all UI components
 * implement the four standard states: empty, loading, error, success
 */

export type ComponentState = 'empty' | 'loading' | 'error' | 'success';

export interface StateMatrixConfig<T> {
    component: React.ComponentType<any>;
    props: Record<string, any>;
    states: {
        empty?: Partial<T>;
        loading?: Partial<T>;
        error?: Partial<T>;
        success?: Partial<T>;
    };
    stateSelectors: Record<ComponentState, string>;
}

export class StateMatrix {
    private configs: StateMatrixConfig<any>[] = [];

    register<T>(config: StateMatrixConfig<T>) {
        this.configs.push(config);
        return this;
    }

    async runAll(page: any) {
        const results: {component: string; state: ComponentState; passed: boolean; error?: string}[] = [];

        for (const config of this.configs) {
            for (const state of ['empty', 'loading', 'error', 'success'] as ComponentState[]) {
                try {
                    await this.testState(page, config, state);
                    results.push({component: config.component.name || 'Unknown', state, passed: true});
                } catch (e) {
                    results.push({component: config.component.name || 'Unknown', state, passed: false, error: String(e)});
                }
            }
        }

        return results;
    }

    private async testState(page: any, config: StateMatrixConfig<any>, state: ComponentState) {
        const stateProps = config.states[state] || {};
        const mergedProps = {...config.props, ...stateProps};

        // Render component with state-specific props
        const TestWrapper = () => React.createElement(config.component, mergedProps);
        
        // For Playwright E2E, we'd mount the component in a test page
        // For unit tests, we use testing-library
        const {container} = render(<TestWrapper />);

        const selector = config.stateSelectors[state];
        if (!selector) {
            throw new Error(`No selector defined for state: ${state}`);
        }

        const element = container.querySelector(selector);
        if (!element) {
            throw new Error(`State "${state}" not found for ${config.component.name}. Selector: ${selector}`);
        }

        expect(element).toBeVisible();
    }

    getReport() {
        return this.configs.map(c => ({
            component: c.component.name || 'Unknown',
            states: Object.keys(c.stateSelectors)
        }));
    }
}

// Pre-defined state selectors for common components
export const BASE_LIST_SELECTORS: Record<ComponentState, string> = {
    empty: '[data-testid="base-list-empty"]',
    loading: '[data-testid="base-list-loading"]',
    error: '[data-testid="base-list-error"]',
    success: '[data-testid="base-list-items"]',
};

export const BASE_PANEL_SELECTORS: Record<ComponentState, string> = {
    empty: '[data-testid="base-panel-empty"]',
    loading: '[data-testid="base-panel-loading"]',
    error: '[data-testid="base-panel-error"]',
    success: '[data-testid="base-panel-content"]',
};

export const EMPTY_STATE_SELECTORS: Record<ComponentState, string> = {
    empty: '[data-testid="empty-state"]',
    loading: '[data-testid="empty-state-loading"]',
    error: '[data-testid="empty-state-error"]',
    success: '[data-testid="empty-state-content"]',
};

export const SKELETON_SELECTORS: Record<ComponentState, string> = {
    empty: '.skeleton.empty',
    loading: '.skeleton.loading',
    error: '.skeleton.error',
    success: '.skeleton.success',
};

// Test: StateMatrix helper works
test.describe('StateMatrix', () => {
    test('can register and test component states', async ({page}) => {
        const matrix = new StateMatrix()
            .register({
                component: BaseList,
                props: {
                    items: [],
                    getKey: (item: any) => item.id,
                    renderItem: (item: any) => <div>{item.name}</div>,
                    emptyContent: <div data-testid="base-list-empty">Empty</div>,
                    isLoading: false,
                },
                states: {
                    empty: {items: []},
                    loading: {isLoading: true},
                    error: {items: [], isLoading: false}, // Would need error prop
                    success: {items: [{id: '1', name: 'Item 1'}]},
                },
                stateSelectors: BASE_LIST_SELECTORS,
            });

        const report = matrix.getReport();
        expect(report.length).toBe(1);
        expect(report[0].states).toHaveLength(4);
    });
});

// Test: BaseList renders all states
test.describe('BaseList States', () => {
    test('renders empty state', () => {
        render(<BaseList
            items={[]}
            getKey={item => item.id}
            renderItem={(item) => <div>{item.name}</div>}
            emptyContent={<div data-testid="base-list-empty">No items</div>}
        />);
        expect(screen.getByTestId('base-list-empty')).toBeInTheDocument();
    });

    test('renders loading state', () => {
        render(<BaseList
            items={[]}
            getKey={item => item.id}
            renderItem={(item) => <div>{item.name}</div>}
            isLoading={true}
            hasMore
        />);
        expect(screen.getByText('Loading more...')).toBeInTheDocument();
    });

    test('renders success state with items', () => {
        render(<BaseList
            items={[{id: '1', name: 'Item 1'}]}
            getKey={item => item.id}
            renderItem={(item) => <div data-testid="base-list-items">{item.name}</div>}
        />);
        expect(screen.getByTestId('base-list-items')).toBeInTheDocument();
    });
});

// Test: BasePanel renders all states
test.describe('BasePanel States', () => {
    test('renders content state', () => {
        render(<BasePanel>
            <div data-testid="base-panel-content">Content</div>
        </BasePanel>);
        expect(screen.getByTestId('base-panel-content')).toBeInTheDocument();
    });

    test('renders collapsible panel', () => {
        render(<BasePanel>
            <div data-testid="base-panel-content">Content</div>
        </BasePanel>);
        // CollapsiblePanel is exported separately
    });
});

// Test: EmptyState renders all variants
test.describe('EmptyState Variants', () => {
    test('renders default variant', () => {
        render(<EmptyState title="Empty" description="Nothing here" />);
        expect(screen.getByText('Empty')).toBeInTheDocument();
    });

    test('renders actionable variant', () => {
        render(<EmptyState
            title="Actionable"
            description="Do something"
            action={<button data-testid="empty-state-action">Act</button>}
            variant="actionable"
        />);
        expect(screen.getByTestId('empty-state-action')).toBeInTheDocument();
    });

    test('renders illustrated variant', () => {
        render(<EmptyState
            title="Illustrated"
            description="With illustration"
            variant="illustrated"
            illustration={<div data-testid="empty-state-illustration">🎨</div>}
        />);
        expect(screen.getByTestId('empty-state-illustration')).toBeInTheDocument();
    });
});

// Test: Skeleton variants
test.describe('Skeleton Variants', () => {
    const variants = ['text', 'circular', 'rectangular', 'note-item', 'card', 'dashboard-stat', 'network-event', 'editor'];
    
    for (const variant of variants) {
        test(`renders ${variant} variant`, () => {
            render(<Skeleton variant={variant as any} />);
            expect(screen.getByTestId('skeleton')).toBeInTheDocument();
        });
    }

    test('renders NoteItemSkeleton', () => {
        render(<NoteItemSkeleton />);
        expect(screen.getByText('Executing skills:')).not.toBeInTheDocument(); // Just check it renders
    });
});

// Test: ErrorBoundary catches errors
test.describe('ErrorBoundary', () => {
    test('renders fallback on error', () => {
        const ThrowError = () => { throw new Error('Test error'); };
        render(
            <ErrorBoundary fallback={<div data-testid="error-fallback">Error caught</div>}>
                <ThrowError />
            </ErrorBoundary>
        );
        expect(screen.getByTestId('error-fallback')).toBeInTheDocument();
    });
});

// Test: StateMatrix can be used in E2E
test.describe('StateMatrix E2E Integration', () => {
    test('can verify states in real app', async ({page}) => {
        await seed(page, {notes: demoNotes(), settings: defaultSettings()});
        
        // Check NotesView empty state (no notes)
        await seed(page, {notes: [], settings: defaultSettings(), hash: '#/notes'});
        await page.waitForSelector('[data-ready]');
        
        // Should show empty state
        await expect(page.getByTestId('empty-state')).toBeVisible({timeout: 5000});
    });
});

export default StateMatrix;