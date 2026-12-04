# Third-party notice — vendored Overleaf source

`./overleaf/` is **not our code**. It is copied from
[overleaf/overleaf](https://github.com/overleaf/overleaf) at commit
`e039ad26c5bf5422eb57b89fc7e57c75055e631d` (2026-09-17), which is
licensed under the **GNU Affero General Public License, version 3**.

Copyright © Overleaf (Digital Science UK Ltd) and contributors.

## What this means for this repository

AGPL-3.0 is a copyleft licence, and §13 extends it to software made
available over a network. wbapp is served to users over a network and
now contains AGPL code, so the combined work is AGPL-3.0: anyone who
uses the deployed app is entitled to the corresponding source of the
whole application.

The repository LICENSE has been changed to AGPL-3.0 to reflect this.
The Excalidraw code this project forked remains MIT-licensed and its
notice is retained there; MIT permits the combination.

**This was the owner's decision, taken with the consequence stated.**
Recording that explicitly because the opposite conclusion is still in
this repository's history: the design note at `3af18f5` recommended
against vendoring and argued for keeping wbapp MIT and talking to
CLSI over HTTP instead. That recommendation was put to the owner
together with the §13 consequence above — including that it reaches
the whole application, not this folder, and that deleting the files
later does not withdraw a release already made under it — and the
owner chose to vendor anyway. Anyone reading the reversal should know
it was made deliberately and by the person entitled to make it, not
inherited from a plan or assumed by an agent.

If this is not wanted, the fix is to remove `./overleaf/`, revert the
LICENSE, and put `SourceEditor.tsx` back on `@codemirror/legacy-modes`'
`stex` — but only before a release goes out under AGPL, because the
licence attaches to what was distributed and deleting files afterwards
does not withdraw it.

## What was taken

The LaTeX language support for their CodeMirror 6 editor — 60 source
files plus the grammar, out of the 403 in
`services/web/frontend/js/features/source-editor`:

| Path                          | Upstream path                        |
| ----------------------------- | ------------------------------------ |
| `overleaf/lezer-latex/`       | `…/source-editor/lezer-latex/`       |
| `overleaf/languages/latex/`   | `…/source-editor/languages/latex/`   |
| `overleaf/utils/`             | `…/source-editor/utils/`             |
| `overleaf/extensions/`        | `…/source-editor/extensions/`        |
| `overleaf/commands/ranges.ts` | `…/source-editor/commands/ranges.ts` |

None of Overleaf's server code is included. Nothing from
`services/clsi` is vendored.

## What was modified

Kept deliberately small, so re-syncing against upstream stays a copy
plus an import rewrite.

1. **Import rewrites only**, in 12 files. Ten imports that reach into
   the Overleaf web app now point at `overleaf/_app/`, which is our
   code (see `overleaf/_app/README.md`): their React contexts, the
   analytics sink, `@overleaf/o-error`, their build-time module macro,
   and a handful of shared types copied verbatim.
2. **`overleaf/extensions/figure-modal.ts`** — reduced to the
   `FigureData` class. Upstream this module is an image-upload dialog
   against a project file tree that does not exist here; `FigureData`
   is the one export the vendored code needs, and it is unchanged.
3. **`overleaf/languages/index.ts`** — latex only. Upstream also
   registers bibtex, markdown and python.
4. **`overleaf/languages/latex/index.ts`** — upstream's extension list
   without the figure modal and without the completion sources that
   come from their closed-source module macro.

The generated parser (`lezer-latex/latex.mjs`, `latex.terms.mjs`) is
built from upstream's grammar by `scripts/lezer-latex-generate.mjs`,
adapted from their `scripts/lezer-latex/generate.mjs`. Upstream does
not commit those outputs; we do.

Obtaining the corresponding source for the vendored portion: it is in
this repository, and upstream is at the commit named above.
