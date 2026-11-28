import React from 'react';
import {Editor} from '@tiptap/react';
import {BubbleMenu as BubbleMenuComponent} from '@tiptap/react/menus';
import {BoldIcon, CodeBracketsIcon, ItalicIcon, LinkIcon, QuoteIcon, StrikethroughIcon} from '../ui/icons';

interface EditorBubbleMenuProps {
    editor: Editor | null;
}

const BubbleButton = ({
                          onClick,
                          isActive,
                          icon: Icon,
                          title,
                      }: {
    onClick: () => void;
    isActive: boolean;
    icon: React.ComponentType<{ className?: string }>;
    title: string;
}) => (
    <button
        onClick={onClick}
        className={`grid h-7 w-7 place-items-center transition-colors ${
            isActive
                ? 'bg-[var(--app-accent-soft)] text-[var(--app-accent-text)]'
                : 'text-[var(--app-muted)] hover:bg-[var(--app-hover)] hover:text-[var(--app-text)]'
        }`}
        title={title}
        aria-label={title}
        aria-pressed={isActive}
        type="button"
    >
        <Icon className="h-3.5 w-3.5"/>
    </button>
);

const BubbleMenu = BubbleMenuComponent;

function chain(editor: Editor) {
    return editor.chain().focus() as any;
}

export function EditorBubbleMenu({editor}: EditorBubbleMenuProps) {
    if (!editor) return null;

    return (
        <BubbleMenu
            editor={editor}
            className="flex items-center gap-0.5 overflow-hidden rounded-lg border border-[var(--app-line)] bg-[var(--app-raised)] p-1 shadow-[var(--app-shadow)]"
        >
            <BubbleButton
                onClick={() => chain(editor).toggleBold().run()}
                isActive={editor.isActive('bold')}
                icon={BoldIcon}
                title="Bold"
            />
            <BubbleButton
                onClick={() => chain(editor).toggleItalic().run()}
                isActive={editor.isActive('italic')}
                icon={ItalicIcon}
                title="Italic"
            />
            <BubbleButton
                onClick={() => chain(editor).toggleStrike().run()}
                isActive={editor.isActive('strike')}
                icon={StrikethroughIcon}
                title="Strikethrough"
            />
            <div className="mx-0.5 h-4 w-px bg-[var(--app-line)]"/>
            <BubbleButton
                onClick={() => chain(editor).toggleCode().run()}
                isActive={editor.isActive('code')}
                icon={CodeBracketsIcon}
                title="Code"
            />
            <BubbleButton
                onClick={() => chain(editor).toggleBlockquote().run()}
                isActive={editor.isActive('blockquote')}
                icon={QuoteIcon}
                title="Blockquote"
            />
            <BubbleButton
                onClick={() => {
                    const previousUrl = editor.getAttributes('link').href;
                    const url = window.prompt('URL', previousUrl);

                    // cancelled
                    if (url === null) {
                        return;
                    }

                    // empty
                    if (url === '') {
                        chain(editor).extendMarkRange('link').unsetLink().run();
                        return;
                    }

                    // update
                    chain(editor).extendMarkRange('link').setLink({href: url}).run();
                }}
                isActive={editor.isActive('link')}
                icon={LinkIcon}
                title="Link"
            />
        </BubbleMenu>
    );
};
