"use client";

import { useTransition, type ReactElement } from "react";
import { useRouter } from "next/navigation";

export function PageLoadError(): ReactElement {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  function handleRetry(): void {
    startTransition(() => {
      router.refresh();
    });
  }

  return (
    <section className="rounded-xl border border-border bg-surface p-6 shadow-card">
      <p className="text-xs font-medium uppercase tracking-[0.14em] text-accent">
        Something went wrong
      </p>
      <h1 className="mt-3 text-2xl font-semibold text-text-primary">
        We couldn&apos;t load this page
      </h1>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-text-secondary">
        We could not reach the service that loads your account. Please try
        again in a moment.
      </p>
      <button
        type="button"
        onClick={handleRetry}
        disabled={isPending}
        className="mt-6 rounded-md bg-accent px-4 py-2 text-sm font-medium text-accent-foreground transition-colors hover:bg-accent-dark focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-70"
      >
        {isPending ? "Retrying..." : "Try again"}
      </button>
    </section>
  );
}
