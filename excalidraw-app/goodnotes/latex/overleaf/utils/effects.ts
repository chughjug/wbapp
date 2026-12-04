// @ts-nocheck — vendored from overleaf/overleaf (AGPL-3.0), unmodified
// apart from import rewrites. Written against Overleaf's tsconfig, not
// this repo's, and not ours to fix in place; see ../NOTICE.md. This
// suppresses errors *inside* this file only — exports are still typed,
// so our own code is checked against them at the boundary.
import { StateEffectType, Transaction } from '@codemirror/state'
import { ViewUpdate } from '@codemirror/view'

export const hasEffect =
  <T>(effectType: StateEffectType<T>) =>
  (tr: Transaction) =>
    tr.effects.some(effect => effect.is(effectType))

export const updateHasEffect =
  <T>(effectType: StateEffectType<T>) =>
  (update: ViewUpdate) =>
    update.transactions.some(tr =>
      tr.effects.some(effect => effect.is(effectType))
    )
