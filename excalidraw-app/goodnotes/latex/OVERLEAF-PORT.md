# Porting the LaTeX feature onto Overleaf

Status: **planned, not started.** No code in this folder has changed yet.

The decision is to replace this folder's LaTeX implementation — the
`stex` stream parser in `SourceEditor.tsx` and the LaTeX.js renderer in
`LatexPreview.tsx` — with Overleaf's own code, from
<https://github.com/overleaf/overleaf>.

This note exists because the session that surveyed the work could not
build anything (see *Why this stalled*), and the survey is the expensive
part. Everything below was read off the Overleaf tree at commit
`e039ad26c5bf5422eb57b89fc7e57c75055e631d` (2026-09-17).

## The one thing to understand first

Overleaf is not a typesetter you can import. The repo splits cleanly in
two, and the halves have to be adopted by completely different means:

| Half | Where it lives in overleaf/overleaf | How it ports |
| --- | --- | --- |
| Editor | `services/web/frontend/js/features/source-editor` | Vendor the source. CodeMirror 6 + their own LR grammar. |
| Typesetting | `services/clsi` | Does **not** port. A Node service running a TeX Live Docker image; you talk to it over HTTP. |

There is no client-side renderer anywhere in the Overleaf tree. Nothing
in it can replace LaTeX.js in the browser. The preview becomes a compile
request to a server, and it shows nothing until that server exists.

## Half one: the editor

`services/web/frontend/js/features/source-editor` is 403 files and
3.5 MB in total, but the LaTeX language support is a much smaller island
inside it. Starting from these entry points:

```
languages/latex/latex-language.ts      languages/latex/document-commands.ts
languages/latex/complete.ts            languages/latex/document-environments.ts
languages/latex/close-bracket-config.ts  languages/latex/document-outline.ts
languages/latex/latex-indent-service.ts  languages/latex/open-autocomplete.ts
languages/latex/shortcuts.ts           languages/latex/linter/latex-linter.ts
languages/latex/snippets.ts            languages/latex/linting.ts
languages/latex/metadata.ts            utils/node-props.ts
```

the transitive closure over relative imports is **64 files**: all of
`languages/latex/**` (including `completions/**` and `linter/**`), most
of `utils/tree-operations/**`, `utils/tree-query.ts`,
`utils/projection-state-field.ts`, `commands/ranges.ts`, and four
`extensions/` modules (`annotations`, `linting`, `context-menu`,
`language`).

Plus the grammar itself, which is not in that count:

- `lezer-latex/latex.grammar` — 841 lines
- `lezer-latex/tokens.mjs` — 755 lines of hand-written tokenizers

These compile to `latex.mjs` and `latex.terms.mjs` via
`@lezer/generator`'s `buildParserFile`. Overleaf does this at build time
with `services/web/scripts/lezer-latex/generate.mjs` (a ~30 line script,
worth copying almost verbatim) wired to a `lezer-latex:generate` package
script. The generated files are **not** committed in their repo; decide
whether to commit ours or generate in `prebuild`.

### What has to be adapted

The closure reaches exactly ten things that belong to the Overleaf web
app and must be stubbed or cut. This is the whole adapter surface:

| Import | What to do |
| --- | --- |
| `@/features/ide-react/context/metadata-context` | Stub. Feeds package/command metadata for completions; a static default is fine. |
| `@/features/ide-react/context/outline-context` | Stub, or wire to our own outline UI. |
| `@/features/ide-react/references/types` | Type-only. Copy the type. |
| `@/infrastructure/event-tracking` | Cut — analytics. |
| `@/utils/debugging` | Replace with `() => false`. |
| `@/shared/utils/os` | Trivial; reimplement. |
| `@overleaf/o-error` | Replace with `Error`. |
| `../../types/folder`, `../../types/annotation` | Type-only. Copy. |
| `macros/import-overleaf-module.macro` | A Babel macro for their closed-source modules. Replace with `() => []`. |
| `extensions/figure-modal` | Cut. Image upload into a project we do not have. |

