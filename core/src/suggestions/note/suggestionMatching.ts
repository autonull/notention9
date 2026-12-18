/**
 * Shared Suggestion Matching Utilities
 * Consolidates duplicate matching logic from FulfillmentSource and RelatedSource
 */

import type { Note, OntologyNode } from '../../types/index.js';
import { MatchEngine } from '../../matching/MatchEngine.js';
import { matchBidirectional, matchBidirectionalThresholded, type ScoredMatch } from '../../matching/bidirectional.js';

export interface MatchableNote {
  note: Note;
  score: number;
  matchType: 'offer' | 'request';
}

export interface SuggestionMatchingOptions {
  threshold?: number;
  maxResults?: number;
  matchBidirectional?: boolean;
}

/**
 * Check if a note is a request (need/job-request/meetup-request)
 */
export function isRequestNote(note: Note): boolean {
  const typeProp = note.properties.find((p: { key: string; values: string[] }) => p.key === 'type');
  if (!typeProp) return false;
  return typeProp.values.some((v: string) =>
    v.includes('request') || v.includes('need') || v.includes('job-request') || v.includes('meetup-request')
  );
}

/**
 * Check if a note is an offer (offer/job-offer/meetup-offer)
 */
export function isOfferNote(note: Note): boolean {
  const typeProp = note.properties.find((p: { key: string; values: string[] }) => p.key === 'type');
  if (!typeProp) return false;
  return typeProp.values.some((v: string) =>
    v.includes('offer') || v.includes('job-offer') || v.includes('meetup-offer') || v.includes('service')
  );
}

/**
 * Find matching notes using MatchEngine
 * Can be unidirectional (request->offer) or bidirectional
 */
export function findMatchingNotes(
  engine: MatchEngine,
  note: Note,
  allNotes: Note[],
  options: SuggestionMatchingOptions = {}
): MatchableNote[] {
  const { threshold = 0.3, maxResults = 10, matchBidirectional: useBidirectional = false } = options;
  const results: MatchableNote[] = [];

  for (const otherNote of allNotes) {
    if (otherNote.id === note.id) continue;
    if (otherNote.deletedAt) continue;

    // Forward: note as request, other as offer
    const isRequest = isRequestNote(note);
    const isOffer = isOfferNote(otherNote);

    if (isRequest && isOffer) {
      const result = useBidirectional
        ? matchBidirectionalThresholded(engine, note, otherNote, threshold)
        : { note: otherNote, result: engine.calculateMatchScore(note, otherNote), direction: 'outgoing' as const };
      
      if (result && result.result.score > threshold) {
        results.push({ note: otherNote, score: result.result.score, matchType: 'offer' });
      }
    }

    // Reverse: note as offer, other as request (if bidirectional)
    if (useBidirectional) {
      const reverseRequest = isRequestNote(otherNote);
      const reverseOffer = isOfferNote(note);

      if (reverseRequest && reverseOffer) {
        const result = matchBidirectionalThresholded(engine, otherNote, note, threshold);
        if (result && result.result.score > threshold) {
          results.push({ note: otherNote, score: result.result.score, matchType: 'request' });
        }
      }
    }
  }

  return results
    .sort((a, b) => b.score - a.score)
    .slice(0, maxResults);
}

/**
 * Create a MatchEngine configured for suggestions
 */
export function createSuggestionMatchEngine(ontology: OntologyNode[]): MatchEngine {
  return new MatchEngine(ontology);
}