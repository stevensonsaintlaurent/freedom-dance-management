import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

import {
  CalendarDays,
  Clock,
  MapPin,
  Users,
  ArrowRight,
  Search,
  Ticket,
  Sparkles,
  Loader2,
  AlertCircle,
  RefreshCw,
  CalendarX,
  ImageOff,
  Music2,
  SlidersHorizontal,
} from "lucide-react";

import api from "@/api/axios";

// ======================================================
// EVENT FILTERS
// ======================================================

const FILTERS = [
  { label: "All Events", value: "ALL" },
  { label: "Workshops", value: "DANCE_WORKSHOP" },
  { label: "Weekend Intensives", value: "WEEKEND_INTENSIVE" },
  { label: "Masterclasses", value: "MASTERCLASS" },
  { label: "Socials", value: "SOCIAL" },
  { label: "Live Concerts", value: "LIVE_CONCERT" },
  { label: "Festivals", value: "FESTIVAL" },
  { label: "Special Events", value: "SPECIAL_EVENT" },
  { label: "Other", value: "OTHER" },
];

// ======================================================
// FORMATTERS
// ======================================================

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

const formatMoney = (cents) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(cents / 100);

const formatType = (type) => type?.replaceAll("_", " ") || "SPECIAL EVENT";

// ======================================================
// EVENT IMAGE
// ======================================================

const EventImage = ({ event }) => {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [event.imageUrl]);

  if (!event.imageUrl || failed) {
    return (
      <div className="flex h-full min-h-[280px] flex-col items-center justify-center bg-zinc-950 text-zinc-600">
        <ImageOff size={44} />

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
      className={`h-full w-full ${
        event.imageFit === "cover" ? "object-cover" : "object-contain"
      }`}
    />
  );
};

// ======================================================
// EVENT CARD
// ======================================================

