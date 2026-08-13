"use client";

import { useState, useTransition, type ReactElement } from "react";
import posthog from "posthog-js";
import { initiateOAuth } from "@/actions/auth";

const errorMessages = {
  configuration:
    "Sign in is not configured yet. Please ask the site owner to finish the InsForge setup.",
  oauth_failed: "We could not start sign in. Please try again.",
} as const;

export function OAuthButtons(): ReactElement {
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function signIn(provider: "google" | "github") {
    startTransition(async () => {
      setErrorMessage(null);

      posthog.capture("sign_in_started", { provider });

      const result = await initiateOAuth(provider);

      if (!result.success) {
        setErrorMessage(errorMessages[result.error]);
        return;
      }

      window.location.assign(result.url);
    });
  }

  return (
    <div className="mt-8 space-y-3">
      {errorMessage ? (
        <p
          role="alert"
          className="rounded-md border border-error bg-surface px-4 py-3 text-sm text-text-primary"
        >
          {errorMessage}
        </p>
      ) : null}
      <button
        type="button"
        onClick={() => signIn("google")}
        disabled={isPending}
        className="flex w-full items-center justify-center gap-3 rounded-md border border-border bg-surface px-4 py-3 text-sm font-medium text-text-primary transition-colors hover:bg-surface-secondary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-70"
      >
        <span aria-hidden="true" className="font-semibold">
          G
        </span>
        {isPending ? "Connecting securely..." : "Continue with Google"}
      </button>
      <button
        type="button"
        onClick={() => signIn("github")}
        disabled={isPending}
        className="flex w-full items-center justify-center gap-3 rounded-md bg-overlay px-4 py-3 text-sm font-medium text-accent-foreground transition-colors hover:bg-overlay-dark focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-70"
      >
        <span aria-hidden="true" className="font-semibold">
          GH
        </span>
        {isPending ? "Connecting securely..." : "Continue with GitHub"}
      </button>
    </div>
  );
}
