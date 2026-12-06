import { getSiteContent } from "@/lib/data/settings";

export const metadata = { title: "Privacy Policy" };

export default async function PrivacyPage() {
  const site = await getSiteContent();
  const contact = site.contact;
  const city = site.location.split(",")[0]?.trim() || site.location;

  return (
    <div className="section-padding">
      <div className="container-page prose-site max-w-3xl">
        <h1 className="font-serif text-3xl sm:text-4xl">Privacy Policy</h1>
        <p className="mt-4 text-muted">
          This policy explains how {site.name} collects and uses information when you use our
          website or contact us about property services in {city}.
        </p>

        <div className="mt-10 space-y-8 text-sm leading-relaxed text-foreground">
          <section>
            <h2 className="font-serif text-xl">Information we collect</h2>
            <p className="mt-3 text-muted">
              We may collect your name, phone number, email address, preferred localities, budget,
              messages you send through enquiry forms, account details if you sign in, saved
              properties, and saved-search preferences (including optional email alerts).
            </p>
          </section>

          <section>
            <h2 className="font-serif text-xl">How we use information</h2>
            <p className="mt-3 text-muted">
              We use this information to respond to enquiries, arrange site visits, recommend
              listings, send optional saved-search alerts you opt into, and improve our services. We
              do not sell your personal information.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-xl">Sharing</h2>
            <p className="mt-3 text-muted">
              We may share details with our advisors and service partners only as needed to fulfil
              your request (for example coordinating a visit or documentation). Trusted processors
              such as hosting, email, and authentication providers may process data on our behalf
              under appropriate safeguards.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-xl">Your choices</h2>
            <p className="mt-3 text-muted">
              You can update your profile, manage saved searches and alert preferences, or request
              deletion of your account data by contacting us. You may also unsubscribe from
              saved-search emails using the link in those messages or via your account.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-xl">Contact</h2>
            <p className="mt-3 text-muted">
              Questions about privacy:{" "}
              <a href={`mailto:${contact.email}`} className="text-accent hover:underline">
                {contact.email}
              </a>{" "}
              or write to us at {contact.address}.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
