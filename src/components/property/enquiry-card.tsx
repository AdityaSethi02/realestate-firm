"use client";

import { useState } from "react";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { TurnstileField, isTurnstileEnabled } from "@/components/spam/turnstile-field";
import {
  useSiteContact,
  useWhatsAppLink,
} from "@/components/providers/site-contact-provider";
import type { Property } from "@/types/listing";
import { cn } from "@/lib/utils";
import { useToast } from "@/components/providers/toast-provider";

interface EnquiryCardProps {
  property: Property;
  sticky?: boolean;
  className?: string;
}

export function EnquiryCard({ property, sticky = true, className }: EnquiryCardProps) {
  const { showToast } = useToast();
  const contact = useSiteContact();
  const [visitOpen, setVisitOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const wa = useWhatsAppLink(
    `Hi, I'm interested in ${property.name} (${property.priceLabel}) at ${property.location}. Please share more details.`,
  );

  async function onVisitSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (isTurnstileEnabled() && !turnstileToken) {
      showToast("Please complete the spam check", "error");
      return;
    }
    setBusy(true);
    const fd = new FormData(e.currentTarget);
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "SITE_VISIT",
          phone: String(fd.get("phone") || ""),
          preferredDate: String(fd.get("date") || "") || null,
          propertyId: property.id,
          website: String(fd.get("website") || ""),
          turnstileToken,
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Failed to submit");
      }
      showToast("Site visit request sent. We'll confirm shortly.", "success");
      setVisitOpen(false);
      setTurnstileToken(null);
      e.currentTarget.reset();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Something went wrong", "error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card className={cn(sticky && "lg:sticky lg:top-24", className)}>
      <div>
        <p className="text-sm text-muted">{property.status}</p>
        <p className="mt-1 font-serif text-3xl text-foreground">{property.priceLabel}</p>
      </div>

      <dl className="mt-5 grid grid-cols-2 gap-3 text-sm">
        <div>
          <dt className="text-muted">Type</dt>
          <dd className="mt-0.5 font-medium">{property.type}</dd>
        </div>
        <div>
          <dt className="text-muted">Locality</dt>
          <dd className="mt-0.5 font-medium">{property.locality}</dd>
        </div>
        {property.bedrooms > 0 && (
          <div>
            <dt className="text-muted">Configuration</dt>
            <dd className="mt-0.5 font-medium">{property.bedrooms} BHK</dd>
          </div>
        )}
        <div>
          <dt className="text-muted">Area</dt>
          <dd className="mt-0.5 font-medium">
            {property.areaSqFt.toLocaleString("en-IN")} sq.ft
          </dd>
        </div>
      </dl>

      <div className="mt-6 space-y-3">
        <ButtonLink href={wa} variant="primary" fullWidth target="_blank" rel="noopener noreferrer">
          WhatsApp an advisor
        </ButtonLink>
        <ButtonLink href="/contact" variant="outline" fullWidth>
          Book consultation
        </ButtonLink>
        <Button variant="ghost" fullWidth onClick={() => setVisitOpen((v) => !v)}>
          Schedule a site visit
        </Button>
      </div>

      {visitOpen && (
        <form className="mt-4 space-y-3 border-t border-border pt-4" onSubmit={onVisitSubmit}>
          <input
            type="date"
            name="date"
            required
            className="search-input"
            aria-label="Preferred visit date"
          />
          <input
            type="tel"
            name="phone"
            required
            placeholder="Your phone"
            className="search-input"
            aria-label="Phone"
          />
          <div className="absolute -left-[9999px] opacity-0" aria-hidden>
            <input name="website" type="text" tabIndex={-1} autoComplete="off" />
          </div>
          <TurnstileField onToken={setTurnstileToken} />
          <Button type="submit" fullWidth size="sm" disabled={busy}>
            {busy ? "Sending…" : "Request visit"}
          </Button>
        </form>
      )}

      <p className="mt-4 text-center text-xs text-muted">
        Usually replies within an hour · {contact.hours}
      </p>
    </Card>
  );
}

export function MobileEnquiryBar({ property }: { property: Property }) {
  const wa = useWhatsAppLink(
    `Hi, I'm interested in ${property.name} (${property.priceLabel}).`,
  );

  return (
    <div className="fixed inset-x-0 bottom-0 z-50 border-t border-border bg-surface/95 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-sm lg:hidden">
      <div className="container-page flex items-center gap-2">
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs text-muted">{property.status}</p>
          <p className="font-serif text-lg text-foreground">{property.priceLabel}</p>
        </div>
        <ButtonLink href="/contact" variant="outline" size="sm" className="shrink-0 touch-manipulation">
          Contact
        </ButtonLink>
        <ButtonLink
          href={wa}
          size="sm"
          className="shrink-0 touch-manipulation"
          target="_blank"
          rel="noopener noreferrer"
        >
          WhatsApp
        </ButtonLink>
      </div>
    </div>
  );
}
