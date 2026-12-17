/**
 * Shared fake SpeechRecognition implementation for voice capture tests.
 * Used by both component tests (DictateButton.test.tsx) and E2E tests (voice-capture.spec.ts).
 */

export interface FakeResultEvent {
    resultIndex: number;
    results: Array<{isFinal: boolean; 0: {transcript: string}}>;
}

export class FakeRecognition {
    static instances: FakeRecognition[] = [];
    lang = '';
    continuous = false;
    interimResults = false;
    onresult: ((event: FakeResultEvent) => void) | null = null;
    onerror: ((event: {error: string}) => void) | null = null;
    onend: (() => void) | null = null;
    start = vi.fn();
    stop = vi.fn(function (this: FakeRecognition) {
        this.onend?.();
    });
    abort = vi.fn();

    constructor() {
        FakeRecognition.instances.push(this);
    }

    emit(transcript: string, isFinal = true) {
        this.onresult?.({resultIndex: 0, results: [{isFinal, 0: {transcript}}]});
    }
}

export const installFakeSpeechRecognition = () => {
    FakeRecognition.instances = [];
    const win = window as unknown as {
        SpeechRecognition?: typeof FakeRecognition;
        webkitSpeechRecognition?: typeof FakeRecognition;
    };
    win.SpeechRecognition = FakeRecognition;
    win.webkitSpeechRecognition = FakeRecognition;
};

export const uninstallFakeSpeechRecognition = () => {
    const win = window as unknown as {
        SpeechRecognition?: typeof FakeRecognition;
        webkitSpeechRecognition?: typeof FakeRecognition;
    };
    delete win.SpeechRecognition;
    delete win.webkitSpeechRecognition;
    vi.clearAllMocks();
};