// @ts-nocheck — vendored from overleaf/overleaf (AGPL-3.0), unmodified
// apart from import rewrites. Written against Overleaf's tsconfig, not
// this repo's, and not ours to fix in place; see ../NOTICE.md. This
// suppresses errors *inside* this file only — exports are still typed,
// so our own code is checked against them at the boundary.
export { getNestingLevel, nestOutline } from './tree-operations/outline'

export type {
  FlatOutline,
  FlatOutlineItem,
  Outline,
} from './tree-operations/outline'

export { previousSiblingIs } from './tree-operations/common'

export {
  cursorIsAtBeginEnvironment,
  cursorIsAtEndEnvironment,
  getEnvironmentArguments,
} from './tree-operations/environments'

export {
  ancestorNodeOfType,
  ancestorOfNodeWithType,
  getBibkeyArgumentNode,
  descendantsOfNodeWithType,
  matchingAncestor,
} from './tree-operations/ancestors'

export {
  NormalTextSpan,
  getNormalTextSpansFromLine,
} from './tree-operations/text'

export {
  ifInType,
  isInEmptyArgumentNodeForAutocomplete,
} from './tree-operations/completions'

export { tokenNames, Tokens } from './tree-operations/tokens'

export {
  commentIsOpenFold,
  commentIsCloseFold,
  findClosingFoldComment,
  getFoldRange,
} from './tree-operations/comments'
