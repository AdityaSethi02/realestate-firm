import { Suspense } from "react";
import { PropertiesContent } from "./properties-content";
import { PageLoading } from "@/components/feedback/page-loading";
import { getLocalities, listPublishedProperties } from "@/lib/data/properties";

export const metadata = { title: "Properties" };

export default async function PropertiesPage() {
  const [properties, localities] = await Promise.all([
    listPublishedProperties(),
    getLocalities(),
  ]);

  return (
    <Suspense fallback={<PageLoading />}>
      <PropertiesContent properties={properties} localities={localities} />
    </Suspense>
  );
}
