import {Extension, InputRule} from '@tiptap/core';
import type {Node as ProseMirrorNode, Schema} from '@tiptap/pm/model';
import type {Property} from '@notention/core';

interface GhostPattern {
    regex: RegExp;
    properties: (match: RegExpMatchArray) => Property[];
}

const property = (key: string, values: string[], operator = 'is'): Property => ({key, operator, values});

const capture = (match: RegExpMatchArray, index: number): string => match[index] ?? '';

const GHOST_PATTERNS: GhostPattern[] = [
    {regex: /^(Buy|Get|Purchase) (.+)$/i, properties: m => [property('task', ['buy']), property('item', [capture(m, 2)])]},
    {regex: /^(Call|Phone|Ring) (.+)$/i, properties: m => [property('task', ['call']), property('person', [capture(m, 2)])]},
    {regex: /^(Email|Mail|Write to) (.+)$/i, properties: m => [property('task', ['email']), property('person', [capture(m, 2)])]},
    {regex: /^(Meet|Meeting with) (.+)$/i, properties: m => [property('task', ['meeting']), property('attendee', [capture(m, 2)])]},
    {regex: /^(Remind me to|Task) (.+)$/i, properties: m => [property('task', ['todo']), property('description', [capture(m, 2)])]},
    {regex: /^(Research|Look up) (.+)$/i, properties: m => [property('task', ['research']), property('topic', [capture(m, 2)])]},
    {regex: /^(Idea|Note) (.+)$/i, properties: m => [property('type', ['idea']), property('content', [capture(m, 2)])]},
    {regex: /^(Schedule|Book) (.+) at (.+)$/i, properties: m => [property('action', [capture(m, 1).toLowerCase()]), property('event', [capture(m, 2)]), property('time', [capture(m, 3)])]},
    {regex: /^(Go to|Travel to|Visit) (.+)$/i, properties: m => [property('action', ['travel']), property('destination', [capture(m, 2)])]},
];

const propertyNodes = (schema: Schema, properties: Property[]): ProseMirrorNode[] => {
    const propertyNode = schema.nodes.property;
    return propertyNode ? properties.flatMap(p => [
        propertyNode.create({name: p.key, operator: p.operator, value: p.values.join(', ')}),
        schema.text(' '),
    ]) : [];
};

export const GhostTextExtension = Extension.create({
    name: 'ghostText',

    addInputRules() {
        return GHOST_PATTERNS.map(pattern =>
            new InputRule({
                find: pattern.regex,
                handler: ({state, range, match}) => {
                    const nodes = [state.schema.text(`${match[0]} `), ...propertyNodes(state.schema, pattern.properties(match))];
                    state.tr.replaceWith(range.from, range.to, nodes);
                }
            })
        );
    },
});
