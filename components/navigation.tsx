"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/practice", label: "Practice" },
  { href: "/feedback", label: "Feedback" },
  { href: "/flashcards", label: "Flashcards" },
  { href: "/history", label: "History" },
];

export function Navigation() {
  const pathname = usePathname();

  return (
    <nav className="nav-bar" aria-label="Primary">
      {LINKS.map((link) => {
        const active =
          link.href === "/"
            ? pathname === "/"
            : pathname === link.href || pathname.startsWith(`${link.href}/`);

        return (
          <Link
            key={link.href}
            className={`nav-link${active ? " active" : ""}`}
            href={link.href}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
