// @ts-nocheck — vendored from overleaf/overleaf (AGPL-3.0), unmodified
// apart from import rewrites. Written against Overleaf's tsconfig, not
// this repo's, and not ours to fix in place; see ../NOTICE.md. This
// suppresses errors *inside* this file only — exports are still typed,
// so our own code is checked against them at the boundary.
import { NodeProp } from '@lezer/common'

/**
 * A node prop that contains an array, each item of which is an array of parent node types that's
 * passed to [matchContext](https://lezer.codemirror.net/docs/ref/#common.SyntaxNodeRef.matchContext)
 * to test whether the node matches the given context. If so, the text in the node is excluded from spell checking.
 * An empty string is treated as a wildcard, so `[['']]` indicates that the node type should always be excluded.
 */
export const noSpellCheckProp = new NodeProp<string[][]>()
