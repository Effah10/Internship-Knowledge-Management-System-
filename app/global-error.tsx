"use client";

import { useEffect } from "react";

type GlobalErrorProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

const CHUNK_RELOAD_KEY = "ikms-chunk-reload-attempted";

function isChunkLoadError(error: Error) {
  const message = (error?.message ?? "").toLowerCase();
  const stack = (error?.stack ?? "").toLowerCase();

  return (
    message.includes("chunkloaderror") ||
    message.includes("loading chunk") ||
    stack.includes("chunkloaderror")
  );
}

export default function GlobalError({ error, reset }: GlobalErrorProps) {
  useEffect(() => {
    if (!isChunkLoadError(error)) {
      return;
    }

    try {
      const alreadyRetried =
        window.sessionStorage.getItem(CHUNK_RELOAD_KEY) === "1";

      if (!alreadyRetried) {
        window.sessionStorage.setItem(CHUNK_RELOAD_KEY, "1");
        window.location.reload();
        return;
      }
    } catch {
      // Ignore sessionStorage access issues and fall through to manual actions.
    }
  }, [error]);

  function handleReload() {
    try {
      window.sessionStorage.removeItem(CHUNK_RELOAD_KEY);
    } catch {
      // no-op
    }
    window.location.reload();
  }

  const chunkError = isChunkLoadError(error);

  return (
    <html>
      <body>
        <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
          <div className="w-full max-w-xl rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
            <h2 className="text-xl font-bold text-slate-900">
              {chunkError ? "App assets changed. Refresh required." : "Something went wrong"}
            </h2>
            <p className="mt-3 text-sm text-slate-600">
              {chunkError
                ? "A new bundle was generated while this tab was open. Refresh to load the latest code."
                : "An unexpected error occurred. Please try again."}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={handleReload}
                className="rounded-lg bg-portal-green px-4 py-2 text-sm font-semibold text-white"
              >
                Refresh page
              </button>
              <button
                type="button"
                onClick={reset}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700"
              >
                Try again
              </button>
            </div>
          </div>
        </main>
      </body>
    </html>
  );
}

