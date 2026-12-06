import { FaqSection } from "@/components/marketing/faq-section";
import { ButtonLink } from "@/components/ui/button";
import { getFaqs } from "@/lib/data/faqs";
import { getServices } from "@/lib/data/services";
import { getSiteContent, whatsappLinkFromContact } from "@/lib/data/settings";

export const metadata = { title: "Services" };

export default async function ServicesPage() {
  const [services, faqs, site] = await Promise.all([
    getServices(),
    getFaqs("services"),
    getSiteContent(),
  ]);
  const city = site.location.split(",")[0]?.trim() || site.location;
  const wa = whatsappLinkFromContact(
    site.contact,
    "Hi, I'd like help choosing the right service.",
  );

  return (
    <div>
      <div className="section-padding">
        <div className="container-page">
          <h1 className="font-serif text-3xl sm:text-4xl">Services</h1>
          <p className="mt-3 max-w-2xl text-muted">
            {site.name} covers your property journey in {city} — buy, sell, rent, lease, NRI
            support, loans and documentation — with one dedicated point of contact.
          </p>

          <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((s) => (
              <div key={s.id ?? s.title} className="border-t border-border pt-6">
                <h2 className="font-serif text-xl">{s.title}</h2>
                <p className="mt-3 text-sm leading-relaxed text-muted">{s.desc}</p>
              </div>
            ))}
          </div>

          <div className="mt-16 rounded-xl bg-foreground px-6 py-10 text-center text-background sm:px-10">
            <h2 className="font-serif text-2xl sm:text-3xl text-background">
              Not sure where to start?
            </h2>
            <p className="mx-auto mt-3 max-w-md text-background/70">
              Share your requirements and we&apos;ll recommend the right next step.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <ButtonLink href="/contact" variant="secondary">
                Book a consultation
              </ButtonLink>
              <ButtonLink
                href={wa}
                variant="inverse"
                target="_blank"
                rel="noopener noreferrer"
              >
                WhatsApp
              </ButtonLink>
            </div>
          </div>
        </div>
      </div>

      <FaqSection items={faqs} />
    </div>
  );
}
