import type { OntologyNode } from '../../types/index.js';
import { hazardDomain } from './hazardDomain.js';
import { resourceDomain } from './resourceDomain.js';
import { shelterDomain } from './shelterDomain.js';
import { medicalDomain } from './medicalDomain.js';
import { transportDomain } from './transportDomain.js';
import { commsDomain } from './commsDomain.js';

/**
 * GSS (General Survival System) Ontology Domains - Combined Export
 * All domains combined for convenient importing
 */
export const survivalDomains: OntologyNode[] = [
    ...hazardDomain,
    ...resourceDomain,
    ...shelterDomain,
    ...medicalDomain,
    ...transportDomain,
    ...commsDomain,
];