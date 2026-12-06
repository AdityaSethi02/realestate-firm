"use client";

import { useState, type FormEvent } from "react";
import {
  ErrorNote,
  Field,
  Section,
  assertOk,
  inputClass,
  primaryButtonClass,
} from "@/components/admin/form-ui";

export interface SettingsValues {
  email: string;
  phone: string;
  whatsapp: string;
  address: string;
  hours: string;
  instagram: string;
  facebook: string;
  youtube: string;
}

type Key = keyof SettingsValues;

const contactFields: { key: Key; label: string; type?: string; placeholder?: string }[] = [
  { key: "email", label: "Email", type: "email" },
  { key: "phone", label: "Phone", type: "tel" },
  { key: "whatsapp", label: "WhatsApp number", type: "tel", placeholder: "Digits with country code" },
  { key: "hours", label: "Business hours" },
];

const socialFields: { key: Key; label: string }[] = [
  { key: "instagram", label: "Instagram URL" },
  { key: "facebook", label: "Facebook URL" },
  { key: "youtube", label: "YouTube URL" },
];

export function SettingsForm({ initial }: { initial: SettingsValues }) {
  const [values, setValues] = useState<SettingsValues>(initial);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function update(key: Key, value: string) {
    setValues((prev) => ({ ...prev, [key]: value }));
    setSaved(false);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSaved(false);
    setSaving(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: values.email.trim(),
          phone: values.phone.trim(),
          whatsapp: values.whatsapp.trim(),
          address: values.address.trim(),
          hours: values.hours.trim(),
          instagram: values.instagram.trim() || null,
          facebook: values.facebook.trim() || null,
          youtube: values.youtube.trim() || null,
        }),
      });
      await assertOk(res, "Failed to save settings");
      setSaved(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save settings");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Section title="Contact">
        <div className="grid gap-3 sm:grid-cols-2">
          {contactFields.map((f) => (
            <Field key={f.key} label={f.label}>
              <input
                required
                type={f.type ?? "text"}
                placeholder={f.placeholder}
                className={inputClass}
                value={values[f.key]}
                onChange={(e) => update(f.key, e.target.value)}
              />
            </Field>
          ))}
          <Field label="Address" className="sm:col-span-2">
            <input
              required
              className={inputClass}
              value={values.address}
              onChange={(e) => update("address", e.target.value)}
            />
          </Field>
        </div>
      </Section>

      <Section title="Social">
        <div className="grid gap-3 sm:grid-cols-2">
          {socialFields.map((f) => (
            <Field key={f.key} label={f.label}>
              <input
                type="url"
                placeholder="https://…"
                className={inputClass}
                value={values[f.key]}
                onChange={(e) => update(f.key, e.target.value)}
              />
            </Field>
          ))}
        </div>
      </Section>

      <ErrorNote message={error} />
      {saved ? (
        <p role="status" className="rounded-md bg-accent-light px-3 py-2 text-sm text-accent">
          Saved.
        </p>
      ) : null}

      <button type="submit" disabled={saving} className={primaryButtonClass}>
        {saving ? "Saving…" : "Save settings"}
      </button>
    </form>
  );
}
