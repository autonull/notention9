import type { Note, OntologyNode } from '../../../types/index.js';
import type { SuggestionGenerationContext, NoteSuggestion, SourcePlugin } from '../types.js';
import { SkillPatternMatcher, type SkillDefinition } from '../../../skills/skillPatternMatcher.js';
import { MatchEngine } from '../../../matching/MatchEngine.js';
import { generateCounterfactualSuggestions } from '../counterfactual.js';
import { shortContentHash } from '../../../utils/common.js';
import { findMatchingNotes, isRequestNote, isOfferNote, createSuggestionMatchEngine } from '../suggestionMatching.js';

export class FulfillmentSource implements SourcePlugin {
  name = 'fulfillment' as const;
  private matcher: SkillPatternMatcher;
  private matchEngine: MatchEngine;
  private allNotes: Note[];
  private ontology: OntologyNode[];

  constructor(ontology: OntologyNode[], skills: SkillDefinition[] = [], notes: Note[] = []) {
    this.ontology = ontology;
    this.allNotes = notes;
    this.matcher = new SkillPatternMatcher(ontology);
    // Register skills from the environment snapshot
    for (const skill of skills) {
      this.matcher.registerSkill(skill);
    }
    this.matchEngine = createSuggestionMatchEngine(ontology);
  }

  async generate(context: SuggestionGenerationContext): Promise<NoteSuggestion[]> {
    const { note, existingSuggestions } = context;
    const suggestions: NoteSuggestion[] = [];

    const matches = this.matcher.matchSkills(note);
    const highConfidenceMatches = matches.filter(m => m.confidence >= 60);

    for (const match of highConfidenceMatches) {
      const suggestion = this.createFulfillmentSuggestion(note, match);
      if (suggestion && !this.isDuplicate(suggestion, existingSuggestions)) {
        suggestion.generationId = context.generationId || `gen-${Date.now()}`;
        suggestions.push(suggestion);
      }
    }

    // Generate counterfactual widen suggestions
    const currentMatches = findMatchingNotes(this.matchEngine, note, this.allNotes, {
      threshold: 0.3,
      maxResults: 50,
      matchBidirectional: false
    });
    const counterfactualSuggestions = generateCounterfactualSuggestions(note, currentMatches, {
      ontology: this.ontology,
      allNotes: this.allNotes
    });

    for (const suggestion of counterfactualSuggestions) {
      if (!this.isDuplicate(suggestion, existingSuggestions)) {
        suggestion.generationId = context.generationId || `gen-${Date.now()}`;
        suggestions.push(suggestion);
      }
    }

    return suggestions;
  }

  private createFulfillmentSuggestion(note: Note, match: { skill: SkillDefinition; confidence: number; matchedAttributes: string[] }): NoteSuggestion | null {
    const { skill, confidence, matchedAttributes } = match;
    
    if (confidence < 60) return null;

    const evidence = {
      source: 'fulfillment' as const,
      ruleId: skill.id,
      matchedProperties: matchedAttributes,
      confidence: confidence / 100,
      details: { 
        skillName: skill.name,
        skillDescription: skill.description
      }
    };

    return {
      id: generateSuggestionId(note.id, skill.id, 'fulfillment'),
      noteId: note.id,
      kind: 'fulfillment-hint',
      status: 'active',
      title: `Fulfillment via ${skill.name}`,
      description: `This request can be fulfilled using ${skill.name}: ${skill.description}`,
      evidence: [evidence],
      skillId: skill.id,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      generationId: ''
    };
  }

  private isDuplicate(suggestion: NoteSuggestion, existing: NoteSuggestion[]): boolean {
    return existing.some(e => 
      e.noteId === suggestion.noteId &&
      e.kind === suggestion.kind &&
      e.skillId === suggestion.skillId &&
      e.status === 'active'
    );
  }
}

function generateSuggestionId(noteId: string, skillId: string, suffix: string): string {
  return `sugg-${shortContentHash(`${noteId}|${skillId}|${suffix}`)}`;
}

export function createFulfillmentSource(ontology: OntologyNode[], skills: SkillDefinition[] = [], notes: Note[] = []): FulfillmentSource {
  return new FulfillmentSource(ontology, skills, notes);
}