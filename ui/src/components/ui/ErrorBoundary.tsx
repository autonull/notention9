import React, {Component, type ErrorInfo, type ReactNode} from 'react';
import {eventBus} from '../../utils/eventBus';

export interface ErrorBoundaryProps {
    children: ReactNode;
    fallback?: ReactNode;
    onReset?: () => void;
    fallbackRender?: (error: Error, reset: () => void) => ReactNode;
}

interface ErrorBoundaryState {
    hasError: boolean;
    error: Error | null;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
    constructor(props: ErrorBoundaryProps) {
        super(props);
        this.state = {
            hasError: false,
            error: null
        };
    }

    static getDerivedStateFromError(error: Error): ErrorBoundaryState {
        return {
            hasError: true,
            error
        };
    }

    componentDidCatch(error: Error, errorInfo: ErrorInfo) {
        console.error("Uncaught error:", error, errorInfo);
    }

    reset = () => {
        this.setState({ hasError: false, error: null });
        this.props.onReset?.();
    };

    copyErrorInfo = () => {
        if (!this.state.error) return;
        const errorInfo = `
Message: ${this.state.error.message}
Stack: ${this.state.error.stack}
        `.trim();
        navigator.clipboard.writeText(errorInfo);
        alert('Error info copied to clipboard');
    };

    render() {
        if (this.state.hasError) {
            if (this.props.fallbackRender && this.state.error) {
                return this.props.fallbackRender(this.state.error, this.reset);
            }
            if (this.props.fallback) {
                return this.props.fallback;
            }
            return (
                <div className="flex flex-col items-center justify-center min-h-screen bg-[var(--app-bg)] text-[var(--app-text)] p-4">
                    <div className="max-w-md w-full bg-[var(--app-panel)] rounded-lg shadow-[var(--app-shadow)] p-6 border border-[var(--app-border)]">
                        <h2 className="text-xl font-semibold text-[var(--app-error)] mb-2">Something went wrong</h2>
                        <p className="text-[var(--app-muted)] mb-4">
                            The application encountered an unexpected error.
                        </p>
                        <div className="bg-[var(--app-surface)] p-3 rounded mb-4 overflow-x-auto">
                            <code className="text-sm text-[var(--app-error)] font-mono">
                                {this.state.error?.message}
                            </code>
                        </div>
                        <div className="flex gap-2">
                            <button
                                onClick={() => window.location.reload()}
                                className="flex-1 bg-[var(--app-accent)] hover:bg-[var(--app-accent-strong)] text-[var(--app-text-on-accent)] font-medium py-2 px-4 rounded transition-colors"
                            >
                                Reload Application
                            </button>
                            <button
                                onClick={this.copyErrorInfo}
                                className="px-4 py-2 bg-[var(--app-hover)] hover:bg-[var(--app-hover-strong)] text-[var(--app-text)] font-medium rounded transition-colors"
                                title="Copy error info for debugging"
                            >
                                Copy Error
                            </button>
                        </div>
                    </div>
                </div>
            );
        }

        return this.props.children;
    }
}

/**
 * Editor subtree error boundary - wraps editor surface
 */
export function EditorErrorBoundary({ children }: { children: ReactNode }) {
    return (
        <ErrorBoundary
            fallbackRender={(error, reset) => (
                <div className="flex h-full items-center justify-center bg-[var(--app-bg)]">
                    <div className="max-w-md w-full mx-4 bg-[var(--app-panel)] rounded-lg shadow-[var(--app-shadow)] p-6 border border-[var(--app-border)]">
                        <h2 className="text-lg font-semibold text-[var(--app-error)] mb-2">Editor unavailable</h2>
                        <p className="text-[var(--app-muted)] mb-4">
                            The editor encountered an error and cannot display the note content.
                        </p>
                        <div className="bg-[var(--app-surface)] p-3 rounded mb-4 overflow-x-auto text-sm">
                            <code className="text-[var(--app-error)] font-mono">{error.message}</code>
                        </div>
                        <div className="flex gap-2">
                            <button
                                onClick={reset}
                                className="flex-1 bg-[var(--app-accent)] hover:bg-[var(--app-accent-strong)] text-[var(--app-text-on-accent)] font-medium py-2 px-4 rounded transition-colors"
                            >
                                Try Again
                            </button>
                            <button
                                onClick={() => window.location.reload()}
                                className="px-4 py-2 bg-[var(--app-hover)] hover:bg-[var(--app-hover-strong)] text-[var(--app-text)] font-medium rounded transition-colors"
                            >
                                Reload Page
                            </button>
                        </div>
                    </div>
                </div>
            )}
        >
            {children}
        </ErrorBoundary>
    );
}

