import type { ReactElement } from "react";
import Image from "next/image";
import Link from "next/link";

const footerLinks = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/terms", label: "Terms & Condition" },
];

export function Footer(): ReactElement {
  return (
    <footer className="border-t border-border bg-surface">
      <div className="mx-auto flex min-h-28 max-w-[1280px] flex-col items-center justify-center gap-5 px-6 py-6 sm:flex-row sm:justify-between">
        <Link
          href="/"
          className="rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
          aria-label="JobPilot home"
        >
          <Image src="/logo.png" alt="JobPilot" width={97} height={32} />
        </Link>
        <nav aria-label="Footer navigation">
          <ul className="flex flex-wrap justify-center gap-x-6 gap-y-3">
            {footerLinks.map(({ href, label }) => (
              <li key={href}>
                <Link
                  href={href}
                  className="rounded-md text-xs text-text-secondary transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  );
}
