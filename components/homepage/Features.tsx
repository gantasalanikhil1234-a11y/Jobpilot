import type { ReactElement } from "react";
import Image from "next/image";

type Feature = {
  description: string;
  title: string;
};

const jobSearchFeatures: Feature[] = [
  {
    title: "Find jobs that actually fit",
    description: "Search by title and location or paste a job link. Get matched roles you can quickly scan.",
  },
  {
    title: "Know the Company Before You Apply",
    description: "Stop guessing what a company is about. JobPilot browses their site and gives you everything you need to apply with confidence.",
  },
  {
    title: "Keep track of every application",
    description: "Keep a clear view of every job you’ve found, tailored. Your activity and progress all stay in one simple place.",
  },
];

const matchingFeatures: Feature[] = [
  {
    title: "Understand your match score",
    description: "See how your profile lines up with each role before you apply. Get a clear breakdown of what fits and what’s missing.",
  },
  {
    title: "AI-Powered Job Matching",
    description: "Stop guessing which jobs are worth applying to. JobPilot scores every role against your actual skills so you can focus on the ones that matter.",
  },
  {
    title: "Focus on the right roles",
    description: "Filter out low fit jobs and stay on the ones that actually matter. Spend less time sorting and more time applying.",
  },
];

function renderFeatureList(features: Feature[], highlightedIndex: number): ReactElement {
  return (
    <div className="divide-y divide-border">
      {features.map(({ description, title }, index) => (
        <article
          key={title}
          className={`border-l-2 px-6 py-5 sm:px-9 ${index === highlightedIndex ? "border-accent" : "border-transparent"}`}
        >
          <h3 className="text-sm font-semibold text-text-primary">{title}</h3>
          <p className="mt-2 text-sm leading-6 text-text-secondary">{description}</p>
        </article>
      ))}
    </div>
  );
}

export function Features(): ReactElement {
  return (
    <section className="mx-auto max-w-[1280px] px-6 sm:px-8" aria-label="JobPilot features">
      <div className="grid overflow-hidden border border-border bg-surface-secondary lg:grid-cols-2">
        <div className="bg-surface pt-9">
          <h2 className="max-w-sm px-6 text-3xl font-semibold leading-[1.05] tracking-[-0.04em] text-text-primary sm:px-9 sm:text-4xl">
            Manage Your Job
            <br />
            Search With Ease
          </h2>
          <div className="mt-12">
            {renderFeatureList(jobSearchFeatures, 0)}
          </div>
        </div>
        <div className="flex min-h-96 items-center justify-center bg-surface-secondary p-8 sm:p-14">
          <Image
            src="/images/jobs-lists.png"
            alt="Job list with company names, match scores, salary estimates, and sources"
            width={1824}
            height={1368}
            className="w-full max-w-[560px] rounded-xl border border-border shadow-card"
          />
        </div>
      </div>

      <div className="h-10 border-b border-border bg-surface" aria-hidden="true" />

      <div className="grid overflow-hidden border border-border bg-surface-secondary lg:grid-cols-2">
        <div className="flex min-h-96 items-center justify-center bg-surface-secondary p-8 sm:p-14">
          <Image
            src="/images/agnet-log.png"
            alt="JobPilot agent activity log showing matching and resume preparation steps"
            width={1800}
            height={1368}
            className="w-full max-w-[560px] rounded-xl shadow-card"
          />
        </div>
        <div className="bg-surface pt-9">
          <h2 className="max-w-md px-6 text-3xl font-semibold leading-[1.05] tracking-[-0.04em] text-text-primary sm:px-9 sm:text-4xl">
            Apply With More
            <br />
            Confidence, Every Time
          </h2>
          <div className="mt-12">
            {renderFeatureList(matchingFeatures, 1)}
          </div>
        </div>
      </div>
      <div className="h-10 border-y border-border bg-surface" aria-hidden="true" />
    </section>
  );
}
