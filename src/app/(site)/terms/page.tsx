import { getSiteContent } from "@/lib/data/settings";

export const metadata = { title: "Terms of Service" };

export default async function TermsPage() {
  const site = await getSiteContent();
  const contact = site.contact;
  const city = site.location.split(",")[0]?.trim() || site.location;

  return (
    <div className="section-padding">
      <div className="container-page max-w-3xl">
        <h1 className="font-serif text-3xl sm:text-4xl">Terms of Service</h1>
        <p className="mt-4 text-muted">
          By using the {site.name} website and related enquiry channels, you agree to these
          terms.
        </p>

        <div className="mt-10 space-y-8 text-sm leading-relaxed">
          <section>
            <h2 className="font-serif text-xl">Services</h2>
            <p className="mt-3 text-muted">
              {site.name} provides property advisory and brokerage-related services in and around{" "}
              {city}. Listings, prices, availability, and descriptions are indicative and may
              change. Final terms are confirmed in writing between the parties to a transaction.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-xl">No guarantee</h2>
            <p className="mt-3 text-muted">
              We work diligently to verify information, but we do not guarantee outcomes such as
              loan sanction, registration timelines, or investment returns. Always complete your
              own due diligence and obtain independent legal and financial advice where
              appropriate.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-xl">Accounts & conduct</h2>
            <p className="mt-3 text-muted">
              If you create an account, you are responsible for keeping login details secure and
              for activity under your account. Do not misuse the site, scrape content, or submit
              false enquiries.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-xl">Contact</h2>
            <p className="mt-3 text-muted">
              For questions about these terms, email{" "}
              <a href={`mailto:${contact.email}`} className="text-accent hover:underline">
                {contact.email}
              </a>
              .
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
