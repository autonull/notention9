/**
 * Shared Ontology Utilities
 * Common tree traversal, type inheritance, and schema utilities
 */

import type { OntologyNode, OntologyAttribute } from '../../types/index.js';
import { deepClone } from '../../utils/common.js';

// --- Tree traversal utilities ---

export interface TreeNode {
    id: string;
    label?: string | undefined;
    children?: TreeNode[] | undefined;
    attributes?: Record<string, unknown> | undefined;
    requiredAttributes?: string[] | undefined;
}

export const traverseTree = (
    nodes: TreeNode[],
    predicate: (node: TreeNode) => boolean
): TreeNode | null => {
    const stack = [...nodes];
    while (stack.length > 0) {
        const node = stack.pop()!;
        if (predicate(node)) return node;
        if (node.children) stack.push(...node.children);
    }
    return null;
};

export const findNode = (
    tree: TreeNode[],
    nodeId: string
): TreeNode | null =>
    traverseTree(tree, node => node.id === nodeId);

export const findNodeWithAttribute = (
    nodes: TreeNode[],
    key: string
): TreeNode | null =>
    traverseTree(nodes, n => !!n.attributes?.[key]);

export const collectKeys = (
    nodes: TreeNode[],
    keys = new Set<string>()
): Set<string> => {
    nodes.forEach(node => {
        Object.keys(node.attributes ?? {}).forEach(key => keys.add(key));
        if (node.children) collectKeys(node.children, keys);
    });
    return keys;
};

export const getSubtreeKeys = (
    node: TreeNode
): Set<string> => collectKeys([node]);

// --- Node CRUD utilities ---

export const addNode = (
    tree: OntologyNode[],
    parentId: string | null,
    newNode: OntologyNode
): OntologyNode[] => {
    const newTree = deepClone(tree);
    if (!parentId) {
        newTree.push(newNode);
        return newTree;
    }
    const parent = findNode(newTree, parentId);
    if (parent) (parent.children ??= []).push(newNode);
    return newTree;
};

export const deleteNode = (
    tree: OntologyNode[],
    nodeId: string
): OntologyNode[] => {
    const filterNodes = (nodes: OntologyNode[]): OntologyNode[] =>
        nodes.filter(n => n.id !== nodeId).map(n => ({ ...n, children: n.children ? filterNodes(n.children) : undefined }));
    return filterNodes(tree);
};

export const renameNode = (
    tree: OntologyNode[],
    nodeId: string,
    newLabel: string
): OntologyNode[] => {
    const newTree = deepClone(tree);
    const node = findNode(newTree, nodeId);
    if (node) node.label = newLabel;
    return newTree;
};

// --- Attribute utilities ---

export const findAttributeDef = (
    key: string,
    nodes: OntologyNode[]
): OntologyAttribute | undefined => {
    const node = findNodeWithAttribute(nodes, key);
    if (!node?.attributes) return undefined;
    return node.attributes[key] as OntologyAttribute;
};

export const addAttribute = (
    tree: OntologyNode[],
    nodeId: string,
    key: string,
    attribute: OntologyAttribute
): OntologyNode[] => {
    const newTree = deepClone(tree);
    const node = findNode(newTree, nodeId);
    if (node) node.attributes ??= {}, node.attributes[key] = attribute;
    return newTree;
};

export const deleteAttribute = (
    tree: OntologyNode[],
    nodeId: string,
    key: string
): OntologyNode[] => {
    const newTree = deepClone(tree);
    delete findNode(newTree, nodeId)?.attributes?.[key];
    return newTree;
};

export const renameAttribute = (
    tree: OntologyNode[],
    nodeId: string,
    oldKey: string,
    newKey: string
): OntologyNode[] => {
    const newTree = deepClone(tree);
    const node = findNode(newTree, nodeId);
    if (node?.attributes?.[oldKey]) {
        if (node.attributes[newKey]) throw new Error(`Attribute '${newKey}' already exists.`);
        node.attributes[newKey] = node.attributes[oldKey];
        delete node.attributes[oldKey];
    }
    return newTree;
};

export const mergeAttributes = (
    tree: OntologyNode[],
    nodeId: string,
    sourceKey: string,
    targetKey: string
): OntologyNode[] => {
    const newTree = deepClone(tree);
    const node = findNode(newTree, nodeId);
    if (node?.attributes?.[sourceKey] && node.attributes[targetKey]) delete node.attributes[sourceKey];
    return newTree;
};

export const findNodeIdForAttribute = (
    nodes: OntologyNode[],
    key: string
): string | null =>
    findNodeWithAttribute(nodes, key)?.id ?? null;

// --- Attribute index building ---

export function buildAttributeIndex(
    nodes: OntologyNode[],
    index = new Map<string, OntologyAttribute>()
): Map<string, OntologyAttribute> {
    nodes.forEach(node => {
        Object.entries(node.attributes ?? {}).forEach(([key, val]) => {
            if (!index.has(key)) index.set(key, val);
        });
        node.children && buildAttributeIndex(node.children, index);
    });
    return index;
}

// --- Deep merge utility ---

export function isPlainObject(val: unknown): val is Record<string, unknown> {
    return val !== null && typeof val === 'object' && !Array.isArray(val);
}

export function deepMerge(target: Record<string, unknown>, ...sources: Array<Record<string, unknown> | undefined>): Record<string, unknown> {
    const result = { ...target };
    for (const source of sources) {
        if (!source) continue;
        for (const key of Object.keys(source)) {
            const srcVal = source[key];
            const tgtVal = result[key];
            if (isPlainObject(srcVal) && isPlainObject(tgtVal)) {
                result[key] = deepMerge(tgtVal, srcVal);
            } else if (srcVal !== undefined) {
                result[key] = srcVal;
            }
        }
    }
    return result;
}