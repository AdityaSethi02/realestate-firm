"use client";

import { useRouter } from "next/navigation";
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
  name: string;
  tagline: string;
  location: string;
  founderName: string;
  founderTitle: string;
  founderExperienceYears: number;
  founderClientsServed: number;
  founderBio: string;
  founderPhotoUrl: string;
  aboutIntro: string;
  aboutLocationBlurb: string;
  vision: string;
  mission: string;
  statsYears: number;
  statsClients: number;
  statsLocalities: number;
  statsListings: number;
  partners: string;
  whyUs: string;
  pillars: string;
  enquiryInterests: string;
  imageHero: string;
  imageAbout: string;
  imageCity: string;
}

function parseBlocks(raw: string, label: string) {
  const lines = raw
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
  const blocks = lines.map((line) => {
    const [title, ...rest] = line.split("|");
    return { title: (title ?? "").trim(), desc: rest.join("|").trim() };
  });
  if (!blocks.length || blocks.some((b) => !b.title || !b.desc)) {
    throw new Error(`${label}: use one "Title | Description" per line`);
  }
  return blocks;
}

function parseInterests(raw: string) {
  const lines = raw
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
  const items = lines.map((line) => {
    const [value, ...rest] = line.split("|");
    return { value: (value ?? "").trim(), label: rest.join("|").trim() };
  });
  if (!items.length || items.some((i) => !i.value || !i.label)) {
    throw new Error('Enquiry interests: use one "value | Label" per line');
  }
  return items;
}

