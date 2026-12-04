// @ts-nocheck — vendored from overleaf/overleaf (AGPL-3.0), unmodified
// apart from import rewrites. Written against Overleaf's tsconfig, not
// this repo's, and not ours to fix in place; see ../NOTICE.md. This
// suppresses errors *inside* this file only — exports are still typed,
// so our own code is checked against them at the boundary.
import { Completions } from './types'
import { extendRequiredParameter } from './apply'
import { bibliographyStyles } from './data/bibliography-styles'

const values = Object.values(bibliographyStyles).flat()

export function buildBibliographyStyleCompletions(completions: Completions) {
  // TODO: find bibliography package from context and use only relevant styles

  for (const item of values) {
    completions.bibliographyStyles.push({
      type: 'bib',
      label: item,
      extend: extendRequiredParameter,
    })
  }
}
