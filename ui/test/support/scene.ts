import type {Page} from '@playwright/test';
import {seed, type SeedOptions} from './seed';
import {snap, type SnapOptions} from './capture';
import {isolateNetwork} from '../fixtures/routes';
import {clearRelay} from './relay';
import {openContextRail} from './selectors';
import {defaultSettings, demoNotes} from '../fixtures/workspace';

export interface SceneOptions {
    name: string;
    description: string;
    hash?: string | undefined;
    notes?: SeedOptions['notes'] | false | undefined;
    settings?: SeedOptions['settings'] | undefined;
    viewport?: SnapOptions['viewport'] | undefined;
    mask?: string[] | undefined;
    contextOpen?: boolean | undefined;
    waitFor?: string | undefined;
    waitForSelector?: string | undefined;
    prepare?: ((page: Page) => Promise<void> | void) | undefined;
}

export const prepareScenePage = async (page: Page, {clearRelayState = false}: {clearRelayState?: boolean} = {}) => {
    await isolateNetwork(page);
    if (clearRelayState) {
        await clearRelay();
        await new Promise(resolve => setTimeout(resolve, 500));
    }
};

export const scene = async (page: Page, options: SceneOptions) => {
    const [area = '', state = ''] = options.name.split('/');
    const settings = options.settings ?? defaultSettings();
    await seed(page, {
        notes: options.notes === false ? [] : (options.notes ?? demoNotes()),
        settings,
        ...(options.hash !== undefined ? {hash: options.hash} : {}),
    });
    if (options.contextOpen) await openContextRail(page);
    if (options.name.startsWith('settings/')) {
        await page.evaluate(() => localStorage.setItem('notention:settings:wizard:completed', 'true'));
        await page.reload();
        await page.getByTestId('settings-directory').waitFor({state: 'attached', timeout: 15_000});
    }
    if (options.waitFor) {
        await page.getByText(options.waitFor, {exact: false}).first().waitFor({timeout: 15_000});
    }
    if (options.waitForSelector) {
        await page.locator(options.waitForSelector).first().waitFor({state: 'visible', timeout: 15_000});
    }
    if (options.prepare) await options.prepare(page);
    await snap(page, {
        area,
        state,
        description: options.description,
        ...(options.viewport !== undefined ? {viewport: options.viewport} : {}),
        ...(options.mask !== undefined ? {mask: options.mask} : {}),
    });
};
