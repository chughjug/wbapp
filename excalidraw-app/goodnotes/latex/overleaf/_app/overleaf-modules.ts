/**
 * Stands in for Overleaf's `macros/import-overleaf-module.macro`.
 *
 * Upstream this is a Babel macro that inlines their closed-source
 * modules at build time. There are none here, so every lookup is empty
 * — which is also what upstream produces in the Community Edition.
 */
const importOverleafModules = (_name: string): any[] => [];

export default importOverleafModules;
