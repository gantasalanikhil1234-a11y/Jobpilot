import type { ReactElement } from "react";
import Image from "next/image";

export function Testimonial(): ReactElement {
  return (
    <section className="mx-auto max-w-[1280px] px-6 py-20 text-center sm:px-8 sm:py-28">
      <p className="text-xs font-semibold tracking-[0.08em] text-accent">SUCCESS STORIES</p>
      <blockquote className="mx-auto mt-5 max-w-3xl text-2xl font-medium leading-tight tracking-[-0.025em] text-text-dark sm:text-3xl">
        “I used to spend my evenings copy-pasting resumes. Now I open my dashboard to see interviews waiting. It feels like cheating. Had 3 offers on the table simultaneously.”
      </blockquote>
      <div className="mt-7 flex items-center justify-center gap-3">
        <Image src="/images/user-icon.png" alt="Tom Wilson" width={36} height={36} className="rounded-full" />
        <div className="text-left">
          <p className="text-xs font-semibold text-text-primary">Tom Wilson</p>
          <p className="mt-0.5 text-xs text-text-muted">Junior Developer</p>
        </div>
      </div>
    </section>
  );
}
