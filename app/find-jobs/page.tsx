import type { ReactElement } from "react";
import { redirect } from "next/navigation";
import { Navbar } from "@/components/layout/Navbar";
import { PageLoadError } from "@/components/layout/PageLoadError";
import { loadAuthenticatedPageContext } from "@/lib/page-context";

export default async function FindJobsPage(): Promise<ReactElement> {
  const context = await loadAuthenticatedPageContext();

  if (context.status === "unauthenticated") {
    redirect("/login");
  }

  if (context.status === "load_failed") {
    return (
      <div className="min-h-full bg-background text-text-primary">
        <Navbar isAuthenticated />
        <main className="mx-auto max-w-[1440px] px-8 py-8">
          <PageLoadError />
        </main>
      </div>
    );
  }

  if (!context.profileReady) {
    console.error("[app/find-jobs] Profile repair failed");
  }

  return (
    <div className="min-h-full bg-background text-text-primary">
      <Navbar isAuthenticated />
      <main className="mx-auto max-w-[1440px] px-8 py-8">
        <section className="rounded-xl border border-border bg-surface p-6 shadow-card">
          <p className="text-xs font-medium uppercase tracking-[0.14em] text-accent">
            Find jobs
          </p>
          <h1 className="mt-3 text-2xl font-semibold text-text-primary">
            Discover roles that fit your experience
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-text-secondary">
            Job search will appear here once your profile and the job discovery
            service are configured.
          </p>
        </section>
      </main>
    </div>
  );
}
