import {useCallback, useEffect, useRef, useState} from 'react';

interface RecognitionAlternative {
    transcript: string;
}

interface RecognitionResult {
    isFinal: boolean;
    [index: number]: RecognitionAlternative | undefined;
}

interface RecognitionResultEvent {
    resultIndex: number;
    results: ArrayLike<RecognitionResult>;
}

interface SpeechRecognitionLike {
    lang: string;
    continuous: boolean;
    interimResults: boolean;
    onresult: ((event: RecognitionResultEvent) => void) | null;
    onerror: ((event: {error: string}) => void) | null;
    onend: (() => void) | null;
    start: () => void;
    stop: () => void;
    abort?: () => void;
}

type RecognitionCtor = new () => SpeechRecognitionLike;

type DictationWindow = {
    SpeechRecognition?: RecognitionCtor;
    webkitSpeechRecognition?: RecognitionCtor;
};

const recognitionCtor = (): RecognitionCtor | undefined => {
    if (typeof window === 'undefined') return undefined;
    const dictationWindow = window as unknown as DictationWindow;
    return dictationWindow.SpeechRecognition ?? dictationWindow.webkitSpeechRecognition;
};

export interface Dictation {
    supported: boolean;
    listening: boolean;
    toggle: () => void;
}

/**
 * Browser speech-recognition dictation (TODO50 §2.0 slice 3).
 * Unsupported browsers report `supported: false` so callers hide the
 * control entirely; final transcripts go to `onText`, interim results
 * are not inserted.
 */
export function useDictation(onText: (text: string) => void): Dictation {
    const [supported] = useState(() => recognitionCtor() !== undefined);
    const [listening, setListening] = useState(false);
    const recognizerRef = useRef<SpeechRecognitionLike | null>(null);
    const onTextRef = useRef(onText);
    useEffect(() => {
        onTextRef.current = onText;
    }, [onText]);

    const toggle = useCallback(() => {
        if (listening) {
            setListening(false);
            recognizerRef.current?.stop();
            return;
        }
        const Ctor = recognitionCtor();
        if (!Ctor) return;
        const recognizer = new Ctor();
        recognizerRef.current = recognizer;
        recognizer.lang = navigator.language || 'en-US';
        recognizer.continuous = true;
        recognizer.interimResults = true;
        recognizer.onresult = (event) => {
            for (let i = event.resultIndex; i < event.results.length; i++) {
                const result = event.results[i];
                if (!result?.isFinal) continue;
                const transcript = result[0]?.transcript.trim();
                if (transcript) onTextRef.current(transcript);
            }
        };
        recognizer.onerror = () => setListening(false);
        recognizer.onend = () => setListening(false);
        try {
            recognizer.start();
            setListening(true);
        } catch {
            setListening(false);
        }
    }, [listening]);

    useEffect(() => () => {
        const recognizer = recognizerRef.current;
        if (!recognizer) return;
        if (recognizer.abort) recognizer.abort();
        else recognizer.stop();
    }, []);

    return {supported, listening, toggle};
}