export function SettingsForm({ initial }: { initial: SettingsValues }) {
  const router = useRouter();
  const [values, setValues] = useState<SettingsValues>(initial);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function update<K extends keyof SettingsValues>(key: K, value: SettingsValues[K]) {
    setValues((prev) => ({ ...prev, [key]: value }));
    setSaved(false);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSaved(false);
    setSaving(true);
    try {
      const partners = values.partners
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean);
      if (!partners.length) throw new Error("Add at least one partner (one per line)");

      const body = {
        email: values.email.trim(),
        phone: values.phone.trim(),
        whatsapp: values.whatsapp.trim(),
        address: values.address.trim(),
        hours: values.hours.trim(),
        instagram: values.instagram.trim() || null,
        facebook: values.facebook.trim() || null,
        youtube: values.youtube.trim() || null,
        name: values.name.trim(),
        tagline: values.tagline.trim(),
        location: values.location.trim(),
        founderName: values.founderName.trim(),
        founderTitle: values.founderTitle.trim(),
        founderExperienceYears: Number(values.founderExperienceYears),
        founderClientsServed: Number(values.founderClientsServed),
        founderBio: values.founderBio.trim(),
        founderPhotoUrl: values.founderPhotoUrl.trim(),
        aboutIntro: values.aboutIntro.trim(),
        aboutLocationBlurb: values.aboutLocationBlurb.trim(),
        vision: values.vision.trim(),
        mission: values.mission.trim(),
        statsYears: Number(values.statsYears),
        statsClients: Number(values.statsClients),
        statsLocalities: Number(values.statsLocalities),
        statsListings: Number(values.statsListings),
        partners,
        whyUs: parseBlocks(values.whyUs, "Why us"),
        pillars: parseBlocks(values.pillars, "Home pillars"),
        enquiryInterests: parseInterests(values.enquiryInterests),
        imageHero: values.imageHero.trim(),
        imageAbout: values.imageAbout.trim(),
        imageCity: values.imageCity.trim(),
      };

      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      await assertOk(res, "Failed to save settings");
      setSaved(true);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save settings");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Section title="Brand">
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Site name">
            <input
              required
              className={inputClass}
              value={values.name}
              onChange={(e) => update("name", e.target.value)}
            />
          </Field>
          <Field label="Tagline">
            <input
              required
              className={inputClass}
              value={values.tagline}
              onChange={(e) => update("tagline", e.target.value)}
            />
          </Field>
          <Field label="Location label" className="sm:col-span-2">
            <input
              required
              className={inputClass}
              value={values.location}
              onChange={(e) => update("location", e.target.value)}
            />
          </Field>
        </div>
      </Section>

      <Section title="Contact">
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Email">
            <input
              required
              type="email"
              className={inputClass}
              value={values.email}
              onChange={(e) => update("email", e.target.value)}
            />
          </Field>
          <Field label="Phone">
            <input
              required
              type="tel"
              className={inputClass}
              value={values.phone}
              onChange={(e) => update("phone", e.target.value)}
            />
          </Field>
          <Field label="WhatsApp number">
            <input
              required
              type="tel"
              className={inputClass}
              value={values.whatsapp}
              onChange={(e) => update("whatsapp", e.target.value)}
            />
          </Field>
          <Field label="Business hours">
            <input
              required
              className={inputClass}
              value={values.hours}
              onChange={(e) => update("hours", e.target.value)}
            />
          </Field>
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
          <Field label="Instagram URL">
            <input
              type="url"
              className={inputClass}
              value={values.instagram}
              onChange={(e) => update("instagram", e.target.value)}
            />
          </Field>
          <Field label="Facebook URL">
            <input
              type="url"
              className={inputClass}
              value={values.facebook}
              onChange={(e) => update("facebook", e.target.value)}
            />
          </Field>
          <Field label="YouTube URL">
            <input
              type="url"
              className={inputClass}
              value={values.youtube}
              onChange={(e) => update("youtube", e.target.value)}
            />
          </Field>
        </div>
      </Section>

      <Section title="Founder & about">
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Founder name">
            <input
              required
              className={inputClass}
              value={values.founderName}
              onChange={(e) => update("founderName", e.target.value)}
            />
          </Field>
          <Field label="Founder title">
            <input
              required
              className={inputClass}
              value={values.founderTitle}
              onChange={(e) => update("founderTitle", e.target.value)}
            />
          </Field>
          <Field label="Experience (years)">
            <input
              required
              type="number"
              min={0}
              className={inputClass}
              value={values.founderExperienceYears}
              onChange={(e) => update("founderExperienceYears", Number(e.target.value))}
            />
          </Field>
          <Field label="Clients served">
            <input
              required
              type="number"
              min={0}
              className={inputClass}
              value={values.founderClientsServed}
              onChange={(e) => update("founderClientsServed", Number(e.target.value))}
            />
          </Field>
          <Field label="Founder photo URL" className="sm:col-span-2">
            <input
              required
              className={inputClass}
              value={values.founderPhotoUrl}
              onChange={(e) => update("founderPhotoUrl", e.target.value)}
            />
          </Field>
          <Field label="Founder bio" className="sm:col-span-2">
            <textarea
              required
              rows={4}
              className={inputClass}
              value={values.founderBio}
              onChange={(e) => update("founderBio", e.target.value)}
            />
          </Field>
          <Field label="About page intro" className="sm:col-span-2">
            <textarea
              required
              rows={3}
              className={inputClass}
              value={values.aboutIntro}
              onChange={(e) => update("aboutIntro", e.target.value)}
            />
          </Field>
          <Field label="Location blurb" className="sm:col-span-2">
            <textarea
              required
              rows={3}
              className={inputClass}
              value={values.aboutLocationBlurb}
              onChange={(e) => update("aboutLocationBlurb", e.target.value)}
            />
          </Field>
          <Field label="Vision" className="sm:col-span-2">
            <textarea
              required
              rows={3}
              className={inputClass}
              value={values.vision}
              onChange={(e) => update("vision", e.target.value)}
            />
          </Field>
          <Field label="Mission" className="sm:col-span-2">
            <textarea
              required
              rows={3}
              className={inputClass}
              value={values.mission}
              onChange={(e) => update("mission", e.target.value)}
            />
          </Field>
        </div>
      </Section>

      <Section title="Home stats">
        <div className="grid gap-3 sm:grid-cols-4">
          {(
            [
              ["statsYears", "Years"],
              ["statsClients", "Clients"],
              ["statsLocalities", "Localities"],
              ["statsListings", "Listings"],
            ] as const
          ).map(([key, label]) => (
            <Field key={key} label={label}>
              <input
                required
                type="number"
                min={0}
                className={inputClass}
                value={values[key]}
                onChange={(e) => update(key, Number(e.target.value))}
              />
            </Field>
          ))}
        </div>
      </Section>

      <Section title="Partners (one per line)">
        <textarea
          required
          rows={6}
          className={inputClass}
          value={values.partners}
          onChange={(e) => update("partners", e.target.value)}
        />
      </Section>

      <Section title='Why us (one "Title | Description" per line)'>
        <textarea
          required
          rows={6}
          className={inputClass}
          value={values.whyUs}
          onChange={(e) => update("whyUs", e.target.value)}
        />
      </Section>

      <Section title='Home pillars (one "Title | Description" per line)'>
        <textarea
          required
          rows={5}
          className={inputClass}
          value={values.pillars}
          onChange={(e) => update("pillars", e.target.value)}
        />
      </Section>

      <Section title='Enquiry interests (one "value | Label" per line)'>
        <textarea
          required
          rows={8}
          className={inputClass}
          value={values.enquiryInterests}
          onChange={(e) => update("enquiryInterests", e.target.value)}
        />
      </Section>

      <Section title="Marketing images (URLs)">
        <div className="grid gap-3">
          <Field label="Hero image">
            <input
              required
              className={inputClass}
              value={values.imageHero}
              onChange={(e) => update("imageHero", e.target.value)}
            />
          </Field>
          <Field label="About / founder image">
            <input
              required
              className={inputClass}
              value={values.imageAbout}
              onChange={(e) => update("imageAbout", e.target.value)}
            />
          </Field>
          <Field label="City / location image">
            <input
              required
              className={inputClass}
              value={values.imageCity}
              onChange={(e) => update("imageCity", e.target.value)}
            />
          </Field>
        </div>
      </Section>

      <ErrorNote message={error} />
      {saved ? (
        <p role="status" className="rounded-md bg-accent-light px-3 py-2 text-sm text-accent">
          Saved. Public pages will refresh on next visit.
        </p>
      ) : null}

      <button type="submit" disabled={saving} className={primaryButtonClass}>
        {saving ? "Saving…" : "Save settings"}
      </button>
    </form>
  );
}
