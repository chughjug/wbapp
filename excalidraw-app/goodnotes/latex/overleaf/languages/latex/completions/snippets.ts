// @ts-nocheck — vendored from overleaf/overleaf (AGPL-3.0), unmodified
// apart from import rewrites. Written against Overleaf's tsconfig, not
// this repo's, and not ours to fix in place; see ../NOTICE.md. This
// suppresses errors *inside* this file only — exports are still typed,
// so our own code is checked against them at the boundary.
import topHundredSnippets from './data/top-hundred-snippets'
import snippets from './data/snippets'
import { applySnippet, extendOverUnpairedClosingBrace } from './apply'
import { Completions } from './types'

/**
 * Completions based on bundled snippets
 */
export function buildSnippetCompletions(completions: Completions) {
  for (const item of topHundredSnippets) {
    completions.commands.push({
      type: item.meta,
      label: item.caption,
      boost: item.score,
      apply:
        item.snippet === item.caption ? undefined : applySnippet(item.snippet),
      extend: extendOverUnpairedClosingBrace,
    })
  }

  for (const item of snippets) {
    completions.commands.push({
      type: item.type,
      label: item.label,
      apply: applySnippet(item.snippet),
      extend: extendOverUnpairedClosingBrace,
    })
  }
}
