"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/providers/toast-provider";
import type { ListingStatus, PropertyType } from "@/types/listing";

export function SaveSearchButton({
  locality,
  intent,
  minBedrooms,
  maxPrice,
  types,
}: {
  locality: string;
  intent: "All" | ListingStatus;
  minBedrooms: number;
  maxPrice: number;
  types: PropertyType[];
}) {
  const router = useRouter();
  const { showToast } = useToast();
  const [busy, setBusy] = useState(false);

  async function save() {
    setBusy(true);
    try {
      const res = await fetch("/api/saved-searches", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name:
            [intent !== "All" ? intent : null, locality !== "All" ? locality : null]
              .filter(Boolean)
              .join(" · ") || "My search",
          locality: locality === "All" ? null : locality,
          status: intent === "All" ? null : intent,
          beds: minBedrooms > 0 ? minBedrooms : null,
          maxPrice: maxPrice < 4_00_00_000 ? maxPrice : null,
          types,
          emailAlerts: true,
        }),
      });
      if (res.status === 401) {
        showToast("Sign in to save search alerts", "info");
        router.push("/login?next=/account/searches");
        return;
      }
      if (!res.ok) throw new Error("Failed");
      showToast("Search saved — manage alerts anytime", "success");
    } catch {
      showToast("Could not save search", "error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Button variant="outline" size="sm" onClick={() => void save()} disabled={busy}>
      {busy ? "Saving…" : "Save search"}
    </Button>
  );
}
