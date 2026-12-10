import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { indexGraph, queryGraph } from './query.js';
import { validateGraph } from './validate.js';
import { scanAll } from './scan.js';
import { collectFindings } from './analyze.js';
import { journeyLinkIds } from './journeyLinks.js';
import { uiTestIds } from './cliUtils.js';
import type { UisgGraph, UisgNode, UisgNodeType, UisgBaseNode, UisgStep, UisgFlow } from './types.js';
import type { SeamRole } from '@notention/core/ui/strategy';
import type { JourneySpec, Step as JourneyStep, Target } from '../journey.js';
import { getAllJourneys, getReadyJourneys } from '../registry.js';
import { ROOT } from './paths.js';
import { DEFAULT_ONTOLOGY } from '@notention/core';
import { mappedWidgetTypes, ontologyAttributeTypes, unmappedWidgetTypes } from './seamRefs.js';


export interface SyncProposal {
    type: 'add-surface' | 'add-navigation' | 'add-seam' | 'add-journey' | 'add-strategy' | 'update-surface' | 'update-navigation' | 'update-steps' | 'remove-stale' | 'fix-binding';
    severity: 'info' | 'warning' | 'error';
    description: string;
    graphNodeId?: string | undefined;
    scanItemId?: string | undefined;
    suggestedChange: string;
    autoFixable: boolean;
}

export interface SyncResult {
    proposals: SyncProposal[];
    stats: {
        graphSurfaces: number;
        scanSurfaces: number;
        graphNavigation: number;
        scanNavigation: number;
        graphSeams: number;
        scanSeams: number;
        graphJourneys: number;
        scanJourneys: number;
        graphStrategies: number;
        scanStrategies: number;
    };
}

interface UisgSurfaceNode extends UisgBaseNode {
    type: 'surface';
    component?: string | undefined;
    route?: string | undefined;
}

interface UisgCapabilityNode extends UisgBaseNode {
    type: 'capability';
    seam?: string | undefined;
    strategy?: string | undefined;
}

function getGraphSurfaces(graph: UisgGraph): Map<string, UisgSurfaceNode> {
    const surfaces = new Map<string, UisgSurfaceNode>();
    for (const node of graph.nodes) {
        if (node.type === 'surface') {
            surfaces.set(node.id, node as UisgSurfaceNode);
        }
    }
    return surfaces;
}

function getGraphNavigation(graph: UisgGraph): Map<string, UisgSurfaceNode> {
    const nav = new Map<string, UisgSurfaceNode>();
    for (const node of graph.nodes) {
        if (node.type === 'surface' && node.route) {
            nav.set(node.route, node as UisgSurfaceNode);
        }
    }
    return nav;
}

function getGraphSeams(graph: UisgGraph): Map<string, UisgCapabilityNode> {
    const seams = new Map<string, UisgCapabilityNode>();
    for (const node of graph.nodes) {
        if (node.type === 'capability' && node.seam) {
            seams.set(node.seam, node as UisgCapabilityNode);
        }
    }
    return seams;
}

function getGraphJourneys(graph: UisgGraph): Map<string, UisgFlow> {
    const journeys = new Map<string, UisgFlow>();
    for (const node of graph.nodes) {
        if (node.type === 'flow' && node.journey) {
            journeys.set(node.journey, node as UisgFlow);
        }
    }
    return journeys;
}

function getGraphStrategies(graph: UisgGraph): Map<string, UisgCapabilityNode> {
    const strategies = new Map<string, UisgCapabilityNode>();
    for (const node of graph.nodes) {
        if (node.type === 'capability' && node.strategy) {
            strategies.set(node.strategy, node as UisgCapabilityNode);
        }
    }
    return strategies;
}

