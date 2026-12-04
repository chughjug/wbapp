// @ts-nocheck — vendored from overleaf/overleaf (AGPL-3.0), unmodified
// apart from import rewrites. Written against Overleaf's tsconfig, not
// this repo's, and not ours to fix in place; see ../NOTICE.md. This
// suppresses errors *inside* this file only — exports are still typed,
// so our own code is checked against them at the boundary.
export class Range {
  from: number
  to: number

  constructor(from: number, to: number) {
    this.from = from
    this.to = to
  }

  contains(pos: number, allowBoundaries = true) {
    return allowBoundaries
      ? pos >= this.from && pos <= this.to
      : pos > this.from && pos < this.to
  }

  // Ranges that touch but don't overlap are not considered to intersect
  intersects(range: Range) {
    return this.contains(range.from, false) || this.contains(range.to, false)
  }

  touchesOrIntersects(range: Range) {
    return this.contains(range.from, true) || this.contains(range.to, true)
  }
}
