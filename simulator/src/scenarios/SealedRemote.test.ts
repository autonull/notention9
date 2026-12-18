import {describe, expect, it} from 'vitest';
import {DEFAULT_ONTOLOGY} from '@notention/core';
import {ScenarioRunner} from '../scenario.js';
import {withFreshRelay} from '../testRelay.js';
import {RegressionScenario} from './regression.js';

const BASE_PORT = 14470;
const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

describe('sealed remote loop', () => {
    it('delivers a sealed response between two profiles', async () => {
        await withFreshRelay(BASE_PORT, async (url) => {
            const runner = new ScenarioRunner(url, DEFAULT_ONTOLOGY);
            runner.setFastMode(true);

            try {
                await runner.prepare(RegressionScenario);
                await sleep(1000);
                await runner.execute(RegressionScenario);
                await sleep(1500);

                const requester = runner.agents.find(agent => agent.profile.name === 'RegressRequester 1');
                const offerer = runner.agents.find(agent => agent.profile.name === 'RegressOfferer 1');
                expect(requester).toBeDefined();
                expect(offerer).toBeDefined();

                const sent = await offerer!.sendSealedResponse('SEALED-BODY-DO-NOT-LEAK', requester!.pubkey);
                expect(sent).not.toBeNull();
                expect(sent!.sealed).not.toContain('SEALED-BODY-DO-NOT-LEAK');

                await sleep(1000);

                expect(requester!.receivedSealed).toHaveLength(1);
                expect(requester!.receivedSealed[0]!.body).toBe('SEALED-BODY-DO-NOT-LEAK');
            } finally {
                await runner.cleanup();
            }
        });
    }, 30000);
});
