import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Clock,
  MapPin,
  Users,
  Ticket,
  CheckCircle2,
  AlertCircle,
  Loader2,
  RefreshCw,
  ImageOff,
  Sparkles,
  MessageCircle,
  ExternalLink,
  Maximize2,
  X,
  Music2,
  Info,
  ShieldCheck,
} from "lucide-react";

import api from "@/api/axios";
import SEO from "../../components/seo/SEO";

// ======================================================
// STUDIO CONFIGURATION
// ======================================================

const WHATSAPP_NUMBER = "17257240962";

const TIMEZONE = "America/Los_Angeles";

// Online reservations will be enabled in a future phase.

const ONLINE_BOOKING_READY = false;

// ======================================================
// FORMATTERS
// ======================================================

const formatDate = (value) => {
  if (!value) return "To be announced";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "To be announced";
  }

  return new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
};

const formatDateRange = (start, end) => {
  if (!start) return "To be announced";

  if (!end || start.slice(0, 10) === end.slice(0, 10)) {
    return formatDate(start);
  }

  return `${formatDate(start)} – ${formatDate(end)}`;
};

const formatDateTime = (value, timezone = TIMEZONE) => {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: timezone,
    timeZoneName: "short",
  }).format(date);
};

const formatTime = (value, timezone = TIMEZONE) => {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  return new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
    timeZone: timezone,
  }).format(date);
};

const formatTimeRange = (item, timezone) => {
  if (item.startsAt && item.endsAt) {
    return `${formatTime(item.startsAt, timezone)} – ${formatTime(
      item.endsAt,
      timezone,
    )}`;
  }

  return item.timeLabel || "Time to be announced";
};

const formatMoney = (cents) => {
  if (!Number.isInteger(cents) || cents < 0) {
    return "To be announced";
  }

  if (cents === 0) return "Free";

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(cents / 100);
};

const formatType = (type) => type?.replaceAll("_", " ") || "SPECIAL EVENT";

// ======================================================
// REUSABLE SECTION
// ======================================================

const Section = ({ title, icon: Icon, children, description }) => (
  <section className="rounded-3xl border border-zinc-800 bg-zinc-900/60 p-6 md:p-8">
    <div className="mb-6 flex items-start gap-4">
      {Icon && (
        <div className="shrink-0 rounded-xl bg-yellow-400/10 p-3 text-yellow-400">
          <Icon size={24} />
        </div>
      )}

      <div>
        <h2 className="text-2xl font-bold text-white">{title}</h2>

        {description && (
          <p className="mt-2 text-sm leading-relaxed text-zinc-400">
            {description}
          </p>
        )}
      </div>
    </div>

    {children}
  </section>
);

// ======================================================
// INFORMATION ROW
// ======================================================

const InformationRow = ({ icon: Icon, label, children }) => (
  <div className="flex items-start gap-4">
    <div className="rounded-xl bg-yellow-400/10 p-3 text-yellow-400">
      <Icon size={21} />
    </div>

    <div className="min-w-0 flex-1">
      <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
        {label}
      </p>

      <div className="mt-1 break-words font-medium leading-relaxed text-white">
        {children}
      </div>
    </div>
  </div>
);

// ======================================================
// EVENT FLYER
// ======================================================

