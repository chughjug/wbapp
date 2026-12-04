/**
 * The source pane: CodeMirror 6 running Overleaf's own LaTeX language.
 *
 * Highlighting, folding, autocomplete, the outline and the linter all
 * come from the vendored Overleaf code in `./overleaf` — see
 * `./OVERLEAF.md` for what was taken and the licence that came with it.
 * This replaced `@codemirror/legacy-modes`' `stex`, which is a stream
 * parser: it could colour tokens but produced no syntax tree, so there
 * was nothing to fold, complete against or lint.
 *
 * `language()` is the single entry point into the vendored tree. It
 * loads the grammar asynchronously, then dispatches the effects that
 * hand the extensions their metadata and switch the linter on — which
 * is why the linter stays silent if you build the extension list by
 * hand instead of going through it.
 *
 * Hand-wired rather than through `@uiw/react-codemirror`: the wrapper
 * pins its own `@codemirror/*` copies, and two instances of
 * `@codemirror/state` in one bundle is the classic CM6 runtime failure.
 *
 * That failure is not hypothetical here. Adding `@codemirror/autocomplete`
 * and `@codemirror/lint` for the vendored code pulled `@codemirror/view`
 * in under a `^6` range, yarn installed a second copy beside the app's
 * exact pin, and the build stopped on two `KeyBinding` types that were
 * structurally identical and came from different directories. Every
 * `@codemirror/*` and `@lezer/*` package is therefore pinned in the root
 * `resolutions`. **Add a CodeMirror package without adding it there and
 * this breaks again** — at runtime too, not only in the typechecker.
 *
 * CM6 needs no stylesheet import and no web worker; it injects its own
 * styles. Importing a CSS file for it is a common wrong step.
 */

import {
  autocompletion,
  closeBrackets,
  closeBracketsKeymap,
  completionKeymap,
} from "@codemirror/autocomplete";
import { defaultKeymap, history, historyKeymap } from "@codemirror/commands";
import {
  bracketMatching,
  codeFolding,
  defaultHighlightStyle,
  foldGutter,
  foldKeymap,
  syntaxHighlighting,
} from "@codemirror/language";
import { lintKeymap } from "@codemirror/lint";
import { Compartment, EditorState } from "@codemirror/state";
import {
  EditorView,
  highlightActiveLine,
  highlightActiveLineGutter,
  keymap,
  lineNumbers,
} from "@codemirror/view";
import React, { useEffect, useRef } from "react";

import { language } from "./overleaf/extensions/language";
import { emptyMetadata } from "./overleafMetadata";

import "./SourceEditor.scss";

export interface SourceEditorProps {
  value: string;
  onChange: (next: string) => void;
  /** Dark mode swaps the theme compartment rather than remounting. */
  dark?: boolean;
}

/** Light theme. Deliberately quiet — the preview is the colourful half. */
const lightTheme = EditorView.theme(
  {
    "&": { height: "100%", fontSize: "13.5px" },
    ".cm-scroller": {
      fontFamily:
        '"SFMono-Regular", Consolas, "Liberation Mono", Menlo, monospace',
      lineHeight: "1.6",
    },
    ".cm-gutters": {
      backgroundColor: "#fafafa",
      color: "#9a9aa2",
      border: "none",
    },
    ".cm-activeLineGutter": { backgroundColor: "#f0efff", color: "#5b5bd6" },
    ".cm-activeLine": { backgroundColor: "#f7f7ff" },
    ".cm-content": { caretColor: "#5b5bd6" },
  },
  { dark: false },
);

const darkTheme = EditorView.theme(
  {
    "&": { height: "100%", fontSize: "13.5px" },
    ".cm-scroller": {
      fontFamily:
        '"SFMono-Regular", Consolas, "Liberation Mono", Menlo, monospace',
      lineHeight: "1.6",
    },
    "&, .cm-content": { backgroundColor: "#1e1e24", color: "#e3e3e8" },
    ".cm-gutters": {
      backgroundColor: "#232329",
      color: "#6c6c7a",
      border: "none",
    },
    ".cm-activeLineGutter": { backgroundColor: "#2e2d39", color: "#a8a5ff" },
    ".cm-activeLine": { backgroundColor: "#26262e" },
    ".cm-content": { caretColor: "#a8a5ff" },
    ".cm-cursor": { borderLeftColor: "#a8a5ff" },
  },
  { dark: true },
);

export const SourceEditor: React.FC<SourceEditorProps> = ({
  value,
  onChange,
  dark,
}) => {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const viewRef = useRef<EditorView | null>(null);
  const themeRef = useRef(new Compartment());
  // read through a ref so changing the handler never rebuilds the editor
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  useEffect(() => {
    const host = hostRef.current;
    if (!host) {
      return;
    }
    const view = new EditorView({
      parent: host,
      state: EditorState.create({
        doc: value,
        extensions: [
          lineNumbers(),
          highlightActiveLine(),
          highlightActiveLineGutter(),
          bracketMatching(),
          history(),
          codeFolding(),
          foldGutter(),
          // `closeBrackets` reads the per-language configuration the
          // vendored `close-bracket-config` contributes, so $…$ and
          // display-maths delimiters close the way they do in Overleaf.
          closeBrackets(),
          // The vendored completion sources are registered as language
          // data; without this extension nothing consumes them.
          autocompletion(),
          // Loads Overleaf's LaTeX grammar and turns on its linter. The
          // document name decides the language, so it has to end .tex.
          language("main.tex", emptyMetadata(), { syntaxValidation: true }),
          // A language alone colours nothing: CM6 needs a highlight style
          // bound to the tags the parser emits. Without this the source
          // rendered as undifferentiated black text.
          syntaxHighlighting(defaultHighlightStyle, { fallback: true }),
          EditorView.lineWrapping,
          keymap.of([
            ...closeBracketsKeymap,
            ...defaultKeymap,
            ...historyKeymap,
            ...foldKeymap,
            ...completionKeymap,
            ...lintKeymap,
          ]),
          themeRef.current.of(dark ? darkTheme : lightTheme),
          EditorView.updateListener.of((update) => {
            if (update.docChanged) {
              onChangeRef.current(update.state.doc.toString());
            }
          }),
        ],
      }),
    });
    viewRef.current = view;
    return () => {
      view.destroy();
      viewRef.current = null;
    };
    // built once: `value` below is reconciled, not re-created
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /**
   * Adopt a value that changed underneath us — the document finished
   * loading, or another device's copy arrived. Guarded on inequality, or
   * every keystroke would dispatch a full-document replacement and throw
   * the cursor to the end.
   */
  useEffect(() => {
    const view = viewRef.current;
    if (!view || view.state.doc.toString() === value) {
      return;
    }
    view.dispatch({
      changes: { from: 0, to: view.state.doc.length, insert: value },
    });
  }, [value]);

  useEffect(() => {
    viewRef.current?.dispatch({
      effects: themeRef.current.reconfigure(dark ? darkTheme : lightTheme),
    });
  }, [dark]);

  return <div className="gn-tex__cm" ref={hostRef} />;
};