export function graphCounts(graph: UisgGraph): {
    nodes: number;
    edges: number;
    surfaces: number;
    flows: number;
    seams: number;
    strategies: number;
} {
    const surfaces = graph.nodes.filter(node => node.type === 'surface');
    const flows = graph.nodes.filter(node => node.type === 'flow');
    const seams = new Set(graph.nodes.flatMap(node => node.type === 'capability' && node.seam ? [node.seam] : []));
    const strategies = new Set(graph.nodes.flatMap(node => node.type === 'capability' && node.strategy ? [node.strategy] : []));
    return {
        nodes: graph.nodes.length,
        edges: graph.edges.length,
        surfaces: surfaces.length,
        flows: flows.length,
        seams: seams.size,
        strategies: strategies.size,
    };
}

const README_COUNTS_START = '<!-- uisg:counts -->';
const README_COUNTS_END = '<!-- /uisg:counts -->';

/** Findings count for the generated README status block: computed by the
 * same collectFindings pipeline as `analyze`/`check`, never hand-asserted. */
export function readmeFindingsCount(graph: UisgGraph): number {
    return collectFindings(graph, getAllJourneys(), uiTestIds(), true).length;
}

export function emitReadmeCounts(graph: UisgGraph): string {
    const counts = graphCounts(graph);
    return [
        README_COUNTS_START,
        `nodes: ${counts.nodes}`,
        `edges: ${counts.edges}`,
        `surfaces: ${counts.surfaces}`,
        `flows: ${counts.flows}`,
        `seams: ${counts.seams}`,
        `strategies: ${counts.strategies}`,
        `findings: ${readmeFindingsCount(graph)}`,
        README_COUNTS_END,
    ].join('\n');
}

export function syncReadmeCounts(graph: UisgGraph): void {
    const file = resolve(ROOT, 'doc/uisg/README.md');
    const source = readFileSync(file, 'utf8');
    const start = source.indexOf(README_COUNTS_START);
    const end = source.indexOf(README_COUNTS_END);
    const next = start >= 0 && end > start
        ? `${source.slice(0, start)}${emitReadmeCounts(graph)}${source.slice(end + README_COUNTS_END.length)}`
        : `${source}\n\n${emitReadmeCounts(graph)}\n`;
    writeFileSync(file, next);
}

export function checkReadmeCounts(graph: UisgGraph): string[] {
    const source = readFileSync(resolve(ROOT, 'doc/uisg/README.md'), 'utf8');
    const start = source.indexOf(README_COUNTS_START);
    const end = source.indexOf(README_COUNTS_END);
    if (start < 0 || end <= start) return ['README has no generated counts block'];
    const actual = source.slice(start + README_COUNTS_START.length, end).trim();
    const expected = emitReadmeCounts(graph).split('\n').slice(1, -1).join('\n').trim();
    return actual === expected ? [] : ['README counts are stale; run pnpm uisg sync --apply'];
}

export function validateGraphTruth(graph: UisgGraph, journeys: JourneySpec[] = getReadyJourneys()): string[] {
    const errors: string[] = [];
    const flowJourneys = new Set(graph.nodes.flatMap(node => node.type === 'flow' && node.journey ? [node.journey] : []));
    for (const journey of journeys) {
        if (!flowJourneys.has(journey.id)) errors.push(`Ready journey ${journey.id} has no graph flow`);
    }
    const scan = scanAll();
    const surfaces = graph.nodes.filter(node => node.type === 'surface');
    for (const surface of scan.surfaces) {
        if (!surfaces.some(node => node.id === surface.id || node.component === surface.component)) {
            errors.push(`Scanned surface ${surface.component} is missing from the graph`);
        }
    }
    return errors;
}

function addNode(graph: UisgGraph, node: UisgNode): void {
    if (!graph.nodes.some(({ id }) => id === node.id)) graph.nodes.push(node);
}

function addEdge(graph: UisgGraph, edge: UisgGraph['edges'][number]): void {
    if (!graph.edges.some(({ from, type, to }) => from === edge.from && type === edge.type && to === edge.to)) {
        graph.edges.push(edge);
    }
}

