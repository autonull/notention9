import React, {useMemo} from 'react';
import {Conflict, ConflictGroup} from './ConflictGroup';

interface OntologyConflictsProps {
    conflicts: Conflict[];
    onSelectNote: (noteId: string) => void;
}

export function OntologyConflicts({conflicts, onSelectNote}: OntologyConflictsProps) {
    // Group conflicts by Note ID
    const groupedConflicts = useMemo(() => {
        const groups: Record<string, Conflict[]> = {};
        conflicts.forEach(c => {
            if (!groups[c.noteId]) {
                groups[c.noteId] = [];
            }
            groups[c.noteId].push(c);
        });
        return groups;
    }, [conflicts]);

    return (
        <div className="flex flex-col items-center justify-start h-full text-center text-[var(--app-muted)] pt-4">
            {conflicts.length > 0 ? (
                <div className="w-full max-w-4xl space-y-6 pb-8">
                    <div
                        className="bg-[var(--color-error-bg)] border border-[var(--color-error-line)] p-4 rounded-lg flex items-center gap-4 text-left">
                        <div className="text-3xl">⚠️</div>
                        <div>
                            <h3 className="text-lg font-bold text-[var(--app-text)]">Conflicts Detected</h3>
                            <p className="text-sm text-[var(--app-muted)]">
                                Found {conflicts.length} issues across {Object.keys(groupedConflicts).length} notes.
                                These properties do not match the expected types defined in your Ontology.
                            </p>
                        </div>
                    </div>

                    {Object.entries(groupedConflicts).map(([noteId, noteConflicts]) => (
                        <ConflictGroup
                            key={noteId}
                            noteId={noteId}
                            conflicts={noteConflicts}
                            onSelectNote={onSelectNote}
                        />
                    ))}
                </div>
            ) : (
                <div className="flex flex-col items-center justify-center h-64 opacity-50">
                    <div className="text-[var(--color-success-text)] mb-4 text-5xl">✓</div>
                    <h3 className="text-xl font-bold text-[var(--app-text)] mb-2">No Conflicts</h3>
                    <p className="max-w-md">
                        All notes align perfectly with your Ontology.
                    </p>
                </div>
            )}
        </div>
    );
};
