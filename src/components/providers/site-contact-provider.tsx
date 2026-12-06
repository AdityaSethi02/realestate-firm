"use client";

import { createContext, useContext } from "react";
import { brand } from "@/lib/brand";
import type { SiteContact } from "@/types/content";
import { whatsappLinkFromContact } from "@/lib/contact";

const fallbackContact: SiteContact = {
  email: brand.contact.email,
  phone: brand.contact.phone,
  whatsapp: brand.contact.whatsapp,
  address: brand.contact.address,
  hours: brand.contact.hours,
  social: {
    instagram: brand.social.instagram,
    facebook: brand.social.facebook,
    youtube: brand.social.youtube,
  },
};

const SiteContactContext = createContext<SiteContact | null>(null);

export function SiteContactProvider({
  contact,
  children,
}: {
  contact: SiteContact;
  children: React.ReactNode;
}) {
  return (
    <SiteContactContext.Provider value={contact}>{children}</SiteContactContext.Provider>
  );
}

export function useSiteContact(): SiteContact {
  return useContext(SiteContactContext) ?? fallbackContact;
}

export function useWhatsAppLink(message?: string) {
  const contact = useSiteContact();
  return whatsappLinkFromContact(contact, message);
}
