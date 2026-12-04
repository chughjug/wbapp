/** Stands in for Overleaf's `@/utils/debugging`. */

type DebugConsole = {
  debug(...data: any[]): void;
  log(...data: any[]): void;
  warn(...data: any[]): void;
  error(...data: any[]): void;
};

export const debugging = false;

/* eslint-disable no-console */
export const debugConsole: DebugConsole = {
  debug() {},
  log() {},
  warn: console.warn,
  error: console.error,
};
/* eslint-enable no-console */
