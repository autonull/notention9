import type { JourneySpec } from '../journey.js';
import { edgesFrom, indexGraph, type GraphIndex } from './query.js';
import { validateGraph } from './validate.js';
import { SEAM_ROLE_VALUES } from './constants.js';
import { handBuiltJourneyIds } from './journeyLinks.js';
import type { UisgCapability, UisgFlow, UisgGraph, UisgStep } from './types.js';

export interface GraphFinding {
    issue: string;
    evidence: string[];
    impact: string;
    suggestedChange: string;
    severity: 'low' | 'medium' | 'high';
    nodeId?: string | undefined;
}

export interface AnalyzeOptions {
    journeyIds?: ReadonlySet<string> | undefined;
    requireSeamCoverage?: boolean | readonly string[] | undefined;
    /** `${surfaceId}/${variantId}` keys from decisions.jsonl; enables the promoted-without-decision rule (§3.4). */
    decisionRecords?: ReadonlySet<string> | undefined;
}

/** Max live (experimental+candidate) variants per surface (TODO46 §3.4 cap). */
export const MAX_LIVE_VARIANT_CANDIDATES = 4;

const finding = (severity: GraphFinding['severity'], issue: string, evidence: string[], impact: string, suggestedChange: string, nodeId?: string): GraphFinding =>
    ({ severity, issue, evidence, impact, suggestedChange, nodeId });

const isImplemented = ({ status }: { status: string }) => status === 'implemented' || status === 'partial';

function recoveryFindings(index: GraphIndex, flow: UisgFlow): GraphFinding[] {
    const steps = edgesFrom(index, flow.id, 'contains')
        .map(({ to }) => index.byId.get(to))
        .filter((node): node is UisgStep => node?.type === 'step');
    const invoked = steps.flatMap(step => edgesFrom(index, step.id, 'invokes'))
        .map(({ to }) => index.byId.get(to))
        .filter((node): node is UisgCapability => node?.type === 'capability');
    const destructive = invoked.filter(({ risk }) => risk === 'destructive');
    if (!destructive.length) return [];
    const findings: GraphFinding[] = [];
    const evidence = [flow.id, ...destructive.map(({ id }) => id)];
    if (!steps.some(({ kind }) => kind === 'confirm'))
        findings.push(finding('high', 'missing-confirmation', evidence, 'Destructive capability can execute without an explicit confirmation step.', 'Add a confirm step with the consequence stated, or a recovery path.', flow.id));
    const branches = steps.flatMap(step => edgesFrom(index, step.id, 'next'));
    if (!branches.some(({ when }) => when === 'cancelled' || when === 'denied'))
        findings.push(finding('medium', 'missing-recovery', evidence, 'No cancel/deny branch leaves the user committed to a destructive outcome.', 'Model the cancelled branch and its return surface.', flow.id));
    return findings;
}

