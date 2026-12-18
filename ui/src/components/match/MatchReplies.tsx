import React from 'react';
import {type ScoredMatch} from '@notention/core';
import {MatchItem} from './MatchItem';
import {SparklesIcon} from '../ui/icons';

interface MatchRepliesProps {
    matches: ScoredMatch[];
    onMatchClick?: (match: ScoredMatch) => void;
    onMatchRespond?: (match: ScoredMatch) => void;
}

export function MatchReplies({matches, onMatchClick, onMatchRespond}: MatchRepliesProps) {
    if (!matches || matches.length === 0) return null;

    return (
        <div className="mt-8 border-t border-[var(--app-line-strong)] pt-6" data-testid="match-replies">
            <div className="flex items-center gap-2 mb-4 text-[var(--app-muted)]">
                <SparklesIcon className="w-4 h-4 text-[var(--color-info-text)]"/>
 <h3 className="text-sm font-semibold tracking-wider">Semantic Matches</h3>
                <span className="text-xs bg-[var(--color-info-bg)] text-[var(--color-info-text)] px-2 py-0.5 rounded-full border border-[var(--color-info-line)]">
                    {matches.length}
                </span>
            </div>

            <div className="space-y-4">
                {matches.map((match) => (
                    <div key={match.note.id} className="relative pl-6 before:absolute before:left-0 before:top-0 before:bottom-0 before:w-0.5 before:bg-[var(--app-line-strong)]">
                        {/* Avatar / Line Connector Placeholder */}
                        <div className="absolute left-[-0.3125rem] top-4 w-2.5 h-2.5 rounded-full bg-[var(--app-line)] border-2 border-[var(--app-bg)]"></div>

                        <MatchItem
                            match={match}
                            isLocal={true}
                            onClick={() => onMatchClick && onMatchClick(match)}
                            onRespond={() => onMatchRespond && onMatchRespond(match)}
                        />
                    </div>
                ))}
            </div>
        </div>
    );
}
