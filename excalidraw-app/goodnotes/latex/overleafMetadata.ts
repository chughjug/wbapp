/**
 * The project metadata Overleaf's editor extensions expect.
 *
 * Upstream this is filled from a server that has parsed the whole
 * project: every `\label` in every file, the packages actually loaded,
 * the commands those packages define, BibTeX keys, and the file tree.
 * Completions for `\ref`, `\cite`, `\input` and friends read it.
 *
 * This app has one document and no project, so the structure is empty
 * and only the completions sourced from the document itself — commands,
 * environments, and the built-in package and class lists — can fire.
 * Supplying an empty Metadata rather than skipping it matters: the
 * completion sources index into these fields without guarding.
 */

import type { Metadata } from "./overleaf/extensions/language";

export const emptyMetadata = (): Metadata => ({
  labels: new Set<string>(),
  packageNames: new Set<string>(),
  commands: [],
  referenceKeys: new Set<string>(),
  searchLocalReferences: async () => ({ hits: [] }),
  fileTreeData: {
    _id: "latex",
    name: "rootFolder",
    docs: [],
    folders: [],
    fileRefs: [],
  },
});
