import type {Editor} from '@tiptap/react';

export type FormatAction = 'h1' | 'h2' | 'h3' | 'bullet' | 'numbered' | 'quote' | 'code' | 'divider';

function chain(editor: Editor) {
    return editor.chain().focus() as any;
}

/** One place for block formatting, shared by the slash menu and the toolbar menu. */
export function applyFormat(editor: Editor, action: FormatAction): void {
    const c = chain(editor);
    switch (action) {
        case 'h1': c.toggleHeading({level: 1}).run(); break;
        case 'h2': c.toggleHeading({level: 2}).run(); break;
        case 'h3': c.toggleHeading({level: 3}).run(); break;
        case 'bullet': c.toggleBulletList().run(); break;
        case 'numbered': c.toggleOrderedList().run(); break;
        case 'quote': c.toggleBlockquote().run(); break;
        case 'code': c.toggleCodeBlock().run(); break;
        case 'divider': c.setHorizontalRule().run(); break;
    }
}
