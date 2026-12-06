import { SiteShell } from "@/components/layout/site-shell";
import { SiteContactProvider } from "@/components/providers/site-contact-provider";
import { getSiteContent } from "@/lib/data/settings";

export default async function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const content = await getSiteContent();

  return (
    <SiteContactProvider content={content}>
      <SiteShell>{children}</SiteShell>
    </SiteContactProvider>
  );
}
