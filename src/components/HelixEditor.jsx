import { useCallback, useEffect, useRef } from 'react';
import { EditorState, Compartment } from '@codemirror/state';
import { EditorView, drawSelection } from '@codemirror/view';
import { defaultHighlightStyle } from '@codemirror/highlight';
import { history } from '@codemirror/commands';

const detectModeFromDom = (view) => {
  const attr = view.dom.getAttribute('data-helix-mode');
  if (attr) {
    return attr.toUpperCase();
  }

  const classMatch = Array.from(view.dom.classList || []).find((name) =>
    name.startsWith('cm-helix-mode-')
  );
  if (classMatch) {
    const mode = classMatch.replace('cm-helix-mode-', '').toUpperCase();
    if (mode) {
      return mode;
    }
  }

  return null;
};

const createFallbackExtension = ({
  modeRef,
  setMode,
  onSelectionChange,
  initialDocRef
}) => {
  return EditorView.domEventHandlers({
    keydown(event, view) {
      const currentMode = modeRef.current;

      if (currentMode === 'INSERT') {
        if (event.key === 'Escape') {
          event.preventDefault();
          setMode('NORMAL');
          const head = view.state.selection.main.head;
          view.dispatch({
            selection: { anchor: head },
            scrollIntoView: true
          });
          onSelectionChange?.({ start: head, end: head });
          return true;
        }
        return false;
      }

      const doc = view.state.doc.toString();
      const cursor = view.state.selection.main.head;
      const selection = view.state.selection.main;
      const lines = doc.split('\n');
      let line = 0;
      let col = 0;
      let charCount = 0;

      for (let i = 0; i < lines.length; i++) {
        if (charCount + lines[i].length >= cursor) {
          line = i;
          col = cursor - charCount;
          break;
        }
        charCount += lines[i].length + 1;
      }

      const setCursor = (pos) => {
        view.dispatch({
          selection: { anchor: pos },
          scrollIntoView: true
        });
        onSelectionChange?.({ start: pos, end: pos });
      };

      const setSelection = (start, end) => {
        view.dispatch({
          selection: { anchor: start, head: end },
          scrollIntoView: true
        });
        onSelectionChange?.({ start, end });
      };

      const deleteRange = (from, to) => {
        view.dispatch({
          changes: { from, to, insert: '' },
          selection: { anchor: from },
          scrollIntoView: true
        });
      };

      const insertText = (from, to, text, cursorPos) => {
        view.dispatch({
          changes: { from, to, insert: text },
          selection: { anchor: cursorPos },
          scrollIntoView: true
        });
      };

      const updateCursorFromLineCol = (newLine, newCol) => {
        newLine = Math.max(0, Math.min(newLine, lines.length - 1));
        let pos = 0;
        for (let i = 0; i < newLine; i++) {
          pos += lines[i].length + 1;
        }
        pos += Math.max(0, Math.min(newCol, (lines[newLine] || '').length));
        setCursor(pos);
      };

      const originalDoc = initialDocRef.current;

      switch (event.key) {
        case 'h':
          event.preventDefault();
          if (cursor > 0) {
            setCursor(cursor - 1);
          }
          return true;
        case 'j':
          event.preventDefault();
          if (line < lines.length - 1) {
            updateCursorFromLineCol(line + 1, col);
          }
          return true;
        case 'k':
          event.preventDefault();
          if (line > 0) {
            updateCursorFromLineCol(line - 1, col);
          }
          return true;
        case 'l':
          event.preventDefault();
          if (cursor < doc.length) {
            setCursor(cursor + 1);
          }
          return true;
        case 'w': {
          event.preventDefault();
          const rest = doc.slice(cursor);
          const match = rest.match(/\W*\w+/);
          if (match) {
            const end = cursor + match[0].length;
            setSelection(cursor, end);
          }
          return true;
        }
        case 'b': {
          event.preventDefault();
          const before = doc.slice(0, cursor);
          const match = before.match(/\w+\W*$/);
          if (match) {
            const start = cursor - match[0].length;
            setSelection(start, cursor);
          }
          return true;
        }
        case 'e': {
          event.preventDefault();
          const rest = doc.slice(cursor);
          const match = rest.match(/\w+/);
          if (match) {
            const end = cursor + match[0].length;
            setSelection(cursor, end);
          }
          return true;
        }
        case 'x': {
          event.preventDefault();
          const lineStart = charCount;
          const lineEnd = charCount + (lines[line] || '').length;
          setSelection(lineStart, lineEnd);
          return true;
        }
        case 'd': {
          event.preventDefault();
          if (selection.from !== selection.to) {
            deleteRange(selection.from, selection.to);
          } else if (cursor < doc.length) {
            deleteRange(cursor, cursor + 1);
          }
          return true;
        }
        case 'i':
          event.preventDefault();
          setMode('INSERT');
          return true;
        case 'a':
          event.preventDefault();
          if (cursor < doc.length) {
            setCursor(cursor + 1);
          }
          setMode('INSERT');
          return true;
        case 'A': {
          event.preventDefault();
          const lineEnd = charCount + (lines[line] || '').length;
          setCursor(lineEnd);
          setMode('INSERT');
          return true;
        }
        case 'I': {
          event.preventDefault();
          setCursor(charCount);
          setMode('INSERT');
          return true;
        }
        case 'o': {
          event.preventDefault();
          const lineEnd = charCount + (lines[line] || '').length;
          insertText(lineEnd, lineEnd, '\n', lineEnd + 1);
          setMode('INSERT');
          return true;
        }
        case 'O': {
          event.preventDefault();
          insertText(charCount, charCount, '\n', charCount);
          setMode('INSERT');
          return true;
        }
        case 'c': {
          event.preventDefault();
          if (selection.from !== selection.to) {
            deleteRange(selection.from, selection.to);
            setMode('INSERT');
          }
          return true;
        }
        case 'u': {
          event.preventDefault();
          if (typeof originalDoc === 'string') {
            const currentLength = view.state.doc.length;
            view.dispatch({
              changes: { from: 0, to: currentLength, insert: originalDoc },
              selection: { anchor: 0 }
            });
            onSelectionChange?.({ start: 0, end: 0 });
          }
          return true;
        }
        case ';': {
          event.preventDefault();
          setCursor(selection.head);
          return true;
        }
        default:
          if (event.key === 'Escape') {
            event.preventDefault();
            setSelection(selection.head, selection.head);
            return true;
          }
          return false;
      }
    }
  });
};

