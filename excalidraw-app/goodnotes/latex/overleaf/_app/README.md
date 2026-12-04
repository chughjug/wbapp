# Adapter layer

Everything in this directory is **ours**, not Overleaf's. It stands in
for the ten things the vendored code imports from the Overleaf web app
that do not exist here: their React contexts, their analytics, their
build-time module macro, and a handful of shared types.

Keeping the stubs here rather than editing the vendored files means a
future re-sync against upstream is a copy plus an import rewrite, and
the diff against Overleaf stays readable. See ../OVERLEAF.md.
