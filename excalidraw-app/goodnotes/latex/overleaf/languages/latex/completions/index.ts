// @ts-nocheck — vendored from overleaf/overleaf (AGPL-3.0), unmodified
// apart from import rewrites. Written against Overleaf's tsconfig, not
// this repo's, and not ours to fix in place; see ../NOTICE.md. This
// suppresses errors *inside* this file only — exports are still typed,
// so our own code is checked against them at the boundary.
import { buildIncludeCompletions } from './include'
import { buildLabelCompletions } from './labels'
import { buildPackageCompletions } from './packages'
import { buildSnippetCompletions } from './snippets'
import { buildEnvironmentCompletions } from './environments'
import { buildReferenceCompletions } from './references'
import { buildClassCompletions } from './classes'
import { Completions } from './types'
import { buildBibliographyStyleCompletions } from './bibliography-styles'
import { CompletionContext } from '@codemirror/autocomplete'

export const buildAllCompletions = (
  completions: Completions,
  context: CompletionContext
) => {
  buildSnippetCompletions(completions)
  buildEnvironmentCompletions(completions)
  buildClassCompletions(completions)
  buildBibliographyStyleCompletions(completions)
  buildIncludeCompletions(completions, context)
  buildReferenceCompletions(completions, context)
  buildLabelCompletions(completions, context)
  buildPackageCompletions(completions, context)

  return completions
}
