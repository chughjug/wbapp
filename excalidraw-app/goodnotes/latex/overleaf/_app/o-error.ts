/**
 * Stands in for `@overleaf/o-error` — an AGPL package we would otherwise
 * have to take as a dependency for one `throw`. Only `withInfo` is used
 * by the vendored code.
 */
export default class OError extends Error {
  info?: Record<string, any>;

  constructor(message: string, info?: Record<string, any>) {
    super(message);
    this.name = "OError";
    this.info = info;
  }

  withInfo(info: Record<string, any>): this {
    this.info = { ...this.info, ...info };
    return this;
  }
}