const CONVERTED_JOURNEYS = new Set(['golden-path', 'publish-gate']);
const HARNESS_STEPS = new Set<JourneyStep['kind']>([
    'seed', 'navigate', 'capture', 'captureAria', 'script', 'assertNoConsoleErrors',
]);

export interface JourneyGraphSteps {
    steps: UisgStep[];
    unsupported: JourneyStep['kind'][];
    status: 'implemented' | 'partial';
}

function targetName(target: Target): string {
    if ('role' in target) return target.name instanceof RegExp ? target.name.source : target.name;
    if ('testId' in target) return target.testId;
    return target.label;
}

export function journeyStepsToGraph(journey: JourneySpec): JourneyGraphSteps {
    const steps: UisgStep[] = [];
    const unsupported: JourneyStep['kind'][] = [];

    journey.steps.forEach((step, index) => {
        const base = {
            id: `step.${journey.id}.${index}`,
            name: '',
            status: 'implemented' as const,
            type: 'step' as const,
        };
        switch (step.kind) {
            case 'act':
                steps.push({
                    ...base,
                    name: `${step.action} ${targetName(step.target)}`,
                    kind: 'action',
                    target: step.target,
                    action: step.action,
                    ...(step.value !== undefined && { value: step.value }),
                });
                return;
            case 'assertState':
            case 'waitForState':
                steps.push({
                    ...base,
                    name: step.path,
                    kind: 'result',
                    statePath: step.path,
                    stateEquals: step.equals,
                });
                return;
            case 'assertVisible':
                steps.push({
                    ...base,
                    name: `show ${targetName(step.target)}`,
                    kind: 'show',
                    target: step.target,
                });
                return;
            default:
                if (!HARNESS_STEPS.has(step.kind)) unsupported.push(step.kind);
        }
    });

    if (steps.at(-1)?.kind === 'show') {
        steps.push({
            id: `step.${journey.id}.result`,
            name: 'visible',
            status: 'implemented',
            type: 'step',
            kind: 'result',
            statePath: `journey.${journey.id}`,
            stateEquals: 'visible',
        });
    }

    return { steps, unsupported, status: unsupported.length ? 'partial' : 'implemented' };
}

function stepFingerprint(step: UisgStep): string {
    return JSON.stringify([
        step.kind, step.target, step.action, step.value, step.statePath, step.stateEquals,
    ]);
}

function actionLabel(step: UisgStep): string {
    if (step.target) return targetName(step.target).toLowerCase();
    return step.name.toLowerCase();
}

function effectForStep(step: UisgStep): string | undefined {
    if (step.kind !== 'action') return undefined;
    const label = actionLabel(step);
    if (/respond|send response/.test(label)) return 'effect.send-response';
    if (/publish/.test(label)) return 'effect.publish-public';
    if (/share|recipient/.test(label)) return 'effect.share-recipient';
    if (/delete|remove/.test(label)) return 'effect.delete-note';
    return undefined;
}

function guardForStep(step: UisgStep): string | undefined {
    if (step.kind !== 'action') return undefined;
    const label = actionLabel(step);
    if (/publish|share/.test(label)) return 'predicate.share-allowed';
    if (/delete|remove/.test(label)) return 'predicate.note-private';
    return undefined;
}

function replaceFlowSteps(graph: UisgGraph, flowId: string, journey: JourneySpec): void {
    const converted = journeyStepsToGraph(journey);
    if (!converted.steps.length) return;
    const flow = graph.nodes.find(node => node.id === flowId && node.type === 'flow');
    if (flow?.type !== 'flow') return;

    const contained = graph.edges
        .filter(({ from, type }) => from === flowId && type === 'contains')
        .map(({ to }) => to);
    const stepIds = new Set(graph.nodes
        .filter(node => node.type === 'step' && contained.includes(node.id))
        .map(({ id }) => id));
    graph.nodes = graph.nodes.filter(node => !stepIds.has(node.id));
    graph.edges = graph.edges.filter(({ from, to }) => !stepIds.has(from) && !stepIds.has(to));

    let previous: string | undefined;
    for (const step of converted.steps) {
        addNode(graph, step);
        addEdge(graph, { from: flowId, type: 'contains', to: step.id });
        if (previous) addEdge(graph, { from: previous, type: 'next', to: step.id });
        const effect = effectForStep(step);
        if (effect && graph.nodes.some(({ id }) => id === effect)) {
            addEdge(graph, { from: step.id, type: 'effects', to: effect });
        }
        const guard = guardForStep(step);
        if (guard && graph.nodes.some(({ id }) => id === guard)) {
            addEdge(graph, { from: step.id, type: 'guards', to: guard });
        }
        previous = step.id;
    }

    flow.entry = converted.steps[0]!.id;
    flow.status = converted.status;
}

