/**
 * Trimmed from Overleaf's `languages/index.ts`.
 *
 * Upstream registers latex, bibtex, markdown and python. This app has
 * one document type, so only latex is registered — the others would
 * pull in grammars and `@codemirror/lang-*` packages for file types
 * that cannot be opened here.
 *
 * `extensions/language.ts` looks a document's language up in this list
 * by file extension, which is why the list survives at all.
 */

import { LanguageDescription } from "@codemirror/language";

export const languages = [
  LanguageDescription.of({
    name: "latex",
    extensions: [
      "tex",
      "sty",
      "cls",
      "clo",
      "bbl",
      "pdf_tex",
      "pdf_t",
      "fd",
      "def",
      "pgf",
      "tikz",
      "bbx",
      "cbx",
      "dbx",
      "lbx",
      "lco",
      "ldf",
      "xmpdata",
      "Rnw",
      "rnw",
      "inc",
      "dtx",
      "hak",
      "eps_tex",
      "brf",
      "ins",
      "hva",
      "Rtex",
      "rtex",
      "pstex",
      "pstex_t",
      "gin",
      "fontspec",
      "pygstyle",
      "pygtex",
      "ps_tex",
      "ltx",
    ],
    load: () => import("./latex").then((m) => m.latex()),
  }),
];