`react-i18next` appears throughout the wider source-editor but **not**
in this closure — the language island is i18n-free.

### What it buys

`stex` is a stream parser: colouring, no syntax tree. `SourceEditor.tsx`
already says so. With the real grammar we get a tree, and therefore
structural folding, LaTeX-aware autocomplete over commands, environments,
packages, classes, labels and refs, `\section` outline, indentation that
understands environments, and Overleaf's own linter.

### Dependencies to add

Pinned as Overleaf pins them, except where this repo already has a
newer pin that should win (`@codemirror/*` must resolve to exactly one
copy of `@codemirror/state` — two is the classic CM6 runtime failure,
already noted in `SourceEditor.tsx`):

```
@codemirror/autocomplete  6.18.4
@codemirror/lint          6.9.2
@lezer/common             1.5.0
@lezer/highlight          1.2.3
@lezer/lr                 1.4.7
@lezer/generator          1.8.0   (devDependency — build only)
```

`@codemirror/legacy-modes` and `latex.js` come out.

## Half two: typesetting

Unresolved, and it needs an answer before the preview can be written:
**where does the compile server live?** The options are a `clsi` service
added to `docker-compose.yml` for local dev, a self-hosted Overleaf
instance at a URL, or a hosted one. The question was asked twice and is
still open.

Once there is an endpoint, `LatexPreview.tsx` becomes: POST the document
to CLSI's compile API, render the returned PDF, and surface the TeX log
on failure. Rendering the PDF through an `<iframe>` and the browser's own
viewer avoids taking a pdf.js dependency — worth trying before adding one.

Note what this costs, because it is the real trade in this whole change:
LaTeX.js renders offline and instantly on every keystroke. A CLSI round
trip does neither. This folder's sibling features are offline-first, so
the preview needs a debounce and an explicit "no compile server" state.

## Licensing — read before writing any code

**Overleaf is AGPL-3.0. This repo is MIT (an Excalidraw fork).**

Vendoring Overleaf source makes the distributed combined work AGPL-3.0.
Because wbapp is delivered over a network, AGPL §13 gives every user a
right to the source of the whole application — not just this folder.

This reverses a documented earlier decision. `engine.ts` rejected every
real engine on AGPL grounds, and `SourceEditor.tsx` settled for the
`stex` stream parser specifically because `codemirror-lang-latex`
relicensed to AGPL-3.0 at 0.5.0 (its grammar derives from Overleaf's).
Those comments are now wrong and must be rewritten, not left to rot.

Required alongside the port: change the repo LICENSE, keep Overleaf's
copyright headers on every vendored file, and add a NOTICE recording the
upstream commit and what was modified.

## Why this stalled

The session that wrote this note could not install anything. Both npm
registries were refused by the egress proxy:

```
registry.npmjs.org   → CONNECT tunnel failed, 403
registry.yarnpkg.com → CONNECT tunnel failed, 403
```

`node_modules` was absent, so the new dependencies could not be added,
the grammar could not be compiled, and neither `yarn test:typecheck` nor
`yarn test:update` could run — the checks CLAUDE.md requires before a
commit. The environment's own network policy read as unrestricted, so
this was the session's egress policy, not a repo or environment setting.

Do this port in a session that can reach npm. The grammar has to compile
and the editor has to be seen highlighting and folding a real `.tex`
file; none of it is verifiable otherwise.

## Order of work

1. Confirm the licence change. Nothing else matters if that is a no.
2. Vendor `lezer-latex/`, wire `@lezer/generator`, compile the grammar,
   and prove the parser loads.
3. Vendor the 64 files, write the ten adapters, typecheck.
4. Swap `SourceEditor.tsx` from `stex` to Overleaf's `latex()`
   `LanguageSupport`. Verify highlighting, folding, autocomplete.
5. Settle the CLSI endpoint, then rewrite `LatexPreview.tsx` and drop
   `latex.js`.
6. Rewrite the stale licence commentary in `engine.ts` and
   `SourceEditor.tsx`; update LICENSE and NOTICE.