const EventFlyer = ({ event }) => {
  const [failed, setFailed] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);

  useEffect(() => {
    setFailed(false);
    setPreviewOpen(false);
  }, [event.imageUrl]);

  useEffect(() => {
    if (!previewOpen) return;

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setPreviewOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;

      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [previewOpen]);

  return (
    <>
      <div className="relative overflow-hidden rounded-3xl border border-zinc-800 bg-black">
        {!event.imageUrl || failed ? (
          <div className="flex min-h-[380px] flex-col items-center justify-center text-zinc-500">
            <ImageOff size={52} />

            <p className="mt-4 text-sm">Event flyer coming soon</p>
          </div>
        ) : (
          <>
            <button
              type="button"
              onClick={() => setPreviewOpen(true)}
              aria-label="View full event flyer"
              className="group relative block w-full cursor-zoom-in"
            >
              <img
                src={event.imageUrl}
                alt={`${event.title} flyer`}
                fetchPriority="high"
                onError={() => setFailed(true)}
                className="max-h-[700px] w-full object-contain"
              />

              <span className="absolute bottom-4 right-4 flex items-center gap-2 rounded-xl bg-black/80 px-4 py-3 text-sm font-semibold text-white backdrop-blur transition group-hover:bg-yellow-400 group-hover:text-black">
                <Maximize2 size={17} />
                View Full Flyer
              </span>
            </button>
          </>
        )}
      </div>

      {previewOpen && !failed && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${event.title} flyer preview`}
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/95 p-4 backdrop-blur"
          onClick={() => setPreviewOpen(false)}
        >
          <button
            type="button"
            autoFocus
            aria-label="Close flyer preview"
            onClick={() => setPreviewOpen(false)}
            className="absolute right-5 top-5 rounded-full bg-zinc-800 p-3 text-white hover:bg-yellow-400 hover:text-black"
          >
            <X size={25} />
          </button>

          <img
            src={event.imageUrl}
            alt={`${event.title} full flyer`}
            className="max-h-[90vh] max-w-full rounded-xl object-contain"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </>
  );
};

// ======================================================
// EVENT SCHEDULE
// ======================================================

const EventSchedule = ({ event }) => {
  const sessions = event.sessions || [];

  const timezone = event.timezone || TIMEZONE;

  const groupedSessions = sessions.reduce((groups, session) => {
    const date = session.sessionDate?.slice(0, 10) || "TBA";

    if (!groups[date]) {
      groups[date] = [];
    }

    groups[date].push(session);

    return groups;
  }, {});

  return (
    <Section
      title="Event Schedule"
      icon={CalendarDays}
      description="Explore the workshops and activities planned for this event."
    >
      {sessions.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-700 bg-black/30 p-8 text-center">
          <CalendarDays size={38} className="mx-auto text-yellow-400" />

          <h3 className="mt-4 font-bold">Detailed Schedule Coming Soon</h3>

          <p className="mt-2 text-sm text-zinc-400">
            Check back for additional event information.
          </p>
        </div>
      ) : (
        <div className="space-y-8">
          {Object.entries(groupedSessions)
            .sort(([a], [b]) => a.localeCompare(b))
            .map(([date, daySessions]) => (
              <div key={date}>
                <h3 className="mb-4 flex items-center gap-3 border-b border-yellow-400/20 pb-4 font-bold text-yellow-400">
                  <CalendarDays size={19} />

                  {date === "TBA" ? "Date to be announced" : formatDate(date)}
                </h3>

                <div className="space-y-4">
                  {daySessions.map((session) => (
                    <article
                      key={session.id}
                      className="rounded-2xl border border-zinc-800 bg-zinc-950 p-5"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <span className="text-xs font-bold uppercase tracking-widest text-yellow-400">
                          {formatType(session.type)}
                        </span>

                        {session.level && (
                          <span className="rounded-full border border-zinc-700 bg-zinc-800 px-3 py-1 text-xs text-zinc-300">
                            {session.level}
                          </span>
                        )}
                      </div>

                      <h4 className="mt-3 text-xl font-bold">
                        {session.title}
                      </h4>

                      <div className="mt-4 space-y-3 text-sm text-zinc-300">
                        <div className="flex items-center gap-3">
                          <Clock
                            size={17}
                            className="shrink-0 text-yellow-400"
                          />

                          {formatTimeRange(session, timezone)}
                        </div>

                        {session.durationLabel && (
                          <p className="pl-7 text-xs text-zinc-500">
                            {session.durationLabel}
                          </p>
                        )}

                        {session.instructorName && (
                          <div className="flex items-center gap-3">
                            <Users
                              size={17}
                              className="shrink-0 text-yellow-400"
                            />

                            {session.instructorName}
                          </div>
                        )}

                        {(session.location || session.room?.name) && (
                          <div className="flex items-center gap-3">
                            <MapPin
                              size={17}
                              className="shrink-0 text-yellow-400"
                            />

                            {[session.location, session.room?.name]
                              .filter(Boolean)
                              .join(" · ")}
                          </div>
                        )}
                      </div>

                      {session.description && (
                        <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-zinc-400">
                          {session.description}
                        </p>
                      )}
                    </article>
                  ))}
                </div>
              </div>
            ))}
        </div>
      )}
    </Section>
  );
};

// ======================================================
// TICKET CARD
// ======================================================

const TicketCard = ({ ticket, event }) => {
  const now = Date.now();

  const saleStarts = ticket.salesStartAt
    ? new Date(ticket.salesStartAt).getTime()
    : null;

  const saleEnds = ticket.salesEndAt
    ? new Date(ticket.salesEndAt).getTime()
    : null;

  const upcoming = saleStarts !== null && saleStarts > now;

  const ended = saleEnds !== null && saleEnds <= now;

  const includedSessions = (event.sessions || []).filter((session) =>
    (ticket.sessionIds || []).includes(session.id),
  );

  const status = ended
    ? "Sales Ended"
    : upcoming
      ? "Coming Soon"
      : ticket.isOnSale
        ? "Current Price"
        : "Unavailable";

  const timezone = event.timezone || TIMEZONE;

  return (
    <article
      className={`rounded-2xl border p-5 transition ${
        ticket.isOnSale && !ended && !upcoming
          ? "border-yellow-400/30 bg-yellow-400/5"
          : "border-zinc-800 bg-zinc-950"
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex-1">
          <div className="mb-3 inline-flex rounded-full bg-zinc-800 px-3 py-1 text-xs font-semibold text-zinc-300">
            {status}
          </div>

          <h3 className="text-lg font-bold">{ticket.name}</h3>
        </div>

        <div className="text-right">
          <p className="text-3xl font-black text-yellow-400">
            {formatMoney(ticket.priceCents)}
          </p>

          <p className="mt-1 text-xs text-zinc-500">Per ticket</p>
        </div>
      </div>

      {ticket.description && (
        <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-zinc-400">
          {ticket.description}
        </p>
      )}

      {upcoming && (
        <div className="mt-4 flex items-start gap-2 rounded-xl bg-blue-500/5 p-3 text-xs text-blue-300">
          <Clock size={16} className="shrink-0" />

          <span>
            Sales begin {formatDateTime(ticket.salesStartAt, timezone)}
          </span>
        </div>
      )}

      {ticket.salesEndAt && !ended && (
        <div className="mt-4 flex items-start gap-2 rounded-xl bg-yellow-400/5 p-3 text-xs text-yellow-400">
          <Clock size={16} className="shrink-0" />

          <span>
            Sales end before {formatDateTime(ticket.salesEndAt, timezone)}
          </span>
        </div>
      )}

      {/* INCLUDED WORKSHOPS */}

      {includedSessions.length > 0 && (
        <div className="mt-5 border-t border-zinc-800 pt-5">
          <p className="mb-3 text-xs font-bold uppercase tracking-wider text-zinc-400">
            Included Sessions
          </p>

          <div className="space-y-3">
            {includedSessions.map((session) => (
              <div
                key={session.id}
                className="flex items-start gap-3 text-sm text-zinc-300"
              >
                <CheckCircle2 size={17} className="shrink-0 text-green-400" />

                <span>{session.title}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ADDITIONAL BENEFITS */}

      {ticket.benefits?.length > 0 && (
        <div className="mt-5 border-t border-zinc-800 pt-5">
          <p className="mb-3 text-xs font-bold uppercase tracking-wider text-zinc-400">
            Additional Benefits
          </p>

          <div className="space-y-3">
            {ticket.benefits.map((benefit, index) => (
              <div
                key={`${benefit}-${index}`}
                className="flex items-start gap-3 text-sm text-zinc-300"
              >
                <CheckCircle2 size={17} className="shrink-0 text-green-400" />

                <span>{benefit}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </article>
  );
};

// ======================================================
// TICKETS AND PASSES
// ======================================================

const EventTickets = ({ event }) => {
  const tickets = event.ticketTypes || [];

  const whatsappMessage = encodeURIComponent(
    `Hello Freedom Dance Studio! I would like more information about tickets for ${event.title}.`,
  );

  return (
    <Section
      title="Tickets & Passes"
      icon={Ticket}
      description="Explore the available ticket options and event pricing."
    >
      {tickets.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-700 p-8 text-center">
          <Ticket size={40} className="mx-auto text-yellow-400" />

          <h3 className="mt-4 font-bold">Ticket Information Coming Soon</h3>

          <p className="mt-2 text-sm text-zinc-400">
            Contact us for more information.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {tickets.map((ticket) => (
            <TicketCard key={ticket.id} ticket={ticket} event={event} />
          ))}
        </div>
      )}

      <div className="mt-6 rounded-2xl border border-zinc-800 bg-black/30 p-5">
        <div className="flex items-start gap-3">
          <Info size={21} className="shrink-0 text-yellow-400" />

          <div>
            <h3 className="font-bold">Online Registration</h3>

            <p className="mt-2 text-sm leading-relaxed text-zinc-400">
              {!ONLINE_BOOKING_READY
                ? "Online ticket reservations are coming soon. Please contact us directly for ticket information and availability."
                : event.registrationOpen
                  ? "Registration is open."
                  : "Online registration is currently closed."}
            </p>
          </div>
        </div>

        <a
          href={`https://wa.me/${WHATSAPP_NUMBER}?text=${whatsappMessage}`}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-5 flex w-full items-center justify-center gap-3 rounded-xl bg-green-600 px-5 py-4 font-bold text-white transition hover:bg-green-500"
        >
          <MessageCircle size={20} />
          Contact Us on WhatsApp
          <ExternalLink size={16} />
        </a>
      </div>
    </Section>
  );
};

// ======================================================
// REHEARSAL INFORMATION
// ======================================================

const RehearsalInformation = ({ rehearsal }) => {
  if (!rehearsal) return null;

  return (
    <Section
      title="Rehearsal Information"
      icon={Music2}
      description="Information for participating musicians and performers."
    >
      <div className="space-y-5">
        {rehearsal.day && (
          <InformationRow icon={CalendarDays} label="Rehearsal Day">
            {rehearsal.day}
          </InformationRow>
        )}

        {rehearsal.time && (
          <InformationRow icon={Clock} label="Rehearsal Time">
            {rehearsal.time}
          </InformationRow>
        )}

        {rehearsal.location && (
          <InformationRow icon={MapPin} label="Rehearsal Location">
            {rehearsal.location}
          </InformationRow>
        )}

        {rehearsal.description && (
          <p className="whitespace-pre-line rounded-xl bg-zinc-950 p-4 text-sm leading-relaxed text-zinc-400">
            {rehearsal.description}
          </p>
        )}
      </div>
    </Section>
  );
};

// ======================================================
// EVENT DETAILS PAGE
// ======================================================

const EventDetails = () => {
  const { slug } = useParams();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notFound, setNotFound] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  // ====================================================
  // LOAD EVENT
  // ====================================================

  useEffect(() => {
    const controller = new AbortController();

    const loadEvent = async () => {
      setLoading(true);
      setEvent(null);
      setError("");
      setNotFound(false);

      try {
        const { data } = await api.get(`/events/${encodeURIComponent(slug)}`, {
          signal: controller.signal,
        });

        if (!data.success || !data.event) {
          throw new Error("Invalid event response");
        }

        if (!controller.signal.aborted) {
          setEvent(data.event);
        }
      } catch (err) {
        if (controller.signal.aborted) return;

        if (err.response?.status === 404) {
          setNotFound(true);
        } else {
          setError(
            err.response?.data?.message ||
              "Unable to load this event. Please try again.",
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    loadEvent();

    return () => controller.abort();
  }, [slug, refreshKey]);

  // ====================================================
  // EVENT SEO
  // ====================================================

  const isSEOReady =
    !loading &&
    !error &&
    !notFound &&
    event?.status === "PUBLISHED" &&
    event?.slug === slug;

  const eventSEO = {
    title: isSEOReady
      ? `${event.title} | Freedom Dance Studio`
      : notFound
        ? "Event Not Found | Freedom Dance Studio"
        : "Dance Event | Freedom Dance Studio",

    description: isSEOReady
      ? (event.description || event.subtitle || event.title)
          .replace(/\s+/g, " ")
          .trim()
          .slice(0, 160)
      : "Discover dance events at Freedom Dance Studio.",

    image: isSEOReady
      ? event.imageUrl || "/branding/freedom-logo.png"
      : "/branding/freedom-logo.png",

    canonical: isSEOReady
      ? `https://vegasfreedomdancestudio.com/events/${encodeURIComponent(event.slug)}`
      : null,

    robots: isSEOReady ? "index, follow" : "noindex, follow",
  };

  // ====================================================
  // LOADING STATE
  // ====================================================

  if (loading) {
    return (
      <div
        role="status"
        className="flex min-h-[65vh] flex-col items-center justify-center bg-[#09090b] text-white"
      >
        <Loader2 size={45} className="animate-spin text-yellow-400" />

        <SEO {...eventSEO} />

        <p className="mt-5 text-zinc-400">Loading event information...</p>
      </div>
    );
  }

  // ====================================================
  // ERROR / NOT FOUND
  // ====================================================

  if (error || notFound || !event) {
    return (
      <main className="min-h-screen bg-[#09090b] text-white">
        <SEO {...eventSEO} />

        {/* ================================================
              BREADCRUMB
          ================================================ */}
        <div className="w-full max-w-xl rounded-3xl border border-zinc-800 bg-zinc-900 p-10 text-center">
          <AlertCircle size={52} className="mx-auto text-yellow-400" />

          <h1 className="mt-5 text-3xl font-bold">
            {notFound ? "Event Not Found" : "Unable to Load Event"}
          </h1>

          <p className="mt-4 leading-relaxed text-zinc-400">
            {notFound
              ? "This event may no longer be available or has not been published."
              : error || "Event information is unavailable."}
          </p>

          <div className="mt-7 flex flex-wrap justify-center gap-3">
            {!notFound && (
              <button
                type="button"
                onClick={() => setRefreshKey((key) => key + 1)}
                className="flex items-center gap-2 rounded-xl bg-yellow-400 px-5 py-3 font-bold text-black"
              >
                <RefreshCw size={18} />
                Try Again
              </button>
            )}

            <Link
              to="/events"
              className="flex items-center gap-2 rounded-xl border border-zinc-700 px-5 py-3 font-semibold text-white hover:border-yellow-400"
            >
              <ArrowLeft size={18} />
              Upcoming Events
            </Link>
          </div>
        </div>
      </main>
    );
  }

  // ====================================================
  // EVENT INFORMATION
  // ====================================================

  const timezone = event.timezone || TIMEZONE;

  const currentTickets = (event.ticketTypes || []).filter(
    (ticket) =>
      ticket.isOnSale &&
      Number.isInteger(ticket.priceCents) &&
      ticket.priceCents >= 0,
  );

  const startingPrice = currentTickets.length
    ? Math.min(...currentTickets.map((ticket) => ticket.priceCents))
    : null;

  const whatsappMessage = encodeURIComponent(
    `Hello Freedom Dance Studio! I am interested in ${event.title}. Could you please send me more information?`,
  );

  const mapsUrl = event.address
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        event.address,
      )}`
    : null;

  return (
    <main className="min-h-screen bg-[#09090b] text-white">
      <SEO {...eventSEO} />

      {/* ================================================
        BREADCRUMB
    ================================================ */}

      <div className="mx-auto max-w-7xl px-6 py-7">
        <Link
          to="/events"
          className="inline-flex items-center gap-2 text-sm font-semibold text-yellow-400 transition hover:text-yellow-300"
        >
          <ArrowLeft size={19} />
          Back to Upcoming Events
        </Link>
      </div>

      {/* ================================================
          EVENT HERO
      ================================================ */}

      <section className="relative isolate overflow-hidden border-b border-zinc-800">
        <div className="absolute inset-0 -z-10 bg-gradient-to-br from-yellow-400/10 via-zinc-950 to-black" />

        <div className="mx-auto grid max-w-7xl items-start gap-10 px-6 pb-16 pt-5 lg:grid-cols-2">
          {/* FLYER */}

          <EventFlyer key={event.id} event={event} />

          {/* EVENT SUMMARY */}

          <div>
            <div className="flex flex-wrap gap-3">
              <span className="rounded-full border border-yellow-400/20 bg-yellow-400/10 px-4 py-2 text-xs font-bold tracking-widest text-yellow-400">
                {formatType(event.type)}
              </span>

              {event.featured && (
                <span className="flex items-center gap-2 rounded-full bg-yellow-400 px-4 py-2 text-xs font-bold text-black">
                  <Sparkles size={14} />
                  Featured Event
                </span>
              )}
            </div>

            <h1 className="mt-6 text-4xl font-black leading-tight tracking-tight sm:text-5xl lg:text-6xl">
              {event.title}
            </h1>

            {event.subtitle && (
              <p className="mt-4 text-xl font-semibold leading-relaxed text-yellow-400">
                {event.subtitle}
              </p>
            )}

            {event.highlight && (
              <div className="mt-6 flex items-center gap-3 rounded-2xl border border-yellow-400/20 bg-yellow-400/5 p-4 font-semibold text-yellow-400">
                <Sparkles size={21} className="shrink-0" />

                {event.highlight}
              </div>
            )}

            <div className="mt-8 space-y-6 rounded-3xl border border-zinc-800 bg-zinc-900/70 p-6">
              <InformationRow icon={CalendarDays} label="Event Date">
                {formatDateRange(event.startDate, event.endDate)}
              </InformationRow>

              <InformationRow icon={Clock} label="Event Time">
                {formatTimeRange(event, timezone)}

                {event.durationLabel && (
                  <p className="mt-1 text-sm font-normal text-zinc-500">
                    {event.durationLabel}
                  </p>
                )}
              </InformationRow>

              <InformationRow icon={MapPin} label="Location">
                {event.location || "Venue to be announced"}

                {event.address && (
                  <p className="mt-1 text-sm font-normal text-zinc-400">
                    {event.address}
                  </p>
                )}

                {mapsUrl && (
                  <a
                    href={mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex items-center gap-2 text-sm text-yellow-400 hover:text-yellow-300"
                  >
                    Get Directions
                    <ExternalLink size={14} />
                  </a>
                )}
              </InformationRow>

              {event.instructorName && (
                <InformationRow icon={Users} label="Artists & Instructors">
                  {event.instructorName}
                </InformationRow>
              )}
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              {event.category && (
                <span className="rounded-full border border-zinc-700 bg-zinc-800 px-4 py-2 text-sm text-zinc-300">
                  {event.category}
                </span>
              )}

              {event.level && (
                <span className="rounded-full border border-yellow-400/20 bg-yellow-400/5 px-4 py-2 text-sm text-yellow-400">
                  {event.level}
                </span>
              )}
            </div>

            {/* PRICE SUMMARY */}

            <div className="mt-7 rounded-2xl border border-yellow-400/20 bg-yellow-400/5 p-6">
              <p className="text-xs font-semibold uppercase tracking-widest text-zinc-400">
                {startingPrice === null ? "Ticket Information" : "Tickets From"}
              </p>

              <p className="mt-2 text-4xl font-black text-yellow-400">
                {startingPrice === null
                  ? "Coming Soon"
                  : formatMoney(startingPrice)}
              </p>

              <a
                href="#event-tickets"
                className="mt-5 flex w-full items-center justify-center gap-3 rounded-xl bg-yellow-400 px-6 py-4 font-bold text-black transition hover:bg-yellow-300"
              >
                <Ticket size={21} />
                Explore Tickets & Passes
                <ArrowRight size={19} />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================
          MAIN EVENT CONTENT
      ================================================ */}

      <div className="mx-auto grid max-w-7xl items-start gap-8 px-6 py-14 lg:grid-cols-[minmax(0,1fr)_380px]">
        {/* LEFT COLUMN */}

        <div className="min-w-0 space-y-8">
          {event.announcement && (
            <div className="flex items-start gap-4 rounded-2xl border border-yellow-400/30 bg-yellow-400/5 p-6">
              <Sparkles size={25} className="shrink-0 text-yellow-400" />

              <div>
                <h2 className="font-bold text-yellow-400">
                  Special Announcement
                </h2>

                <p className="mt-2 whitespace-pre-line leading-relaxed text-zinc-300">
                  {event.announcement}
                </p>
              </div>
            </div>
          )}

          <Section title="About This Event" icon={Info}>
            <p className="whitespace-pre-line leading-8 text-zinc-300">
              {event.description ||
                "Additional event information will be announced soon."}
            </p>
          </Section>

          <EventSchedule event={event} />

          <RehearsalInformation rehearsal={event.rehearsalInfo} />

          <div id="event-tickets" className="scroll-mt-28">
            <EventTickets event={event} />
          </div>
        </div>

        {/* RIGHT COLUMN */}

        <aside className="space-y-6 lg:sticky lg:top-28">
          <Section title="Event Information" icon={CalendarDays}>
            <div className="space-y-5">
              <div className="border-b border-zinc-800 pb-4">
                <p className="text-xs uppercase tracking-wider text-zinc-500">
                  Event Type
                </p>

                <p className="mt-2 font-semibold">{formatType(event.type)}</p>
              </div>

              <div className="border-b border-zinc-800 pb-4">
                <p className="text-xs uppercase tracking-wider text-zinc-500">
                  Experience Level
                </p>

                <p className="mt-2 font-semibold">
                  {event.level || "Not specified"}
                </p>
              </div>

              <div className="border-b border-zinc-800 pb-4">
                <p className="text-xs uppercase tracking-wider text-zinc-500">
                  Workshops & Activities
                </p>

                <p className="mt-2 font-semibold">
                  {event.sessions?.length || 0} scheduled
                </p>
              </div>

              <div>
                <p className="text-xs uppercase tracking-wider text-zinc-500">
                  Registration
                </p>

                <p className="mt-2 font-semibold text-yellow-400">
                  {ONLINE_BOOKING_READY && event.registrationOpen
                    ? "Open"
                    : "Contact Us"}
                </p>
              </div>
            </div>
          </Section>

          {/* CONTACT CARD */}

          <Section title="Have Questions?" icon={MessageCircle}>
            <p className="text-sm leading-relaxed text-zinc-400">
              Our team is happy to help with event information, ticket options,
              workshops and private lesson inquiries.
            </p>

            <a
              href={`https://wa.me/${WHATSAPP_NUMBER}?text=${whatsappMessage}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-green-600 px-5 py-4 font-bold text-white hover:bg-green-500"
            >
              <MessageCircle size={20} />
              Message Us
            </a>

            <p className="mt-4 text-center text-sm text-zinc-400">
              (725) 724-0962
            </p>
          </Section>

          {/* COMMUNITY CARD */}

          <div className="rounded-3xl border border-yellow-400/20 bg-gradient-to-br from-yellow-400/10 to-zinc-900 p-6">
            <ShieldCheck size={34} className="text-yellow-400" />

            <h3 className="mt-4 text-xl font-bold">Freedom Dance Studio</h3>

            <p className="mt-3 text-sm leading-relaxed text-zinc-400">
              Learn, connect and experience the joy of dance with our Las Vegas
              community.
            </p>

            <Link
              to="/schedule"
              className="mt-5 inline-flex items-center gap-2 font-semibold text-yellow-400 hover:text-yellow-300"
            >
              Explore Weekly Classes
              <ArrowRight size={17} />
            </Link>
          </div>
        </aside>
      </div>

      {/* ================================================
          FINAL CALL TO ACTION
      ================================================ */}

      <section className="border-t border-zinc-800 bg-zinc-900/50 px-6 py-16 text-center">
        <h2 className="text-3xl font-bold">Discover More Experiences</h2>

        <p className="mx-auto mt-4 max-w-xl text-zinc-400">
          Explore our upcoming workshops, weekend intensives, social dancing and
          live music.
        </p>

        <Link
          to="/events"
          className="mt-7 inline-flex items-center gap-3 rounded-xl bg-yellow-400 px-6 py-4 font-bold text-black hover:bg-yellow-300"
        >
          View All Upcoming Events
          <ArrowRight size={20} />
        </Link>
      </section>
    </main>
  );
};

export default EventDetails;
