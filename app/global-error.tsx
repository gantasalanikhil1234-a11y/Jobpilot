"use client";

import { useEffect, type ReactElement } from "react";
import "./globals.css";

type GlobalErrorProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function GlobalError({
  error,
  reset,
}: GlobalErrorProps): ReactElement {
  useEffect(() => {
    console.error("[app/global-error]", error);
  }, [error]);

  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        <main className="mx-auto flex min-h-full max-w-[1440px] flex-1 items-center justify-center px-8 py-8">
          <section className="w-full max-w-md rounded-xl border border-border bg-surface p-6 shadow-card">
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-accent">
              Something went wrong
            </p>
            <h1 className="mt-3 text-2xl font-semibold text-text-primary">
              JobPilot ran into a problem
            </h1>
            <p className="mt-2 text-sm leading-6 text-text-secondary">
              An unexpected error stopped the app from loading. Please try
              again.
            </p>
            <button
              type="button"
              onClick={reset}
              className="mt-6 rounded-md bg-accent px-4 py-2 text-sm font-medium text-accent-foreground transition-colors hover:bg-accent-dark focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
            >
              Try again
            </button>
          </section>
        </main>
      </body>
    </html>
  );
}
