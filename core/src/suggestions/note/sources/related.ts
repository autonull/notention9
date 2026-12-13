import type { Note, OntologyNode } from '../../../types/index.js';
import type { SuggestionGenerationContext, NoteSuggestion, SourcePlugin } from '../types.js';
import { MatchEngine } from '../../../matching/MatchEngine.js';
import { shortContentHash } from '../../../utils/common.js';
import { findMatchingNotes, isRequestNote, isOfferNote, createSuggestionMatchEngine, type MatchableNote } from '../suggestionMatching.js';

export interface SuggestionRelatedNote {
  note: Note;
  score: number;
  matchType: 'offer' | 'request';
}

export class RelatedSource implements SourcePlugin {
  name = 'related' as const;
  private matchEngine: MatchEngine;
  private allNotes: Note[];

  constructor(ontology: OntologyNode[], allNotes: Note[] = []) {
    this.matchEngine = createSuggestionMatchEngine(ontology);
    this.allNotes = allNotes;
  }

  async generate(context: SuggestionGenerationContext): Promise<NoteSuggestion[]> {
    const { note, existingSuggestions } = context;
    const suggestions: NoteSuggestion[] = [];

    const relatedNotes = findMatchingNotes(this.matchEngine, note, this.allNotes, {
      threshold: 0.3,
      maxResults: 5,
      matchBidirectional: true
    });
    
    for (const related of relatedNotes) {
      const suggestion = this.createRelatedSuggestion(note, related);
      if (suggestion && !this.isDuplicate(suggestion, existingSuggestions)) {
        suggestion.generationId = context.generationId || `gen-${Date.now()}`;
        suggestions.push(suggestion);
      }
    }

    return suggestions;
  }

  private createRelatedSuggestion(note: Note, related: MatchableNote): NoteSuggestion | null {
    const { note: otherNote, score, matchType } = related;

    const evidence = {
      source: 'related' as const,
      matchedNoteId: otherNote.id,
      confidence: score,
      details: {
        relatedTitle: otherNote.title,
        matchType,
        matchedProperties: otherNote.properties.map((p: { key: string }) => p.key)
      }
    };

    const title = matchType === 'offer' 
      ? `Matching offer: ${otherNote.title}` 
      : `Matching request: ${otherNote.title}`;

    const description = matchType === 'offer'
      ? `Found an offer that matches your request (${Math.round(score * 100)}% match)`
      : `Found a request that matches your offer (${Math.round(score * 100)}% match)`;

    return {
      id: generateSuggestionId(note.id, otherNote.id, matchType),
      noteId: note.id,
      kind: 'related-note',
      status: 'active',
      title,
      description,
      evidence: [evidence],
      relatedNoteId: otherNote.id,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      generationId: ''
    };
  }

  private isDuplicate(suggestion: NoteSuggestion, existing: NoteSuggestion[]): boolean {
    return existing.some(e => 
      e.noteId === suggestion.noteId &&
      e.kind === suggestion.kind &&
      e.relatedNoteId === suggestion.relatedNoteId &&
      e.status === 'active'
    );
  }
}

function generateSuggestionId(noteId: string, relatedNoteId: string, matchType: string): string {
  return `sugg-${shortContentHash(`${noteId}|${relatedNoteId}|${matchType}`)}`;
}

export function createRelatedSource(ontology: OntologyNode[], allNotes: Note[]): RelatedSource {
  return new RelatedSource(ontology, allNotes);
}