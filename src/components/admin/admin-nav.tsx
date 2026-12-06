"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const links = [
  { href: "/admin", label: "Dashboard", exact: true },
  { href: "/admin/properties", label: "Properties", exact: false },
  { href: "/admin/areas", label: "Areas", exact: false },
  { href: "/admin/journal", label: "Journal", exact: false },
  { href: "/admin/faqs", label: "FAQs", exact: false },
  { href: "/admin/reviews", label: "Reviews", exact: false },
  { href: "/admin/services", label: "Services", exact: false },
  { href: "/admin/enquiries", label: "Enquiries", exact: false },
  { href: "/admin/favorites", label: "Favorites", exact: false },
  { href: "/admin/settings", label: "Settings", exact: false },
] as const;

export function AdminNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Admin"
      className="flex gap-1 overflow-x-auto md:flex-col md:overflow-visible"
    >
      {links.map((link) => {
        const active = link.exact
          ? pathname === link.href
          : pathname === link.href || pathname.startsWith(`${link.href}/`);
        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "whitespace-nowrap rounded-md px-3 py-2 text-sm font-medium transition-colors",
              active
                ? "bg-accent text-accent-foreground"
                : "text-muted hover:bg-accent-light hover:text-foreground",
            )}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
