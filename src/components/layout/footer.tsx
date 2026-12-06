"use client";

import Link from "next/link";
import { CompanyLogo, Icons } from "@/components/icons";
import {
  useSiteContact,
  useSiteContent,
  useWhatsAppLink,
} from "@/components/providers/site-contact-provider";
import { navigation } from "@/lib/brand";

export function Footer() {
  const site = useSiteContent();
  const contact = useSiteContact();
  const wa = useWhatsAppLink();

  return (
    <footer className="mt-auto border-t border-footer-border bg-footer text-footer-foreground">
      <div className="container-page section-padding pb-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="sm:col-span-2 lg:col-span-1">
            <Link href="/" className="inline-block" aria-label={`${site.name} home`}>
              <CompanyLogo className="h-16 w-auto brightness-0 invert" />
            </Link>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-footer-muted">
              {site.tagline}. Local advice for buying, selling and renting property in{" "}
              {site.location.split(",")[0]?.trim() || site.location}.
            </p>
            <p className="mt-4 text-sm text-footer-muted">{contact.address}</p>
            <p className="mt-1 text-sm text-footer-muted">{contact.hours}</p>
            <div className="mt-4 flex items-center gap-2">
              <a
                href={contact.social.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-10 w-10 items-center justify-center rounded-lg text-footer-muted transition-colors hover:bg-footer-foreground/10 hover:text-footer-foreground"
                aria-label="Instagram"
              >
                <Icons.Instagram className="h-5 w-5" />
              </a>
              <a
                href={contact.social.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-10 w-10 items-center justify-center rounded-lg text-footer-muted transition-colors hover:bg-footer-foreground/10 hover:text-footer-foreground"
                aria-label="Facebook"
              >
                <Icons.Facebook className="h-5 w-5" />
              </a>
              <a
                href={contact.social.youtube}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-10 w-10 items-center justify-center rounded-lg text-footer-muted transition-colors hover:bg-footer-foreground/10 hover:text-footer-foreground"
                aria-label="YouTube"
              >
                <Icons.Youtube className="h-5 w-5" />
              </a>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-footer-foreground">
              Explore
            </h3>
            <ul className="mt-4 space-y-2.5">
              {navigation.main.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-sm text-footer-muted transition-colors hover:text-footer-foreground"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-footer-foreground">
              Account
            </h3>
            <ul className="mt-4 space-y-2.5">
              <li>
                <Link
                  href="/favorites"
                  className="text-sm text-footer-muted transition-colors hover:text-footer-foreground"
                >
                  Saved
                </Link>
              </li>
              <li>
                <Link
                  href="/account/searches"
                  className="text-sm text-footer-muted transition-colors hover:text-footer-foreground"
                >
                  Saved searches
                </Link>
              </li>
              <li>
                <Link
                  href="/account"
                  className="text-sm text-footer-muted transition-colors hover:text-footer-foreground"
                >
                  Profile
                </Link>
              </li>
              <li>
                <Link
                  href="/login"
                  className="text-sm text-footer-muted transition-colors hover:text-footer-foreground"
                >
                  Sign in
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-footer-foreground">
              Contact
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-footer-muted">
              <li>
                <a href={`mailto:${contact.email}`} className="hover:text-footer-foreground">
                  {contact.email}
                </a>
              </li>
              <li>
                <a
                  href={`tel:${contact.phone.replace(/\s/g, "")}`}
                  className="hover:text-footer-foreground"
                >
                  {contact.phone}
                </a>
              </li>
              <li>
                <a
                  href={wa}
                  className="hover:text-footer-foreground"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  WhatsApp
                </a>
              </li>
              <li className="pt-2">{contact.address}</li>
              <li>{contact.hours}</li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-footer-border pt-8 sm:flex-row">
          <p className="text-xs text-footer-muted">
            © {new Date().getFullYear()} {site.name}. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            {navigation.legal.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="text-xs text-footer-muted transition-colors hover:text-footer-foreground"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
