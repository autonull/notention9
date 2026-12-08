import React, { useMemo, useState, useCallback } from 'react';
import { cn } from '../../utils/ui';
import { Tabs } from '../ui/kit';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';

export interface PanelTab {
    id: string;
    label: string;
    count?: number | undefined;
    icon?: React.ReactNode | undefined;
}

export interface PanelItem {
    id: string;
    title?: string | undefined;
    subtitle?: string | undefined;
    onClick?: (() => void) | undefined;
}

export interface BasePanelProps {
    /** Primary content to render in the panel */
    content?: React.ReactNode | undefined;
    /** Optional title for the panel */
    title?: string | undefined;
    /** Whether the panel is open */
    isOpen?: boolean | undefined;
    /** Callback when panel open state changes */
    onOpenChange?: ((open: boolean) => void) | undefined;
    /** Tab configuration */
    tabs?: PanelTab[] | undefined;
    /** Active tab ID */
    activeTab?: string | undefined;
    /** Callback when tab changes */
    onTabChange?: ((tabId: string) => void) | undefined;
    /** Items to render in list tabs (e.g., matches, replies) */
    items?: PanelItem[] | undefined;
    /** Empty state message */
    emptyMessage?: string | undefined;
    /** Additional CSS classes */
    className?: string | undefined;
    /** Test ID for the panel root */
    testId?: string | undefined;
    /** Default tabs if none provided */
    defaultTabs?: PanelTab[] | undefined;
    /** Default open state */
    defaultOpen?: boolean | undefined;
    /** Render custom list item */
    renderItem?: ((item: PanelItem, testId: string) => React.ReactNode) | undefined;
    /** Render custom empty state */
    renderEmpty?: ((testId: string, emptyMessage: string) => React.ReactNode) | undefined;
    /** Render custom content tab */
    renderContent?: ((testId: string, content?: React.ReactNode) => React.ReactNode) | undefined;
    /** Render custom other tab */
    renderOtherTab?: ((testId: string, tabId: string, content?: React.ReactNode) => React.ReactNode) | undefined;
    /** Custom panel root className */
    panelClassName?: string | undefined;
}

const DEFAULT_TABS: PanelTab[] = [
    { id: 'content', label: 'Content' },
    { id: 'list', label: 'List' },
];

const DEFAULT_EMPTY_MESSAGE = 'No items to display.';

