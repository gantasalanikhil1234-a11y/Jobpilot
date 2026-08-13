import type { ReactElement } from "react";
import Link from "next/link";

const ctaClassName =
  "inline-flex min-h-11 items-center justify-center rounded-md px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent";

export function Hero(): ReactElement {
  return (
    <section className="mx-auto max-w-[1280px] px-6 pt-8 sm:px-8 sm:pt-12">
      <div className="bg-linear-to-br from-surface via-accent-muted to-info-light px-6 py-16 text-center sm:px-10 sm:py-20">
        <h1 className="mx-auto max-w-3xl text-4xl font-semibold tracking-[-0.045em] text-text-primary sm:text-5xl sm:leading-[1.02]">
          Job hunting is hard.
          <br />
          Your tools shouldn’t be.
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-sm leading-6 text-text-secondary sm:text-base">
          Stop applying blind. JobPilot finds the jobs, researches the companies, and gives you everything you need to stand out.
        </p>
        <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link href="/login" className={`${ctaClassName} bg-overlay text-accent-foreground hover:bg-overlay-dark`}>
            Get Started <span aria-hidden="true" className="ml-1">›</span>
          </Link>
          <Link href="/login" className={`${ctaClassName} border border-border bg-surface/70 text-text-primary hover:bg-surface`}>
            Find Your First Match
          </Link>
        </div>
      </div>
    </section>
  );
}
