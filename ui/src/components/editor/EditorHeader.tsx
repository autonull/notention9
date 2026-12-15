import React from 'react';
import {ArrowLeftIcon, PanelRightIcon} from '../ui/icons';
import {IconButton} from '../ui/Button';
import {Tooltip} from '../ui/Overlay';
import {EditorControls} from './EditorControls';
import {FormatMenu} from './FormatMenu';
import {SkillExecutionIndicator} from '../notes/SkillExecutionIndicator';
import {SaveState} from './SaveState';
import type {FormatAction} from './formatCommands';

interface EditorHeaderProps {
    id?: string;
    onPublish: () => void;
    onBack?: () => void;
    isPublishing: boolean;
    isPublished: boolean;
    actionLabel?: string;
    saveStatus?: 'saved' | 'saving' | 'error';
    onSaveTemplate?: () => void;
    onExport?: () => void;
    onCopyContent?: () => void;
    onMagic?: () => void;
    onInsertTemplate?: () => void;
    onFormat?: (action: FormatAction) => void;
    canUndo?: boolean;
    canRedo?: boolean;
    onUndo?: () => void;
    onRedo?: () => void;
    isContextOpen?: boolean;
    onToggleContext?: () => void;
    /** Matches + replies waiting; drives the attention badge only. */
    waitingCount?: number;
}

/** One quiet bar above the page. Publish is its only primary. */
export function EditorHeader({
    id,
    onPublish,
    onBack,
    isPublishing,
    isPublished,
    actionLabel = 'Publish',
    saveStatus,
    onSaveTemplate,
    onExport,
    onCopyContent,
    onMagic,
    onInsertTemplate,
    onFormat,
    canUndo = false,
    canRedo = false,
    onUndo,
    onRedo,
    isContextOpen = false,
    onToggleContext,
    waitingCount = 0,
}: EditorHeaderProps) {
    return (
        <header className="flex h-12 shrink-0 items-center gap-2 border-b border-[var(--app-line)] bg-[var(--app-bg)] px-2 md:px-4">
            {onBack && (
                <IconButton
                    onClick={onBack}
                    data-testid="editor-back-button"
                    tooltip="Back to notes"
                    tooltipPosition="bottom"
                    icon={ArrowLeftIcon}
                    variant="ghost"
                    size="sm"
                    aria-label="Back to notes"
                />
            )}

            {id && <SkillExecutionIndicator noteId={id}/>}

            <SaveState status={saveStatus} className="hidden sm:flex"/>

            <div className="ml-auto flex min-w-0 shrink-0 items-center gap-1">
                <FormatMenu onFormat={onFormat}/>
                {onToggleContext && (
                    <Tooltip content="Context" position="bottom">
                    <button
                        type="button"
                        onClick={onToggleContext}
                        aria-pressed={isContextOpen}
                        aria-label={waitingCount > 0 ? `Context (${waitingCount})` : 'Context'}
                        data-testid="context-toggle"
                        className="relative inline-flex h-8 w-8 items-center justify-center rounded-lg text-[var(--app-muted)] transition-colors hover:bg-[var(--app-hover)] hover:text-[var(--app-text)]"
                    >
                        <PanelRightIcon className="h-4 w-4"/>
                        {waitingCount > 0 && (
                            <span aria-hidden="true" className="absolute -right-0.5 -top-0.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--app-accent)] px-1 text-[10px] font-semibold leading-none text-[var(--app-text-on-accent)]">{waitingCount}</span>
                        )}
                    </button>
                    </Tooltip>
                )}
                <EditorControls
                    onPublish={onPublish}
                    isPublishing={isPublishing}
                    isPublished={isPublished}
                    actionLabel={actionLabel}
                    onSaveTemplate={onSaveTemplate}
                    onExport={onExport}
                    onCopyContent={onCopyContent}
                    onMagic={onMagic}
                    onInsertTemplate={onInsertTemplate}
                    canUndo={canUndo}
                    canRedo={canRedo}
                    onUndo={onUndo}
                    onRedo={onRedo}
                />
            </div>
        </header>
    );
}
