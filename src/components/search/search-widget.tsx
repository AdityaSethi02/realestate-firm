"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { allListingStatuses, type ListingStatus } from "@/types/listing";

interface SearchWidgetProps {
  variant?: "hero" | "inline";
  className?: string;
  localities?: string[];
  locationLabel?: string;
}

export function SearchWidget({
  variant = "hero",
  className,
  localities = [],
  locationLabel = "the city",
}: SearchWidgetProps) {
  const router = useRouter();
  const [locality, setLocality] = useState("All");
  const [status, setStatus] = useState<ListingStatus | "All">("For Sale");
  const [bedrooms, setBedrooms] = useState("0");

  const handleSearch = () => {
    const params = new URLSearchParams();
    if (locality !== "All") params.set("locality", locality);
    if (status !== "All") params.set("status", status);
    if (bedrooms !== "0") params.set("beds", bedrooms);
    const qs = params.toString();
    router.push(qs ? `/properties?${qs}` : "/properties");
  };

  return (
    <div
      className={cn(
        "relative z-20 overflow-visible rounded-xl border border-border bg-surface shadow-soft",
        variant === "hero" ? "p-3 sm:p-4" : "p-3",
        className,
      )}
    >
      <div
        className={cn(
          "grid gap-3 overflow-visible",
          variant === "hero"
            ? "sm:grid-cols-2 lg:grid-cols-[1.2fr_1fr_1fr_auto]"
            : "sm:grid-cols-2 lg:grid-cols-4",
        )}
      >
        <Select
          label="Locality"
          aria-label="Locality"
          value={locality}
          onChange={setLocality}
          options={[
            { value: "All", label: `All in ${locationLabel}` },
            ...localities.map((l) => ({ value: l, label: l })),
          ]}
        />
        <Select
          label="Looking to"
          aria-label="Listing status"
          value={status}
          onChange={(v) => setStatus(v as ListingStatus | "All")}
          options={[
            { value: "All", label: "Buy / Rent / Lease" },
            ...allListingStatuses.map((s) => ({ value: s, label: s })),
          ]}
        />
        <Select
          label="Bedrooms"
          aria-label="Bedrooms"
          value={bedrooms}
          onChange={setBedrooms}
          options={[
            { value: "0", label: "Any" },
            { value: "1", label: "1+ BHK" },
            { value: "2", label: "2+ BHK" },
            { value: "3", label: "3+ BHK" },
            { value: "4", label: "4+ BHK" },
          ]}
        />
        <div className="flex items-end">
          <Button fullWidth onClick={handleSearch}>
            Search
          </Button>
        </div>
      </div>
    </div>
  );
}
