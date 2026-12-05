// ======================================================
// FREEDOM DANCE STUDIO — SEO CONFIGURATION
// ======================================================

export const siteConfig = {
  name: "Freedom Dance Studio",

  url: "https://vegasfreedomdancestudio.com",

  language: "en-US",

  locale: "en_US",

  phone: "+1-725-724-0962",

  whatsapp: "17257240962",

  email: "freedomdancelasvegas@gmail.com",

  logo: "/branding/freedom-logo.png",

  favicon: "/branding/freedom-icon.png",

  defaultImage: "/branding/freedom-logo.png",

  address: {
    streetAddress: "3110 E Sunset Rd, Suite C",
    city: "Las Vegas",
    state: "NV",
    postalCode: "89120",
    country: "US",
  },

  serviceAreas: ["Las Vegas", "Henderson"],

  defaultTitle: "Freedom Dance Studio | Salsa, Bachata & Kizomba Las Vegas",

  defaultDescription:
    "Learn Salsa, Bachata, Kizomba and Konpa at Freedom Dance Studio in Las Vegas near Henderson. Explore dance classes, private lessons, events and studio rentals.",
};

// ======================================================
// PUBLIC PAGE SEO
// ======================================================

export const pageSEO = {
  "/": {
    title: "Dance Classes in Las Vegas | Freedom Dance Studio",

    description:
      "Learn Salsa, Bachata, Kizomba and Konpa in Las Vegas near Henderson. Beginner dance classes, private lessons, memberships and dance events.",

    index: true,
  },

  "/schedule": {
    title: "Weekly Dance Class Schedule | Freedom Dance Studio Las Vegas",

    description:
      "Explore our weekly Salsa, Bachata Sensual, Kizomba, Konpa and ladies styling classes in Las Vegas. Find your level and reserve your spot.",

    index: true,
  },

  "/pricing": {
    title: "Dance Class Prices & Memberships | Freedom Dance Studio",

    description:
      "Explore affordable dance memberships, group classes, private dance lessons and couples dance packages in Las Vegas near Henderson.",

    index: true,
  },

  "/instructors": {
    title: "Meet Our Dance Instructors | Freedom Dance Studio Las Vegas",

    description:
      "Meet our Salsa, Bachata, Kizomba, Konpa and independent dance instructors. Discover their specialties and teaching programs in Las Vegas.",

    index: true,
  },

  "/independent": {
    title: "Independent Dance Classes in Las Vegas | Freedom Dance Studio",

    description:
      "Discover Reparto, AfroDance, Reggaeton, Hip-Hop, Salsa Rueda, Twerk and other classes hosted by independent instructors in Las Vegas.",

    index: true,
  },

  "/events": {
    title:
      "Dance Events, Workshops & Socials in Las Vegas | Freedom Dance Studio",

    description:
      "Discover upcoming Salsa, Bachata and Kizomba socials, dance workshops, guest instructors, weekend intensives and live music events in Las Vegas.",

    index: true,
  },

  "/rental": {
    title:
      "Dance Studio Rental in Las Vegas & Henderson | Freedom Dance Studio",

    description:
      "Rent dance studio space in Las Vegas near Henderson for private lessons, rehearsals, workshops, fitness classes and private events.",

    index: true,
  },

  "/gallery": {
    title: "Dance Photos & Videos | Freedom Dance Studio Las Vegas",

    description:
      "Explore dance class videos, workshops, social dancing, performances and community moments at Freedom Dance Studio in Las Vegas.",

    index: true,
  },

  "/testimonials": {
    title: "Student Reviews & Experiences | Freedom Dance Studio Las Vegas",

    description:
      "Discover student testimonials, dance experiences and instructor interviews from the Freedom Dance Studio community in Las Vegas.",

    index: true,
  },

  // ==========================================
  // UNFINISHED PUBLIC PAGES
  // ==========================================

  "/classes": {
    title: "Explore Dance Classes | Freedom Dance Studio",

    description:
      "Discover dance classes and training programs at Freedom Dance Studio.",

    index: false,
  },

  // ==========================================
  // BOOKING AND ACCOUNT PAGES
  // ==========================================

  "/schedule/book": {
    title: "Reserve Your Dance Class | Freedom Dance Studio",

    index: false,
  },

  "/booking-success": {
    title: "Booking Confirmation | Freedom Dance Studio",

    index: false,
  },

  "/cart": {title:"Shopping Cart | Freedom Dance Studio",index:false},
  "/checkout/success": {title:"Order Confirmation | Freedom Dance Studio",index:false},
  "/checkout": {
    title: "Checkout | Freedom Dance Studio",

    index: false,
  },

  "/login": {
    title: "Sign In | Freedom Dance Studio",

    index: false,
  },

  "/register": {
    title: "Create an Account | Freedom Dance Studio",

    index: false,
  },

  "/forgot-password": {
    title: "Reset Password | Freedom Dance Studio",

    index: false,
  },

  "/unauthorized": {
    title: "Access Denied | Freedom Dance Studio",

    index: false,
  },
};

// ======================================================
// NORMALIZE PATH
// ======================================================

export function normalizePath(pathname = "/") {
  const cleanPath = pathname.replace(/\/+$/, "");

  return cleanPath || "/";
}

// ======================================================
// ABSOLUTE URL
// ======================================================

export function getAbsoluteUrl(path = "/") {
  const url = new URL(path, `${siteConfig.url}/`);

  return url.href;
}

// ======================================================
// PUBLIC INDEXABLE PAGES
// ======================================================

export const indexablePages = Object.entries(pageSEO)
  .filter(([, config]) => config.index === true)
  .map(([path]) => ({
    path,
    url: getAbsoluteUrl(path),
  }));

// ======================================================
// PRIVATE ROUTE TITLES
// ======================================================

const privateRouteTitles = {
  dashboard: "My Dashboard",
  profile: "My Profile",
  notifications: "Notifications",
  "notification-preferences": "Notification Preferences",
  dancer: "Member Dashboard",
  instructor: "Instructor Dashboard",
  manager: "Studio Management",
  admin: "Administration",
};

// ======================================================
// RESOLVE SEO BY ROUTE
// ======================================================

export function getPageSEO(pathname = "/") {
  const path = normalizePath(pathname);

  const config = pageSEO[path];

  if (config) {
    return {
      title: config.title || siteConfig.defaultTitle,

      description: config.description || siteConfig.defaultDescription,

      image: getAbsoluteUrl(config.image || siteConfig.defaultImage),

      canonical: config.index ? getAbsoluteUrl(path) : null,

      robots: config.index ? "index, follow" : "noindex, follow",

      index: config.index === true,
    };
  }

  // Individual event pages will receive their
  // own SEO metadata after event data is loaded.

  if (/^\/events\/[^/]+$/.test(path)) {
    return {
      title: "Dance Event | Freedom Dance Studio",

      description:
        "Discover dance workshops, socials and special events at Freedom Dance Studio in Las Vegas.",

      image: getAbsoluteUrl(siteConfig.defaultImage),

      canonical: null,

      robots: "noindex, follow",

      index: false,
    };
  }

  // Private and unknown routes are excluded
  // from indexing by default.

  const routeSection = path.split("/")[1];

  const privateTitle = privateRouteTitles[routeSection];

  return {
    title: privateTitle
      ? `${privateTitle} | Freedom Dance Studio`
      : "Page Not Found | Freedom Dance Studio",

    description: "",

    image: getAbsoluteUrl(siteConfig.defaultImage),

    canonical: null,

    robots: "noindex, follow",

    index: false,
  };
}

export default siteConfig;
