import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { type Note } from '@notention/core/notes';
import { type OntologyNode, type Suggestion } from '@notention/core/ontology';
import { patternRecognitionService, PropertyExtractor } from '@notention/core/patternRecognition';
import { useSettings } from './useSettingsContext';
import { getTextFromHtml } from '../utils/html';

export interface UseNoteAnalysisReturn {
    suggestions: Suggestion[];
    showSuggestions: boolean;
    dismissSuggestions: () => void;
    openSuggestions: () => void;
    removeSuggestion: (id: string) => void;
}

const generateOntologySuggestions = (content: string, ontology: OntologyNode[], seenTexts: Set<string>): Suggestion[] => {
    const contentLower = content.toLowerCase();
    const relatedNodes = ontology.filter(node => contentLower.includes(node.label.toLowerCase()));

    if (relatedNodes.length === 0) return [];

    const text = `Link to ontology: ${relatedNodes.map(n => n.label).join(', ')}`;
    if (seenTexts.has(text)) return [];

    return [{
        id: 'ontology-link',
        text,
        type: 'link',
        confidence: 1.0
    }];
};

export function useNoteAnalysis(note: Note) {
    const { settings } = useSettings();
    const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
    const [showSuggestions, setShowSuggestions] = useState(false);
    const userDismissedRef = useRef(false);

    const propertyExtractor = useMemo(() => new PropertyExtractor(settings.ontology), [settings.ontology]);

    const analyzeNote = useCallback(async () => {
        if (!settings.ontology || settings.ontology.length === 0) return; // Skip if no ontology
        const plainText = getTextFromHtml(note.content);
        const extractedProperties = await propertyExtractor.extractFromText(plainText);

        const analysisNote = {
            ...note,
            properties: [...note.properties, ...extractedProperties]
        };

        const predictions = patternRecognitionService.predictUserNeeds('current-user', analysisNote, settings.ontology);
        const seenTexts = new Set<string>();

        const predictionSuggestions = predictions.reduce<Suggestion[]>((acc, p) => {
            const predictedText = p.predictedAction;

            if (predictedText.includes('[') && predictedText.includes(']')) return acc;
            if (seenTexts.has(predictedText)) return acc;

            seenTexts.add(predictedText);
            acc.push({
                id: `pred-${p.pattern.id}-${predictedText}`,
                text: predictedText,
                type: 'action',
                confidence: p.confidence
            });
            return acc;
        }, []);

        const ontologySuggestions = settings.ontology.length > 0
            ? generateOntologySuggestions(note.content, settings.ontology, seenTexts)
            : [];

        const newSuggestions = [...predictionSuggestions, ...ontologySuggestions];
        setSuggestions(newSuggestions);

        if (newSuggestions.length > 0 && !userDismissedRef.current) {
            setShowSuggestions(true);
        }
    }, [note, settings.ontology, propertyExtractor]);

    useEffect(() => {
        const timer = setTimeout(() => {
            analyzeNote();
        }, 1000);
        return () => clearTimeout(timer);
    }, [analyzeNote]);

    const dismissSuggestions = useCallback(() => {
        setShowSuggestions(false);
        userDismissedRef.current = true;
    }, []);

    const openSuggestions = useCallback(() => {
        setShowSuggestions(true);
        userDismissedRef.current = false;
    }, []);

    const removeSuggestion = useCallback((id: string) => {
        setSuggestions(prev => prev.filter(s => s.id !== id));
    }, []);

    return {
        suggestions,
        showSuggestions,
        dismissSuggestions,
        openSuggestions,
        removeSuggestion
    };
}
