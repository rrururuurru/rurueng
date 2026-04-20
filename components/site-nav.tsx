"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type SiteNavProps = {
  items: { href: string; label: string }[];
};

export function SiteNav({ items }: SiteNavProps) {
  const pathname = usePathname();

  return (
    <nav className="flex flex-wrap gap-3">
      {items.map((item) => {
        const isActive = pathname === item.href;

        return (
          <Link key={item.href} href={item.href} className={`nav-link ${isActive ? "nav-link-active" : ""}`}>
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
