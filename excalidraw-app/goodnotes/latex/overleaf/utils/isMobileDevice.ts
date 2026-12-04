// @ts-nocheck — vendored from overleaf/overleaf (AGPL-3.0), unmodified
// apart from import rewrites. Written against Overleaf's tsconfig, not
// this repo's, and not ours to fix in place; see ../NOTICE.md. This
// suppresses errors *inside* this file only — exports are still typed,
// so our own code is checked against them at the boundary.
import browser from '../extensions/browser'

export function isMobileDevice(): boolean {
  const ua = typeof navigator !== 'undefined' ? navigator.userAgent : ''
  const isMobileUserAgent = /Android|iPhone|iPad|Mobile/i.test(ua)

  // Input-capability fallback.
  const isTouchOnlyInput =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(pointer: coarse)').matches &&
    window.matchMedia('(hover: none)').matches

  return browser.ios || browser.android || isMobileUserAgent || isTouchOnlyInput
}
