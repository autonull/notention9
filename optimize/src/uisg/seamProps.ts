import { readFileSync, writeFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { ROOT } from './paths.js';


// Cache for generated definitions file
let _cachedGeneratedDefinitions: { seams: SeamDefinition[]; strategies: StrategyConfig[] } | null = null;
let _cachedDefinitionsMtime: number = 0;

interface SeamDefinition {
    id: string;
    name: string;
    description: string;
    role: string;
    propsShape: Record<string, string>;
    components: string[];
    paramSpec: Record<string, ParamDef>;
    evaluator: unknown;
    governanceLevel: string;
    evidenceClasses: string[];
    version: string;
    createdAt: string;
    updatedAt: string;
}

interface ParamDef {
    type: 'string' | 'number' | 'boolean' | 'enum' | 'object' | 'array';
    description?: string | undefined;
    required?: boolean | undefined;
    default?: unknown | undefined;
    options?: string[] | undefined;
    min?: number | undefined;
    max?: number | undefined;
    mechanism?: string | undefined;
}

interface StrategyConfig {
    id: string;
    seamId: string;
    seamName: string;
    seamRole: string;
    version: string;
    componentPath: string;
    componentName: string;
    paramSpec: Record<string, ParamDef>;
    defaultProps: Record<string, unknown>;
}

/** Shared loader for core's generated seam definitions (also used by seamRefs §3.6). */
export function loadGeneratedDefinitions(): { seams: SeamDefinition[]; strategies: StrategyConfig[] } {
    const defsPath = resolve(ROOT, 'core/src/schemas/generated/seam-definitions.ts');
    
    try {
        const stat = statSync(defsPath);
        if (_cachedGeneratedDefinitions && stat.mtimeMs <= _cachedDefinitionsMtime) {
            return _cachedGeneratedDefinitions;
        }
    } catch {
        // If we can't stat, don't use cache
    }

    const source = readFileSync(defsPath, 'utf8');

    const seamsMatch = source.match(/export const SEAM_DEFINITIONS: SeamDefinition\[\] = (\[[\s\S]*?\]);/);
    const strategiesMatch = source.match(/export const STRATEGY_CONFIGS = (\[[\s\S]*?\]);/);

    if (!seamsMatch || !strategiesMatch) {
        throw new Error('Failed to parse generated definitions');
    }

    _cachedGeneratedDefinitions = {
        seams: JSON.parse(seamsMatch[1]!),
        strategies: JSON.parse(strategiesMatch[1]!),
    };
    _cachedDefinitionsMtime = statSync(defsPath).mtimeMs;
    return _cachedGeneratedDefinitions;
}

function getDefaultPropsForRole(seams: SeamDefinition[], strategies: StrategyConfig[], role: string): Record<string, unknown> {
    const merged: Record<string, unknown> = {};

    for (const seam of seams) {
        if (seam.role !== role) continue;
        for (const [key, value] of Object.entries(seam.propsShape)) {
            merged[key] = value;
        }
    }

    for (const strategy of strategies) {
        if (strategy.seamRole !== role) continue;
        for (const [key, value] of Object.entries(strategy.defaultProps)) {
            merged[key] = value;
        }
    }

    return merged;
}

function getParamSpecForRole(seams: SeamDefinition[], strategies: StrategyConfig[], role: string): Record<string, ParamDef> {
    const merged: Record<string, ParamDef> = {};

    for (const seam of seams) {
        if (seam.role !== role) continue;
        for (const [key, def] of Object.entries(seam.paramSpec)) {
            merged[key] = def;
        }
    }

    for (const strategy of strategies) {
        if (strategy.seamRole !== role) continue;
        for (const [key, def] of Object.entries(strategy.paramSpec)) {
            merged[key] = def;
        }
    }

    return merged;
}

function getPropsShapeForRole(seams: SeamDefinition[], role: string): Record<string, string> {
    const merged: Record<string, string> = {};

    for (const seam of seams) {
        if (seam.role !== role) continue;
        for (const [key, value] of Object.entries(seam.propsShape)) {
            merged[key] = value;
        }
    }

    return merged;
}

function zodTypeFromParamDef(def: ParamDef): string {
    switch (def.type) {
        case 'string':
            return 'z.string()';
        case 'number': {
            const parts: string[] = ['z.number()'];
            if (def.min !== undefined) parts.push(`.min(${def.min})`);
            if (def.max !== undefined) parts.push(`.max(${def.max})`);
            return parts.join('');
        }
        case 'boolean':
            return 'z.boolean()';
        case 'enum':
            return def.options && def.options.length > 0
                ? `z.enum([${def.options.map(o => `"${o}"`).join(', ')}])`
                : 'z.string()';
        case 'object':
            return 'z.record(z.unknown())';
        case 'array':
            return 'z.array(z.unknown())';
        default:
            return 'z.unknown()';
    }
}

function zodTypeFromPropShape(propType: string): string {
    if (propType.includes('=>')) {
        // zod v4: z.function({ input: argsSchema, output: returnsSchema })
        // input must be a tuple (array of zod types)
        return 'z.function({ input: z.tuple([z.unknown()]), output: z.unknown() })';
    }
    if (propType.startsWith('Array<') || propType.endsWith('[]')) {
        return 'z.array(z.unknown())';
    }
    if (propType.includes('<') || propType.includes('{') || propType === 'any') {
        return 'z.unknown()';
    }
    return 'z.string()';
}

function tsTypeFromPropShape(propType: string, key: string): string {
    // Map known 'any' types to proper types based on key name
    if (propType === 'any') {
        switch (key) {
            case 'attributeDef': return 'OntologyAttribute';
            case 'match': return 'ScoredMatch';
            case 'propertyToDelete':
            case 'propertyReview': return 'Property | null';
            default: return 'unknown';
        }
    }
    if (propType === 'any[]') {
        switch (key) {
            case 'ontology': return 'OntologyNode[]';
            case 'suggestions': return 'unknown[]';
            case 'properties': return 'Property[]';
            case 'notes': return 'Note[]';
            case 'localMatches': return 'ScoredMatch[]';
            case 'contacts': return 'unknown[]';
            default: return 'unknown[]';
        }
    }
    if (propType === 'any | null') {
        switch (key) {
            case 'propertyToDelete':
            case 'propertyReview': return 'Property | null';
            default: return 'unknown | null';
        }
    }
    if (propType.includes('=>')) {
        // Function type - keep as is but replace 'any' in params
        return propType.replace(/\bany\b/g, 'unknown');
    }
    // For other types, replace 'any' with 'unknown'
    return propType.replace(/\bany\b/g, 'unknown');
}

function zodDefaultFromParamDef(def: ParamDef): string | null {
    if (def.default === undefined) return null;
    if (def.type === 'string') return `.default("${def.default}")`;
    if (def.type === 'number') return `.default(${def.default})`;
    if (def.type === 'boolean') return `.default(${def.default})`;
    return null;
}

function tsTypeFromParamDef(def: ParamDef): string {
    switch (def.type) {
        case 'string': return 'string';
        case 'number': return 'number';
        case 'boolean': return 'boolean';
        case 'enum': return def.options && def.options.length > 0 ? def.options.map(o => `"${o}"`).join(' | ') : 'string';
        case 'object': return 'Record<string, unknown>';
        case 'array': return 'unknown[]';
        default: return 'unknown';
    }
}

function generateRoleSchema(role: string, seams: SeamDefinition[], strategies: StrategyConfig[]): { zod: string; ts: string } {
    const paramSpec = getParamSpecForRole(seams, strategies, role);
    const propsShape = getPropsShapeForRole(seams, role);
    const defaultProps = getDefaultPropsForRole(seams, strategies, role);

    const allKeys = new Set([...Object.keys(paramSpec), ...Object.keys(propsShape), ...Object.keys(defaultProps)]);

    const zodFields: string[] = [];
    const tsFields: string[] = [];

    for (const key of allKeys) {
        const paramDef = paramSpec[key];
        const propType = propsShape[key];
        const hasDefault = key in defaultProps;

        if (paramDef) {
            let zod = zodTypeFromParamDef(paramDef);
            const defaultVal = zodDefaultFromParamDef(paramDef);
            if (defaultVal) zod += defaultVal;
            if (!paramDef.required && !hasDefault) zod += '.optional()';
            zodFields.push(`    ${key}: ${zod},`);
            tsFields.push(`  ${key}${paramDef.required && !hasDefault ? '' : '?'}: ${tsTypeFromParamDef(paramDef)};`);
        } else if (propType) {
            const zod = zodTypeFromPropShape(propType);
            zodFields.push(`    ${key}: ${zod},`);
            tsFields.push(`  ${key}?: ${tsTypeFromPropShape(propType, key)};`);
        } else {
            zodFields.push(`    ${key}: z.unknown(),`);
            tsFields.push(`  ${key}?: unknown;`);
        }
    }

    const zodSchema = `export const ${role}SeamPropsSchema = z.object({\n${zodFields.join('\n')}\n});`;
    const tsInterface = `export interface ${role.charAt(0).toUpperCase() + role.slice(1)}SeamProps {\n${tsFields.join('\n')}\n}`;

    return { zod: zodSchema, ts: tsInterface };
}

/** Type identifiers used in seam propsShapes and where seamProps.ts imports them from. */
const TYPE_IMPORT_SOURCES: Record<string, string> = {
    Note: '@notention/core',
    NoteMode: '@notention/core',
    NotesGroup: '@notention/core',
    OntologyNode: '@notention/core',
    OntologyAttribute: '@notention/core',
    Property: '@notention/core',
    ScoredMatch: '@notention/core',
    SortOrder: '@notention/core',
    UIMetaphor: '@notention/core',
    NextStep: '../hooks/useNextSteps',
};

export function emitSeamProps(): string {
    const { seams, strategies } = loadGeneratedDefinitions();
    const roles = [...new Set(seams.map(s => s.role))].sort();

    const body: string[] = [];
    for (const role of roles) {
        const { zod, ts } = generateRoleSchema(role, seams, strategies);
        body.push(zod);
        body.push('');
        body.push(ts);
        body.push('');
    }

    const usedTypes = new Set(body.join('\n').match(/\b[A-Z][A-Za-z0-9_]*/g) ?? []);
    const importsBySource = new Map<string, string[]>();
    for (const [name, source] of Object.entries(TYPE_IMPORT_SOURCES)) {
        if (!usedTypes.has(name)) continue;
        importsBySource.set(source, [...(importsBySource.get(source) ?? []), name].sort());
    }
    const typeImports = [...importsBySource.entries()]
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([source, names]) => `import type { ${names.join(', ')} } from "${source}";`);

    const parts: string[] = [
        '// GENERATED by optimize/src/uisg/seamProps.ts',
        '// DO NOT EDIT MANUALLY',
        '',
        'import { z } from "zod";',
        ...typeImports,
        '',
        ...body,
    ];

    const roleType = roles.map(r => `"${r}"`).join(' | ');
    parts.push(`export type SeamRole = ${roleType};`);
    parts.push('');
    parts.push('export type SeamPropsMap = {');
    for (const role of roles) {
        parts.push(`  ${role}: ${role.charAt(0).toUpperCase() + role.slice(1)}SeamProps;`);
    }
    parts.push('};');
    parts.push('');

    return parts.join('\n');
}

export function writeSeamProps(): void {
    const content = emitSeamProps();
    const outPath = resolve(ROOT, 'ui/src/strategies/seamProps.ts');
    writeFileSync(outPath, content);
    console.log(`Wrote ${outPath}`);
}

if (import.meta.url === `file://${process.argv[1]}`) {
    writeSeamProps();
}