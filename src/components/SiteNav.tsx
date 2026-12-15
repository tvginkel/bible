import Link from "next/link";

const links = [
  { href: "/", label: "Home" },
  { href: "/reader", label: "Reader" },
  { href: "/links", label: "Links" },
  { href: "/settings", label: "Appearance" },
  { href: "/api/graph/export", label: "Export" },
];

export function SiteNav() {
  return (
    <header className="border-b border-[var(--border)] bg-[color-mix(in_oklab,var(--bg-elevated)_88%,transparent)] backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3">
        <Link href="/" className="text-lg font-semibold tracking-tight text-[var(--fg)] no-underline">
          Bible Study
        </Link>
        <nav className="flex flex-wrap items-center gap-3 text-sm">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="text-[var(--muted)] no-underline hover:text-[var(--accent)]">
              {l.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
