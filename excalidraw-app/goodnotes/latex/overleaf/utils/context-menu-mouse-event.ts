// @ts-nocheck — vendored from overleaf/overleaf (AGPL-3.0), unmodified
// apart from import rewrites. Written against Overleaf's tsconfig, not
// this repo's, and not ours to fix in place; see ../NOTICE.md. This
// suppresses errors *inside* this file only — exports are still typed,
// so our own code is checked against them at the boundary.
import { isMac } from '../_app/os'

export function isContextMenuMouseEvent(event: MouseEvent): boolean {
  return event.button === 2 || (isMac && event.button === 0 && event.ctrlKey)
}
