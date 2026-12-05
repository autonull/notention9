import { OntologyNode, OntologyAttribute } from '../types/index.js';
import {
    traverseTree,
    findNode,
    findNodeWithAttribute,
    collectKeys,
    getSubtreeKeys,
    addNode,
    deleteNode,
    renameNode,
    findAttributeDef,
    addAttribute,
    deleteAttribute,
    renameAttribute,
    mergeAttributes,
    findNodeIdForAttribute,
    buildAttributeIndex,
} from './shared/utils.js';

// Re-export all shared utilities for backward compatibility
export {
    traverseTree,
    findNode,
    findNodeWithAttribute,
    collectKeys as collectOntologyKeys,
    getSubtreeKeys,
    addNode,
    deleteNode,
    renameNode,
    findAttributeDef,
    addAttribute,
    deleteAttribute,
    renameAttribute,
    mergeAttributes,
    findNodeIdForAttribute,
    buildAttributeIndex,
};