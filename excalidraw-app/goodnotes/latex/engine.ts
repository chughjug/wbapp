/**
 * The seam a real LaTeX engine plugs into.
 *
 * The default is `liteEngine` — LaTeX.js, which renders in the browser,
 * offline, on every keystroke. It is not a TeX engine: no custom
 * macros, TikZ, BibTeX or tables.
 *
 * A real one means one of these, and the choice is narrower than it
 * looks because pdfTeX is GPL and the TeX Live packages are GPL-family,
 * so every working engine carries copyleft:
 *
 * | Engine                    | Licence    | Runs    | Cost                  |
 * | ------------------------- | ---------- | ------- | --------------------- |
 * | SwiftLaTeX (pdfTeX/XeTeX) | AGPL-3.0   | browser | ~1.7 MB wasm + ~27 MB |
 * | TeXlyre / busytex         | AGPL-3.0   | browser | ~32 MB wasm + packs   |
 * | Tectonic (wasm builds)    | AGPL-3.0   | browser | ~20–30 MB             |
 * | Overleaf CLSI             | AGPL-3.0   | server  | TeX Live container    |
 * | Typst (not LaTeX)         | Apache-2.0 | browser | ~28 MB                |
 *
 * An earlier version of this table claimed an MIT browser engine was
 * available. That was wrong, and it is worth not repeating: Tectonic's
 * *core* is MIT, but the browser builds go AGPL once they link a PDF
 * previewer, and no permissive browser build of real TeX exists.
 *
 * The licence is no longer a constraint here — this app vendors
 * Overleaf's editor and is AGPL-3.0 itself (see ./NOTICE.md). What
 * still decides the choice is where the engine runs. A browser engine
 * keeps the app offline-first but downloads tens of megabytes and
 * fetches packages from a TeX Live endpoint at compile time, which is a
 * dependency an offline-first notes app should not acquire by accident
 * — SwiftLaTeX's public endpoint is already dead. A server engine
 * costs a round trip and cannot work offline, but gives full TeX Live.
 *
 * Adding either means implementing `LatexEngine` and registering it;
 * nothing in the editor, the storage or the export path changes.
 */

import { isCompileConfigured } from "./clsi";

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

/**
 * Real TeX, over HTTP, when a compile server is configured.
 *
 * Registered only when `VITE_APP_LATEX_COMPILE_URL` is set, so the
 * engine picker shows a single option — and no picker at all — for
 * everyone who has not stood a TeX container up. Offering an engine
 * that cannot work is worse than not offering one.
 */
export const clsiEngine: LatexEngine = {
  id: "clsi",
  label: "Real TeX",
  description:
    "pdfTeX with full TeX Live, compiled by Overleaf's CLSI. Everything LaTeX does — packages, TikZ, BibTeX, custom macros — but it needs the compile server and will not work offline.",
  producesPdf: true,
  downloadBytes: 0,
};

const engines = new Map<string, LatexEngine>([[liteEngine.id, liteEngine]]);

if (isCompileConfigured()) {
  engines.set(clsiEngine.id, clsiEngine);
}

/** Register an engine — the hook a downloadable wasm engine would use. */
export const registerEngine = (engine: LatexEngine): void => {
  engines.set(engine.id, engine);
};

export const getEngine = (id: string | null | undefined): LatexEngine =>
  (id && engines.get(id)) || liteEngine;

export const listEngines = (): LatexEngine[] => [...engines.values()];
