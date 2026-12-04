/**
 * Stands in for Overleaf's `@/shared/utils/os`.
 *
 * Upstream reads the deprecated `navigator.platform`. `userAgent` is
 * the surviving signal, and this only picks a modifier-key label.
 */
export const isMac =
  typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.userAgent);
