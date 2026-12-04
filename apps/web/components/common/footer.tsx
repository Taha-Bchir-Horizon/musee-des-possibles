import Link from "next/link";

const links = [
  { href: "/", label: "Visiter le musée" },
  { href: "/docs", label: "Guide du visiteur" },
  { href: "/terms", label: "Conditions d'utilisation" },
  { href: "/privacy", label: "Confidentialité" },
];

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-auto border-t border-primary/10 bg-background">
      <div className="container mx-auto flex max-w-7xl flex-col gap-8 px-4 py-10 lg:flex-row lg:items-end lg:justify-between lg:px-8">
        <div className="space-y-2">
          <Link href="/" className="font-semibold text-foreground">
            Musée des possibles
          </Link>
          <p className="max-w-xl text-sm leading-relaxed text-muted-foreground">
            Une visite collective des réussites humaines et des futurs à
            construire ensemble.
          </p>
        </div>
        <nav
          className="flex flex-wrap gap-x-5 gap-y-2"
          aria-label="Liens utiles"
        >
          {links.map(({ href, label }) => (
            <Link
              href={href}
              key={href}
              className="text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              {label}
            </Link>
          ))}
        </nav>
        <p className="text-xs text-muted-foreground/90">
          © {year} Musée des possibles
        </p>
      </div>
    </footer>
  );
}
