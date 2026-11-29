import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  ArrowRight,
  CalendarDays,
  Clock,
  MapPin,
  Ticket,
  Sparkles,
  ImageOff,
  AlertCircle,
  RefreshCw,
} from "lucide-react";

import api from "@/api/axios";

// ==========================================
// CONFIGURATION
// ==========================================

const MAX_EVENTS = 3;

// ==========================================
// FORMATTERS
// ==========================================

const formatDate = (value) => {
  if (!value) return "Date to be announced";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Date to be announced";
  }

  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
};

const formatDateRange = (start, end) => {
  if (!start) return "Date to be announced";

  if (!end || start.slice(0, 10) === end.slice(0, 10)) {
    return formatDate(start);
  }

  return `${formatDate(start)} – ${formatDate(end)}`;
};

const formatMoney = (cents) => {
  if (cents === 0) return "Free";

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(cents / 100);
};

const formatType = (type) => type?.replaceAll("_", " ") || "SPECIAL EVENT";

// ==========================================
// EVENT IMAGE
// ==========================================

const EventImage = ({ event }) => {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [event.imageUrl]);

  if (!event.imageUrl || failed) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center bg-zinc-950 text-zinc-500">
        <ImageOff size={42} />

        <p className="mt-3 text-sm">Event flyer coming soon</p>
      </div>
    );
  }

  return (
    <img
      src={event.imageUrl}
      alt={`${event.title} flyer`}
      loading="lazy"
      onError={() => setFailed(true)}
      className={`h-full w-full transition duration-500 group-hover:scale-[1.02] ${
        event.imageFit === "cover" ? "object-cover" : "object-contain"
      }`}
    />
  );
};

// ==========================================
// HOMEPAGE EVENT CARD
// ==========================================

const HomeEventCard = ({ event }) => {
  const availableTickets = (event.ticketTypes || []).filter(
    (ticket) =>
      ticket.isOnSale &&
      Number.isInteger(ticket.priceCents) &&
      ticket.priceCents >= 0,
  );

  const startingPrice = availableTickets.length
    ? Math.min(...availableTickets.map((ticket) => ticket.priceCents))
    : null;

  const eventUrl = `/events/${encodeURIComponent(event.slug)}`;

  return (
    <article className="group flex h-full min-w-0 flex-col overflow-hidden rounded-3xl border border-zinc-800 bg-zinc-900/70 transition duration-300 hover:-translate-y-1 hover:border-yellow-400/50 hover:shadow-2xl">
      {/* EVENT FLYER */}

      <Link
        to={eventUrl}
        aria-label={`View ${event.title}`}
        className="relative block aspect-[4/5] overflow-hidden bg-black"
      >
        <EventImage event={event} />

        {event.featured && (
          <div className="absolute left-4 top-4 flex items-center gap-2 rounded-full bg-yellow-400 px-3 py-2 text-xs font-bold text-black shadow-lg">
            <Sparkles size={14} />
            Featured Event
          </div>
        )}
      </Link>

      {/* EVENT CONTENT */}

      <div className="flex flex-1 flex-col p-6">
        <p className="text-xs font-bold uppercase tracking-widest text-yellow-400">
          {formatType(event.type)}
        </p>

        <Link to={eventUrl}>
          <h3 className="mt-3 text-2xl font-bold leading-tight transition hover:text-yellow-400">
            {event.title}
          </h3>
        </Link>

        {event.subtitle && (
          <p className="mt-3 text-sm leading-relaxed text-zinc-400">
            {event.subtitle}
          </p>
        )}

        {event.highlight && (
          <div className="mt-4 rounded-xl border border-yellow-400/20 bg-yellow-400/5 p-3 text-xs font-bold text-yellow-400">
            {event.highlight}
          </div>
        )}

        {/* EVENT INFORMATION */}

        <div className="mt-5 space-y-3 text-sm text-zinc-300">
          <div className="flex items-start gap-3">
            <CalendarDays size={18} className="shrink-0 text-yellow-400" />

            <span>{formatDateRange(event.startDate, event.endDate)}</span>
          </div>

          {event.timeLabel && (
            <div className="flex items-start gap-3">
              <Clock size={18} className="shrink-0 text-yellow-400" />

              <span>{event.timeLabel}</span>
            </div>
          )}

          <div className="flex items-start gap-3">
            <MapPin size={18} className="shrink-0 text-yellow-400" />

            <span>{event.location || "Venue to be announced"}</span>
          </div>
        </div>

        {event.description && (
          <p className="mt-5 line-clamp-3 text-sm leading-relaxed text-zinc-400">
            {event.description}
          </p>
        )}

        {/* PRICE AND BUTTON */}

        <div className="mt-auto pt-6">
          <div className="mb-5 flex items-center justify-between gap-3 border-t border-zinc-800 pt-5">
            <div>
              <p className="text-xs uppercase tracking-wider text-zinc-500">
                {startingPrice !== null ? "Tickets from" : "Ticket information"}
              </p>

              <p className="mt-1 text-2xl font-black text-yellow-400">
                {startingPrice === null
                  ? "Coming Soon"
                  : formatMoney(startingPrice)}
              </p>
            </div>

            <div className="rounded-xl bg-yellow-400/10 p-3 text-yellow-400">
              <Ticket size={23} />
            </div>
          </div>

          <Link
            to={eventUrl}
            className="flex w-full items-center justify-center gap-3 rounded-xl bg-yellow-400 px-5 py-4 font-bold text-black transition hover:bg-yellow-300 active:scale-[0.98]"
          >
            View Event Details
            <ArrowRight
              size={18}
              className="transition group-hover:translate-x-1"
            />
          </Link>
        </div>
      </div>
    </article>
  );
};

// ==========================================
// LOADING SKELETON
// ==========================================

