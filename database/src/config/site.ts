/**
 * Site-wide configuration: brand, navigation, stores and links.
 * This is the single source for store details. Do not hard-code them in
 * components. (May move to Sanity later; keep this shape.)
 */

export type Store = {
  /** URL-safe identifier, used for /stores/[slug]. */
  slug: string;
  name: string;
  address: {
    street: string;
    town: string;
    postcode: string;
  };
  /** E.164 format, used for tel: links and JSON-LD. */
  phone: string;
  /** Human-readable UK format. */
  phoneDisplay: string;
  /**
   * false hides the store from the fallback list shown when the database is
   * down. The live switch is "Active" in /admin/stores (stores.is_active).
   */
  isActive?: boolean;
};

export type NavItem = {
  label: string;
  href: string;
  description?: string;
};

export const siteConfig = {
  name: "RefurbednUsed",
  tagline: "Sell your phone for cash. Buy refurbished with confidence.",
  description:
    "Get an instant quote for your used phone, or buy a graded refurbished phone with warranty. Visit our store in North Shields.",
  locale: "en-GB",
  currency: "GBP",
} as const;

export const mainNav: NavItem[] = [
  { label: "Sell", href: "/sell", description: "Get an instant trade-in quote" },
  { label: "Shop", href: "/shop", description: "Refurbished phones with warranty" },
  { label: "Stores", href: "/stores", description: "Find a store near you" },
  { label: "Help", href: "/help", description: "FAQs, delivery and returns" },
];

/** Footer links after the main sections. */
export const footerExtraNav: NavItem[] = [
  { label: "Guides", href: "/guides", description: "Phone prices, wiping and grading" },
];

export const stores: Store[] = [
  {
    slug: "metrotech-north-shields",
    name: "MetroTech",
    address: { street: "77A Rudyerd Street", town: "North Shields", postcode: "NE29 6RR" },
    phone: "+441913800456",
    phoneDisplay: "0191 380 0456",
  },
  {
    slug: "fairtech-south-shields",
    name: "FairTech",
    address: { street: "2 King St", town: "South Shields", postcode: "NE33 1HT" },
    phone: "+441914472311",
    phoneDisplay: "0191 447 2311",
    // Closed to the public for now (switch back on in /admin/stores).
    isActive: false,
  },
  {
    slug: "fairtech-north-shields",
    name: "FairTech",
    address: { street: "20B Saville Street (West)", town: "North Shields", postcode: "NE29 6QR" },
    phone: "+441914358411",
    phoneDisplay: "0191 435 8411",
    // Closed to the public for now (switch back on in /admin/stores).
    isActive: false,
  },
];

/**
 * Starting details the seed fills in only where a store's value is empty
 * (staff edit them in /admin/stores after that). Coordinates are the
 * postcode centre (postcodes.io); move the pin to the shop front in admin.
 */
export const storeSeedDetails: Record<
  string,
  { latitude: number; longitude: number; nearestMetro: string }
> = {
  "metrotech-north-shields": {
    latitude: 55.007484,
    longitude: -1.447419,
    nearestMetro: "North Shields Metro station is a short walk away.",
  },
  "fairtech-south-shields": {
    latitude: 54.998719,
    longitude: -1.432955,
    nearestMetro: "South Shields Metro station is a short walk away.",
  },
  "fairtech-north-shields": {
    latitude: 55.006602,
    longitude: -1.447087,
    nearestMetro: "North Shields Metro station is a short walk away.",
  },
};

/** Where posted trade-ins are sent. */
export const RECEIVING_STORE_SLUG = "metrotech-north-shields";

/** The company behind the site, shown in the footer. */
export const companyInfo = {
  legalName: "Pro-Tech Accessories Ltd.",
  tradingName: "refurbnused",
  registeredIn: "England and Wales",
  companyNumber: "10502802",
} as const;

export const legalNav: NavItem[] = [
  { label: "Terms and conditions", href: "/terms" },
  { label: "Privacy policy", href: "/privacy" },
  { label: "Cookie policy", href: "/cookies" },
  { label: "Returns and refunds", href: "/returns" },
  { label: "Warranty", href: "/warranty" },
  { label: "Accessibility", href: "/accessibility" },
];

export type SocialLink = {
  label: string;
  href: string;
};

// TODO: replace with the real RefurbednUsed profile URLs.
export const socialLinks: SocialLink[] = [
  { label: "Facebook", href: "https://www.facebook.com/" },
  { label: "Instagram", href: "https://www.instagram.com/" },
  { label: "TikTok", href: "https://www.tiktok.com/" },
  { label: "X", href: "https://x.com/" },
];