const EventCard = ({ event }) => {
  const availableTickets = (event.ticketTypes || []).filter(
    (ticket) =>
      ticket.isOnSale &&
      Number.isInteger(ticket.priceCents) &&
      ticket.priceCents >= 0,
  );

  const startingPrice = availableTickets.length
    ? Math.min(...availableTickets.map((ticket) => ticket.priceCents))
    : null;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-3xl border border-zinc-800 bg-zinc-900/70 transition duration-300 hover:-translate-y-1 hover:border-yellow-400/50 hover:shadow-2xl">
      {/* EVENT FLYER */}

      <div className="relative aspect-[4/5] overflow-hidden bg-black">
        <EventImage event={event} />

        {event.featured && (
          <div className="absolute left-4 top-4 flex items-center gap-2 rounded-full bg-yellow-400 px-3 py-2 text-xs font-bold text-black shadow-lg">
            <Sparkles size={14} />
            Featured Event
          </div>
        )}
      </div>

      {/* EVENT CONTENT */}

      <div className="flex flex-1 flex-col p-6">
        <p className="text-xs font-bold uppercase tracking-widest text-yellow-400">
          {formatType(event.type)}
        </p>

        <h2 className="mt-3 text-2xl font-bold leading-tight text-white">
          {event.title}
        </h2>

        {event.subtitle && (
          <p className="mt-3 text-sm leading-relaxed text-yellow-400/80">
            {event.subtitle}
          </p>
        )}

        {event.highlight && (
          <div className="mt-4 rounded-xl border border-yellow-400/20 bg-yellow-400/5 px-4 py-3 text-sm font-semibold text-yellow-400">
            {event.highlight}
          </div>
        )}

        {/* EVENT INFORMATION */}

        <div className="mt-6 space-y-4 text-sm text-zinc-300">
          <div className="flex items-start gap-3">
            <CalendarDays size={19} className="shrink-0 text-yellow-400" />

            <span>{formatDateRange(event.startDate, event.endDate)}</span>
          </div>

          <div className="flex items-start gap-3">
            <Clock size={19} className="shrink-0 text-yellow-400" />

            <div>
              <p>{event.timeLabel || "Time to be announced"}</p>

              {event.durationLabel && (
                <p className="mt-1 text-xs text-zinc-500">
                  {event.durationLabel}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-start gap-3">
            <MapPin size={19} className="shrink-0 text-yellow-400" />

            <div>
              <p>{event.location || "Venue to be announced"}</p>

              {event.address && (
                <p className="mt-1 text-xs leading-relaxed text-zinc-500">
                  {event.address}
                </p>
              )}
            </div>
          </div>

          {event.instructorName && (
            <div className="flex items-start gap-3">
              <Users size={19} className="shrink-0 text-yellow-400" />

              <span>{event.instructorName}</span>
            </div>
          )}
        </div>

        {/* CATEGORY AND LEVEL */}

        <div className="mt-5 flex flex-wrap gap-2">
          {event.category && (
            <span className="rounded-full border border-zinc-700 bg-zinc-800 px-3 py-1 text-xs text-zinc-300">
              {event.category}
            </span>
          )}

          {event.level && (
            <span className="rounded-full border border-yellow-400/20 bg-yellow-400/5 px-3 py-1 text-xs text-yellow-400">
              {event.level}
            </span>
          )}
        </div>

        {/* DESCRIPTION */}

        {event.description && (
          <p className="mt-5 line-clamp-3 text-sm leading-relaxed text-zinc-400">
            {event.description}
          </p>
        )}

        {/* PRICING */}

        <div className="mt-auto pt-6">
          <div className="mb-5 flex items-center justify-between gap-3 border-t border-zinc-800 pt-5">
            <div>
              <p className="text-xs uppercase tracking-wider text-zinc-500">
                {startingPrice !== null
                  ? "Ticket prices from"
                  : "Ticket information"}
              </p>

              <p className="mt-1 text-2xl font-black text-yellow-400">
                {startingPrice === null
                  ? "Coming Soon"
                  : startingPrice === 0
                    ? "Free"
                    : formatMoney(startingPrice)}
              </p>
            </div>

            <div className="rounded-xl bg-yellow-400/10 p-3 text-yellow-400">
              <Ticket size={25} />
            </div>
          </div>

          {!event.registrationOpen && (
            <p className="mb-4 text-xs text-zinc-500">
              Online registration is not currently open.
            </p>
          )}

          <Link
            to={`/events/${encodeURIComponent(event.slug)}`}
            className="flex w-full items-center justify-center gap-3 rounded-xl bg-yellow-400 px-5 py-4 font-bold text-black transition hover:bg-yellow-300 active:scale-[0.98]"
          >
            View Event Details
            <ArrowRight
              size={19}
              className="transition group-hover:translate-x-1"
            />
          </Link>
        </div>
      </div>
    </article>
  );
};

// ======================================================
// LOADING SKELETON
// ======================================================

const EventSkeleton = () => (
  <div className="animate-pulse overflow-hidden rounded-3xl border border-zinc-800 bg-zinc-900">
    <div className="aspect-[4/5] bg-zinc-800" />

    <div className="space-y-5 p-6">
      <div className="h-3 w-28 rounded bg-zinc-800" />
      <div className="h-7 w-4/5 rounded bg-zinc-800" />
      <div className="h-4 w-full rounded bg-zinc-800" />
      <div className="h-4 w-2/3 rounded bg-zinc-800" />
      <div className="h-4 w-3/4 rounded bg-zinc-800" />
      <div className="h-12 w-full rounded-xl bg-zinc-800" />
    </div>
  </div>
);

// ======================================================
// UPCOMING EVENTS PAGE
// ======================================================

const UpcomingEvents = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("ALL");
  const [refreshKey, setRefreshKey] = useState(0);

  // ====================================================
  // LOAD PUBLIC EVENTS
  // ====================================================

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

        if (!controller.signal.aborted) {
          setEvents(data.events);
        }
      } catch (err) {
        if (controller.signal.aborted) return;

        setError(
          err.response?.data?.message ||
            "Unable to load upcoming events. Please try again.",
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    loadEvents();

    return () => controller.abort();
  }, [refreshKey]);

  // ====================================================
  // FILTER AND SEARCH
  // ====================================================

  const filteredEvents = useMemo(() => {
    const query = search.trim().toLowerCase();

    return events.filter((event) => {
      const matchesCategory = category === "ALL" || event.type === category;

      const matchesSearch = [
        event.title,
        event.subtitle,
        event.category,
        event.instructorName,
        event.location,
        event.description,
        event.type,
      ]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(query));

      return matchesCategory && matchesSearch;
    });
  }, [events, search, category]);

  const visibleFilters = FILTERS.filter(
    (filter) =>
      filter.value === "ALL" ||
      filter.value === category ||
      events.some((event) => event.type === filter.value),
  );

  const resetFilters = () => {
    setSearch("");
    setCategory("ALL");
  };

  return (
    <main className="min-h-screen bg-[#09090b] text-white">
      {/* ================================================
          HERO
      ================================================ */}

      <section className="relative isolate overflow-hidden border-b border-zinc-800">
        <div className="absolute inset-0 -z-10 bg-gradient-to-br from-yellow-500/15 via-zinc-950 to-black" />

        <div className="absolute -right-24 -top-32 -z-10 h-96 w-96 rounded-full bg-yellow-400/10 blur-3xl" />

        <div className="mx-auto max-w-7xl px-6 py-20 text-center md:py-28">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-yellow-400/30 bg-yellow-400/10 px-4 py-2 text-sm font-semibold text-yellow-400">
            <CalendarDays size={16} />
            Freedom Dance Studio
          </div>

          <h1 className="text-5xl font-black tracking-tight sm:text-6xl lg:text-7xl">
            Upcoming <span className="text-yellow-400">Events</span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-zinc-400">
            Experience unforgettable dance workshops, weekend intensives, social
            dancing and live music in Las Vegas and Henderson.
          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-x-7 gap-y-4 text-sm text-zinc-300">
            <div className="flex items-center gap-2">
              <Users size={18} className="text-yellow-400" />
              Guest Artists
            </div>

            <div className="flex items-center gap-2">
              <Music2 size={18} className="text-yellow-400" />
              Dance & Live Music
            </div>

            <div className="flex items-center gap-2">
              <Sparkles size={18} className="text-yellow-400" />
              Unique Experiences
            </div>
          </div>
        </div>
      </section>

      {/* ================================================
          EVENTS CONTENT
      ================================================ */}

      <section className="mx-auto max-w-7xl px-6 py-14 md:py-20">
        {/* SEARCH AND FILTERS */}

        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5 md:p-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-center">
            <div className="relative flex-1">
              <Search
                size={20}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500"
              />

              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search events, artists or dance styles..."
                aria-label="Search upcoming events"
                className="w-full rounded-xl border border-zinc-700 bg-zinc-950 py-4 pl-12 pr-4 text-sm text-white outline-none transition focus:border-yellow-400"
              />
            </div>

            <button
              type="button"
              disabled={loading}
              onClick={() => setRefreshKey((key) => key + 1)}
              className="flex items-center justify-center gap-2 rounded-xl border border-zinc-700 px-5 py-4 text-sm font-medium transition hover:border-yellow-400 hover:text-yellow-400 disabled:opacity-50"
            >
              <RefreshCw size={17} className={loading ? "animate-spin" : ""} />
              Refresh
            </button>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2">
            <SlidersHorizontal size={18} className="mr-2 text-zinc-500" />

            {visibleFilters.map((filter) => (
              <button
                key={filter.value}
                type="button"
                aria-pressed={category === filter.value}
                onClick={() => setCategory(filter.value)}
                className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                  category === filter.value
                    ? "bg-yellow-400 text-black"
                    : "border border-zinc-700 bg-zinc-950 text-zinc-400 hover:border-yellow-400 hover:text-yellow-400"
                }`}
              >
                {filter.label}
              </button>
            ))}
          </div>
        </div>

        {/* SECTION HEADING */}

        <div className="mb-8 mt-12 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-widest text-yellow-400">
              Save the date
            </p>

            <h2 className="mt-2 text-3xl font-bold md:text-4xl">
              Discover What's Coming
            </h2>
          </div>

          {!loading && !error && (
            <p className="text-sm text-zinc-400">
              {filteredEvents.length}{" "}
              {filteredEvents.length === 1
                ? "upcoming event"
                : "upcoming events"}
            </p>
          )}
        </div>

        {/* LOADING */}

        {loading ? (
          <>
            <div
              role="status"
              className="mb-6 flex items-center justify-center gap-3 text-sm text-zinc-400"
            >
              <Loader2 size={20} className="animate-spin text-yellow-400" />
              Loading upcoming events...
            </div>

            <div className="grid gap-7 md:grid-cols-2 xl:grid-cols-3">
              {[1, 2, 3].map((item) => (
                <EventSkeleton key={item} />
              ))}
            </div>
          </>
        ) : error ? (
          /* ERROR STATE */

          <div
            role="alert"
            className="rounded-3xl border border-red-500/20 bg-red-500/5 px-6 py-16 text-center"
          >
            <AlertCircle size={45} className="mx-auto text-red-400" />

            <h3 className="mt-5 text-2xl font-bold">Unable to Load Events</h3>

            <p className="mt-3 text-zinc-400">{error}</p>

            <button
              type="button"
              onClick={() => setRefreshKey((key) => key + 1)}
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-yellow-400 px-6 py-3 font-bold text-black hover:bg-yellow-300"
            >
              <RefreshCw size={17} />
              Try Again
            </button>
          </div>
        ) : filteredEvents.length === 0 ? (
          /* EMPTY STATE */

          <div className="rounded-3xl border border-dashed border-zinc-700 bg-zinc-900/30 px-6 py-20 text-center">
            <CalendarX size={52} className="mx-auto text-yellow-400" />

            <h3 className="mt-5 text-2xl font-bold">
              {events.length
                ? "No Matching Events"
                : "More Exciting Events Coming Soon"}
            </h3>

            <p className="mx-auto mt-3 max-w-lg text-zinc-400">
              {events.length
                ? "Try a different search or event category."
                : "Stay connected for upcoming workshops, dance socials, intensives and live concerts."}
            </p>

            {events.length > 0 ? (
              <button
                type="button"
                onClick={resetFilters}
                className="mt-6 rounded-xl bg-yellow-400 px-6 py-3 font-bold text-black hover:bg-yellow-300"
              >
                Clear Filters
              </button>
            ) : (
              <Link
                to="/schedule"
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-yellow-400 px-6 py-3 font-bold text-black hover:bg-yellow-300"
              >
                Explore Weekly Classes
                <ArrowRight size={18} />
              </Link>
            )}
          </div>
        ) : (
          /* EVENT GRID */

          <div className="grid gap-7 md:grid-cols-2 xl:grid-cols-3">
            {filteredEvents.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        )}
      </section>

      {/* ================================================
          COMMUNITY CALL TO ACTION
      ================================================ */}

      <section className="border-t border-yellow-400/10 bg-gradient-to-br from-yellow-400/10 via-zinc-900 to-black">
        <div className="mx-auto max-w-7xl px-6 py-20 text-center">
          <Sparkles size={42} className="mx-auto mb-5 text-yellow-400" />

          <h2 className="text-3xl font-bold md:text-5xl">
            More Than Events.
            <span className="mt-2 block text-yellow-400">A Community.</span>
          </h2>

          <p className="mx-auto mt-5 max-w-2xl leading-relaxed text-zinc-400">
            Learn from experienced instructors, connect with passionate dancers
            and create unforgettable memories at Freedom Dance Studio.
          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link
              to="/schedule"
              className="inline-flex items-center gap-2 rounded-xl bg-yellow-400 px-6 py-4 font-bold text-black hover:bg-yellow-300"
            >
              Explore Our Classes
              <ArrowRight size={19} />
            </Link>

            <Link
              to="/gallery"
              className="inline-flex items-center gap-2 rounded-xl border border-zinc-700 px-6 py-4 font-semibold transition hover:border-yellow-400 hover:text-yellow-400"
            >
              Discover Our Community
              <ArrowRight size={19} />
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
};

export default UpcomingEvents;