export function BasePanel({
    content,
    title,
    isOpen,
    onOpenChange,
    tabs = DEFAULT_TABS,
    activeTab,
    onTabChange,
    items = [],
    emptyMessage = DEFAULT_EMPTY_MESSAGE,
    className,
    testId = 'base-panel',
    defaultTabs = DEFAULT_TABS,
    defaultOpen = true,
    renderItem,
    renderEmpty,
    renderContent,
    renderOtherTab,
    panelClassName,
}: BasePanelProps) {
    const effectiveTabs = tabs.length > 0 ? tabs : defaultTabs;
    const effectiveDefaultOpen = defaultOpen;

    const [localOpen, setLocalOpen] = useState(isOpen ?? effectiveDefaultOpen);
    const [localActiveTab, setLocalActiveTab] = useState(
        activeTab ?? effectiveTabs[0]?.id ?? 'content'
    );
    const [filterText, setFilterText] = useState('');

    const isControlled = activeTab !== undefined;
    const open = isOpen ?? localOpen;
    const currentTab = isControlled ? activeTab : localActiveTab;

    const handleOpenChange = useCallback((nextOpen: boolean) => {
        if (isOpen === undefined) setLocalOpen(nextOpen);
        onOpenChange?.(nextOpen);
    }, [isOpen, onOpenChange]);

    const handleTabChange = useCallback((nextTab: string) => {
        if (!isControlled) setLocalActiveTab(nextTab);
        onTabChange?.(nextTab);
    }, [isControlled, onTabChange]);

    const filteredItems = useMemo(() => {
        if (!filterText) return items;
        const lower = filterText.toLowerCase();
        return items.filter(item =>
            item.title?.toLowerCase().includes(lower) ||
            item.subtitle?.toLowerCase().includes(lower)
        );
    }, [items, filterText]);

    const isEmpty = filteredItems.length === 0;

    let panelContent: React.ReactNode;
    if (content && currentTab === 'content') {
        panelContent = renderContent
            ? renderContent(testId + '-content', content)
            : <div data-testid={testId + '-content'}>{content}</div>;
    } else if (currentTab === 'list') {
        if (isEmpty) {
            panelContent = renderEmpty
                ? renderEmpty(testId + '-list', emptyMessage)
                : (
                    <div data-testid={testId + '-list'}>
                        <div className="flex items-center justify-center h-24 text-[12px] text-[var(--app-muted)]">
                            {emptyMessage}
                        </div>
                    </div>
                );
        } else {
            panelContent = (
                <div data-testid={testId + '-list'}>
                    <div className="space-y-1">
                        {filteredItems.map(item => (
                            <button
                                key={item.id}
                                type="button"
                                onClick={item.onClick}
                                className="w-full rounded-lg border border-[var(--app-line)] bg-[var(--app-surface)] p-2 text-left transition-colors hover:border-[var(--app-line-strong)]"
                                data-testid={testId + '-item-' + item.id}
                            >
                                {renderItem
                                    ? renderItem(item, testId + '-item-' + item.id)
                                    : (
                                        <>
                                            {item.title && (
                                                <div className="truncate text-[12px] font-medium text-[var(--app-text-secondary)]">
                                                    {item.title}
                                                </div>
                                            )}
                                            {item.subtitle && (
                                                <div className="mt-0.5 line-clamp-2 text-[11px] leading-4 text-[var(--app-muted)]">
                                                    {item.subtitle}
                                                </div>
                                            )}
                                        </>
                                    )}
                            </button>
                        ))}
                    </div>
                </div>
            );
        }
    } else {
        panelContent = renderOtherTab
            ? renderOtherTab(testId + '-tab-' + currentTab, currentTab, content)
            : <div data-testid={testId + '-tab-' + currentTab}>{content}</div>;
    }

    if (!open) {
        return (
            <Button
                variant="ghost"
                size="sm"
                onClick={() => handleOpenChange(true)}
                data-testid={testId + '-toggle'}
                aria-label={`Open ${title ?? 'panel'}`}
            >
                {title ?? 'Open panel'}
            </Button>
        );
    }

    return (
        <aside
            className={cn(
                'flex h-full min-h-0 flex-col bg-[var(--app-panel)] border-l border-[var(--app-line)]',
                panelClassName,
                className
            )}
            data-testid={testId}
            aria-label={title}
        >
            {(title || effectiveTabs.length > 1) && (
                <div className="flex items-center justify-between shrink-0 border-b border-[var(--app-line)] px-2 py-1.5">
                    {title && (
                        <h3 className="text-[12px] font-semibold text-[var(--app-text-secondary)] truncate">
                            {title}
                        </h3>
                    )}
                    {effectiveTabs.length > 1 && (
                        <Tabs<string>
                            options={effectiveTabs.map(t => ({ id: t.id, label: t.label, count: t.count }))}
                            value={currentTab}
                            onChange={handleTabChange}
                            label={title ?? 'Panel tabs'}
                            size="sm"
                            className="h-8"
                        />
                    )}
                </div>
            )}

            <div className="min-h-0 flex-1 overflow-y-auto p-2 custom-scrollbar">
                {currentTab === 'list' && items.length > 0 && (
                    <div className="mb-2">
                        <label className="sr-only" htmlFor={testId + '-filter'}>Filter items</label>
                        <Input
                            id={testId + '-filter'}
                            value={filterText}
                            onChange={e => setFilterText(e.target.value)}
                            placeholder="Filter…"
                            className="max-w-xs"
                        />
                    </div>
                )}

                {panelContent}
            </div>
        </aside>
    );
}