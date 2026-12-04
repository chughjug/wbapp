// @ts-nocheck — vendored from overleaf/overleaf (AGPL-3.0), unmodified
// apart from import rewrites. Written against Overleaf's tsconfig, not
// this repo's, and not ours to fix in place; see ../NOTICE.md. This
// suppresses errors *inside* this file only — exports are still typed,
// so our own code is checked against them at the boundary.
import { CompletionContext, CompletionSection } from '@codemirror/autocomplete'
import importOverleafModules from '../../../_app/overleaf-modules'

type SectionGenerator = (
  context: CompletionContext,
  type: string
) => CompletionSection | string | undefined
const sectionTitleGenerators: Array<SectionGenerator> = importOverleafModules(
  'sectionTitleGenerators'
).map(
  (item: { import: { getSection: SectionGenerator } }) => item.import.getSection
)

export function maybeGetSectionForOption(
  context: CompletionContext,
  type: string
) {
  for (const generator of sectionTitleGenerators) {
    const section = generator(context, type)
    if (section !== undefined) {
      return section
    }
  }
  return undefined
}
