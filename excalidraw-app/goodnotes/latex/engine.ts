/**
 * The seam a real LaTeX engine would plug into.
 *
 * This app ships `liteEngine` — LaTeX.js with Computer Modern and KaTeX —
 * because every real TeX engine costs either a licence this project
 * cannot take or a download it cannot justify:
 *
 * | Engine                     | Licence    | Download                         |
 * | -------------------------- | ---------- | -------------------------------- |
 * | SwiftLaTeX (pdfTeX/XeTeX)  | AGPL-3.0   | ~1.7 MB wasm, then ~27 MB of TeX |
 * | TeXlyre / busytex          | AGPL-3.0   | ~32 MB wasm + 90–400 MB packs    |
 * | Overleaf CLSI (self-hosted)| AGPL-3.0   | 4.5–8.5 GB image, a build farm   |
 * | Typst (not LaTeX)          | Apache-2.0 | ~28 MB (10.8 MB gzipped)         |
 *
 * There is no permissive real TeX for the browser. pdfTeX is GPL and the
 * TeX Live packs are GPL-family, so every working browser build is
 * copyleft — including Tectonic, whose core is MIT but whose browser
 * builds go AGPL once they link MuPDF for preview. `./OVERLEAF.md`
 * records that survey; an earlier version of this table listed an MIT
 * browser engine as a viable opt-in download, and no such thing exists.
 *
 * AGPL is the hard one: this is an MIT Excalidraw fork, and linking AGPL
 * code into a network-delivered app would force the whole combined work
 * open. That is the owner's decision to make, not something to slip into
 * a feature branch. Note the asymmetry that follows: GPL triggers on
 * distribution, so shipping a wasm engine to a browser is distribution,
 * while running TeX on a server and fetching back a PDF is not.
 *
 * So: the lite engine is the default and always works offline. Adding a
 * real one later means implementing `LatexEngine` and registering it —
 * nothing in the editor, the storage or the export path needs to change.
 */

export interface LatexEngine {
  id: string;
  label: string;
  /** Shown where the user chooses an engine, and in the preview's footer. */
  description: string;
  /** True when the engine renders a real PDF rather than HTML. */
  producesPdf: boolean;
  /** Bytes this engine downloads on first use. */
  downloadBytes: number;
}

/**
 * The built-in engine: LaTeX.js, with Computer Modern and KaTeX.
 *
 * Loaded with the LaTeX editor's own chunk and excluded from the service
 * worker's precache, so a student who only writes notebooks never
 * downloads a typesetter. The rendering itself lives in
 * `LatexPreview.tsx`; this record is what the UI names.
 */
export const liteEngine: LatexEngine = {
  id: "latexjs",
  label: "Built in",
  description:
    "LaTeX.js with Computer Modern and KaTeX — real article typography, offline. Not a TeX engine: no custom macros, TikZ, BibTeX or tables.",
  producesPdf: false,
  downloadBytes: 0,
};

const engines = new Map<string, LatexEngine>([[liteEngine.id, liteEngine]]);

/** Register an engine — the hook a downloadable wasm engine would use. */
export const registerEngine = (engine: LatexEngine): void => {
  engines.set(engine.id, engine);
};

export const getEngine = (id: string | null | undefined): LatexEngine =>
  (id && engines.get(id)) || liteEngine;

export const listEngines = (): LatexEngine[] => [...engines.values()];
