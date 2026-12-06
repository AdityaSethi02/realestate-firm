"use client";

import { createContext, useContext } from "react";
import type { SiteContact, SiteContent } from "@/types/content";
import { whatsappLinkFromContact } from "@/lib/contact";

const SiteContentContext = createContext<SiteContent | null>(null);

export function SiteContactProvider({
  content,
  children,
}: {
  content: SiteContent;
  children: React.ReactNode;
}) {
  return (
    <SiteContentContext.Provider value={content}>{children}</SiteContentContext.Provider>
  );
}

export function useSiteContent(): SiteContent {
  const value = useContext(SiteContentContext);
  if (!value) {
    throw new Error("useSiteContent must be used within SiteContactProvider");
  }
  return value;
}

export function useSiteContact(): SiteContact {
  return useSiteContent().contact;
}

export function useWhatsAppLink(message?: string) {
  const contact = useSiteContact();
  return whatsappLinkFromContact(contact, message);
}
