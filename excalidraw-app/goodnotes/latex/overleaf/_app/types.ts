/**
 * Types the vendored Overleaf code imports from their `types/` directory
 * and React contexts. Copied verbatim so the vendored files typecheck
 * unchanged; see ./README.md.
 */

/** overleaf: types/doc.ts */
export type Doc = {
  _id: string;
  name: string;
};

/** overleaf: types/file-ref.ts */
export type FileRef = {
  _id: string;
  name: string;
  created?: string;
  linkedFileData?: any;
  hash: string;
};

/** overleaf: types/folder.ts */
export type Folder = {
  _id: string;
  name: string;
  docs: Doc[];
  folders: Folder[];
  fileRefs: FileRef[];
};

/** overleaf: types/annotation.ts */
export type Annotation = {
  row: number;
  type: "info" | "warning" | "error";
  text: string;
  source?: string;
  ruleId?: string;
  id: string;
  entryIndex: number;
  firstOnLine?: boolean;
  command?: string;
};

/** overleaf: features/ide-react/context/metadata-context.tsx */
export type Command = {
  caption: string;
  snippet: string;
  meta: string;
  score: number;
};

/** overleaf: features/ide-react/context/outline-context.tsx */
export type PartialFlatOutline = {
  level: number;
  title: string;
  line: number;
}[];

/** overleaf: features/ide-react/references/types.ts */
export type Bib2JsonEntry = {
  EntryKey: string;
  Fields: {
    author: string;
    date: string;
    journal: string;
    title: string;
    year: string;
  } & Record<string, string>;
};

export type AdvancedReferenceSearchResult = {
  hits: {
    _source: Bib2JsonEntry;
  }[];
};
