"use client";

import { useState } from "react";
import Link from "next/link";
import { BookOpen, Menu, X } from "lucide-react";
import { ThemeToggleButton } from "@/components/common/theme-toggle-button";

const links = [
  { href: "/", label: "Visiter le musée" },
  { href: "/docs", label: "Guide du visiteur" },
];

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/60 bg-background/90 shadow-sm backdrop-blur-md supports-[backdrop-filter]:bg-background/75">
      <div className="container mx-auto max-w-7xl px-4 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full bg-[#091022]/90 px-3 py-1.5 shadow-sm ring-1 ring-amber-300/25 transition hover:opacity-90"
            aria-label="Musée des possibles, accueil"
          >
            <img
              src="/logo.png"
              alt="Musée des possibles"
              className="h-7 w-auto object-contain"
            />
          </Link>

          <nav
            className="hidden items-center gap-6 md:flex"
            aria-label="Navigation principale"
          >
            {links.map(({ href, label }) => (
              <Link
                href={href}
                key={href}
                className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
              >
                {label}
              </Link>
            ))}
            <ThemeToggleButton />
          </nav>

          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-border/80 bg-background text-foreground hover:bg-muted/50 md:hidden"
            onClick={() => setMobileMenuOpen((open) => !open)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? "Fermer le menu" : "Ouvrir le menu"}
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>

        {mobileMenuOpen && (
          <nav
            className="flex flex-col gap-1 border-t border-border/60 py-4 md:hidden"
            aria-label="Navigation mobile"
          >
            {links.map(({ href, label }, index) => (
              <Link
                href={href}
                key={href}
                className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                onClick={() => setMobileMenuOpen(false)}
              >
                {index === 1 && (
                  <BookOpen className="h-4 w-4 opacity-70" aria-hidden="true" />
                )}
                {label}
              </Link>
            ))}
            <div className="px-3 pt-2">
              <ThemeToggleButton />
            </div>
          </nav>
        )}
      </div>
    </header>
  );
}
