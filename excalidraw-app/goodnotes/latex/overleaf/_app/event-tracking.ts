/**
 * Stands in for Overleaf's `@/infrastructure/event-tracking`.
 *
 * This app sends no analytics from the editor, so these are sinks. Kept
 * as functions rather than deleting the call sites, so the vendored
 * files stay diffable against upstream.
 */
export const sendMB = (_key: string, _segmentation?: Record<string, any>) => {};

export const sendMBOnce = (
  _key: string,
  _segmentation?: Record<string, any>,
) => {};
