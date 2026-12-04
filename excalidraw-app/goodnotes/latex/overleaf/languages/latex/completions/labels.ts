// @ts-nocheck — vendored from overleaf/overleaf (AGPL-3.0), unmodified
// apart from import rewrites. Written against Overleaf's tsconfig, not
// this repo's, and not ours to fix in place; see ../NOTICE.md. This
// suppresses errors *inside* this file only — exports are still typed,
// so our own code is checked against them at the boundary.
import { extendRequiredParameter } from './apply'
import { Completions } from './types'
import { metadataState } from '../../../extensions/language'
import { CompletionContext } from '@codemirror/autocomplete'

/**
 * Labels parsed from docs in the project, for cross-referencing
 */
export function buildLabelCompletions(
  completions: Completions,
  context: CompletionContext
) {
  const metadata = context.state.field(metadataState, false)

  if (!metadata) {
    return
  }

  for (const label of metadata.labels) {
    completions.labels.push({
      type: 'label',
      label,
      extend: extendRequiredParameter,
    })
  }
}
