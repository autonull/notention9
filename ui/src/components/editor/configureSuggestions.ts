import {ReactRenderer} from '@tiptap/react';
import type {Editor} from '@tiptap/core';
import tippy, {type Instance as TippyInstance} from 'tippy.js';
import {type SuggestionItem, SuggestionList} from './SuggestionList';

export type { SuggestionItem } from './SuggestionList';

export interface SuggestionProps {
    query: string;
    editor: Editor;
    clientRect?: (() => DOMRect | null) | null;
    event?: KeyboardEvent;
    text: string;
    range: { from: number; to: number };
}

interface SuggestionListRef {
    onKeyDown: (props: { event: KeyboardEvent }) => boolean;
}

export const configureSuggestions = <TItem extends SuggestionItem>(
    getItems: (query: string) => TItem[],
    char: string
) => {
    return {
        char,
        items: ({query}: {query: string}) => {
            return getItems(query);
        },
        render: () => {
            let component: ReactRenderer;
            let popup: TippyInstance[];

            return {
                onStart: (props: SuggestionProps) => {
                    component = new ReactRenderer(SuggestionList, {
                        props,
                        editor: props.editor,
                    });

                    const clientRect = props.clientRect?.();
                    if (!clientRect) {
                        return;
                    }

                    popup = tippy('body', {
                        getReferenceClientRect: () => clientRect,
                        appendTo: () => document.body,
                        content: component.element,
                        showOnCreate: true,
                        interactive: true,
                        trigger: 'manual',
                        placement: 'bottom-start',
                        // Plugin lifecycle owns dismissal (onExit destroys);
                        // tippy's outside-mousedown hide killed the menu when
                        // the help tour's Continue was clicked (#40 flake).
                        hideOnClick: false,
                    });
                },

                onUpdate: (props: SuggestionProps) => {
                    component.updateProps(props);

                    const clientRect = props.clientRect?.();
                    if (!clientRect) {
                        return;
                    }

                    popup[0]?.setProps({
                        getReferenceClientRect: () => clientRect,
                    });
                },

                onKeyDown: (props: SuggestionProps) => {
                    if (props.event?.key === 'Escape') {
                        popup[0]?.hide();
                        return true;
                    }

                    return (component.ref as SuggestionListRef)?.onKeyDown({event: props.event!});
                },

                onExit: () => {
                    if (popup && popup[0]) {
                        popup[0].destroy();
                    }
                    if (component) {
                        component.destroy();
                    }
                },
            };
        },
    } as const;
};
