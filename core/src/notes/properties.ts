import type { Property, Note, OntologyNode } from '../types/index.js';

const TEMPORAL_KEYS = new Set([
  'date', 'time', 'deadline', 'start', 'end', 'due',
  'year', 'month', 'day', 'hour', 'minute', 'second',
  'now', 'today', 'tomorrow', 'yesterday',
]);
const TEMPORAL_SUFFIXES = ['Date', 'Time', 'At'];
const TEMPORAL_SNAKE_SUFFIXES = ['_date', '_time', '_at'];

const SPATIAL_KEYS = new Set([
  'location', 'geo', 'place', 'coords', 'coordinates',
  'address', 'city', 'state', 'country', 'zip', 'zipcode',
  'lat', 'lon', 'latitude', 'longitude', 'venue',
]);
const SPATIAL_SUFFIXES = ['Location', 'Place', 'Address', 'Geo', 'Coords'];
const SPATIAL_SNAKE_SUFFIXES = ['_location', '_place', '_address', '_geo', '_coords'];

const INDEFINITE_OPS = new Set([
  'greater than', 'less than', 'less than or equal', 'greater than or equal', 'between', 'range', 'is not', 'contains', 'is near',
  '<', '>', '<=', '>=', '!=', '≈', '∋',
]);

const hasAnySuffix = (key: string, suffixes: string[]): boolean =>
  suffixes.some(s => key.endsWith(s));

const isKeyInSet = (key: string, keys: Set<string>, suffixes: string[], snakeSuffixes: string[]): boolean =>
  keys.has(key) || hasAnySuffix(key, suffixes) || hasAnySuffix(key, snakeSuffixes);

export const isIndefiniteOperator = (operator: string): boolean => INDEFINITE_OPS.has(operator);
export const isIndefiniteProperty = (prop: Property): boolean => isIndefiniteOperator(prop.operator);

export const isTemporalKey = (key: string): boolean =>
  isKeyInSet(key, TEMPORAL_KEYS, TEMPORAL_SUFFIXES, TEMPORAL_SNAKE_SUFFIXES);

export const isSpatialKey = (key: string): boolean =>
  isKeyInSet(key, SPATIAL_KEYS, SPATIAL_SUFFIXES, SPATIAL_SNAKE_SUFFIXES);

/** Provenances produced by deriving properties from note text on every save. */
const DERIVED_PROVENANCES = new Set(['deterministic', 'pattern', 'ontology-key', 'ai', 'fuzzy']);
const isDerived = (property: Property): boolean =>
  property.provenance !== undefined && DERIVED_PROVENANCES.has(property.provenance);

/**
 * Merges the properties a note carries with the ones its content states.
 * Explicit (content-stated) properties win for their keys. Implicit
 * (text-derived) properties replace previously derived ones — so a value
 * extracted from an earlier, shorter text (mid-typing fragments like
 * `role=a`) cannot freeze — but never displace stated or carried
 * properties. Derived properties the current text no longer yields are
 * dropped instead of lingering.
 */
export const mergeProperties = (existing: Property[], explicit: Property[], implicit: Property[]): Property[] => {
  const merged: Property[] = [];
  const positions = new Map<string, number>();
  const carriedDerived = new Set(existing.filter(isDerived).map(property => property.key));
  const derivedWritten = new Set<string>();

  const put = (property: Property, overwrite: boolean) => {
    const at = positions.get(property.key);
    if (at === undefined) {
      positions.set(property.key, merged.length);
      merged.push(property);
      return;
    }
    const current = merged[at];
    if (overwrite && current) {
      merged[at] = {...current, operator: property.operator, values: property.values, provenance: property.provenance, confidence: property.confidence};
    }
  };

  existing.forEach(property => put(property, false));
  explicit.forEach(property => put(property, true));
  implicit.forEach(property => {
    const at = positions.get(property.key);
    const replacesCarried = at !== undefined && carriedDerived.has(property.key) && !derivedWritten.has(property.key)
      && merged[at] !== undefined && isDerived(merged[at]!);
    if (at === undefined || replacesCarried) derivedWritten.add(property.key);
    put(property, replacesCarried);
  });

  return merged.filter(property => !carriedDerived.has(property.key) || derivedWritten.has(property.key) || !isDerived(property));
};

export const arePropertiesEqual = (p1: Property | null, p2: Property | null): boolean => {
  if (p1 === p2) return true;
  if (!p1 || !p2) return false;
  return p1.key === p2.key
    && p1.operator === p2.operator
    && p1.values.length === p2.values.length
    && p1.values.every((val, i) => val === p2.values[i]);
};

export const arePropertyArraysEqual = (a: Property[], b: Property[]): boolean =>
  a === b || (a.length === b.length && a.every((p, i) => arePropertiesEqual(p, b[i] ?? null)));

/**
 * Coerce a stored privacy value to the current two-level model.
 * Removed levels (e.g. the old `protected`) become `private`, the safer side.
 */
export const normalizePrivacyLevel = (privacy: unknown): Note['privacy'] =>
  privacy === 'public' ? 'public' : 'private';

export const normalizeNoteProperties = (note: Note, ontology: OntologyNode[]): Note => {
  const privacy = normalizePrivacyLevel(note.privacy);
  const withPrivacy = privacy === note.privacy ? note : {...note, privacy};
  if (!ontology?.length) return withPrivacy;
  // Properties are already canonical; no alias resolution needed
  return withPrivacy;
};
