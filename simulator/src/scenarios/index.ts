import { type Scenario } from '../types.js';
import { GigEconomyScenario } from './gigEconomy.js';
import { GoldenPathScenario } from './golden-path.js';
import { RegressionScenario } from './regression.js';
import { DOMAIN_SCENARIOS, getScenarioNames, getScenario, getAllScenarios } from './domainScenarios.js';
import { COMPREHENSIVE_SCENARIOS, getComprehensiveScenarioNames, getComprehensiveScenario, getAllComprehensiveScenarios } from './comprehensiveScenarios.js';
import { generateScenariosFromGraph, getGraphScenarioNames, getGraphScenario, getAllGraphScenarios } from './fromGraph.js';

const GRAPH_SCENARIOS = Object.fromEntries(
    generateScenariosFromGraph().map(s => [s.name.toLowerCase().replace(/\s+/g, '-'), s])
);

export const SCENARIOS: Record<string, Scenario> = {
    'gig-economy': GigEconomyScenario,
    'regression': RegressionScenario,
    ...DOMAIN_SCENARIOS,
    ...COMPREHENSIVE_SCENARIOS,
    ...GRAPH_SCENARIOS,
    // Authored scenarios win key collisions with generated ones: the
    // graph-generated "Golden Path" slugifies to the same 'golden-path'
    // key and previously overwrote the authored scenario (TODO49 #60).
    'golden-path': GoldenPathScenario,
};

export { generateScenario } from './generator.js';
export { getScenarioNames, getScenario, getAllScenarios, DOMAIN_SCENARIOS } from './domainScenarios.js';
export { getComprehensiveScenarioNames, getComprehensiveScenario, getAllComprehensiveScenarios, COMPREHENSIVE_SCENARIOS } from './comprehensiveScenarios.js';
export { generateScenariosFromGraph, getGraphScenarioNames, getGraphScenario, getAllGraphScenarios } from './fromGraph.js';
