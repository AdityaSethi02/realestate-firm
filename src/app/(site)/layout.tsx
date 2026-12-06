import { SiteShell } from "@/components/layout/site-shell";
import { SiteContactProvider } from "@/components/providers/site-contact-provider";
import { getSiteContact } from "@/lib/data/settings";

export default async function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const contact = await getSiteContact();

  return (
    <SiteContactProvider contact={contact}>
      <SiteShell>{children}</SiteShell>
    </SiteContactProvider>
  );
}