const EventSkeleton = () => (
  <div className="animate-pulse overflow-hidden rounded-3xl border border-zinc-800 bg-zinc-900">
    <div className="aspect-[4/5] bg-zinc-800" />

    <div className="space-y-4 p-6">
      <div className="h-3 w-28 rounded bg-zinc-800" />
      <div className="h-7 w-4/5 rounded bg-zinc-800" />
      <div className="h-4 w-full rounded bg-zinc-800" />
      <div className="h-4 w-2/3 rounded bg-zinc-800" />
      <div className="h-4 w-3/4 rounded bg-zinc-800" />
      <div className="h-12 w-full rounded-xl bg-zinc-800" />
    </div>
  </div>
);

// ==========================================
// HOME UPCOMING EVENTS
// ==========================================

const HomeUpcomingEvents = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  // ========================================
  // FETCH UPCOMING EVENTS
  // ========================================

  useEffect(() => {
    const controller = new AbortController();

    const loadEvents = async () => {
      setLoading(true);
      setError("");

      try {
        const { data } = await api.get("/events", {
          signal: controller.signal,
        });

        if (!data.success || !Array.isArray(data.events)) {
          throw new Error("Invalid events response");
        }

        const upcomingEvents = data.events
          .filter(
            (event) => event.status === "PUBLISHED" && event.id && event.slug,
          )
          .sort((a, b) =>
            String(a.startDate).localeCompare(String(b.startDate)),
          )
          .slice(0, MAX_EVENTS);

        if (!controller.signal.aborted) {
          setEvents(upcomingEvents);
        }
      } catch (err) {
        if (controller.signal.aborted) return;

        setError("We couldn't load upcoming events. Please try again.");
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    loadEvents();

    return () => controller.abort();
  }, [refreshKey]);

  return (
    <section
      id="upcoming-events"
      aria-labelledby="upcoming-events-heading"
      className="relative isolate overflow-hidden border-y border-zinc-800 bg-zinc-900/40"
    >
      {/* BACKGROUND DECORATION */}

      <div className="pointer-events-none absolute -right-32 -top-32 -z-10 h-96 w-96 rounded-full bg-yellow-400/5 blur-3xl" />

      <div className="mx-auto max-w-7xl px-6 py-20 md:py-24">
        {/* SECTION HEADER */}

        <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-yellow-400/20 bg-yellow-400/5 px-4 py-2 text-xs font-bold uppercase tracking-wider text-yellow-400">
              <CalendarDays size={15} />
              Save the Date
            </div>

            <h2
              id="upcoming-events-heading"
              className="text-4xl font-black tracking-tight sm:text-5xl"
            >
              Upcoming <span className="text-yellow-400">Events</span>
            </h2>

            <p className="mt-4 leading-relaxed text-zinc-400">
              Discover exciting dance workshops, weekend intensives, social
              dancing, live concerts and unforgettable experiences with our
              Freedom Dance community.
            </p>
          </div>

          <Link
            to="/events"
            className="inline-flex items-center gap-3 rounded-xl border border-yellow-400/30 px-5 py-3 text-sm font-bold text-yellow-400 transition hover:bg-yellow-400 hover:text-black"
          >
            View All Upcoming Events
            <ArrowRight size={18} />
          </Link>
        </div>

        {/* LOADING STATE */}

        {loading ? (
          <div
            role="status"
            aria-label="Loading upcoming events"
            className="grid gap-7 md:grid-cols-2 lg:grid-cols-3"
          >
            {Array.from({ length: MAX_EVENTS }, (_, index) => (
              <EventSkeleton key={index} />
            ))}
          </div>
        ) : error ? (
          /* ERROR STATE */

          <div
            role="alert"
            className="rounded-3xl border border-zinc-800 bg-black/30 px-6 py-14 text-center"
          >
            <AlertCircle size={42} className="mx-auto text-yellow-400" />

            <h3 className="mt-4 text-xl font-bold">Unable to Load Events</h3>

            <p className="mt-3 text-sm text-zinc-400">{error}</p>

            <button
              type="button"
              onClick={() => setRefreshKey((key) => key + 1)}
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-yellow-400 px-5 py-3 font-bold text-black hover:bg-yellow-300"
            >
              <RefreshCw size={17} />
              Try Again
            </button>
          </div>
        ) : events.length === 0 ? (
          /* EMPTY STATE */

          <div className="rounded-3xl border border-dashed border-zinc-700 bg-black/30 px-6 py-16 text-center">
            <CalendarDays size={48} className="mx-auto text-yellow-400" />

            <h3 className="mt-5 text-2xl font-bold">
              More Exciting Events Coming Soon
            </h3>

            <p className="mx-auto mt-3 max-w-lg text-zinc-400">
              Stay connected for upcoming workshops, dance socials, intensives
              and special events.
            </p>

            <Link
              to="/schedule"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-yellow-400 px-6 py-3 font-bold text-black hover:bg-yellow-300"
            >
              Explore Weekly Classes
              <ArrowRight size={18} />
            </Link>
          </div>
        ) : (
          /* EVENTS GRID */

          <>
            <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
              {events.map((event) => (
                <HomeEventCard key={event.id} event={event} />
              ))}
            </div>

            <div className="mt-12 text-center">
              <p className="mb-5 text-sm text-zinc-400">
                Your next unforgettable experience starts here.
              </p>

              <Link
                to="/events"
                className="inline-flex items-center justify-center gap-3 rounded-xl bg-yellow-400 px-8 py-4 font-bold text-black transition hover:bg-yellow-300"
              >
                Explore All Upcoming Events
                <ArrowRight size={20} />
              </Link>
            </div>
          </>
        )}
      </div>
    </section>
  );
};

export default HomeUpcomingEvents;
