"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

interface DeleteButtonProps {
  /** Admin API endpoint, e.g. `/api/admin/areas/abc`. */
  endpoint: string;
  /** Human label for the confirm dialog. */
  name: string;
  /** Called after successful delete instead of router.refresh(). */
  onDeleted?: () => void;
  /** Navigate here after delete (used on edit pages). */
  redirectTo?: string;
}

export function DeleteButton({ endpoint, name, onDeleted, redirectTo }: DeleteButtonProps) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function handleDelete() {
    if (!window.confirm(`Delete "${name}"? This cannot be undone.`)) return;
    setPending(true);
    try {
      const res = await fetch(endpoint, { method: "DELETE" });
      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as { error?: string } | null;
        window.alert(data?.error ?? "Failed to delete");
        return;
      }
      if (onDeleted) onDeleted();
      if (redirectTo) router.push(redirectTo);
      router.refresh();
    } finally {
      setPending(false);
    }
  }

  return (
    <button
      type="button"
      onClick={() => void handleDelete()}
      disabled={pending}
      className="rounded-md px-2 py-1 text-sm font-medium text-error hover:bg-error/10 disabled:opacity-60"
    >
      {pending ? "Deleting…" : "Delete"}
    </button>
  );
}
