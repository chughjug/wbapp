// @ts-nocheck — vendored from overleaf/overleaf (AGPL-3.0), unmodified
// apart from import rewrites. Written against Overleaf's tsconfig, not
// this repo's, and not ours to fix in place; see ../NOTICE.md. This
// suppresses errors *inside* this file only — exports are still typed,
// so our own code is checked against them at the boundary.
export const bibliographyStyles: Record<string, string[]> = {
  // https://www.overleaf.com/learn/latex/Bibtex_bibliography_styles
  bibtex: [
    'abbrv',
    'acm',
    'alpha',
    'apalike',
    'ieeetr',
    'plain',
    'siam',
    'unsrt',
  ],
  // https://www.overleaf.com/learn/latex/Natbib_bibliography_styles
  natbib: ['dinat', 'plainnat', 'abbrvnat', 'unsrtnat', 'rusnat', 'ksfh_nat'],
  // https://www.overleaf.com/learn/latex/Biblatex_bibliography_styles
  biblatex: [
    'numeric',
    'alphabetic',
    'authoryear',
    'authortitle',
    'verbose',
    'reading',
    'draft',
    'authoryear-icomp',
    'apa',
    'bwl-FU',
    'chem-acs',
    'chem-angew',
    'chem-biochem',
    'chem-rsc',
    'ieee',
    'mla',
    'musuos',
    'nature',
    'nejm',
    'phys',
    'science',
    'geschichtsfrkl',
    'oscola',
  ],
  // https://ctan.org/tex-archive/macros/latex/contrib/biblatex-contrib
  'biblatex-contrib': [
    // TODO
  ],
}
