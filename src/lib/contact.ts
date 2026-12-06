import type { SiteContact } from "@/types/content";

export function whatsappLinkFromContact(contact: SiteContact, message?: string) {
  const phone = contact.whatsapp.replace(/\D/g, "");
  const base = `https://wa.me/${phone}`;
  if (!message) return base;
  return `${base}?text=${encodeURIComponent(message)}`;
}
