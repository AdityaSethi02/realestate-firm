export interface JournalPost {
  id?: string;
  slug: string;
  title: string;
  excerpt: string;
  body: string[];
  date: string;
  readMinutes: number;
  category: string;
  image: string;
  published?: boolean;
}

export interface FaqItem {
  id?: string;
  question: string;
  answer: string;
  sortOrder?: number;
  page?: string;
}

export interface Review {
  id: string;
  propertyId?: string | null;
  guestName: string;
  role: string;
  rating: number;
  comment: string;
  date: string;
  published: boolean;
  response?: string | null;
}

export interface ServiceItem {
  id?: string;
  title: string;
  desc: string;
  sortOrder?: number;
}

export interface SiteContact {
  email: string;
  phone: string;
  whatsapp: string;
  address: string;
  hours: string;
  social: {
    instagram: string;
    facebook: string;
    youtube: string;
  };
}
