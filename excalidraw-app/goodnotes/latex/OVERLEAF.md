# Using Overleaf for LaTeX

Decision: **talk to Overleaf's compile service over HTTP. Do not vendor
any Overleaf code.** This app stays MIT.

The brief was "switch the LaTeX to Overleaf". Surveying what that means
turned up a split that decides the whole design, so it is written down
here rather than rediscovered.

## Overleaf is two things, and only one of them is adoptable

| Half | Where | Verdict |
| --- | --- | --- |
| Editor — CodeMirror 6 + their own LR grammar | `services/web/frontend/js/features/source-editor` | **Rejected.** Vendoring it relicenses this app. |
| Typesetting — CLSI, a REST service running TeX Live | `services/clsi` | **Adopted**, as a separate service over HTTP. |

There is no client-side renderer anywhere in the Overleaf tree. Whatever
else happens, nothing from Overleaf can replace LaTeX.js in the browser.

## Why the editor half is rejected

The port is real work but tractable: the LaTeX language support is a
64-file island, reaching only ten imports that belong to their web app,
plus an 841-line `lezer-latex` grammar compiled by `@lezer/generator`.
It would buy a syntax tree, and with it structural folding, LaTeX-aware
autocomplete, an outline and their linter — none of which the current
`stex` stream parser can do, as `SourceEditor.tsx` already notes.

It is rejected on price, not difficulty. Overleaf is AGPL-3.0 and this
is an MIT Excalidraw fork. Vendoring the source makes the distributed
combined work AGPL, and because this app is delivered over a network,
AGPL §13 gives every user a source-offer right over **the whole of
wbapp** — the canvas, the sync layer, all of it, not just this folder.
That is not undone by deleting files later; it attaches to what was
released. Code folding is not worth that.

## Why the compile half is fine

Running an AGPL service and talking to it over HTTP is not the same act
as linking its code into your program. The obligation attaches to CLSI
and its own users: run it unmodified and the published upstream repo
satisfies it. wbapp exchanges JSON with a network service and stays MIT.
Keep it that way — the moment CLSI is patched, its source has to be
offered, and the moment Overleaf code is copied into this repo the whole
argument collapses.

(That is the standard reading of the boundary, not legal advice. If
wbapp is ever commercial, have someone confirm it.)

This also buys the thing actually wanted from Overleaf: genuine
pdfTeX/XeTeX/LuaTeX output. Full TeX Live, real packages, TikZ, BibTeX,
custom macros — none of which any browser-side approximation gives.

### Why not a wasm engine in the browser instead

Checked, because `engine.ts` implied an MIT escape hatch existed. It
does not. pdfTeX is GPL and the TeX Live packs are GPL-family, so every
working browser build is copyleft: SwiftLaTeX and TeXlyre-BusyTeX are
AGPL-3.0, and although Tectonic's core is MIT, the browser builds go
AGPL once they link MuPDF for preview. There is no permissive real TeX
for the browser. Correct the table in `engine.ts`, which is misleading.

Note the asymmetry that makes the server the better home anyway: GPL
triggers on *distribution*, and shipping a wasm engine to a browser is
distribution. Running TeX on a server and sending back a PDF is not.

## Shape of the implementation

**Keep LaTeX.js.** It is not a fallback to be apologised for — it is the
right tool for the keystroke-by-keystroke preview: instant, offline, and
this folder's siblings are all offline-first. Overleaf itself cannot do
that; its preview is a round trip.

So the two engines do different jobs, which is what the `LatexEngine`
seam in `engine.ts` was built for:

- **LaTeX.js** — live preview while typing. Default, offline, no setup.
- **CLSI** — an explicit "Compile PDF" producing the real artefact.

The engine seam already exists, so this is a registration plus a client;
the editor, storage and export paths do not change.

### CLSI client

`POST <endpoint>/project/<id>/compile`, body `{compile: {options:
{compiler: 'pdflatex'}, resources: [{path: 'main.tex', content}]}}`.
The response lists output files; fetch the PDF and show it in an
`<iframe>` — the browser's own viewer, which avoids taking a pdf.js
dependency. On failure, surface the `.log`.

Debounce hard and compile only on request. This is a round trip to a
container that runs a real TeX job, not a keystroke-time operation.

### Where CLSI runs

Endpoint from `VITE_APP_LATEX_COMPILE_URL`. Unset means no compile
button and LaTeX.js only, which must stay a first-class state — most
users will never configure one.

For local dev, add a `clsi` service to `docker-compose.yml`. Overleaf
supports this standalone; from their README:

```shell
docker build . -t overleaf/clsi -f services/clsi/Dockerfile
docker pull texlive/texlive
docker run --rm -p 127.0.0.1:3013:3013 \
  -e LISTEN_ADDRESS=0.0.0.0 -e SANDBOXED_COMPILES=true \
  -e TEXLIVE_IMAGE=texlive/texlive -e TEXLIVE_IMAGE_USER=root \
  -e SANDBOXED_COMPILES_HOST_DIR_COMPILES="$PWD/compiles" \
  -v "$PWD/compiles:/overleaf/services/clsi/compiles" \
  -v "$PWD/cache:/overleaf/services/clsi/cache" \
  -v /var/run/docker.sock:/var/run/docker.sock \
  overleaf/clsi
```

Two things to know before deploying it anywhere real: CLSI spawns
sibling containers through the mounted Docker socket, so it needs a
container host — not a serverless platform — and that socket mount is a
privileged thing to expose, so it wants network isolation and a
rate limit in front of it. On Linux the `compiles` directory has an
ownership quirk their README documents.

## What is not being done

- No Overleaf source is copied into this repo.
- The LICENSE does not change.
- `stex` stays. If a syntax tree is wanted later, that is a separate
  decision with the same AGPL price tag attached, priced above.

## Still to do

1. Register a `clsi` engine in `engine.ts` and correct its stale licence
   table (the MIT engines it lists do not exist as browser builds).
2. Write the CLSI client and the compile UI; keep `LatexPreview.tsx` as
   the live preview.
3. Add the `clsi` service to `docker-compose.yml` and document
   `VITE_APP_LATEX_COMPILE_URL`.
4. Fix the comment in `SourceEditor.tsx` that frames `stex` as a
   regrettable compromise — it is the deliberate choice, for a reason
   now recorded here.

Survey done against overleaf/overleaf at
`e039ad26c5bf5422eb57b89fc7e57c75055e631d` (2026-09-17).
