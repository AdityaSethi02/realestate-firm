import type { ReactNode } from "react";

export const inputClass =
  "h-9 w-full rounded-md border border-border bg-surface px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/30";
export const textareaClass =
  "w-full rounded-md border border-border bg-surface px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/30";
export const primaryButtonClass =
  "rounded-md bg-accent px-4 py-2 text-sm font-medium text-accent-foreground hover:opacity-90 disabled:opacity-60";
export const secondaryButtonClass =
  "rounded-md border border-border bg-surface px-3 py-1.5 text-sm font-medium hover:bg-accent-light disabled:opacity-60";

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function Field({
  label,
  children,
  className,
}: {
  label: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <label className={`block space-y-1 ${className ?? ""}`}>
      <span className="text-xs font-medium text-muted">{label}</span>
      {children}
    </label>
  );
}

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-3 rounded-lg border border-border bg-surface p-4">
      <h2 className="font-sans text-sm font-semibold uppercase tracking-wider text-muted-foreground">
        {title}
      </h2>
      {children}
    </section>
  );
}

export function ErrorNote({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <p
      role="alert"
      className="rounded-md border border-error/30 bg-error/10 px-3 py-2 text-sm text-error"
    >
      {message}
    </p>
  );
}

export function StatusPill({
  on,
  onLabel,
  offLabel,
}: {
  on: boolean;
  onLabel: string;
  offLabel: string;
}) {
  return (
    <span
      className={
        on
          ? "rounded-full bg-accent-light px-2 py-0.5 text-xs font-medium text-accent"
          : "rounded-full bg-background px-2 py-0.5 text-xs font-medium text-muted-foreground"
      }
    >
      {on ? onLabel : offLabel}
    </span>
  );
}

interface ApiErrorBody {
  error?: string;
  details?: { fieldErrors?: Record<string, string[] | undefined> };
}

/** Throw a readable Error from a failed admin API response. */
export async function assertOk(res: Response, fallback: string): Promise<void> {
  if (res.ok) return;
  const data = (await res.json().catch(() => ({}))) as ApiErrorBody;
  const fields = Object.keys(data.details?.fieldErrors ?? {});
  throw new Error(
    fields.length
      ? `${data.error ?? fallback}: check ${fields.join(", ")}`
      : (data.error ?? fallback),
  );
}
