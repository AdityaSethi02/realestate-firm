"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

interface DeletePropertyButtonProps {
  id: string;
  name: string;
}

export function DeletePropertyButton({ id, name }: DeletePropertyButtonProps) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function handleDelete() {
    if (
      !window.confirm(
        `Move "${name}" to trash? It will be hidden from the site. You can restore it later.`,
      )
    )
      return;
    setPending(true);
    try {
      const res = await fetch(`/api/admin/properties/${id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as { error?: string } | null;
        window.alert(data?.error ?? "Failed to delete property");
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
      onClick={handleDelete}
      disabled={pending}
      className="rounded-md px-2 py-1 text-sm font-medium text-error hover:bg-error/10 disabled:opacity-60"
    >
      {pending ? "Deleting…" : "Delete"}
    </button>
  );
}