/**
 * Matching rail error boundary - keeps rail functional, shows inline error
 */
export function MatchingRailErrorBoundary({ children }: { children: ReactNode }) {
    return (
        <ErrorBoundary
            fallbackRender={(error, reset) => (
                <div className="p-4 bg-[var(--app-error-soft)] border border-[var(--app-error-line)] rounded-lg">
                    <div className="flex items-start justify-between gap-2">
                        <div>
                            <p className="font-medium text-[var(--app-error)]">Matches unavailable</p>
                            <p className="text-sm text-[var(--app-muted)] mt-1">
                                Could not load note matches. The rail remains functional for other sections.
                            </p>
                        </div>
                        <button
                            onClick={reset}
                            className="text-sm text-[var(--app-accent)] hover:underline shrink-0"
                        >
                            Retry
                        </button>
                    </div>
                </div>
            )}
        >
            {children}
        </ErrorBoundary>
    );
}

/**
 * Settings tab error boundary - per-tab isolation
 */
export function SettingsTabErrorBoundary({ children, tabName }: { children: ReactNode; tabName: string }) {
    return (
        <ErrorBoundary
            fallbackRender={(error, reset) => (
                <div className="p-4 bg-[var(--app-error-soft)] border border-[var(--app-error-line)] rounded-lg">
                    <div className="flex items-start justify-between gap-2">
                        <div>
                            <p className="font-medium text-[var(--app-error)]">{tabName} settings unavailable</p>
                            <p className="text-sm text-[var(--app-muted)] mt-1">
                                This tab encountered an error. Other settings tabs are still accessible.
                            </p>
                        </div>
                        <button
                            onClick={reset}
                            className="text-sm text-[var(--app-accent)] hover:underline shrink-0"
                        >
                            Retry
                        </button>
                    </div>
                </div>
            )}
        >
            {children}
        </ErrorBoundary>
    );
}

/**
 * Network feed error boundary - feed-level isolation
 */
export function NetworkFeedErrorBoundary({ children }: { children: ReactNode }) {
    return (
        <ErrorBoundary
            fallbackRender={(error, reset) => (
                <div className="p-4 bg-[var(--app-error-soft)] border border-[var(--app-error-line)] rounded-lg">
                    <div className="flex items-center justify-between gap-2">
                        <div>
                            <p className="font-medium text-[var(--app-error)]">Feed unavailable</p>
                            <p className="text-sm text-[var(--app-muted)] mt-1">
                                Could not load network feed. Local notes are unaffected.
                            </p>
                        </div>
                        <button
                            onClick={reset}
                            className="px-3 py-1.5 text-sm bg-[var(--app-accent)] text-[var(--app-text-on-accent)] rounded hover:bg-[var(--app-accent-strong)] shrink-0"
                        >
                            Retry Feed
                        </button>
                    </div>
                </div>
            )}
        >
            {children}
        </ErrorBoundary>
    );
}

/**
 * Command palette error boundary - modal-level isolation
 */
export function CommandPaletteErrorBoundary({ children }: { children: ReactNode }) {
    return (
        <ErrorBoundary
            fallbackRender={(error, reset) => (
                <div className="fixed inset-0 flex items-center justify-center z-50 bg-black/50">
                    <div className="bg-[var(--app-panel)] rounded-lg shadow-[var(--app-shadow)] p-6 border border-[var(--app-border)] max-w-md w-full mx-4">
                        <h2 className="text-lg font-semibold text-[var(--app-error)] mb-2">Palette unavailable</h2>
                        <p className="text-[var(--app-muted)] mb-4">
                            The command palette encountered an error. Press ESC to close.
                        </p>
                        <div className="bg-[var(--app-surface)] p-3 rounded mb-4 overflow-x-auto text-sm">
                            <code className="text-[var(--app-error)] font-mono">{error.message}</code>
                        </div>
                        <div className="flex gap-2">
                            <button
                                onClick={reset}
                                className="flex-1 bg-[var(--app-accent)] hover:bg-[var(--app-accent-strong)] text-[var(--app-text-on-accent)] font-medium py-2 px-4 rounded transition-colors"
                            >
                                Try Again
                            </button>
                            <button
                                onClick={() => eventBus.emit('palette:close', undefined)}
                                className="px-4 py-2 bg-[var(--app-hover)] hover:bg-[var(--app-hover-strong)] text-[var(--app-text)] font-medium rounded transition-colors"
                            >
                                Close (ESC)
                            </button>
                        </div>
                    </div>
                </div>
            )}
        >
            {children}
        </ErrorBoundary>
    );
}