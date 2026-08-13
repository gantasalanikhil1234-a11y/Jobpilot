import type { ReactElement } from "react";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { OAuthButtons } from "@/components/auth/OAuthButtons";
import { createInsForgeServerClient } from "@/lib/insforge-server";

const callbackErrorMessages = {
  exchange_failed: "We could not finish signing you in. Please try again.",
  missing_verifier: "Your sign in session expired. Please try again.",
  oauth_failed: "We could not start sign in. Please try again.",
} as const;

export default async function LoginPage(
  props: PageProps<"/login">,
): Promise<ReactElement> {
  const [{ data }, searchParams] = await Promise.all([
    createInsForgeServerClient().then((client) => client.auth.getCurrentUser()),
    props.searchParams,
  ]);

  if (data.user) {
    redirect("/dashboard");
  }

  const errorCode = searchParams.error;
  const callbackError =
    typeof errorCode === "string" && errorCode in callbackErrorMessages
      ? callbackErrorMessages[errorCode as keyof typeof callbackErrorMessages]
      : null;

  return (
    <main className="flex min-h-full flex-1 items-center justify-center bg-background px-6 py-12">
      <section
        aria-labelledby="login-heading"
        className="w-full max-w-md rounded-xl border border-border bg-surface p-6 shadow-card sm:p-8"
      >
        <Link
          href="/"
          className="inline-flex rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
          aria-label="JobPilot home"
        >
          <Image src="/logo.png" alt="JobPilot" width={121} height={40} priority />
        </Link>

        <div className="mt-8">
          <p className="text-xs font-medium uppercase tracking-[0.14em] text-accent">
            Welcome to JobPilot
          </p>
          <h1
            id="login-heading"
            className="mt-3 text-2xl font-semibold tracking-tight text-text-primary"
          >
            Find your next great role
          </h1>
          <p className="mt-2 text-sm leading-6 text-text-secondary">
            Sign in to match with jobs that fit your skills and goals.
          </p>
        </div>

        {callbackError ? (
          <p
            role="alert"
            className="mt-6 rounded-md border border-error bg-surface px-4 py-3 text-sm text-text-primary"
          >
            {callbackError}
          </p>
        ) : null}

        <OAuthButtons />

        <p className="mt-8 text-center text-xs leading-5 text-text-muted">
          By continuing, you agree to JobPilot&apos;s terms and privacy policy.
        </p>
      </section>
    </main>
  );
}
