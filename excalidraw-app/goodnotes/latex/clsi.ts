/**
 * Compiling with real TeX, through Overleaf's CLSI.
 *
 * LaTeX.js renders the live preview: instantly, offline, on every
 * keystroke. It is not TeX, and it never will be — no custom macros,
 * no TikZ, no BibTeX, no packages. CLSI is the other half of that
 * trade: a real TeX Live installation behind an HTTP API, which costs
 * a round trip and a server but produces the actual document.
 *
 * So this is not a replacement for the preview. It is the "compile"
 * half of the Overleaf model, and the editor offers both.
 *
 * ## No server, no problem
 *
 * The endpoint comes from `VITE_APP_LATEX_COMPILE_URL` and is usually
 * unset — most people running this app will never stand up a TeX
 * container. `isCompileConfigured()` is how the UI knows not to offer
 * a button that cannot work, rather than offering one that always
 * fails.
 *
 * ## Why the service is spoken to, not vendored
 *
 * CLSI spawns sibling containers through a mounted Docker socket; it
 * is a server, and nothing about it can run in a browser. Talking to
 * it over HTTP also keeps it at arm's length: see ./NOTICE.md.
 *
 * ## Deployment notes that will bite otherwise
 *
 * - The compile POST is cross-origin in any real setup, so CLSI needs
 *   CORS for this app's origin. The PDF itself is shown by URL in an
 *   iframe, which needs no CORS; the log is fetched, and degrades to a
 *   link when that is refused.
 * - CLSI persists files per project id between requests, so the doc id
 *   is used as the project id and a recompile is incremental.
 * - That Docker socket makes CLSI privileged. Put it behind
 *   authentication and a rate limit before exposing it.
 */

/** Where CLSI lives, or `null` when no compile server is configured. */
export const compileEndpoint = (): string | null => {
  const raw = import.meta.env.VITE_APP_LATEX_COMPILE_URL;
  if (typeof raw !== "string") {
    return null;
  }
  const trimmed = raw.trim().replace(/\/+$/, "");
  return trimmed.length > 0 ? trimmed : null;
};

export const isCompileConfigured = (): boolean => compileEndpoint() !== null;

/** TeX engines CLSI will run. */
export type Compiler = "pdflatex" | "xelatex" | "lualatex" | "latex";

export interface CompileRequest {
  docId: string;
  source: string;
  compiler?: Compiler;
  /** Seconds before CLSI kills the run. Its own default is 60. */
  timeout?: number;
  signal?: AbortSignal;
}

export type CompileResult =
  | {
      status: "success";
      /** Absolute URL of the PDF, for an iframe. */
      pdfUrl: string;
      /** The TeX log, when it could be read. */
      log: string | null;
      logUrl: string | null;
    }
  | {
      status: "failure";
      /** Why, in a sentence a writer can act on. */
      message: string;
      log: string | null;
      logUrl: string | null;
    };

interface ClsiOutputFile {
  type?: string;
  path?: string;
  url?: string;
}

/**
 * CLSI returns output URLs that may be absolute (pointing at its own
 * host) or rooted paths. Resolve against the endpoint so both work.
 */
const resolveOutputUrl = (endpoint: string, url: string): string => {
  try {
    return new URL(url, `${endpoint}/`).toString();
  } catch {
    return url;
  }
};

/**
 * A CLSI project id. The doc id is a uuid in practice, but it reaches
 * a filesystem path on the server, so anything outside this alphabet
 * is replaced rather than trusted.
 */
const projectId = (docId: string): string =>
  docId.replace(/[^A-Za-z0-9._-]/g, "-").slice(0, 120) || "document";

export const compileWithClsi = async ({
  docId,
  source,
  compiler = "pdflatex",
  timeout = 60,
  signal,
}: CompileRequest): Promise<CompileResult> => {
  const endpoint = compileEndpoint();
  if (!endpoint) {
    return {
      status: "failure",
      message:
        "No compile server is configured. Set VITE_APP_LATEX_COMPILE_URL to a CLSI endpoint.",
      log: null,
      logUrl: null,
    };
  }

  let payload: Response;
  try {
    payload = await fetch(
      `${endpoint}/project/${encodeURIComponent(projectId(docId))}/compile`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal,
        body: JSON.stringify({
          compile: {
            options: { compiler, timeout },
            rootResourcePath: "main.tex",
            resources: [{ path: "main.tex", content: source }],
          },
        }),
      },
    );
  } catch {
    // Network, DNS, CORS preflight — indistinguishable from here, and
    // all of them mean the same thing to the person writing.
    return {
      status: "failure",
      message:
        "Could not reach the compile server. It may be offline, or refusing requests from this origin.",
      log: null,
      logUrl: null,
    };
  }

  if (!payload.ok) {
    return {
      status: "failure",
      message: `The compile server answered ${payload.status}.`,
      log: null,
      logUrl: null,
    };
  }

  const body = (await payload.json()) as {
    compile?: { status?: string; outputFiles?: ClsiOutputFile[] };
  };

  const files = body.compile?.outputFiles ?? [];
  const pick = (type: string, suffix: string) =>
    files.find(
      (file) => file.type === type || file.path?.endsWith(suffix),
    )?.url;

  const pdf = pick("pdf", ".pdf");
  const logHref = pick("log", ".log");
  const logUrl = logHref ? resolveOutputUrl(endpoint, logHref) : null;

  // Best effort: the log is the only thing that explains a failure, but
  // reading it is cross-origin and may be refused. The URL is returned
  // either way so the UI can link to what it could not inline.
  let log: string | null = null;
  if (logUrl) {
    try {
      const response = await fetch(logUrl, { signal });
      if (response.ok) {
        log = await response.text();
      }
    } catch {
      log = null;
    }
  }

  if (body.compile?.status === "success" && pdf) {
    return {
      status: "success",
      pdfUrl: resolveOutputUrl(endpoint, pdf),
      log,
      logUrl,
    };
  }

  return {
    status: "failure",
    message:
      body.compile?.status === "failure" || !pdf
        ? "LaTeX did not produce a PDF. The log says why."
        : `The compile server reported "${body.compile?.status}".`,
    log,
    logUrl,
  };
};
