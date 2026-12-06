"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function RestorePropertyButton({ id, name }: { id: string; name: string }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function handleRestore() {
    if (!window.confirm(`Restore "${name}" to the active properties list?`)) return;
    setPending(true);
    try {
      const res = await fetch(`/api/admin/properties/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "restore" }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as { error?: string } | null;
        window.alert(data?.error ?? "Failed to restore property");
        return;
      }
      router.refresh();
    } finally {
      setPending(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleRestore}
      disabled={pending}
      className="rounded-md px-2 py-1 text-sm font-medium text-accent hover:bg-accent-light disabled:opacity-60"
    >
      {pending ? "Restoring…" : "Restore"}
    </button>
  );
}
