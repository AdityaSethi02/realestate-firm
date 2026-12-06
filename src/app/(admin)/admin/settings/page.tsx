import { SettingsForm } from "@/components/admin/settings-form";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const settings = await prisma.siteSettings.findUnique({ where: { id: "default" } });

  return (
    <div className="space-y-4">
      <header>
        <h1 className="text-2xl">Settings</h1>
        <p className="text-sm text-muted">Contact details, hours and social links.</p>
      </header>
      <SettingsForm
        initial={{
          email: settings?.email ?? "",
          phone: settings?.phone ?? "",
          whatsapp: settings?.whatsapp ?? "",
          address: settings?.address ?? "",
          hours: settings?.hours ?? "",
          instagram: settings?.instagram ?? "",
          facebook: settings?.facebook ?? "",
          youtube: settings?.youtube ?? "",
        }}
      />
    </div>
  );
}
