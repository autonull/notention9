/**
 * EditorContent - the note page: title, details, tags, and prose.
 */
import React from 'react';
import {HybridEditor} from './HybridEditor';
import {TemplateSelector} from './TemplateSelector';
import {TagInput} from './TagInput';
import {MetaphorRenderer} from '../metaphor/MetaphorRenderer';
import type {Note, OntologyNode, Property, Template} from '@notention/core';
import {metaphorMapper} from '@notention/core';
import type {TiptapEditorRef} from './TiptapEditor';
import {DetailChips, PageHeader, PageSurface} from '../patterns/PageSurface';
import {LightBulbIcon} from '../ui/icons';
import {DictateButton} from '../ui/DictateButton';
import {Tooltip} from '../ui/Overlay';
import {EditorErrorBoundary} from '../ui/ErrorBoundary';

interface EditorContentProps {
    editorRef: React.RefObject<TiptapEditorRef | null>;
    dirtyNote: Note;
    title: string;
    onTitleChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
    onSave: (content: string) => void;
    onNoteUpdate: (note: Partial<Note>) => void;
    ontology: OntologyNode[];
    templates: Template[];
    onMagic: () => void;
    notes: Note[];
    saveStatus: 'saved' | 'saving' | 'error' | undefined;
    isTemplateSelectorOpen: boolean;
    onCloseTemplateSelector: () => void;
    onInsertTemplate: (template: OntologyNode) => void;
    onPickLocation?: () => Promise<string>;
    onTagsChange: (tags: string[]) => void;
    onAutoTag?: () => void;
    isAutoTagging?: boolean;
    isApiKeyAvailable?: boolean;
    onAddDetail: () => void;
    onEditDetail: (property: Property) => void;
    onDescribe: () => void;
    readOnly?: boolean;
}

export function EditorContent({
    editorRef,
    dirtyNote,
    title,
    onTitleChange,
    onSave,
    onNoteUpdate,
    ontology,
    templates,
    onMagic,
    notes,
    saveStatus,
    isTemplateSelectorOpen,
    onCloseTemplateSelector,
    onInsertTemplate,
    onPickLocation,
    onTagsChange,
    onAutoTag,
    isAutoTagging = false,
    isApiKeyAvailable = false,
    onAddDetail,
    onEditDetail,
    onDescribe,
    readOnly = false,
}: EditorContentProps) {
    const activeMetaphor = metaphorMapper.mapToMetaphor(dirtyNote);
    // Voice capture (TODO50 §2.0 slice 3): dictated phrases insert at
    // the editor cursor; the button hides where unsupported.
    const insertDictation = (text: string) => {
        const editor = editorRef.current?.editor;
        if (editor && !editor.isDestroyed) editor.chain().focus().insertContent(`${text} `).run();
    };

    return (
        <PageSurface>
            <div className="relative flex min-h-0 flex-1 flex-col" data-testid="editor-content">
                <EditorErrorBoundary>
                    <HybridEditor
                        ref={editorRef}
                        key={dirtyNote.id}
                        note={dirtyNote}
                        onSave={onSave}
                        onNoteUpdate={onNoteUpdate}
                        ontology={ontology}
                        templates={templates}
                        onMagic={onMagic}
                        notes={notes}
                        onPickLocation={onPickLocation}
                        saveStatus={saveStatus}
                        topContent={
                            <>
                            <PageHeader
                                title={title}
                                onTitleChange={onTitleChange}
                                autoFocus={!title && !readOnly}
                                readOnly={readOnly}
                            >
                                <div className="mt-3 flex flex-wrap items-center gap-x-1 gap-y-1.5">
                                    <DetailChips
                                        note={dirtyNote}
                                        onEdit={onEditDetail}
                                        onAdd={onAddDetail}
                                        readOnly={readOnly}
                                        className="mt-0"
                                    />
                                    {!readOnly && (
                                        <DictateButton
                                            onText={insertDictation}
                                            testId="editor-dictation-toggle"
                                            className="h-6 w-6"
                                        />
                                    )}
                                    {!readOnly && (
                                        <Tooltip content="Describe it" position="top">
                                        <button
                                            type="button"
                                            data-testid="describe-it"
                                            onClick={onDescribe}
                                            aria-label="Describe it"
                                            className="inline-flex h-6 w-6 items-center justify-center rounded-md border border-[var(--app-line)] bg-[var(--app-raised)] text-[var(--app-muted)] transition-colors hover:border-[var(--app-line-strong)] hover:bg-[var(--app-hover)] hover:text-[var(--app-text)]"
                                        >
                                            <LightBulbIcon className="h-3.5 w-3.5"/>
                                        </button>
                                        </Tooltip>
                                    )}
                                    <TagInput
                                        tags={dirtyNote.tags}
                                        onChange={onTagsChange}
                                        onAutoTag={isApiKeyAvailable ? onAutoTag : undefined}
                                        isAutoTagging={isAutoTagging}
                                        autoFocus={false}
                                    />
                                </div>
                            </PageHeader>
                            {activeMetaphor && (
                                <MetaphorRenderer note={dirtyNote} metaphor={activeMetaphor}/>
                            )}
                        </>
                    }
                />
                </EditorErrorBoundary>

                {isTemplateSelectorOpen && (
                    <TemplateSelector
                        ontology={ontology}
                        onSelect={onInsertTemplate}
                        onClose={onCloseTemplateSelector}
                    />
                )}
            </div>
        </PageSurface>
    );
}
