/**
 * Trimmed from Overleaf's `languages/latex/index.ts`.
 *
 * Two things are dropped from upstream's extension list: the figure
 * modal (`figureModal`, `figureModalPasteHandler`), which uploads
 * images into a project file tree this app does not have, and the
 * completion sources contributed through their build-time module macro,
 * which resolves to nothing outside Overleaf's own deployment.
 *
 * Everything else is upstream's, in upstream's order.
 */

import { LanguageSupport } from "@codemirror/language";
import type { CompletionSource } from "@codemirror/autocomplete";

import { latexIndentService } from "./latex-indent-service";
import { shortcuts } from "./shortcuts";
import { linting } from "./linting";
import { openAutocomplete } from "./open-autocomplete";
import { metadata } from "./metadata";
import {
  argumentCompletionSources,
  explicitCommandCompletionSource,
  inCommandCompletionSource,
  beginEnvironmentCompletionSource,
} from "./complete";
import { documentCommands } from "./document-commands";
import { documentOutline } from "./document-outline";
import { LaTeXLanguage } from "./latex-language";
import { documentEnvironments } from "./document-environments";

const completionSources: CompletionSource[] = [
  ...argumentCompletionSources,
  inCommandCompletionSource,
  explicitCommandCompletionSource,
  beginEnvironmentCompletionSource,
];

export const latex = () => {
  return new LanguageSupport(LaTeXLanguage, [
    shortcuts(),
    documentOutline,
    documentCommands,
    documentEnvironments,
    latexIndentService(),
    linting(),
    metadata(),
    openAutocomplete(),
    ...completionSources.map((completionSource) =>
      LaTeXLanguage.data.of({
        autocomplete: completionSource,
      }),
    ),
  ]);
};

export { LaTeXLanguage } from "./latex-language";
