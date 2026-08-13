import type { ReactElement } from "react";
import Image from "next/image";
import Link from "next/link";
import { LogoutButton } from "@/components/auth/LogoutButton";

type NavbarProps = {
  isAuthenticated?: boolean;
};

const navigation = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/find-jobs", label: "Find Jobs" },
  { href: "/profile", label: "Profile" },
];

export function Navbar({ isAuthenticated = false }: NavbarProps): ReactElement {
  return (
    <header className="border-b border-border bg-surface">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-6">
        <Link
          href="/"
          className="rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
          aria-label="JobPilot home"
        >
          <Image src="/logo.png" alt="JobPilot" width={97} height={32} priority />
        </Link>

        <nav aria-label="Primary navigation" className="hidden sm:block">
          <ul className="flex items-center gap-7">
            {navigation.map(({ href, label }) => (
              <li key={href}>
                <Link
                  href={href}
                  className="rounded-md text-xs font-medium text-text-dark transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {isAuthenticated ? (
          <LogoutButton />
        ) : (
          <Link
            href="/login"
            className="rounded-md bg-overlay px-3 py-2 text-xs font-medium text-accent-foreground transition-colors hover:bg-overlay-dark focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
          >
            Start for free
          </Link>
        )}
      </div>
    </header>
  );
}
