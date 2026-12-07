"use client";

import { useEffect, useState } from "react";
import { PropertyCard } from "@/components/property/property-card";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/feedback/empty-state";
import { useFavorites } from "@/components/providers/favorites-provider";
import { Icons } from "@/components/icons";
import { useWhatsAppLink } from "@/components/providers/site-contact-provider";
import type { Property } from "@/types/listing";
import { FavoritesPageSkeleton } from "@/components/feedback/skeletons";

function FavoriteWhatsAppButton({ property }: { property: Property }) {
  const wa = useWhatsAppLink(
    `Hi, I'm interested in ${property.name} (${property.priceLabel}).`,
  );
  return (
    <ButtonLink
      href={wa}
      variant="outline"
      size="sm"
      fullWidth
      target="_blank"
      rel="noopener noreferrer"
    >
      Enquire on WhatsApp
    </ButtonLink>
  );
}

export default function FavoritesPage() {
  const { favorites, loading: favLoading } = useFavorites();
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      try {
        const res = await fetch("/api/favorites?full=1");
        if (!res.ok) {
          if (!cancelled) setProperties([]);
          return;
        }
        const data = await res.json();
        if (!cancelled) setProperties(data.properties ?? []);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    if (!favLoading) load();
    return () => {
      cancelled = true;
    };
  }, [favorites, favLoading]);

  if (favLoading || loading) {
    return <FavoritesPageSkeleton />;
  }

  if (properties.length === 0) {
    return (
      <div className="section-padding">
        <div className="container-page">
          <h1 className="font-serif text-3xl">Saved properties</h1>
          <EmptyState
            className="mt-10"
            title="You haven't saved any properties yet"
            description="Tap the heart on any listing to save it for later."
            actionLabel="Browse properties"
            actionHref="/properties"
            icon={<Icons.Heart className="h-6 w-6" />}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="section-padding">
      <div className="container-page">
        <h1 className="font-serif text-3xl">Saved properties</h1>
        <p className="mt-2 text-muted">
          {properties.length} saved propert{properties.length !== 1 ? "ies" : "y"}
        </p>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {properties.map((property) => (
            <div key={property.id} className="space-y-3">
              <PropertyCard property={property} />
              <FavoriteWhatsAppButton property={property} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
