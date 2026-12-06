import { ServiceManager } from "@/components/admin/service-manager";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminServicesPage() {
  const services = await prisma.service.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
  });

  return (
    <div className="space-y-4">
      <header>
        <h1 className="text-2xl">Services</h1>
        <p className="text-sm text-muted">
          {services.length} total · use the arrows to reorder
        </p>
      </header>
      <ServiceManager
        initial={services.map((s) => ({
          id: s.id,
          title: s.title,
          desc: s.desc,
          sortOrder: s.sortOrder,
          published: s.published,
        }))}
      />
    </div>
  );
}