const HelixEditor = ({ value, initialDoc, onChange, onModeChange, onSelectionChange }) => {
  const containerRef = useRef(null);
  const viewRef = useRef(null);
  const modeRef = useRef('NORMAL');
  const initialDocRef = useRef(initialDoc);
  const extensionCompartment = useRef(new Compartment());

  const setMode = useCallback(
    (next) => {
      if (modeRef.current !== next) {
        modeRef.current = next;
        onModeChange?.(next);
      }
    },
    [onModeChange]
  );

  useEffect(() => {
    initialDocRef.current = initialDoc;
  }, [initialDoc]);

  useEffect(() => {
    if (!containerRef.current || viewRef.current) {
      return;
    }

    let cancelled = false;

    const setup = async () => {
      let helixExtension = null;

      try {
        const mod = await import('codemirror-helix');
        if (mod) {
          if (typeof mod.helix === 'function') {
            helixExtension = mod.helix();
          } else if (typeof mod.default === 'function') {
            helixExtension = mod.default();
          }
        }
      } catch (error) {
        console.warn('codemirror-helix not available, using fallback bindings.', error);
      }

      if (cancelled) {
        return;
      }

      const extensions = [
        history(),
        drawSelection(),
        defaultHighlightStyle,
        EditorView.lineWrapping,
        EditorView.theme(
          {
            '&': {
              backgroundColor: 'transparent',
              color: '#e2e8f0'
            },
            '.cm-content': {
              fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace',
              fontSize: '0.9rem'
            },
            '.cm-scroller': {
              overflow: 'auto'
            },
            '.cm-selectionBackground': {
              backgroundColor: 'rgba(192,132,252,0.35)'
            },
            '.cm-line': {
              padding: '0 8px'
            }
          },
          { dark: true }
        ),
        EditorView.updateListener.of((update) => {
          if (update.docChanged) {
            onChange?.(update.state.doc.toString());
          }

          const modeFromDom = detectModeFromDom(update.view);
          if (modeFromDom) {
            setMode(modeFromDom === 'INS' ? 'INSERT' : modeFromDom);
          }

          const main = update.state.selection.main;
          onSelectionChange?.({ start: main.from, end: main.to });
        }),
        extensionCompartment.current.of(
          helixExtension ||
            createFallbackExtension({
              modeRef,
              setMode,
              onSelectionChange,
              initialDocRef
            })
        )
      ];

      const state = EditorState.create({
        doc: value,
        extensions
      });

      const view = new EditorView({
        state,
        parent: containerRef.current
      });

      viewRef.current = view;
      modeRef.current = 'NORMAL';
      onModeChange?.('NORMAL');
      onSelectionChange?.({ start: 0, end: 0 });
    };

    setup();

    return () => {
      cancelled = true;
      if (viewRef.current) {
        viewRef.current.destroy();
        viewRef.current = null;
      }
    };
  }, [onChange, onModeChange, onSelectionChange, setMode, value]);

  useEffect(() => {
    const view = viewRef.current;
    if (!view) {
      return;
    }

    const currentValue = view.state.doc.toString();
    if (value !== currentValue) {
      view.dispatch({
        changes: { from: 0, to: currentValue.length, insert: value },
        selection: { anchor: 0 }
      });
      modeRef.current = 'NORMAL';
      onModeChange?.('NORMAL');
      onSelectionChange?.({ start: 0, end: 0 });
    }
  }, [value]);

  return <div ref={containerRef} className="min-h-[200px]" />;
};

export default HelixEditor;
