import { Resend } from "resend";
import { getSiteContact } from "@/lib/data/settings";

function getResend() {
  const key = process.env.RESEND_API_KEY;
  if (!key) return null;
  return new Resend(key);
}

export type EnquiryEmailPayload = {
  type: "CONSULTATION" | "SITE_VISIT";
  name?: string | null;
  phone: string;
  email?: string | null;
  interest?: string | null;
  budget?: string | null;
  locality?: string | null;
  message?: string | null;
  preferredDate?: string | null;
  propertyName?: string | null;
  propertySlug?: string | null;
};

export async function sendEnquiryEmail(payload: EnquiryEmailPayload) {
  const resend = getResend();
  const contact = await getSiteContact();
  const to = (process.env.ADMIN_NOTIFY_EMAIL || contact.email)
    .split(",")
    .map((e) => e.trim())
    .filter(Boolean);
  const from =
    process.env.RESEND_FROM_EMAIL || "Tandon Realty <onboarding@resend.dev>";

  const subject =
    payload.type === "SITE_VISIT"
      ? `Site visit request${payload.propertyName ? ` — ${payload.propertyName}` : ""}`
      : `New consultation enquiry${payload.interest ? ` — ${payload.interest}` : ""}`;

  const lines = [
    `Type: ${payload.type}`,
    payload.name ? `Name: ${payload.name}` : null,
    `Phone: ${payload.phone}`,
    payload.email ? `Email: ${payload.email}` : null,
    payload.interest ? `Interest: ${payload.interest}` : null,
    payload.budget ? `Budget: ${payload.budget}` : null,
    payload.locality ? `Locality: ${payload.locality}` : null,
    payload.preferredDate ? `Preferred visit date: ${payload.preferredDate}` : null,
    payload.propertyName ? `Property: ${payload.propertyName}` : null,
    payload.propertySlug
      ? `Listing: ${process.env.APP_URL || ""}/properties/${payload.propertySlug}`
      : null,
    payload.message ? `Message:\n${payload.message}` : null,
  ].filter(Boolean);

  const text = lines.join("\n");

  if (!resend) {
    console.warn("[email] RESEND_API_KEY missing — logging enquiry instead:\n", text);
    return { ok: true as const, skipped: true };
  }

  await resend.emails.send({
    from,
    to,
    subject,
    text,
  });

  return { ok: true as const, skipped: false };
}