function applyProposals(
    graph: UisgGraph,
    proposals: SyncProposal[],
    scan: ReturnType<typeof scanAll>,
    journeys: JourneySpec[],
): SyncProposal[] {
    for (const proposal of proposals) {
        if (proposal.type === 'add-surface') {
            const surface = scan.surfaces.find(({ id }) => id === proposal.scanItemId);
            if (!surface) continue;
            addNode(graph, {
                id: surface.id,
                name: surface.component,
                status: 'implemented',
                type: 'surface',
                component: surface.component,
                route: surface.route,
                source: [surface.file],
            });
        }
        if (proposal.type === 'remove-stale' && proposal.graphNodeId) {
            const index = graph.nodes.findIndex(({ id }) => id === proposal.graphNodeId);
            const node = graph.nodes[index];
            if (node?.type !== 'surface' || node.status !== 'implemented') continue;
            if (scan.surfaces.some(({ component }) => component === node.component)) continue;
            graph.nodes.splice(index, 1);
            graph.edges = graph.edges.filter(({ from, to }) => from !== node.id && to !== node.id);
        }
        if (proposal.type === 'add-seam') {
            const seam = proposal.scanItemId;
            if (!seam) continue;
            addNode(graph, {
                id: `capability.seam.${seam}`,
                name: `Seam ${seam}`,
                status: 'implemented',
                type: 'capability',
                seam: seam as SeamRole,
            });
        }
        if (proposal.type === 'add-strategy') {
            const strategy = scan.strategies.find(({ id }) => id === proposal.scanItemId);
            if (!strategy) continue;
            const capabilityId = `capability.strategy.${strategy.id}`;
            addNode(graph, {
                id: capabilityId,
                name: `Strategy ${strategy.id}`,
                status: 'implemented',
                type: 'capability',
                seam: strategy.seam,
                strategy: strategy.id,
            });
            if (strategy.seam) {
                addNode(graph, {
                    id: `capability.seam.${strategy.seam}`,
                    name: `Seam ${strategy.seam}`,
                    status: 'implemented',
                    type: 'capability',
                    seam: strategy.seam,
                });
                addEdge(graph, {
                    from: `capability.seam.${strategy.seam}`,
                    type: 'provides',
                    to: capabilityId,
                });
            }
        }
        if (proposal.type === 'add-journey') {
            const journey = journeys.find(({ id }) => id === proposal.scanItemId);
            if (!journey) continue;
            const flowId = `flow.${journey.id}`;
            const converted = journeyStepsToGraph(journey);
            if (!converted.steps.length) continue;
            addNode(graph, {
                id: flowId,
                name: journey.intent,
                status: converted.status,
                type: 'flow',
                entry: converted.steps[0]!.id,
                outcome: journey.intent,
                journey: journey.id,
            });
            replaceFlowSteps(graph, flowId, journey);
        }
        if (proposal.type === 'update-steps') {
            const journey = journeys.find(({ id }) => id === proposal.scanItemId);
            if (!journey || !proposal.graphNodeId) continue;
            replaceFlowSteps(graph, proposal.graphNodeId, journey);
        }
    }
    return syncGraphWithCode(graph, false, journeys).proposals;
}

