"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { Icons } from "@/components/icons";
import { TurnstileField, isTurnstileEnabled } from "@/components/spam/turnstile-field";
import {
  useSiteContact,
  useSiteContent,
  useWhatsAppLink,
} from "@/components/providers/site-contact-provider";
import { useToast } from "@/components/providers/toast-provider";

export default function ContactPage() {
  const { showToast } = useToast();
  const site = useSiteContent();
  const contact = useSiteContact();
  const enquiryInterests = site.enquiryInterests;
  const wa = useWhatsAppLink();
  const waConsult = useWhatsAppLink("Hi, I'd like a consultation about a property.");
  const [interest, setInterest] = useState<string>(enquiryInterests[0]?.value ?? "other");
  const [busy, setBusy] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const mapsEmbed = `https://maps.google.com/maps?q=${encodeURIComponent(contact.address)}&z=15&output=embed`;
  const mapsLink = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(contact.address)}`;

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (isTurnstileEnabled() && !turnstileToken) {
      showToast("Please complete the spam check", "error");
      return;
    }
    setBusy(true);
    const form = e.currentTarget;
    const fd = new FormData(form);

    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "CONSULTATION",
          name: String(fd.get("name") || ""),
          phone: String(fd.get("phone") || ""),
          email: String(fd.get("email") || "") || null,
          interest,
          budget: String(fd.get("budget") || "") || null,
          locality: String(fd.get("locality") || "") || null,
          message: String(fd.get("message") || "") || null,
          website: String(fd.get("website") || ""),
          turnstileToken,
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Failed to submit");
      }
      showToast("Consultation request received. We'll be in touch soon.", "success");
      form.reset();
      setInterest(enquiryInterests[0].value);
      setTurnstileToken(null);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Something went wrong", "error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="section-padding">
      <div className="container-page">
        <h1 className="font-serif text-3xl sm:text-4xl">Book a consultation</h1>
        <p className="mt-2 text-muted">
          Tell us what you&apos;re looking for — buy, sell, rent, NRI support or documentation help.
          We respond fast.
        </p>

        <div className="mt-10 grid gap-10 lg:grid-cols-2">
          <div className="space-y-6">
            <Card>
              <h2 className="font-serif text-xl">Visit & reach us</h2>
              <dl className="mt-6 space-y-4 text-sm">
                <div>
                  <dt className="text-muted">Email</dt>
                  <dd className="mt-1 font-medium">
                    <a href={`mailto:${contact.email}`} className="hover:text-accent">
                      {contact.email}
                    </a>
                  </dd>
                </div>
                <div>
                  <dt className="text-muted">Phone</dt>
                  <dd className="mt-1 font-medium">
                    <a
                      href={`tel:${contact.phone.replace(/\s/g, "")}`}
                      className="hover:text-accent"
                    >
                      {contact.phone}
                    </a>
                  </dd>
                </div>
                <div>
                  <dt className="text-muted">WhatsApp</dt>
                  <dd className="mt-1">
                    <a
                      href={wa}
                      className="font-medium text-accent hover:underline"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Message on WhatsApp
                    </a>
                  </dd>
                </div>
                <div>
                  <dt className="text-muted">Office</dt>
                  <dd className="mt-1 font-medium">{contact.address}</dd>
                </div>
                <div>
                  <dt className="text-muted">Hours</dt>
                  <dd className="mt-1 font-medium">{contact.hours}</dd>
                </div>
              </dl>
              <div className="mt-6 flex flex-wrap gap-2">
                <ButtonLink
                  href={waConsult}
                  size="sm"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  WhatsApp
                </ButtonLink>
                <ButtonLink
                  href={`tel:${contact.phone.replace(/\s/g, "")}`}
                  variant="outline"
                  size="sm"
                >
                  Call now
                </ButtonLink>
              </div>
              <div className="mt-6 flex items-center gap-2 border-t border-border pt-5">
                <a
                  href={contact.social.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-10 w-10 items-center justify-center rounded-lg text-muted hover:bg-background hover:text-foreground"
                  aria-label="Instagram"
                >
                  <Icons.Instagram className="h-5 w-5" />
                </a>
                <a
                  href={contact.social.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-10 w-10 items-center justify-center rounded-lg text-muted hover:bg-background hover:text-foreground"
                  aria-label="Facebook"
                >
                  <Icons.Facebook className="h-5 w-5" />
                </a>
                <a
                  href={contact.social.youtube}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-10 w-10 items-center justify-center rounded-lg text-muted hover:bg-background hover:text-foreground"
                  aria-label="YouTube"
                >
                  <Icons.Youtube className="h-5 w-5" />
                </a>
              </div>
            </Card>

            <div className="overflow-hidden rounded-xl ring-1 ring-border">
              <iframe
                title="Office location"
                src={mapsEmbed}
                className="aspect-[16/9] w-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
              <a
                href={mapsLink}
                target="_blank"
                rel="noopener noreferrer"
                className="block bg-surface px-4 py-2 text-sm font-medium text-accent hover:underline"
              >
                Open in Google Maps
              </a>
            </div>
          </div>

          <Card>
            <h2 className="font-serif text-xl">Request a callback</h2>
            <form className="mt-6 space-y-4" onSubmit={onSubmit}>
              <Input name="name" label="Name" placeholder="Your name" required />
              <Input name="phone" label="Phone" type="tel" placeholder="+91" required />
              <Input name="email" label="Email" type="email" placeholder="you@example.com" />
              <div>
                <p className="mb-1.5 text-sm font-medium">I&apos;m interested in</p>
                <Select
                  aria-label="I'm interested in"
                  name="interest"
                  required
                  value={interest}
                  onChange={setInterest}
                  options={enquiryInterests.map((item) => ({
                    value: item.value,
                    label: item.label,
                  }))}
                />
              </div>
              <Input
                name="budget"
                label="Budget / expected price"
                placeholder="e.g. ₹1.5 Cr or ₹30,000/mo"
              />
              <Input
                name="locality"
                label="Preferred locality"
                placeholder="e.g. Fateh Sagar, Old City"
              />
              <Textarea
                name="message"
                label="Message"
                placeholder="Configuration, timeline, or any specifics"
                rows={4}
              />
              <div className="absolute -left-[9999px] opacity-0" aria-hidden>
                <label htmlFor="website">Website</label>
                <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
              </div>
              <TurnstileField onToken={setTurnstileToken} />
              <Button type="submit" fullWidth disabled={busy}>
                {busy ? "Sending…" : "Book consultation"}
              </Button>
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
}
