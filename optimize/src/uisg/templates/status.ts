import type { UisgSurface, UisgGraph } from '../types.js';
import type { TemplateTarget } from './render.js';
import { BaseTemplate } from './base.js';

export const statusTemplate = new (class extends BaseTemplate {
  constructor() {
    super({
      shape: 'status',
      name: 'status',
      description: 'Status indicator/banner with loading, error, warning, and success states',
      defaultImports: [
        'import React from \'react\';',
        'import { cn } from \'../../utils/ui\';',
        'import { Button } from \'../ui/Button\';',
        'import { tone } from \'../../styles/tone\';',
        'import { LoadingSpinner, CheckCircleIcon, ExclamationTriangleIcon, XCircleIcon, InfoIcon, GlobeIcon, CpuChipIcon } from \'../ui/icons\';',
      ],
      defaultTestImports: [
        'import { render, screen, fireEvent } from \'@testing-library/react\';',
        'import { describe, it, expect, vi } from \'vitest\';',
      ],
    });
  }

  generateComponent(surface: UisgSurface, _graph: UisgGraph, target: TemplateTarget): string {
    if (target !== 'react') return this.generateNonReactComponent(surface, target);

    const componentName = this.deriveComponentName(surface);
    const testId = this.deriveTestId(surface);

    return `${this.generateHeader(surface)}
${this.getCommonImports(surface, target).join('\n')}

export type StatusKind = 'loading' | 'success' | 'warning' | 'error' | 'info';
export type StatusSize = 'compact' | 'default';

interface ${componentName}Props {
    /** Current status kind */
    kind: StatusKind;
    /** Primary message */
    message: string;
    /** Secondary detail message */
    detail?: string | undefined;
    /** Whether to show in compact inline mode */
    size?: StatusSize | undefined;
    /** Callback for retry action (error/warning) */
    onRetry?: () => void | undefined;
    /** Callback for dismiss action */
    onDismiss?: () => void | undefined;
    /** Retry button label */
    retryLabel?: string | undefined;
    /** Dismiss button label */
    dismissLabel?: string | undefined;
    /** Provider info (for AI/extraction status) */
    providerUsed?: string | undefined;
    providerKind?: 'heuristic' | 'local-model' | 'remote' | undefined;
    fallbackUsed?: boolean | undefined;
    /** Show as banner (full width) vs inline */
    banner?: boolean | undefined;
    /** Additional CSS classes */
    className?: string | undefined;
    /** Test ID for the status root */
    testId?: string | undefined;
}

const ICON_MAP: Record<StatusKind, React.ReactNode> = {
    loading: <LoadingSpinner className="h-5 w-5 flex-shrink-0" />,
    success: <CheckCircleIcon className="h-5 w-5 flex-shrink-0" />,
    warning: <ExclamationTriangleIcon className="h-5 w-5 flex-shrink-0" />,
    error: <XCircleIcon className="h-5 w-5 flex-shrink-0" />,
    info: <InfoIcon className="h-5 w-5 flex-shrink-0" />,
};

const TONE_MAP: Record<StatusKind, keyof typeof tone> = {
    loading: 'accent',
    success: 'success',
    warning: 'warning',
    error: 'danger',
    info: 'neutral',
};

const COMPACT_ICON_MAP: Record<StatusKind, React.ReactNode> = {
    loading: <LoadingSpinner className="h-3 w-3" />,
    success: <CheckCircleIcon className="h-3 w-3" />,
    warning: <ExclamationTriangleIcon className="h-3 w-3" />,
    error: <ExclamationTriangleIcon className="h-3 w-3" />,
    info: <InfoIcon className="h-3 w-3" />,
};

const COMPACT_TONE_MAP: Record<StatusKind, keyof typeof tone> = {
    loading: 'accent',
    success: 'success',
    warning: 'warning',
    error: 'danger',
    info: 'neutral',
};

const PROVIDER_ICON_MAP: Record<string, React.ReactNode> = {
    heuristic: <CpuChipIcon className="h-3 w-3" />,
    'local-model': <CpuChipIcon className="h-3 w-3" />,
    remote: <GlobeIcon className="h-3 w-3" />,
};

const PROVIDER_TONE_MAP: Record<string, keyof typeof tone> = {
    heuristic: 'neutral',
    'local-model': 'success',
    remote: 'accent',
};

export function ${componentName}({
    kind,
    message,
    detail,
    size = 'default',
    onRetry,
    onDismiss,
    retryLabel = 'Retry',
    dismissLabel = 'Dismiss',
    providerUsed,
    providerKind,
    fallbackUsed,
    banner = false,
    className,
    testId = '${testId}',
}: ${componentName}Props) {
    const isError = kind === 'error';
    const isWarning = kind === 'warning';
    const isLoading = kind === 'loading';
    const isCompact = size === 'compact';
    const showActions = (isError || isWarning || fallbackUsed) && !isCompact;
    const kindTone = TONE_MAP[kind];
    const compactTone = COMPACT_TONE_MAP[kind];

    if (isCompact) {
        const t = tone[compactTone];
        return (
            <span
                className={cn(
                    'inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium',
                    t.border,
                    t.surface,
                    t.text,
                    className
                )}
                data-testid={testId}
                role="status"
                aria-live={isError ? 'assertive' : 'polite'}
            >
                {COMPACT_ICON_MAP[kind]}
                <span className="truncate max-w-[200px]">{message}</span>
                {providerKind && (
                    <span className="ml-1 opacity-75">
                        {PROVIDER_ICON_MAP[providerKind]}
                        {providerUsed}
                    </span>
                )}
                {fallbackUsed && <span className={cn('ml-1', tone.warning.text)} aria-label="Fell back">↓</span>}
            </span>
        );
    }

    const t = tone[kindTone];
    const baseClasses = cn(
        'flex items-start gap-3 p-3 rounded-lg border transition-colors',
        t.border,
        t.surface,
        t.text,
        banner && 'w-full',
        className
    );

    return (
        <div
            className={baseClasses}
            data-testid={testId}
            role="status"
            aria-live={isError ? 'assertive' : 'polite'}
        >
            {ICON_MAP[kind]}

            <div className="flex-1 min-w-0">
                <div className="text-sm font-medium">{message}</div>
                {detail && (
                    <div className="mt-1 text-xs opacity-80">{detail}</div>
                )}

                {(providerUsed || fallbackUsed) && (
                    <div className="mt-2 flex items-center gap-2 flex-wrap">
                        {providerUsed && (
                            <span
                                className={cn(
                                    'inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium',
                                    providerKind && tone[PROVIDER_TONE_MAP[providerKind ?? 'heuristic']].border,
                                    providerKind && tone[PROVIDER_TONE_MAP[providerKind ?? 'heuristic']].surface,
                                    providerKind && tone[PROVIDER_TONE_MAP[providerKind ?? 'heuristic']].text,
                                    fallbackUsed && tone.warning.border,
                                    fallbackUsed && tone.warning.surface,
                                    fallbackUsed && tone.warning.text
                                )}
                                title={\`Provider: \${providerUsed} (\${providerKind})\${fallbackUsed ? ' — fell back from higher-priority provider' : ''}\`}
                            >
                                {PROVIDER_ICON_MAP[providerKind ?? 'heuristic']}
                                {providerUsed}
                                {fallbackUsed && <span className={tone.warning.text} aria-label="Fell back from AI">↓</span>}
                            </span>
                        )}
                    </div>
                )}

                {showActions && (
                    <div className="mt-3 flex items-center gap-2">
                        {onRetry && (
                            <Button
                                size="xs"
                                variant={isError ? 'destructive' : fallbackUsed ? 'secondary' : 'outline'}
                                onClick={onRetry}
                                aria-label={retryLabel}
                            >
                                {retryLabel}
                            </Button>
                        )}
                        {onDismiss && (
                            <Button
                                size="xs"
                                variant="ghost"
                                onClick={onDismiss}
                                aria-label={dismissLabel}
                            >
                                {dismissLabel}
                            </Button>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
`;
  }

  generateTest(surface: UisgSurface, _graph: UisgGraph, target: TemplateTarget): string {
    if (target !== 'react') return this.generateNonReactTest(surface, target);

    const componentName = this.deriveComponentName(surface);
    const testId = this.deriveTestId(surface);
    const imports = this.getTestImports(surface, target);

    return `${this.generateHeader(surface)}
${imports.join('\n')}

describe('${componentName} (generated)', () => {
    it('renders loading state with spinner', () => {
        render(<${componentName} kind="loading" message="Loading…" />);
        expect(screen.getByTestId('${testId}')).toBeInTheDocument();
        expect(screen.getByText('Loading…')).toBeInTheDocument();
        expect(screen.getByTestId('${testId}').querySelector('svg')).toBeInTheDocument();
    });

    it('renders success state with check icon', () => {
        render(<${componentName} kind="success" message="Saved successfully" />);
        expect(screen.getByText('Saved successfully')).toBeInTheDocument();
    });

    it('renders warning state with triangle icon', () => {
        render(<${componentName} kind="warning" message="Fallback active" />);
        expect(screen.getByText('Fallback active')).toBeInTheDocument();
    });

    it('renders error state with X icon', () => {
        render(<${componentName} kind="error" message="Something went wrong" />);
        expect(screen.getByText('Something went wrong')).toBeInTheDocument();
    });

    it('renders info state with info icon', () => {
        render(<${componentName} kind="info" message="Information" />);
        expect(screen.getByText('Information')).toBeInTheDocument();
    });

    it('shows detail message when provided', () => {
        render(<${componentName} kind="success" message="Done" detail="All changes saved" />);
        expect(screen.getByText('All changes saved')).toBeInTheDocument();
    });

    it('renders compact variant', () => {
        render(<${componentName} kind="loading" message="Syncing" size="compact" />);
        expect(screen.getByTestId('${testId}')).toHaveClass('inline-flex');
        expect(screen.getByText('Syncing')).toBeInTheDocument();
    });

    it('shows provider badge when provider info given', () => {
        render(<${componentName} kind="warning" message="Local extraction" providerUsed="heuristic" providerKind="heuristic" />);
        expect(screen.getByText('heuristic')).toBeInTheDocument();
    });

    it('shows fallback indicator when fallbackUsed is true', () => {
        render(<${componentName} kind="warning" message="Fallback" providerUsed="heuristic" providerKind="heuristic" fallbackUsed />);
        expect(screen.getByText('↓')).toBeInTheDocument();
    });

    it('calls onRetry when retry button clicked', () => {
        const onRetry = vi.fn();
        render(<${componentName} kind="error" message="Failed" onRetry={onRetry} />);
        fireEvent.click(screen.getByText('Retry'));
        expect(onRetry).toHaveBeenCalledTimes(1);
    });

    it('calls onDismiss when dismiss button clicked', () => {
        const onDismiss = vi.fn();
        render(<${componentName} kind="warning" message="Warning" onDismiss={onDismiss} />);
        fireEvent.click(screen.getByText('Dismiss'));
        expect(onDismiss).toHaveBeenCalledTimes(1);
    });

    it('does not show retry button in compact mode', () => {
        const onRetry = vi.fn();
        render(<${componentName} kind="error" message="Failed" onRetry={onRetry} size="compact" />);
        expect(screen.queryByText('Retry')).not.toBeInTheDocument();
    });

    it('has proper accessibility attributes', () => {
        render(<${componentName} kind="error" message="Error" />);
        const status = screen.getByTestId('${testId}');
        expect(status).toHaveAttribute('role', 'status');
        expect(status).toHaveAttribute('aria-live', 'assertive');
    });

    it('has polite aria-live for non-error states', () => {
        render(<${componentName} kind="success" message="OK" />);
        const status = screen.getByTestId('${testId}');
        expect(status).toHaveAttribute('aria-live', 'polite');
    });

    it('renders as banner when banner prop is true', () => {
        render(<${componentName} kind="info" message="Banner" banner />);
        expect(screen.getByTestId('${testId}')).toHaveClass('w-full');
    });
});
`;
  }

  generatePropsSchema(surface: UisgSurface, _graph: UisgGraph): string {
    const schemaName = surface.id.replace(/[.-]/g, '_');
    const typeName = schemaName.replace(/-./g, (m: string) => m[1]!.toUpperCase());

    return `${this.generateHeader(surface)}
import { z } from 'zod';

export const ${schemaName}_PropsSchema = z.object({
    kind: z.enum(['loading', 'success', 'warning', 'error', 'info']),
    message: z.string(),
    detail: z.string().optional(),
    size: z.enum(['compact', 'default']).optional(),
    onRetry: z.function().returns(z.void()).optional(),
    onDismiss: z.function().returns(z.void()).optional(),
    retryLabel: z.string().optional(),
    dismissLabel: z.string().optional(),
    providerUsed: z.string().optional(),
    providerKind: z.enum(['heuristic', 'local-model', 'remote']).optional(),
    fallbackUsed: z.boolean().optional(),
    banner: z.boolean().optional(),
    className: z.string().optional(),
    testId: z.string().optional(),
});

export type ${typeName}Props = z.infer<typeof ${schemaName}_PropsSchema>;
`;
  }
})();