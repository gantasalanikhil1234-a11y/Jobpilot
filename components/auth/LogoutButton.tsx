"use client";

import { useState, useTransition, type ReactElement } from "react";
import { useRouter } from "next/navigation";
import posthog from "posthog-js";
import { signOut } from "@/actions/auth";

export function LogoutButton(): ReactElement {
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  function handleSignOut(): void {
    startTransition(async () => {
      setErrorMessage(null);

      const result = await signOut();

      if (!result.success) {
        setErrorMessage("We could not sign you out. Please try again.");
        return;
      }

      posthog.reset();
      router.push("/");
    });
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        type="button"
        onClick={handleSignOut}
        disabled={isPending}
        className="rounded-md bg-overlay px-3 py-2 text-xs font-medium text-accent-foreground transition-colors hover:bg-overlay-dark focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-70"
      >
        {isPending ? "Signing out..." : "Sign out"}
      </button>
      {errorMessage ? (
        <p role="alert" className="text-xs text-error">
          {errorMessage}
        </p>
      ) : null}
    </div>
  );
}
