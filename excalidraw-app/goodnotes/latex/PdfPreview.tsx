/**
 * The real-TeX pane: a PDF compiled by CLSI.
 *
 * Deliberately manual. LaTeX.js recompiles on every keystroke because
 * it costs nothing; a CLSI compile runs a real TeX job in a container,
 * so it happens when asked and not before. The button is the feature.
 *
 * The PDF is shown by URL rather than fetched into a blob. CLSI is
 * cross-origin in any real deployment, and an iframe needs no CORS
 * where a fetch would — one less thing to misconfigure between this
 * app and a container someone stood up this afternoon.
 */

import React, { useCallback, useEffect, useRef, useState } from "react";

import { compileWithClsi } from "./clsi";

import type { CompileResult, Compiler } from "./clsi";

import "./PdfPreview.scss";

export interface PdfPreviewProps {
  docId: string;
  source: string;
  compiler?: Compiler;
}

type State =
  | { phase: "idle" }
  | { phase: "compiling" }
  | { phase: "done"; result: CompileResult };

export const PdfPreview: React.FC<PdfPreviewProps> = ({
  docId,
  source,
  compiler = "pdflatex",
}) => {
  const [state, setState] = useState<State>({ phase: "idle" });
  const [showLog, setShowLog] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  // A compile in flight when the pane goes away is a container still
  // working for nobody; drop it on the way out.
  useEffect(() => () => abortRef.current?.abort(), []);

  const compile = useCallback(() => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setState({ phase: "compiling" });
    void compileWithClsi({
      docId,
      source,
      compiler,
      signal: controller.signal,
    })
      .then((result) => {
        if (!controller.signal.aborted) {
          setState({ phase: "done", result });
          setShowLog(result.status === "failure");
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setState({
            phase: "done",
            result: {
              status: "failure",
              message: "The compile could not be started.",
              log: null,
              logUrl: null,
            },
          });
        }
      });
  }, [docId, source, compiler]);

  const result = state.phase === "done" ? state.result : null;

  return (
    <div className="gn-tex__pdf">
      <div className="gn-tex__pdfbar">
        <button
          type="button"
          className="gn-tex__compile"
          onClick={compile}
          disabled={state.phase === "compiling"}
        >
          {state.phase === "compiling" ? "Compiling…" : "Compile PDF"}
        </button>

        {result?.status === "success" && (
          <a href={result.pdfUrl} download="document.pdf">
            Download PDF
          </a>
        )}

        {(result?.log || result?.logUrl) && (
          <button
            type="button"
            className="gn-tex__logtoggle"
            aria-pressed={showLog}
            onClick={() => setShowLog((open) => !open)}
          >
            {showLog ? "Hide log" : "Show log"}
          </button>
        )}
      </div>

      {state.phase === "idle" && (
        <p className="gn-tex__note">
          Not compiled yet. This runs the document through real TeX on the
          compile server — packages, TikZ, BibTeX and all.
        </p>
      )}

      {result?.status === "failure" && (
        <p className="gn-tex__error" role="status">
          {result.message}
          {!result.log && result.logUrl && (
            <>
              {" "}
              <a href={result.logUrl} target="_blank" rel="noreferrer">
                Open the log
              </a>
              .
            </>
          )}
        </p>
      )}

      {showLog && result?.log && (
        <pre className="gn-tex__log">{result.log}</pre>
      )}

      {result?.status === "success" && (
        <iframe
          className="gn-tex__pdfframe"
          src={result.pdfUrl}
          title="Compiled PDF"
        />
      )}
    </div>
  );
};
