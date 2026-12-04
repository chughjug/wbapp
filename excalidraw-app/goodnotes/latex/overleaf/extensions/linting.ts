// @ts-nocheck — vendored from overleaf/overleaf (AGPL-3.0), unmodified
// apart from import rewrites. Written against Overleaf's tsconfig, not
// this repo's, and not ours to fix in place; see ../NOTICE.md. This
// suppresses errors *inside* this file only — exports are still typed,
// so our own code is checked against them at the boundary.
import { Compartment, EditorState } from '@codemirror/state'
import { setSyntaxValidationEffect } from './language'
import { linter } from '@codemirror/lint'

export const createLinter: typeof linter = (lintSource, config) => {
  const linterConfig = new Compartment()

  return [
    linterConfig.of([]),

    // enable/disable the linter to match the syntaxValidation setting
    EditorState.transactionExtender.of(tr => {
      for (const effect of tr.effects) {
        if (effect.is(setSyntaxValidationEffect)) {
          return {
            effects: linterConfig.reconfigure(
              effect.value ? linter(lintSource, config) : []
            ),
          }
        }
      }

      return null
    }),
  ]
}
