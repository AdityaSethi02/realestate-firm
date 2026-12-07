import { PropertyImage } from "@/components/media/property-image";
import { ButtonLink } from "@/components/ui/button";
import { getSiteContent, whatsappLinkFromContact } from "@/lib/data/settings";

export const metadata = { title: "About" };

export default async function AboutPage() {
  const site = await getSiteContent();
  const wa = whatsappLinkFromContact(site.contact);
  const city = site.location.split(",")[0]?.trim() || site.location;

  return (
    <div>
      <section className="section-padding bg-accent-light/20">
        <div className="container-page max-w-3xl text-center">
          <h1 className="font-serif text-4xl sm:text-5xl">About {site.name}</h1>
          <p className="mt-6 text-lg leading-relaxed text-muted">{site.aboutIntro}</p>
        </div>
      </section>

      <section className="section-padding">
        <div className="container-page grid items-center gap-12 lg:grid-cols-2">
          <div className="aspect-[4/3] overflow-hidden rounded-xl">
            <PropertyImage
              src={site.founder.photoUrl || site.images.about}
              alt={`${site.founder.name} — ${site.name}`}
              className="rounded-xl"
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
            />
          </div>
          <div>
            <p className="text-sm font-medium uppercase tracking-wider text-accent">
              Meet the founder
            </p>
            <h2 className="mt-2 font-serif text-3xl">{site.founder.name}</h2>
            <p className="mt-1 text-muted">{site.founder.title}</p>
            <p className="mt-4 leading-relaxed text-muted">
              With {site.founder.experienceYears}+ years in {city}&apos;s property market and{" "}
              {site.founder.clientsServed.toLocaleString("en-IN")}+ clients served,{" "}
              {site.founder.name.split(" ")[0]} built {site.name} with a clear focus.
            </p>
            <p className="mt-4 leading-relaxed text-muted">{site.founder.bio}</p>
          </div>
        </div>
      </section>

      <section className="section-padding bg-surface">
        <div className="container-page grid items-center gap-12 lg:grid-cols-2">
          <div className="order-2 lg:order-1">
            <h2 className="font-serif text-2xl">Rooted in {city}</h2>
            <p className="mt-4 leading-relaxed text-muted">{site.aboutLocationBlurb}</p>
          </div>
          <div className="order-1 aspect-[16/10] overflow-hidden rounded-xl lg:order-2">
            <PropertyImage
              src={site.images.city}
              alt={`${city} cityscape`}
              className="rounded-xl"
              sizes="(max-width: 1024px) 100vw, 50vw"
            />
          </div>
        </div>
      </section>

      <section className="section-padding bg-surface">
        <div className="container-page grid gap-10 md:grid-cols-2">
          <div>
            <h2 className="font-serif text-2xl">Our vision</h2>
            <p className="mt-4 leading-relaxed text-muted">{site.vision}</p>
          </div>
          <div>
            <h2 className="font-serif text-2xl">Our mission</h2>
            <p className="mt-4 leading-relaxed text-muted">{site.mission}</p>
          </div>
        </div>
      </section>

      <section className="section-padding">
        <div className="container-page text-center">
          <h2 className="font-serif text-3xl">Looking for a property partner?</h2>
          <p className="mx-auto mt-4 max-w-2xl leading-relaxed text-muted">
            Tell us your budget, locality and timeline — we&apos;ll come back with a shortlist.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <ButtonLink href="/properties" size="lg">
              Browse properties
            </ButtonLink>
            <ButtonLink
              href={wa}
              variant="outline"
              size="lg"
              target="_blank"
              rel="noopener noreferrer"
            >
              WhatsApp us
            </ButtonLink>
          </div>
        </div>
      </section>
    </div>
  );
}
