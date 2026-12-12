import { readFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
import type { Scenario, AgentConfig, EventConfig, Property } from '../types.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
// from simulator/src/scenarios/ -> ../../../doc/uisg/graph.json
const GRAPH_PATH = resolve(__dirname, '../../../doc/uisg/graph.json');

interface GraphNode {
    id: string;
    type: string;
    status?: string;
    label?: string;
    description?: string;
    intent?: string;
    capability?: string;
}

interface GraphEdge {
    from: string;
    to: string;
    type: string;
    when?: string;
}

interface Graph {
    nodes: GraphNode[];
    edges: GraphEdge[];
}

function loadGraph(): Graph {
    const content = readFileSync(GRAPH_PATH, 'utf-8');
    return JSON.parse(content);
}

function getImplementedFlows(graph: Graph): GraphNode[] {
    return graph.nodes.filter(n => n.type === 'flow' && n.status === 'implemented');
}

function getStepsForFlow(graph: Graph, flowId: string): GraphNode[] {
    const stepEdges = graph.edges.filter(e => e.from === flowId && e.type === 'contains');
    const stepIds = stepEdges.map(e => e.to);
    return graph.nodes.filter(n => stepIds.includes(n.id) && n.type === 'step');
}

function getStepOrder(graph: Graph, flowId: string): string[] {
    const steps = getStepsForFlow(graph, flowId);
    if (steps.length === 0) return [];

    const stepIds = steps.map(s => s.id);
    const nextEdges = graph.edges.filter(e =>
        e.type === 'next' &&
        stepIds.includes(e.from) &&
        stepIds.includes(e.to)
    );

    const inDegree = new Map<string, number>();
    const adj = new Map<string, string[]>();

    for (const stepId of stepIds) {
        inDegree.set(stepId, 0);
        adj.set(stepId, []);
    }

    for (const edge of nextEdges) {
        adj.get(edge.from)?.push(edge.to);
        inDegree.set(edge.to, (inDegree.get(edge.to) ?? 0) + 1);
    }

    const queue = [...stepIds].filter(id => inDegree.get(id) === 0);
    const ordered: string[] = [];

    while (queue.length > 0) {
        const current = queue.shift()!;
        ordered.push(current);
        for (const neighbor of adj.get(current) ?? []) {
            const newDegree = (inDegree.get(neighbor) ?? 0) - 1;
            inDegree.set(neighbor, newDegree);
            if (newDegree === 0) queue.push(neighbor);
        }
    }

    return ordered;
}

function getSurfaceForStep(graph: Graph, stepId: string): string | undefined {
    const edge = graph.edges.find(e => e.from === stepId && e.type === 'renders');
    return edge?.to;
}

function getCapabilityForStep(graph: Graph, stepId: string): string | undefined {
    const edge = graph.edges.find(e => e.from === stepId && e.type === 'invokes');
    return edge?.to;
}

function getIntentForFlow(graph: Graph, flowId: string): string | undefined {
    const edge = graph.edges.find(e => e.from === flowId && e.type === 'satisfies');
    return edge?.to;
}

function prop(key: string, operator: string, ...values: string[]): Property {
    return { key, operator, values };
}

function agent(role: string, config: Partial<AgentConfig> = {}): AgentConfig {
    return {
        role,
        count: config.count ?? 1,
        properties: config.properties ?? [],
        interests: config.interests ?? [],
        traits: config.traits ?? [],
    };
}

function camera(focus: string, at: number): EventConfig {
    return { at, action: 'camera', actorRole: 'system', cameraFocus: focus };
}

function mapStepToEvent(stepId: string, at: number, actors: Map<string, string>): EventConfig | null {
    const stepName = stepId.replace(/^step\./, '').replace(/\.\d+$/, '');

    if (stepName.includes('open-matches') || stepName.includes('open-feed')) {
        return { at, action: 'browse', actorRole: actors.get('Requester') ?? 'User', cameraFocus: 'matches' };
    }
    if (stepName.includes('open-why') || stepName.includes('review')) {
        return { at, action: 'view_explanation', actorRole: actors.get('Requester') ?? 'User', cameraFocus: 'match-detail' };
    }
    if (stepName.includes('respond') || stepName.includes('save')) {
        return { at, action: 'respond', actorRole: actors.get('Requester') ?? 'User', cameraFocus: 'composer' };
    }
    if (stepName.includes('approve')) {
        return { at, action: 'approve', actorRole: actors.get('Requester') ?? 'User', cameraFocus: 'dialog' };
    }
    if (stepName.includes('execute')) {
        return { at, action: 'execute', actorRole: actors.get('Offerer') ?? 'Agent', cameraFocus: 'dialog' };
    }
    if (stepName.includes('see-suggestions')) {
        return { at, action: 'view_suggestions', actorRole: actors.get('User') ?? 'User', cameraFocus: 'next-steps' };
    }
    if (stepName.includes('apply')) {
        return { at, action: 'apply_suggestion', actorRole: actors.get('User') ?? 'User', cameraFocus: 'editor' };
    }
    if (stepName.includes('done')) {
        return camera('grid', at);
    }
    if (stepName.includes('open-data')) {
        return { at, action: 'open_settings', actorRole: actors.get('User') ?? 'User', cameraFocus: 'settings-data' };
    }
    if (stepName.includes('export')) {
        return { at, action: 'export_data', actorRole: actors.get('User') ?? 'User', cameraFocus: 'settings-data' };
    }

    return null;
}

function generateScenarioFromFlow(graph: Graph, flow: GraphNode): Scenario | null {
    const steps = getStepOrder(graph, flow.id);
    if (steps.length === 0) return null;

    const intent = getIntentForFlow(graph, flow.id);
    const isMultiAgent = flow.id === 'flow.match-and-respond' ||
        flow.id === 'flow.network-discover' ||
        flow.id === 'flow.skill-approval' ||
        flow.id === 'flow.golden-path' ||
        flow.id === 'flow.capture-and-edit';

    let agents: AgentConfig[];
    let baseEvents: EventConfig[] = [];

    switch (flow.id) {
        case 'flow.match-and-respond': {
            agents = [
                agent('Requester', {
                    count: 1,
                    properties: [prop('role', 'is', 'developer'), prop('skills', 'contains', 'react', 'typescript')],
                    interests: [prop('job', 'is', 'developer'), prop('budget', 'greater than', '50')],
                    traits: ['seeking-work'],
                }),
                agent('Offerer', {
                    count: 1,
                    properties: [prop('job', 'is', 'developer'), prop('budget', 'is', '500'), prop('remote', 'is', 'true')],
                    interests: [prop('role', 'is', 'developer')],
                    traits: ['hiring'],
                }),
            ];
            baseEvents = [
                { at: 2, action: 'publish_job', actorRole: 'Requester', cameraFocus: 'Requester 1' },
                { at: 5, action: 'publish_offer', actorRole: 'Offerer', cameraFocus: 'Offerer 1' },
            ];
            break;
        }
        case 'flow.network-discover': {
            agents = [
                agent('Explorer', {
                    count: 1,
                    interests: [prop('public', 'is', 'true')],
                    traits: ['curious'],
                }),
            ];
            baseEvents = [
                { at: 2, action: 'publish_note', actorRole: 'System', cameraFocus: 'network-feed' },
            ];
            break;
        }
        case 'flow.skill-approval': {
            agents = [
                agent('User', { count: 1, traits: ['golden-path'] }),
                agent('SkillAgent', { count: 1, traits: ['github'] }),
            ];
            baseEvents = [
                { at: 2, action: 'open_skills', actorRole: 'User', cameraFocus: 'settings-skills' },
                { at: 4, action: 'test_run', actorRole: 'User', cameraFocus: 'skill-card' },
            ];
            break;
        }
        case 'flow.next-steps': {
            agents = [
                agent('User', { count: 1, traits: ['golden-path'] }),
            ];
            baseEvents = [
                { at: 2, action: 'create_note', actorRole: 'User', cameraFocus: 'editor' },
            ];
            break;
        }
        case 'flow.organize-notes': {
            agents = [
                agent('User', { count: 1, traits: ['power-user'] }),
            ];
            baseEvents = [
                { at: 2, action: 'open_board', actorRole: 'User', cameraFocus: 'notes-board' },
            ];
            break;
        }
        case 'flow.backup-and-restore': {
            agents = [
                agent('User', { count: 1, traits: ['golden-path'] }),
            ];
            baseEvents = [
                { at: 2, action: 'open_settings', actorRole: 'User', cameraFocus: 'settings-data' },
            ];
            break;
        }
        case 'flow.golden-path': {
            // Aligned like flow.match-and-respond: a job note carries the
            // requester's interests and an offer note the offerer's
            // properties (Agent PUBLISH_CONFIGS), so the requester's
            // interests must score against the offerer's properties.
            agents = [
                agent('Requester', {
                    count: 1,
                    properties: [prop('role', 'is', 'developer'), prop('skills', 'contains', 'react', 'typescript'), prop('location', 'is', 'Berlin')],
                    interests: [prop('job', 'is', 'developer'), prop('budget', 'greater than', '50'), prop('remote', 'is', 'true')],
                    traits: ['seeking-work'],
                }),
                agent('Offerer', {
                    count: 1,
                    properties: [prop('job', 'is', 'developer'), prop('budget', 'is', '500'), prop('remote', 'is', 'true'), prop('skills', 'contains', 'react', 'typescript'), prop('location', 'is', 'Berlin')],
                    interests: [prop('role', 'is', 'developer'), prop('skills', 'contains', 'react')],
                    traits: ['hiring'],
                }),
            ];
            baseEvents = [
                { at: 2, action: 'publish_job', actorRole: 'Requester', cameraFocus: 'Requester 1' },
                { at: 5, action: 'publish_offer', actorRole: 'Offerer', cameraFocus: 'Offerer 1' },
            ];
            break;
        }
        case 'flow.capture-and-edit': {
            agents = [
                agent('User', { count: 1, traits: ['golden-path'] }),
            ];
            baseEvents = [
                { at: 2, action: 'capture_raw', actorRole: 'User', cameraFocus: 'editor' },
            ];
            break;
        }
        case 'flow.publish-gate': {
            agents = [
                agent('User', { count: 1, traits: ['golden-path'] }),
            ];
            baseEvents = [
                { at: 2, action: 'create_private_note', actorRole: 'User', cameraFocus: 'editor' },
            ];
            break;
        }
        case 'flow.ontology-conflict': {
            agents = [
                agent('User', { count: 1, traits: ['golden-path'] }),
            ];
            baseEvents = [
                { at: 2, action: 'open_ontology', actorRole: 'User', cameraFocus: 'ontology' },
            ];
            break;
        }
        default: {
            agents = [agent('User', { count: 1, traits: ['golden-path'] })];
            baseEvents = [{ at: 2, action: 'capture_note', actorRole: 'User', cameraFocus: 'editor' }];
        }
    }

    const stepEvents: EventConfig[] = [];
    let timeOffset = 8;

    for (const stepId of steps) {
        const event = mapStepToEvent(stepId, timeOffset, new Map(agents.map(a => [a.role, a.role])));
        if (event) {
            stepEvents.push(event);
            timeOffset += 3;
        }
    }

    const allEvents = [...baseEvents, ...stepEvents, camera('grid', timeOffset + 2)];
    const duration = timeOffset + 5;

    const name = flow.id.replace('flow.', '').replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase());

    return {
        name,
        description: flow.description ?? `Simulated flow: ${flow.id}`,
        agents,
        events: allEvents,
        duration,
        tags: ['domain'],
        requires: isMultiAgent ? ['relay', 'ui'] : ['ui'],
        difficulty: isMultiAgent ? 'medium' : 'easy',
    };
}

export function generateScenariosFromGraph(): Scenario[] {
    const graph = loadGraph();
    const flows = getImplementedFlows(graph);

    console.log(`Found ${flows.length} implemented flows`);

    const scenarios: Scenario[] = [];

    for (const flow of flows) {
        const scenario = generateScenarioFromFlow(graph, flow);
        if (scenario) {
            scenarios.push(scenario);
            console.log(`  Generated: ${scenario.name} (${scenario.agents.length} agents, ${scenario.events.length} events)`);
        } else {
            console.log(`  Skipped: ${flow.id} (no steps)`);
        }
    }

    return scenarios;
}

export function getGraphScenarioNames(): string[] {
    const scenarios = generateScenariosFromGraph();
    return scenarios.map(s => s.name.toLowerCase().replace(/\s+/g, '-'));
}

export function getGraphScenario(name: string): Scenario | undefined {
    const scenarios = generateScenariosFromGraph();
    const key = name.toLowerCase().replace(/\s+/g, '-');
    return scenarios.find(s => s.name.toLowerCase().replace(/\s+/g, '-') === key);
}

export function getAllGraphScenarios(): Scenario[] {
    return generateScenariosFromGraph();
}