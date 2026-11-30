import { Link } from "react-router-dom";

import {
  ArrowUpRight,
  CalendarDays,
  Clock,
  Building2,
  Wallet,
  GraduationCap,
  Users,
  Camera,
  MessageSquare,
  MapPin,
  Phone,
  Mail,
  MessageCircle,
  Navigation,
  Heart,
} from "lucide-react";

// ==========================================
// FOOTER NAVIGATION
// ==========================================

const exploreLinks = [
  {
    label: "Upcoming Events",
    to: "/events",
    icon: CalendarDays,
  },
  {
    label: "Class Schedule",
    to: "/schedule",
    icon: Clock,
  },
  {
    label: "Studio Rental",
    to: "/rental",
    icon: Building2,
  },
  {
    label: "Pricing & Memberships",
    to: "/pricing",
    icon: Wallet,
  },
];

const communityLinks = [
  {
    label: "Our Instructors",
    to: "/instructors",
    icon: GraduationCap,
  },
  {
    label: "Independent Classes",
    to: "/independent",
    icon: Users,
  },
  {
    label: "Photo Gallery",
    to: "/gallery",
    icon: Camera,
  },
  {
    label: "Testimonials",
    to: "/testimonials",
    icon: MessageSquare,
  },
];

// ==========================================
// CONTACT INFORMATION
// ==========================================

const studio = {
  name: "Freedom Dance Studio",
  phone: "(725) 724-0962",
  phoneLink: "+17257240962",
  whatsapp: "17257240962",
  email: "freedomdancelasvegas@gmail.com",
  address: "3110 E Sunset Rd, Suite C",
  city: "Las Vegas, NV 89120",
};

const directionsUrl =
  "https://www.google.com/maps/search/?api=1&query=" +
  encodeURIComponent(`${studio.name}, ${studio.address}, ${studio.city}`);

const whatsappUrl =
  `https://wa.me/${studio.whatsapp}?text=` +
  encodeURIComponent(
    "Hello Freedom Dance Studio! I would like more information about your studio.",
  );

// ==========================================
// SHARED STYLES
// ==========================================

const focusStyle =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400";

const headingStyle =
  "mb-5 text-xs font-bold uppercase tracking-[0.2em] text-amber-400";

// ==========================================
// FOOTER LINK GROUP
// ==========================================

