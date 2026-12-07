import { Suspense } from "react";
import { PropertiesContent } from "./properties-content";
import { PropertiesPageSkeleton } from "@/components/feedback/skeletons";
import { getLocalities, listPublishedProperties } from "@/lib/data/properties";

export const metadata = { title: "Properties" };

export default async function PropertiesPage() {
  const [properties, localities] = await Promise.all([
    listPublishedProperties(),
    getLocalities(),
  ]);

  return (
    <Suspense fallback={<PropertiesPageSkeleton />}>
      <PropertiesContent properties={properties} localities={localities} />
    </Suspense>
  );
}
