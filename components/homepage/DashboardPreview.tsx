import type { ReactElement } from "react";
import Image from "next/image";

export function DashboardPreview(): ReactElement {
  return (
    <section className="mx-auto max-w-[1280px] px-6 sm:px-8">
      <div className="bg-surface-tertiary px-5 py-8 sm:px-9 sm:py-12">
        <Image
          src="/images/dashboard-demo.png"
          alt="JobPilot dashboard showing job match statistics and company research activity"
          width={2048}
          height={1024}
          priority
          className="mx-auto w-full max-w-[1120px] rounded-xl shadow-card"
        />
      </div>
      <div className="h-10 border-y border-border bg-surface" aria-hidden="true" />
    </section>
  );
}
