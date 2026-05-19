import React, { useState } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import TiptapTable from '@tiptap/extension-table';
import TableRow from '@tiptap/extension-table-row';
import TableCell from '@tiptap/extension-table-cell';
import TableHeader from '@tiptap/extension-table-header';
import TiptapLink from '@tiptap/extension-link';
import { Bold, Italic, List, ListOrdered, Table, Link } from 'lucide-react';

export function RichTextEditor({ value, onChange, placeholder, rows = 8 }) {
  const [showTableModal, setShowTableModal] = useState(false);
  const [tableRows, setTableRows] = useState(3);
  const [tableCols, setTableCols] = useState(3);
  const [showLinkInput, setShowLinkInput] = useState(false);
  const [linkUrl, setLinkUrl] = useState('');
  // Track the last HTML produced by the editor's own onUpdate,
  // so we can distinguish user typing from external content resets.
  const lastEmittedHTML = React.useRef(value || '');

  const editor = useEditor({
    extensions: [
      StarterKit,
      TiptapTable.configure({ resizable: true }),
      TableRow,
      TableCell,
      TableHeader,
      TiptapLink.configure({ openOnClick: false })
    ],
    content: value || '',
    onUpdate: ({ editor }) => {
      const html = editor.getHTML();
      lastEmittedHTML.current = html;
      onChange(html);
    },
    editorProps: {
      attributes: {
        style: `min-height: ${rows * 24}px`,
        'data-placeholder': placeholder || ''
      }
    }
  });

  // Only sync when value changes to something the editor DIDN'T produce.
  // This means: modal opened with existing content, or parent reset the value externally.
  // Normal typing: onUpdate sets lastEmittedHTML → onChange updates parent value →
  //   value prop changes → but value === lastEmittedHTML → skip (no interference).
  React.useEffect(() => {
    if (editor && value !== undefined && value !== lastEmittedHTML.current) {
      const currentHTML = editor.getHTML();
      if (currentHTML !== value && !(currentHTML === '<p></p>' && !value)) {
        editor.commands.setContent(value || '', false);
        lastEmittedHTML.current = value;
      }
    }
  }, [value, editor]);

  if (!editor) return null;

  const insertTable = () => {
    editor.chain().focus().insertTable({ rows: tableRows, cols: tableCols, withHeaderRow: true }).run();
    setShowTableModal(false);
  };

  const addLink = () => {
    if (linkUrl) {
      editor.chain().focus().extendMarkRange('link').setLink({ href: linkUrl }).run();
      setShowLinkInput(false);
      setLinkUrl('');
    }
  };

  return (
    <div className="tiptap-editor" style={{ border: '1px solid var(--border-hairline)', borderRadius: 'var(--radius-1)', overflow: 'hidden' }}>
      <div className="px-2 py-1 flex gap-1 flex-wrap" style={{ background: 'var(--bg-tint)', borderBottom: '1px solid var(--border-hairline)' }}>
        <button type="button" onClick={() => editor.chain().focus().toggleBold().run()}
          className={`p-2 hover:bg-gray-200 rounded ${editor.isActive('bold') ? 'bg-gray-200' : ''}`} title="Bold">
          <Bold className="w-4 h-4" />
        </button>
        <button type="button" onClick={() => editor.chain().focus().toggleItalic().run()}
          className={`p-2 hover:bg-gray-200 rounded ${editor.isActive('italic') ? 'bg-gray-200' : ''}`} title="Italic">
          <Italic className="w-4 h-4" />
        </button>
        <div className="w-px mx-1" style={{ background: 'var(--border-hairline)' }} />
        <button type="button" onClick={() => editor.chain().focus().toggleBulletList().run()}
          className={`p-2 hover:bg-gray-200 rounded ${editor.isActive('bulletList') ? 'bg-gray-200' : ''}`} title="Bullet List">
          <List className="w-4 h-4" />
        </button>
        <button type="button" onClick={() => editor.chain().focus().toggleOrderedList().run()}
          className={`p-2 hover:bg-gray-200 rounded ${editor.isActive('orderedList') ? 'bg-gray-200' : ''}`} title="Numbered List">
          <ListOrdered className="w-4 h-4" />
        </button>
        <div className="w-px mx-1" style={{ background: 'var(--border-hairline)' }} />
        <select
          onChange={(e) => {
            const val = e.target.value;
            if (val === 'p') editor.chain().focus().setParagraph().run();
            else if (val === 'h1') editor.chain().focus().toggleHeading({ level: 1 }).run();
            else if (val === 'h2') editor.chain().focus().toggleHeading({ level: 2 }).run();
            else if (val === 'h3') editor.chain().focus().toggleHeading({ level: 3 }).run();
            e.target.value = '';
          }}
          className="select"
          style={{ padding: '4px 8px', fontSize: '12px' }}
          defaultValue=""
        >
          <option value="" disabled>Format</option>
          <option value="p">Paragraph</option>
          <option value="h1">Heading 1</option>
          <option value="h2">Heading 2</option>
          <option value="h3">Heading 3</option>
        </select>
        <div className="w-px mx-1" style={{ background: 'var(--border-hairline)' }} />
        <div className="relative">
          <button type="button" onClick={() => setShowTableModal(!showTableModal)}
            className="p-2 hover:bg-gray-200 rounded" title="Insert Table">
            <Table className="w-4 h-4" />
          </button>
          {showTableModal && (
            <div className="absolute top-full left-0 mt-1 p-3 z-50"
              style={{ background: 'var(--white)', border: '1px solid var(--border-hairline)', borderRadius: 'var(--radius-1)', boxShadow: 'var(--shadow-2)' }}>
              <div className="text-sm font-medium mb-2" style={{ color: 'var(--fg-1)' }}>Insert Table</div>
              <div className="flex gap-2 mb-2">
                <div>
                  <label className="text-xs" style={{ color: 'var(--fg-2)' }}>Rows</label>
                  <input type="number" min="1" max="10" value={tableRows}
                    onChange={e => setTableRows(parseInt(e.target.value) || 1)}
                    className="input" style={{ width: '4rem', padding: '4px 8px' }} />
                </div>
                <div>
                  <label className="text-xs" style={{ color: 'var(--fg-2)' }}>Cols</label>
                  <input type="number" min="1" max="10" value={tableCols}
                    onChange={e => setTableCols(parseInt(e.target.value) || 1)}
                    className="input" style={{ width: '4rem', padding: '4px 8px' }} />
                </div>
              </div>
              <button type="button" onClick={insertTable}
                className="btn btn--sm w-full">Insert</button>
            </div>
          )}
        </div>
        <button type="button" onClick={() => setShowLinkInput(!showLinkInput)}
          className={`p-2 hover:bg-gray-200 rounded ${editor.isActive('link') ? 'bg-gray-200' : ''}`} title="Insert Link">
          <Link className="w-4 h-4" />
        </button>
        {showLinkInput && (
          <div className="flex items-center gap-1 ml-2">
            <input type="url" value={linkUrl} onChange={e => setLinkUrl(e.target.value)}
              className="input" style={{ width: '12rem', padding: '4px 8px', fontSize: '12px' }} placeholder="https://..." />
            <button type="button" onClick={addLink}
              className="btn btn--sm" style={{ padding: '4px 8px', fontSize: '11px' }}>OK</button>
            <button type="button" onClick={() => { setShowLinkInput(false); setLinkUrl(''); }}
              className="px-2 py-1 text-xs" style={{ color: 'var(--fg-3)' }}>×</button>
          </div>
        )}
      </div>
      <EditorContent editor={editor} />
    </div>
  );
}
