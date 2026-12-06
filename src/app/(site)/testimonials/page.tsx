import { StarRating } from "@/components/property/property-meta";
import { ButtonLink } from "@/components/ui/button";
import { getPublishedTestimonials } from "@/lib/data/reviews";
import { getSiteContent, whatsappLinkFromContact } from "@/lib/data/settings";

export const metadata = { title: "Testimonials" };

export default async function TestimonialsPage() {
  const [testimonials, site] = await Promise.all([
    getPublishedTestimonials(),
    getSiteContent(),
  ]);
  const city = site.location.split(",")[0]?.trim() || site.location;
  const wa = whatsappLinkFromContact(site.contact);

  return (
    <div className="section-padding">
      <div className="container-page">
        <h1 className="font-serif text-3xl sm:text-4xl">Client stories</h1>
        <p className="mt-3 max-w-2xl text-muted">
          What buyers, sellers, tenants and investors say about working with {site.name} in{" "}
          {city}.
        </p>

        <div className="mt-12 grid gap-8 md:grid-cols-2">
          {testimonials.map((review) => (
            <div key={review.id} className="border-t border-border pt-6">
              <StarRating rating={review.rating} />
              <p className="mt-4 text-sm leading-relaxed text-foreground">
                &ldquo;{review.comment}&rdquo;
              </p>
              {review.response ? (
                <div className="mt-4 rounded-lg bg-accent-light/60 px-4 py-3 text-sm text-muted">
                  <p className="text-xs font-medium uppercase tracking-wider text-accent">
                    Response from {site.name}
                  </p>
                  <p className="mt-1 leading-relaxed">{review.response}</p>
                </div>
              ) : null}
              <p className="mt-4 text-sm font-medium text-foreground">{review.guestName}</p>
              <p className="text-xs text-muted">{review.role}</p>
            </div>
          ))}
        </div>

        <div className="mt-16 rounded-xl bg-foreground px-6 py-10 text-center text-background sm:px-10">
          <h2 className="font-serif text-2xl sm:text-3xl text-background">
            Ready for your own story?
          </h2>
          <p className="mx-auto mt-3 max-w-md text-background/70">
            Book a consultation or message us with your budget and locality.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <ButtonLink href="/contact" variant="secondary">
              Book consultation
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
  );
}
