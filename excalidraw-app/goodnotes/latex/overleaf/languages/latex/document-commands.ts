// @ts-nocheck — vendored from overleaf/overleaf (AGPL-3.0), unmodified
// apart from import rewrites. Written against Overleaf's tsconfig, not
// this repo's, and not ours to fix in place; see ../NOTICE.md. This
// suppresses errors *inside* this file only — exports are still typed,
// so our own code is checked against them at the boundary.
import { Command, enterNode } from '../../utils/tree-operations/commands'
import { makeProjectionStateField } from '../../utils/projection-state-field'

export const documentCommands = makeProjectionStateField<Command>(enterNode)
