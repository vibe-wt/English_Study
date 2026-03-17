"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/", label: "首页", icon: "主" },
  { href: "/practice", label: "练习", icon: "练" },
  { href: "/feedback", label: "反馈", icon: "评" },
  { href: "/flashcards", label: "卡片", icon: "卡" },
  { href: "/history", label: "历史", icon: "史" },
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
            <span className="nav-icon" aria-hidden="true">
              {link.icon}
            </span>
            <span className="nav-label">{link.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
