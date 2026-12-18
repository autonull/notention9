import React from 'react';
import {
    StarIcon,
    ClipboardIcon,
    SparklesIcon,
    EllipsisVerticalIcon,
    ArrowUpTrayIcon,
    ArrowUturnLeftIcon,
    ArrowUturnRightIcon,
    CubeIcon,
    MagicWandIcon,
} from '../ui/icons';
import {IconButton, Button} from '../ui/Button';
import {DropdownMenu, type DropdownMenuItem} from '../ui/Primitives';

export interface EditorControlsProps {
    onPublish: () => void;
    isPublishing: boolean;
    isPublished: boolean;
    actionLabel: string;
    onSaveTemplate?: (() => void) | undefined;
    onExport?: (() => void) | undefined;
    onCopyContent?: (() => void) | undefined;
    onMagic?: (() => void) | undefined;
    onInsertTemplate?: (() => void) | undefined;
    canUndo?: boolean | undefined;
    canRedo?: boolean | undefined;
    onUndo?: (() => void) | undefined;
    onRedo?: (() => void) | undefined;
    onAutoTag?: (() => void) | undefined;
    isAutoTagging?: boolean | undefined;
}

/** Publish is the note's one primary. Everything else is overflow. */
export function EditorControls({
    onPublish,
    isPublishing,
    isPublished,
    actionLabel,
    onSaveTemplate,
    onExport,
    onCopyContent,
    onMagic,
    onInsertTemplate,
    canUndo = false,
    canRedo = false,
    onUndo,
    onRedo,
    onAutoTag,
    isAutoTagging,
}: EditorControlsProps) {
    const menuItems: DropdownMenuItem[] = [
        ...(onInsertTemplate ? [{
            label: 'Insert template',
            icon: CubeIcon,
            onClick: onInsertTemplate,
            testId: 'editor-insert-template',
        }] : []),
        ...(onMagic ? [{
            label: 'Magic align',
            icon: MagicWandIcon,
            onClick: onMagic,
        }] : []),
        ...(onSaveTemplate ? [{
            label: 'Save as template',
            icon: StarIcon,
            onClick: onSaveTemplate,
            testId: 'editor-save-template',
        }] : []),
        ...(onCopyContent ? [{
            label: 'Copy content',
            icon: ClipboardIcon,
            onClick: onCopyContent,
        }] : []),
        ...(onExport ? [{
            label: 'Export note',
            icon: ArrowUpTrayIcon,
            onClick: onExport,
        }] : []),
        ...(onAutoTag ? [{
            label: isAutoTagging ? 'Auto-tagging…' : 'Suggest tags',
            icon: SparklesIcon,
            onClick: onAutoTag,
            disabled: isAutoTagging,
        }] : []),
        ...((canUndo || canRedo) && onUndo && onRedo ? [{
            label: 'Undo',
            icon: ArrowUturnLeftIcon,
            onClick: onUndo,
            disabled: !canUndo,
        }, {
            label: 'Redo',
            icon: ArrowUturnRightIcon,
            onClick: onRedo,
            disabled: !canRedo,
        }] : []),
    ].flat().filter(Boolean) as DropdownMenuItem[];

    return (
        <div className="flex shrink-0 items-center gap-1">
            <Button
                onClick={onPublish}
                disabled={isPublishing}
                variant={isPublished ? 'secondary' : 'primary'}
                size="sm"
                className="shrink-0"
                aria-keyshortcuts="Meta+Enter Control+Enter"
                title={`${actionLabel} (Ctrl/Cmd+Enter)`}
            >
                {isPublishing ? 'Publishing…' : isPublished ? 'Published' : actionLabel}
            </Button>

            {menuItems.length > 0 && (
                <DropdownMenu
                    trigger={
                        <IconButton
                            icon={EllipsisVerticalIcon}
                            variant="ghost"
                            size="sm"
                            tooltip="More actions"
                            tooltipPosition="bottom"
                            data-testid="editor-more-actions"
                        />
                    }
                    items={menuItems}
                />
            )}
        </div>
    );
}
