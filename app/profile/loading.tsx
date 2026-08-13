import type { ReactElement } from "react";
import { Navbar } from "@/components/layout/Navbar";

export default function ProfileLoading(): ReactElement {
  return (
    <div className="min-h-full bg-background text-text-primary">
      <Navbar isAuthenticated />
      <main className="mx-auto max-w-[1440px] px-8 py-8">
        <section className="rounded-xl border border-border bg-surface p-6 shadow-card">
          <div className="h-3 w-24 animate-pulse rounded-full bg-surface-secondary" />
          <div className="mt-4 h-7 w-72 animate-pulse rounded-md bg-surface-secondary" />
          <div className="mt-3 h-4 w-full max-w-2xl animate-pulse rounded-md bg-surface-secondary" />
        </section>
      </main>
    </div>
  );
}
