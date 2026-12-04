# LaTeX on Overleaf

This folder's editor runs **Overleaf's own LaTeX language support**,
vendored into `./overleaf/`. Licensing consequences are in
`./NOTICE.md` and are not small — read that first.

## Overleaf is two things

| Half | Upstream | Status |
| --- | --- | --- |
| Editor — CodeMirror 6 + their LR grammar | `services/web/frontend/js/features/source-editor` | **Vendored.** |
| Typesetting — CLSI, a REST service running TeX Live | `services/clsi` | Not yet wired up. |

There is no client-side renderer anywhere in the Overleaf tree, so
nothing from Overleaf replaces LaTeX.js in the browser. The two halves
are independent and the editor half is done.

## The editor

`SourceEditor.tsx` builds a CodeMirror 6 view and calls `language()`
from `./overleaf/extensions/language`. That one call loads the grammar
asynchronously and then dispatches the effects that hand the extensions
their metadata and switch the linter on. Assembling the vendored
extensions by hand instead will typecheck and silently lint nothing.

What this replaced: `@codemirror/legacy-modes`' `stex`, a stream parser.
It coloured tokens but built no syntax tree, so there was nothing to
fold, complete against or lint. With the real grammar there is a tree,
and with it structural folding, LaTeX-aware autocomplete over commands,
environments, packages and classes, a `\section` outline, environment-
aware indentation, and Overleaf's linter.

### The grammar is generated

`lezer-latex/latex.grammar` is a grammar definition, not code. It
compiles to `latex.mjs` and `latex.terms.mjs`:

```bash
yarn --cwd excalidraw-app lezer-latex:generate
```

Both outputs are committed, so a clone builds without a codegen step.
Re-run it after touching the grammar. Upstream does not commit them.

### Metadata is empty, and that is load-bearing

Upstream fills a `Metadata` object from a server that has parsed the
whole project: every `\label`, the packages in use, the commands they
define, BibTeX keys, the file tree. Completions for `\ref`, `\cite` and
`\input` read it. This app has one document and no project, so
`overleafMetadata.ts` supplies an empty one — empty rather than absent,
because the completion sources index into those fields without
guarding. Only completions derived from the document itself fire.

### Keeping it re-syncable

`./overleaf/` is as close to byte-identical with upstream as it can be:
the modifications are twelve import rewrites plus three trimmed files,
all catalogued in `NOTICE.md`. Our stand-ins live in `overleaf/_app/`.
The directory is in `.eslintignore` and `.prettierignore` — it follows
Overleaf's conventions, not this repo's, and reformatting it would
destroy the diff against upstream. Keep new code out of it.

## Typesetting, when it is wanted

LaTeX.js still renders the preview, and should stay: it is instant and
offline, which is what the rest of this app is, and Overleaf's compile
is a round trip to a container running a real TeX job.

CLSI is the complement, not the replacement — an explicit "Compile PDF"
producing the real artefact with full TeX Live. The `LatexEngine` seam
in `engine.ts` exists for exactly this, and `pdfjs-dist` is already a
dependency.

Sketch, when someone picks it up:

- `POST <endpoint>/project/<id>/compile`, body `{compile: {options:
  {compiler: 'pdflatex'}, resources: [{path: 'main.tex', content}]}}`.
  The response lists output files; fetch the PDF, surface the `.log` on
  failure.
- Endpoint from `VITE_APP_LATEX_COMPILE_URL`. Unset must stay a
  first-class state — most users will never run a compile server.
- Debounce hard; compile only on request.
- A `clsi` service in `docker-compose.yml` for local dev. Overleaf
  supports running it standalone; their README has the invocation.
- It spawns sibling containers through a mounted Docker socket, so it
  needs a container host rather than anything serverless, and that
  socket mount wants isolation and a rate limit in front of it.

## Status

Done: the vendoring, the adapter layer, the grammar build script, the
editor rewired onto it, licence notices.

Not done, and **not yet verified**: this was written in a session whose
egress policy blocked both npm registries, so nothing here has been
installed, generated, typechecked or run. Before trusting any of it:

```bash
yarn install
yarn --cwd excalidraw-app lezer-latex:generate
yarn test:typecheck
yarn test:update
```

Expect the first typecheck to find things — the vendored code was
written against Overleaf's tsconfig, not this one.

Vendored from overleaf/overleaf at
`e039ad26c5bf5422eb57b89fc7e57c75055e631d` (2026-09-17).
