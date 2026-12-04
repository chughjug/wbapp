/**
 * Drawings inside a typeset document.
 *
 * This is what makes a `.tex` document and a whiteboard the same
 * document rather than two next to each other: a document's canvas can
 * hold figures, and the source can place them in the text.
 *
 * ## How a drawing becomes a figure
 *
 * By being inside a **named frame**. Excalidraw frames already exist,
 * already have names, already clip their contents, and already move and
 * resize as a unit — which is the whole of what a figure needs. Name a
 * frame `fig:flow` on the canvas and the source can write
 * `\gnfigure{flow}`.
 *
 * Inventing a figure element instead would have meant a second way to
 * group things on a canvas that already has one, and a migration for
 * drawings made before it existed.
 *
 * ## Why SVG
 *
 * Figures are typeset alongside text and printed. A raster would be
 * soft at print resolution and blurry under zoom, and the export path
 * here is the browser's own print pipeline, which handles inline SVG
 * natively. `exportScene` clips to the frame exactly when it is handed
 * one as `exportingFrame`, so a figure is the frame's contents and
 * nothing else — no surrounding canvas, no frame label.
 */

import { exportScene, THEME } from "@excalidraw/excalidraw";

import type {
  ExcalidrawElement,
  ExcalidrawFrameElement,
  NonDeletedExcalidrawElement,
} from "@excalidraw/element/types";

import { getScene } from "../library/store";

/** Frames whose name starts with this are addressable from the source. */
export const FIGURE_FRAME_PREFIX = "fig:";

export interface DocFigure {
  /** The part after `fig:` — what `\gnfigure{…}` refers to. */
  name: string;
  /** The frame's full name, as shown on the canvas. */
  frameName: string;
}

const isFrame = (
  element: ExcalidrawElement,
): element is ExcalidrawFrameElement => element.type === "frame";

/**
 * The figure name a frame declares, or `null` if it declares none.
 *
 * Trimmed because frame names are typed on a canvas, where a trailing
 * space is invisible and would otherwise make `\gnfigure{flow}` miss.
 */
export const figureNameOf = (frame: ExcalidrawFrameElement): string | null => {
  const name = frame.name?.trim();
  if (!name || !name.startsWith(FIGURE_FRAME_PREFIX)) {
    return null;
  }
  const label = name.slice(FIGURE_FRAME_PREFIX.length).trim();
  return label.length > 0 ? label : null;
};

/** Every figure the document's canvas offers, in canvas order. */
export const listDocFigures = async (docId: string): Promise<DocFigure[]> => {
  const scene = await getScene(docId);
  if (!scene) {
    return [];
  }
  const figures: DocFigure[] = [];
  for (const element of scene.elements) {
    if (element.isDeleted || !isFrame(element)) {
      continue;
    }
    const name = figureNameOf(element);
    if (name !== null && !figures.some((figure) => figure.name === name)) {
      figures.push({ name, frameName: element.name ?? "" });
    }
  }
  return figures;
};

/**
 * Render the named figures to SVG.
 *
 * Unknown names are simply absent from the result: the preview shows a
 * visible placeholder for those, which is more useful than failing the
 * whole render because one `\gnfigure` points at a frame that has been
 * renamed or deleted.
 *
 * Rendered light regardless of the app's theme. A figure is ink on a
 * page here and in the printed PDF; Excalidraw's dark theme inverts the
 * canvas for the screen, and inheriting that would put white strokes on
 * white paper.
 */
export const renderDocFigures = async (
  docId: string,
  names: readonly string[],
): Promise<Map<string, SVGSVGElement>> => {
  const rendered = new Map<string, SVGSVGElement>();
  if (names.length === 0) {
    return rendered;
  }

  const scene = await getScene(docId);
  if (!scene) {
    return rendered;
  }

  const live = scene.elements.filter(
    (element): element is NonDeletedExcalidrawElement => !element.isDeleted,
  );
  const wanted = new Set(names);

  for (const element of live) {
    if (!isFrame(element)) {
      continue;
    }
    const name = figureNameOf(element);
    if (name === null || !wanted.has(name) || rendered.has(name)) {
      continue;
    }

    try {
      const svg = await exportScene({
        type: "svg",
        data: {
          elements: live,
          appState: scene.appState as never,
          files: scene.files ?? undefined,
        },
        config: {
          exportingFrame: element,
          theme: THEME.LIGHT,
          canvasBackgroundColor: false,
        },
      });
      rendered.set(name, svg);
    } catch (error) {
      // One unrenderable figure must not take the preview down with it.
      // eslint-disable-next-line no-console
      console.error(
        `goodnotes/latex: could not render figure "${name}"`,
        error,
      );
    }
  }

  return rendered;
};
