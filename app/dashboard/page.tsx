import type { ReactElement } from "react";
import { redirect } from "next/navigation";
import { Navbar } from "@/components/layout/Navbar";
import { PostHogIdentifier } from "@/components/PostHogIdentifier";
import { ensureProfileForUser } from "@/lib/profiles";
import { createInsForgeServerClient } from "@/lib/insforge-server";

export default async function DashboardPage(): Promise<ReactElement> {
  const insforge = await createInsForgeServerClient();
  const { data } = await insforge.auth.getCurrentUser();

  if (!data.user) {
    redirect("/login");
  }

  const profileResult = await ensureProfileForUser(
    insforge,
    data.user.id,
    data.user.email,
  );

  if (!profileResult.success) {
    console.error("[app/dashboard] Profile repair failed");
  }

  return (
    <div className="min-h-full bg-background text-text-primary">
      <PostHogIdentifier userId={data.user.id} />
      <Navbar isAuthenticated />
      <main className="mx-auto flex max-w-[1440px] px-8 py-8">
        <section className="w-full rounded-xl border border-border bg-surface p-6 shadow-card">
          <p className="text-xs font-medium uppercase tracking-[0.14em] text-accent">
            Welcome to JobPilot
          </p>
          <h1 className="mt-3 text-2xl font-semibold text-text-primary">
            Your dashboard is ready
          </h1>
          <p className="mt-2 text-sm leading-6 text-text-secondary">
            Complete your profile to start finding roles that fit your experience.
          </p>
        </section>
      </main>
    </div>
  );
}
