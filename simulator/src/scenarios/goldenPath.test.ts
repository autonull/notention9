import {describe, expect, it} from 'vitest';
import {DEFAULT_ONTOLOGY, MatchEngine, type Note} from '@notention/core';
import {SIMULATION_CONFIG} from '../constants.js';
import type {Scenario} from '../types.js';
import {GoldenPathScenario} from './golden-path.js';
import {getGraphScenario} from './fromGraph.js';
import {SCENARIOS} from './index.js';

// Agent publish semantics (agent.ts PUBLISH_CONFIGS): a job note
// carries the requester's interests, an offer note the offerer's
// properties; in #handleEvent each agent scores its own interests
// against the incoming note and matches above eventMatchThreshold.
const noteWith = (properties: Scenario['agents'][number]['properties']): Note => ({
    id: 'test-note',
    title: 'Test',
    content: '',
    tags: [],
    properties,
    publishedAt: new Date().toISOString(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    privacy: 'public',
    priority: 1,
    author: 'user',
    source: {type: 'user', identifier: 'test', timestamp: Date.now()},
    nostrEventId: undefined,
});

const requesterScoreAgainstOfferer = (scenario: Scenario): number => {
    const requester = scenario.agents.find(a => a.role === 'Requester');
    const offerer = scenario.agents.find(a => a.role === 'Offerer');
    if (!requester || !offerer) throw new Error(`${scenario.name} lacks Requester/Offerer agents`);
    const engine = new MatchEngine(DEFAULT_ONTOLOGY);
    return engine.calculateMatchScore(noteWith(requester.interests), noteWith(offerer.properties)).score;
};

describe('golden-path scenario alignment (TODO49 #60)', () => {
    it('authored scenario wins the SCENARIOS golden-path key', () => {
        expect(SCENARIOS['golden-path']).toBe(GoldenPathScenario);
    });

    it('authored requester interests score a match against the offerer', () => {
        expect(requesterScoreAgainstOfferer(GoldenPathScenario))
            .toBeGreaterThan(SIMULATION_CONFIG.eventMatchThreshold);
    });

    it('graph-generated flow.golden-path agents are aligned', () => {
        const generated = getGraphScenario('Golden Path');
        expect(generated).toBeDefined();
        expect(requesterScoreAgainstOfferer(generated!))
            .toBeGreaterThan(SIMULATION_CONFIG.eventMatchThreshold);
    });
});