export function analyzeGraph(graph: UisgGraph, options: AnalyzeOptions = {}): GraphFinding[] {
    const findings: GraphFinding[] = [];
    const { issues } = validateGraph(graph);
    for (const { severity, code, message, ref } of issues)
        findings.push(finding(severity === 'error' ? 'high' : 'medium', code, [ref ?? message], message, 'Fix the graph reference or model the missing path.', ref));

    const index = indexGraph(graph);
    for (const node of graph.nodes) {
        if (node.type === 'predicate' && node.id.startsWith('metric.'))
            findings.push(finding('medium', 'metric-as-predicate', [node.id], 'Metric is modeled as a predicate guard; thresholds cannot be targeted, ranked, or evidenced as measurements.', 'Retype the node as metric.', node.id));
        if (node.type === 'flow' && isImplemented(node)) {
            const directIntent = edgesFrom(index, node.id, 'satisfies').some(({ to }) => index.byId.get(to)?.type === 'intent');
            const viaCapability = edgesFrom(index, node.id, 'uses')
                .flatMap(({ to }) => edgesFrom(index, to, 'supports'))
                .some(({ to }) => index.byId.get(to)?.type === 'intent');
            if (!directIntent && !viaCapability)
                findings.push(finding('medium', 'intentless-flow', [node.id], 'Implemented flow serves no intent; the user outcome it exists for is unrecorded.', 'Add an intent node and a satisfies edge from the flow.', node.id));
            findings.push(...recoveryFindings(index, node));
            if (!node.journey)
                findings.push(finding('medium', 'unexecutable-flow', [node.id], 'Implemented flow has no JourneySpec link; it cannot be simulated or compared.', 'Compile it with to-journey or link an existing journey.', node.id));
            else if (options.journeyIds && !options.journeyIds.has(node.journey))
                findings.push(finding('high', 'stale-journey-link', [node.id, node.journey], `Linked journey ${node.journey} has no registered or hand-built spec.`, 'Update the link or restore the journey.', node.id));
        }
        if (node.type === 'step' && isImplemented(node)) {
            if (['action', 'choice', 'confirm'].includes(node.kind) && !node.target)
                findings.push(finding('medium', 'untargeted-step', [node.id], 'Step cannot be targeted by role+name, label, or testId; it is unreachable to keyboard/AT automation and journeys.', 'Give the control an accessible name or testId, then record the target.', node.id));
            if (node.kind === 'result' && node.statePath === undefined && !edgesFrom(index, node.id, 'renders').length)
                findings.push(finding('low', 'unasserted-result', [node.id], 'Result has neither a state assertion nor a rendered surface; completion is unverifiable.', 'Add statePath/stateEquals or a renders edge.', node.id));
        }
        if (node.type === 'capability' && isImplemented(node) && !node.seam && !node.strategy && !node.skill && !node.source?.length)
            findings.push(finding('medium', 'ungrounded-capability', [node.id], 'Capability has no seam, strategy, skill, or source reference.', 'Ground it in a registry ID or source path.', node.id));
        if (node.type === 'surface' && isImplemented(node) && !node.component && !node.route && !node.configKey)
            findings.push(finding('low', 'ungrounded-surface', [node.id], 'Surface has no component, route, or configuration key.', 'Reference the view component, hash route, or uiSurfaces key.', node.id));
        if (node.type === 'surface') {
            const live = Object.entries(node.variants ?? {})
                .filter(([, v]) => v.status === 'experimental' || v.status === 'candidate');
            if (live.length > MAX_LIVE_VARIANT_CANDIDATES)
                findings.push(finding('medium', 'variant-cap-exceeded', [node.id, ...live.map(([id]) => id)], `Surface has ${live.length} live candidate variants (cap ${MAX_LIVE_VARIANT_CANDIDATES}); candidates that do not render observably different are label-only debt.`, 'Render each candidate differently with a journey assertion, or archive it.', node.id));
            if (options.decisionRecords)
                for (const [vid, v] of Object.entries(node.variants ?? {}))
                    if (v.status === 'promoted' && !options.decisionRecords.has(`${node.id}/${vid}`))
                        findings.push(finding('high', 'promoted-without-decision', [node.id, vid], 'Promoted variant has no decisions.jsonl record; promotion integrity requires a recorded decision (§1 discipline).', 'Record the promotion decision, or demote the variant to candidate.', node.id));
        }
    }
    if (options.requireSeamCoverage) {
        const covered = new Set(graph.nodes.flatMap(node => node.type === 'capability' && isImplemented(node) && node.seam ? [node.seam] : []));
        for (const role of (Array.isArray(options.requireSeamCoverage) ? options.requireSeamCoverage : SEAM_ROLE_VALUES))
            if (!covered.has(role))
                findings.push(finding('medium', 'seam-without-capability', [role], `Seam role ${role} has no implemented capability; flows through this seam are invisible to ranking and simulation.`, `Ground a capability in seam '${role}'.`, `capability.seam.${role}`));
    }
    return findings;
}

/** Exact id, or a `prefix*` template-family marker from uiTestIds(). */
export const testIdPresent = (testId: string, presentTestIds: ReadonlySet<string>): boolean =>
    presentTestIds.has(testId) || [...presentTestIds].some(id => id.endsWith('*') && testId.startsWith(id.slice(0, -1)));

export function journeyTargetDrift(journeys: JourneySpec[], presentTestIds: ReadonlySet<string>): GraphFinding[] {
    const seen = new Set<string>();
    const findings: GraphFinding[] = [];
    for (const journey of journeys) {
        // Draft journeys are candidates, not executable claims: their
        // targets may legitimately not exist yet. Only ready journeys
        // promise a runnable path, so only they can drift.
        if (journey.status !== 'ready') continue;
        for (const step of journey.steps) {
            if (!('target' in step) || !('testId' in step.target)) continue;
            const { testId } = step.target;
            const key = `${journey.id}:${testId}`;
            if (testIdPresent(testId, presentTestIds) || seen.has(key)) continue;
            seen.add(key);
            findings.push(finding('high', 'journey-target-drift', [journey.id, testId],
                `Journey ${journey.id} targets testId ${testId}, which is absent from the current UI.`,
                'Restore the testId or retarget the journey, then re-run it.', journey.id));
        }
    }
    return findings;
}

/**
 * The one findings pipeline for `analyze`, `check`, and metrics:
 * graph analysis (with seam coverage over the scanned roles) plus
 * journey-target drift over the single journey registry and the
 * single testId scanner. The cli.ts copies that computed a different
 * set (check without drift, analyze without seam coverage) are gone.
 */
export function collectFindings(
    graph: UisgGraph,
    journeys: readonly JourneySpec[],
    presentTestIds: ReadonlySet<string>,
    requireSeamCoverage?: boolean | readonly string[],
    decisionRecords?: ReadonlySet<string> | undefined
): GraphFinding[] {
    const journeyIds = new Set([...journeys.map(({ id }) => id), ...handBuiltJourneyIds()]);
    return [
        ...analyzeGraph(graph, { journeyIds, requireSeamCoverage, decisionRecords }),
        ...journeyTargetDrift([...journeys], presentTestIds),
    ];
}