export function syncGraphWithCode(
    graph: UisgGraph,
    apply: boolean = false,
    readyJourneys: JourneySpec[] = getReadyJourneys(),
): SyncResult {
    const scan = scanAll();

    const graphSurfaces = getGraphSurfaces(graph);
    const graphNavigation = getGraphNavigation(graph);
    const graphSeams = getGraphSeams(graph);
    const graphJourneys = getGraphJourneys(graph);
    const graphStrategies = getGraphStrategies(graph);

    const proposals: SyncProposal[] = [];

    // Check for new surfaces in scan not in graph
    for (const scanSurface of scan.surfaces) {
        const exists = Array.from(graphSurfaces.values()).some(g =>
            g.component === scanSurface.component || g.id === scanSurface.id
        );
        if (!exists) {
            proposals.push({
                type: 'add-surface',
                severity: 'warning',
                description: `Surface component ${scanSurface.component} found in code but not in graph`,
                scanItemId: scanSurface.id,
                suggestedChange: `Add surface node: { id: '${scanSurface.id}', type: 'surface', name: '${scanSurface.component}', component: '${scanSurface.component}', route: '${scanSurface.route ?? ''}', status: 'planned' }`,
                autoFixable: true,
            });
        }
    }

    // Check for stale surfaces in graph not in scan
    for (const [id, graphSurface] of graphSurfaces) {
        if (graphSurface.status === 'implemented' || graphSurface.status === 'partial') {
            const exists = scan.surfaces.some(s => s.component === graphSurface.component);
            if (!exists && graphSurface.component) {
                proposals.push({
                    type: 'remove-stale',
                    severity: 'warning',
                    description: `Surface ${graphSurface.component} (${id}) in graph but not found in code scan`,
                    graphNodeId: id,
                    suggestedChange: `Update surface ${id} status to 'removed' or remove if deprecated`,
                    autoFixable: true,
                });
            }
        }
    }

    // Check for new navigation routes
    for (const scanNav of scan.navigation) {
        const exists = graphNavigation.has(scanNav.hash);
        if (!exists) {
            proposals.push({
                type: 'add-navigation',
                severity: 'info',
                description: `Navigation route ${scanNav.hash} found in code but not in graph`,
                scanItemId: scanNav.hash,
                suggestedChange: `Add surface with route '${scanNav.hash}' or update existing surface`,
                autoFixable: true,
            });
        }
    }

    // Check for new seams
    for (const scanSeam of scan.seams) {
        const exists = graphSeams.has(scanSeam.role);
        if (!exists) {
            proposals.push({
                type: 'add-seam',
                severity: 'warning',
                description: `Seam role ${scanSeam.role} found in code but not in graph`,
                scanItemId: scanSeam.role,
                suggestedChange: `Add capability with seam '${scanSeam.role}' or update existing capability`,
                autoFixable: true,
            });
        }
    }

    // Check for new journeys. Ready registry journeys are the source of truth;
    // generated scan journeys are informational only.
    for (const journey of readyJourneys) {
        const exists = graphJourneys.has(journey.id);
        if (!exists) {
            proposals.push({
                type: 'add-journey',
                severity: 'warning',
                description: `Ready journey ${journey.id} registered but not linked in graph`,
                scanItemId: journey.id,
                suggestedChange: `Link journey ${journey.id} to a flow in the graph`,
                autoFixable: true,
            });
        }
    }

    // Check for stale journeys in graph. A draft journey is a registered
    // candidate (planned flow), not a stale link; a hand-built spec
    // also satisfies the link (TODO46 #30). Only journeys absent from
    // both sources are stale.
    const registeredJourneyIds = journeyLinkIds();
    for (const [id, graphJourney] of graphJourneys) {
        const exists = readyJourneys.some(s => s.id === id) || registeredJourneyIds.has(id);
        if (!exists) {
            proposals.push({
                type: 'remove-stale',
                severity: 'warning',
                description: `Journey ${id} linked in graph but has no registered or hand-built spec`,
                graphNodeId: id,
                suggestedChange: `Remove journey link from flow or restore journey`,
                autoFixable: false,
            });
        }
    }

    // Demo flows must follow the registered journey steps, not a synthetic seed.
    for (const journey of readyJourneys) {
        if (!CONVERTED_JOURNEYS.has(journey.id)) continue;
        const flow = graphJourneys.get(journey.id);
        if (!flow) continue;
        const converted = journeyStepsToGraph(journey);
        if (!converted.steps.length) continue;
        const contained = new Set(graph.edges
            .filter(({ from, type }) => from === flow.id && type === 'contains')
            .map(({ to }) => to));
        const current = graph.nodes.filter((node): node is UisgStep => node.type === 'step' && contained.has(node.id));
        const sameSteps = current.length === converted.steps.length &&
            current.every((step, index) => stepFingerprint(step) === stepFingerprint(converted.steps[index]!));
        if (!sameSteps || flow.entry !== converted.steps[0]!.id || flow.status !== converted.status) {
            proposals.push({
                type: 'update-steps',
                severity: 'warning',
                description: `Flow ${flow.id} steps do not follow journey ${journey.id}`,
                graphNodeId: flow.id,
                scanItemId: journey.id,
                suggestedChange: `Replace flow steps with the registered journey steps (${converted.steps.length})`,
                autoFixable: true,
            });
        }
    }

    // Check for new strategies
    for (const scanStrategy of scan.strategies) {
        const exists = graphStrategies.has(scanStrategy.id);
        if (!exists) {
            proposals.push({
                type: 'add-strategy',
                severity: 'warning',
                description: `Strategy ${scanStrategy.id} found in code but not in graph`,
                scanItemId: scanStrategy.id,
                suggestedChange: `Add capability with strategy '${scanStrategy.id}' for seam '${scanStrategy.seam}'`,
                autoFixable: true,
            });
        }
    }

    // Check for stale strategies
    for (const [id, graphStrategy] of graphStrategies) {
        const exists = scan.strategies.some(s => s.id === id);
        if (!exists) {
            proposals.push({
                type: 'remove-stale',
                severity: 'warning',
                description: `Strategy ${id} in graph but not found in code scan`,
                graphNodeId: id,
                suggestedChange: `Update capability strategy or remove if deprecated`,
                autoFixable: false,
            });
        }
    }

    // Ontology UI hints (§3.6): attribute types with no widget mapping
    // silently fall back to text-input; warn instead of guessing.
    try {
        const widgetsPath = resolve(ROOT, 'core/src/ontology/widgets.ts');
        const mapped = mappedWidgetTypes(readFileSync(widgetsPath, 'utf8'));
        for (const type of unmappedWidgetTypes(ontologyAttributeTypes(DEFAULT_ONTOLOGY), mapped)) {
            proposals.push({
                type: 'fix-binding',
                severity: 'warning',
                description: `Ontology attribute type '${type}' has no property-widget mapping (falls back to text-input)`,
                suggestedChange: `Add '${type}' to WIDGET_MAPPING in core/src/ontology/widgets.ts (and a widget component if needed)`,
                autoFixable: false,
            });
        }
    } catch {
        // Ontology sources are a hard dependency of the app; absence here
        // means a broken checkout, which graph-truth/sync-scan already flag.
    }

    const scanSeams = new Set(scan.seams.map(({ role }) => role));
    return {
        proposals: apply ? applyProposals(graph, proposals, scan, readyJourneys) : proposals,
        stats: {
            graphSurfaces: graphSurfaces.size,
            scanSurfaces: scan.surfaces.length,
            graphNavigation: graphNavigation.size,
            scanNavigation: scan.navigation.length,
            graphSeams: graphSeams.size,
            scanSeams: scanSeams.size,
            graphJourneys: graphJourneys.size,
            scanJourneys: [...graphJourneys.keys()].filter(id => registeredJourneyIds.has(id)).length, // linked graph journeys backed by a registered or hand-built spec
            graphStrategies: graphStrategies.size,
            scanStrategies: scan.strategies.length,
        },
    };
}