function FooterLinks({ title, links }) {
  return (
    <nav aria-label={title}>
      <h2 className={headingStyle}>{title}</h2>

      <ul className="space-y-1">
        {links.map(({ label, to, icon: Icon }) => (
          <li key={to}>
            <Link
              to={to}
              className={`group flex min-h-10 items-center gap-2.5 rounded-md text-sm text-zinc-400 transition-colors hover:text-amber-400 ${focusStyle}`}
            >
              <Icon
                aria-hidden="true"
                className="size-4 shrink-0 text-amber-500/70 transition-colors group-hover:text-amber-400"
              />

              <span className="min-w-0">{label}</span>

              <ArrowUpRight
                aria-hidden="true"
                className="size-3 shrink-0 opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
              />
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

// ==========================================
// MAIN FOOTER
// ==========================================

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="relative isolate border-t border-amber-500/20 bg-[#09090b] text-white">
      {/* DECORATIVE GOLD GRADIENT */}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_left,rgba(245,158,11,0.07),transparent_50%)]"
      />

      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-amber-400/70 to-transparent"
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* MAIN FOOTER CONTENT */}

        <div className="grid grid-cols-1 gap-10 py-10 sm:grid-cols-2 sm:py-12 lg:grid-cols-[1.15fr_0.9fr_0.9fr_1.35fr] lg:gap-8">
          {/* OFFICIAL BRAND LOGO */}

          <div className="flex min-w-0 flex-col items-center text-center sm:items-start sm:text-left">
            <Link
              to="/"
              aria-label="Freedom Dance Studio — Home"
              className={`group inline-flex rounded-xl ${focusStyle}`}
            >
              <img
                src="/branding/freedom-logo.png"
                alt="Freedom Dance Studio"
                width={160}
                height={160}
                loading="lazy"
                decoding="async"
                className="size-36 object-contain transition-transform duration-300 group-hover:scale-105 sm:size-40"
              />
            </Link>

            <p className="mt-4 text-[10px] font-semibold uppercase tracking-[0.25em] text-amber-400">
              Dance. Connect. Belong.
            </p>

            <p className="mt-3 max-w-xs text-sm leading-relaxed text-zinc-400">
              Find your rhythm, build your confidence, and become part of our
              dance community in Las Vegas.
            </p>

            <div className="mt-5 flex flex-wrap justify-center gap-2 sm:justify-start">
              {["Salsa", "Bachata", "Kizomba", "Konpa"].map((style) => (
                <span
                  key={style}
                  className="rounded-full border border-amber-500/15 bg-amber-500/5 px-3 py-1 text-[11px] font-medium text-amber-400/90"
                >
                  {style}
                </span>
              ))}
            </div>
          </div>

          {/* EXPLORE */}

          <FooterLinks title="Explore Freedom" links={exploreLinks} />

          {/* COMMUNITY */}

          <FooterLinks title="Our Community" links={communityLinks} />

          {/* CONTACT INFORMATION */}

          <div className="min-w-0">
            <h2 className={headingStyle}>Come Dance With Us</h2>

            <address className="space-y-4 not-italic">
              {/* ADDRESS */}

              <a
                href={directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={`group flex items-start gap-3 rounded-lg ${focusStyle}`}
              >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-amber-500/15 bg-amber-500/5">
                  <MapPin
                    aria-hidden="true"
                    className="size-5 text-amber-400"
                  />
                </span>

                <span className="min-w-0">
                  <span className="block text-xs font-medium text-zinc-500">
                    Visit Our Studio
                  </span>

                  <span className="mt-1 block text-sm leading-relaxed text-zinc-300 transition-colors group-hover:text-amber-400">
                    {studio.address}
                    <br />
                    {studio.city}
                  </span>
                </span>
              </a>

              {/* PHONE */}

              <a
                href={`tel:${studio.phoneLink}`}
                className={`group flex items-center gap-3 rounded-lg ${focusStyle}`}
              >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-amber-500/15 bg-amber-500/5">
                  <Phone aria-hidden="true" className="size-4 text-amber-400" />
                </span>

                <span className="min-w-0">
                  <span className="block text-xs text-zinc-500">
                    Call or Text
                  </span>

                  <span className="mt-1 block text-sm text-zinc-300 transition-colors group-hover:text-amber-400">
                    {studio.phone}
                  </span>
                </span>
              </a>

              {/* EMAIL */}

              <a
                href={`mailto:${studio.email}`}
                className={`group flex items-center gap-3 rounded-lg ${focusStyle}`}
              >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-amber-500/15 bg-amber-500/5">
                  <Mail aria-hidden="true" className="size-4 text-amber-400" />
                </span>

                <span className="min-w-0">
                  <span className="block text-xs text-zinc-500">Email Us</span>

                  <span className="mt-1 block break-all text-xs leading-relaxed text-zinc-300 transition-colors group-hover:text-amber-400">
                    {studio.email}
                  </span>
                </span>
              </a>
            </address>

            {/* CONTACT BUTTONS */}

            <div className="mt-6 grid grid-cols-1 gap-2 min-[380px]:grid-cols-2 sm:grid-cols-1 xl:grid-cols-2">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-amber-400 px-3 py-3 text-xs font-bold text-zinc-950 transition-colors hover:bg-amber-300 ${focusStyle}`}
              >
                <MessageCircle aria-hidden="true" className="size-4 shrink-0" />
                WhatsApp
              </a>

              <a
                href={directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-amber-500/30 px-3 py-3 text-xs font-semibold text-amber-400 transition-colors hover:bg-amber-500/10 ${focusStyle}`}
              >
                <Navigation aria-hidden="true" className="size-4 shrink-0" />
                Directions
              </a>
            </div>
          </div>
        </div>

        {/* CALL TO ACTION */}

        <div className="mb-8 flex flex-col items-center justify-between gap-5 rounded-2xl border border-amber-500/15 bg-gradient-to-r from-amber-500/10 via-zinc-900/70 to-zinc-900/30 p-5 text-center sm:flex-row sm:p-6 sm:text-left">
          <div>
            <h2 className="text-lg font-bold text-white">
              Your dance journey starts here.
            </h2>

            <p className="mt-1 text-sm text-zinc-400">
              No experience needed. Everyone is welcome.
            </p>
          </div>

          <Link
            to="/schedule"
            className={`inline-flex min-h-11 w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-amber-400 px-5 py-3 text-sm font-bold text-zinc-950 transition-colors hover:bg-amber-300 sm:w-auto ${focusStyle}`}
          >
            <CalendarDays aria-hidden="true" className="size-4" />
            Book a Class
            <ArrowUpRight aria-hidden="true" className="size-4" />
          </Link>
        </div>

        {/* COPYRIGHT */}

        <div className="flex flex-col items-center justify-between gap-3 border-t border-white/10 py-5 text-center md:flex-row md:text-left">
          <p className="text-xs leading-relaxed text-zinc-500">
            © {currentYear} Freedom Dance Studio. All rights reserved.
          </p>

          <p className="flex items-center justify-center gap-1.5 text-xs text-zinc-500">
            Made with
            <Heart
              aria-hidden="true"
              className="size-3.5 fill-amber-400 text-amber-400"
            />
            for the love of dance.
          </p>

          <span className="text-xs font-medium tracking-wide text-amber-400/80">
            Las Vegas • Henderson
          </span>
        </div>
      </div>
    </footer>
  );
}
