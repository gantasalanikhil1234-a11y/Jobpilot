"use client";

import { useEffect, type ReactElement } from "react";

type ErrorPageProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function ErrorPage({
  error,
  reset,
}: ErrorPageProps): ReactElement {
  useEffect(() => {
    console.error("[app/error]", error);
  }, [error]);

  return (
    <div className="min-h-full bg-background text-text-primary">
      <main className="mx-auto flex min-h-full max-w-[1440px] items-center justify-center px-8 py-8">
        <section className="w-full max-w-md rounded-xl border border-border bg-surface p-6 shadow-card">
          <p className="text-xs font-medium uppercase tracking-[0.14em] text-accent">
            Something went wrong
          </p>
          <h1 className="mt-3 text-2xl font-semibold text-text-primary">
            This page didn&apos;t load
          </h1>
          <p className="mt-2 text-sm leading-6 text-text-secondary">
            An unexpected error stopped this page from loading. Please try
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
    </div>
  );
}
