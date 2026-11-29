import { useMemo, useState } from "react";
import { Link } from "react-router-dom";

import {
  ArrowRight,
  Building2,
  CalendarDays,
  Clock,
  GraduationCap,
  MapPin,
  MessageCircle,
  Music2,
  PlayCircle,
  Search,
  Sparkles,
  Users,
  X,
  Info,
} from "lucide-react";

import {
  allInstructors,
  getIndependentClasses,
} from "../../data/instructorDirectory";

import { studioPricing } from "../../data/plans";

import {
  InstructorPhoto,
  InstructorContactButton,
} from "../../components/instructors/InstructorCard";

import InstructorProfileModal from "../../components/instructors/InstructorProfileModal";

// ==========================================
// SHARED DATA
// ==========================================

const independentClasses = getIndependentClasses();

const independentInstructors = allInstructors.filter(
  (instructor) => instructor.type === "independent",
);

const days = [
  "All Days",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

const goldButton =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-amber-400 px-5 py-3.5 text-sm font-bold text-zinc-950 transition-colors hover:bg-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400";

const outlineButton =
  "inline-flex items-center justify-center gap-2 rounded-xl border border-amber-400/30 px-5 py-3.5 text-sm font-bold text-amber-400 transition-colors hover:bg-amber-400/10";

function getWhatsAppUrl(message) {
  return `https://wa.me/${studioPricing.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

// ==========================================
// HERO
// ==========================================

function IndependentHero() {
  const activeDays = new Set(
    independentClasses.map((danceClass) => danceClass.day),
  ).size;

  const stats = [
    {
      value: independentInstructors.length,
      label: "Independent Instructors",
      icon: GraduationCap,
    },
    {
      value: independentClasses.length,
      label: "Weekly Classes",
      icon: Music2,
    },
    {
      value: activeDays,
      label: "Days of Training",
      icon: CalendarDays,
    },
  ];

  return (
    <section className="relative overflow-hidden border-b border-white/10">
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-amber-400/10 via-zinc-950 to-zinc-950" />

      <div className="relative mx-auto max-w-7xl px-5 py-20 text-center sm:px-8 lg:py-28">
        <span className="inline-flex items-center gap-2 rounded-full border border-amber-400/20 bg-amber-400/5 px-4 py-2 text-xs font-bold uppercase tracking-widest text-amber-400">
          <Sparkles className="size-4" />
          Discover Something New
        </span>

        <h1 className="mx-auto mt-6 max-w-5xl text-5xl font-black tracking-tight sm:text-6xl lg:text-7xl">
          Independent
          <span className="block bg-gradient-to-r from-amber-200 via-amber-400 to-yellow-600 bg-clip-text text-transparent">
            Classes & Training
          </span>
        </h1>

        <p className="mx-auto mt-6 max-w-3xl text-base leading-8 text-zinc-400 sm:text-lg">
          Explore unique dance styles, creative movement, and performing arts
          programs led by independent instructors at Freedom Dance Studio.
        </p>

        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <a href="#independent-schedule" className={goldButton}>
            <CalendarDays className="size-4" />
            Explore Weekly Classes
          </a>

          <Link to="/instructors" className={outlineButton}>
            <Users className="size-4" />
            Meet Our Instructors
          </Link>
        </div>

        <div className="mx-auto mt-12 grid max-w-4xl grid-cols-3 gap-3 sm:gap-5">
          {stats.map(({ value, label, icon: Icon }) => (
            <div
              key={label}
              className="rounded-2xl border border-white/10 bg-zinc-900/70 px-2 py-5 sm:p-6"
            >
              <Icon className="mx-auto mb-3 size-6 text-amber-400" />

              <p className="text-3xl font-black text-amber-400 sm:text-4xl">
                {value}
              </p>

              <p className="mt-2 text-xs text-zinc-400 sm:text-sm">{label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ==========================================
// INDEPENDENT CLASS NOTICE
// ==========================================

function IndependentNotice() {
  return (
    <div className="flex items-start gap-4 rounded-2xl border border-amber-400/20 bg-amber-400/5 p-5 sm:p-6">
      <Info className="mt-1 size-6 shrink-0 text-amber-400" />

      <div>
        <h2 className="font-bold text-amber-400">About Independent Classes</h2>

        <p className="mt-2 text-sm leading-7 text-zinc-400">
          These classes are independently organized by instructors and hosted at
          Freedom Dance Studio. Registration, pricing, and payments are managed
          separately by each instructor. Regular Freedom Dance Studio
          memberships do not automatically include these classes.
        </p>
      </div>
    </div>
  );
}

// ==========================================
// CLASS CARD
// ==========================================

function IndependentClassCard({ danceClass, instructor, onViewProfile }) {
  if (!instructor) return null;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-3xl border border-white/10 bg-zinc-900 transition-all duration-300 hover:-translate-y-1 hover:border-amber-400/40">
      {/* ORIGINAL INSTRUCTOR PHOTO */}

      <div className="relative">
        <InstructorPhoto instructor={instructor} className="h-72 sm:h-80" />

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/10 to-transparent" />

        <span className="absolute left-4 top-4 rounded-full bg-amber-400 px-3 py-2 text-xs font-black text-zinc-950">
          {danceClass.day}
        </span>

        <div className="absolute inset-x-0 bottom-0 p-6">
          <p className="text-xs font-bold uppercase tracking-wider text-amber-400">
            {danceClass.category}
          </p>

          <h3 className="mt-2 text-3xl font-black text-white">
            {danceClass.title}
          </h3>

          <p className="mt-2 text-sm font-medium text-zinc-300">
            With {instructor.name}
          </p>
        </div>
      </div>

      {/* CLASS DETAILS */}

      <div className="flex flex-1 flex-col p-6">
        <div className="space-y-3 rounded-2xl border border-white/5 bg-zinc-950/60 p-4">
          <div className="flex items-center gap-3 text-sm text-zinc-300">
            <CalendarDays className="size-4 shrink-0 text-amber-400" />
            {danceClass.date}
          </div>

          <div className="flex items-center gap-3 text-sm text-zinc-300">
            <Clock className="size-4 shrink-0 text-amber-400" />
            {danceClass.time}
          </div>

          {danceClass.level && (
            <div className="flex items-center gap-3 text-sm text-zinc-300">
              <GraduationCap className="size-4 shrink-0 text-amber-400" />
              {danceClass.level}
            </div>
          )}

          {danceClass.ageGroup && (
            <div className="flex items-center gap-3 text-sm text-zinc-300">
              <Users className="size-4 shrink-0 text-amber-400" />
              Ages {danceClass.ageGroup}
            </div>
          )}

          <div className="flex items-center gap-3 text-sm text-zinc-300">
            <MapPin className="size-4 shrink-0 text-amber-400" />
            Freedom Dance Studio
          </div>
        </div>

        <p className="mt-5 text-sm leading-7 text-zinc-400">
          {danceClass.description}
        </p>

        {/* CLASS PRICING */}

        <div className="mt-5 flex flex-wrap gap-3">
          {danceClass.drop && (
            <div className="flex-1 rounded-xl border border-amber-400/15 bg-amber-400/5 p-4">
              <p className="text-xs text-zinc-400">Drop-in</p>

              <p className="mt-1 text-2xl font-black text-amber-400">
                {danceClass.drop}
              </p>
            </div>
          )}

          {danceClass.monthly && (
            <div className="flex-1 rounded-xl border border-amber-400/15 bg-amber-400/5 p-4">
              <p className="text-xs text-zinc-400">Monthly</p>

              <p className="mt-1 text-2xl font-black text-amber-400">
                {danceClass.monthly}
              </p>
            </div>
          )}

          {!danceClass.drop && !danceClass.monthly && (
            <div className="w-full rounded-xl border border-white/10 bg-zinc-950/60 p-4">
              <p className="text-sm text-zinc-400">
                Contact instructor for current pricing.
              </p>
            </div>
          )}
        </div>

        {/* ACTIONS */}

        <div className="mt-auto space-y-3 pt-6">
          <button
            type="button"
            onClick={() => onViewProfile(instructor)}
            className={`w-full ${goldButton}`}
          >
            View Instructor & Class Details
            <ArrowRight className="size-4" />
          </button>

          <InstructorContactButton
            instructor={instructor}
            className={`w-full ${outlineButton}`}
          />

          {danceClass.video?.startsWith("https://") && (
            <a
              href={danceClass.video}
              target="_blank"
              rel="noopener noreferrer"
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 px-4 py-3 text-sm font-semibold text-zinc-300 transition-colors hover:border-amber-400/30 hover:text-amber-400"
            >
              <PlayCircle className="size-4" />
              Watch Class Video
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

// ==========================================
// RECRUITMENT PROGRAM
// ==========================================

function IndependentInstructorProgram() {
  const monthlyPrice = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(studioPricing.instructorProgramCents / 100);

  const message =
    "Hello Freedom Dance Studio! I am interested in the Independent Instructor Program. Could you please share the available studio hours and enrollment details?";

  return (
    <section className="border-y border-white/10 bg-zinc-900">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-16 sm:px-8 lg:grid-cols-2 lg:py-24">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-amber-400/20 bg-amber-400/10 px-4 py-2 text-xs font-bold uppercase tracking-widest text-amber-400">
            <Sparkles className="size-4" />
            Special of the Year
          </span>

          <h2 className="mt-6 text-4xl font-black tracking-tight sm:text-5xl">
            Your Passion.
            <span className="block text-amber-400">Your Classes.</span>
            Your Community.
          </h2>

          <p className="mt-5 text-base leading-8 text-zinc-400">
            Are you an instructor looking for a professional space to teach,
            practice, and grow? Join our independent instructor program at
            Freedom Dance Studio.
          </p>

          <div className="mt-7 flex items-end gap-2">
            <span className="text-6xl font-black text-amber-400">
              {monthlyPrice}
            </span>

            <span className="pb-2 text-zinc-400">/ month</span>
          </div>

          <p className="mt-3 font-semibold text-zinc-300">
            2 hours of studio access every week.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a
              href={getWhatsAppUrl(message)}
              target="_blank"
              rel="noopener noreferrer"
              className={goldButton}
            >
              <MessageCircle className="size-4" />
              Join Our Instructor Program
            </a>

            <Link to="/rental" className={outlineButton}>
              Explore Studio Rental
            </Link>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {[
            {
              icon: Building2,
              title: "Professional Studio",
              description: "A dedicated environment to teach your classes.",
            },
            {
              icon: Clock,
              title: "Weekly Studio Time",
              description: "Two hours per week, subject to availability.",
            },
            {
              icon: Music2,
              title: "Practice & Rehearse",
              description: "Develop your skills and prepare your choreography.",
            },
            {
              icon: Users,
              title: "Build Your Community",
              description: "Connect with students and fellow instructors.",
            },
          ].map(({ icon: Icon, title, description }) => (
            <article
              key={title}
              className="rounded-2xl border border-white/10 bg-zinc-950/70 p-6"
            >
              <div className="flex size-12 items-center justify-center rounded-xl bg-amber-400/10">
                <Icon className="size-6 text-amber-400" />
              </div>

              <h3 className="mt-4 text-lg font-bold">{title}</h3>

              <p className="mt-2 text-sm leading-7 text-zinc-400">
                {description}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

// ==========================================
// MAIN PAGE
// ==========================================

export default function IndependentClasses() {
  const [activeDay, setActiveDay] = useState("All Days");

  const [search, setSearch] = useState("");

  const [selectedInstructor, setSelectedInstructor] = useState(null);

  const filteredClasses = useMemo(() => {
    const query = search.trim().toLowerCase();

    return independentClasses.filter((danceClass) => {
      const matchesDay =
        activeDay === "All Days" || danceClass.day === activeDay;

      const searchableText = [
        danceClass.title,
        danceClass.instructor,
        danceClass.category,
        danceClass.description,
        danceClass.day,
        danceClass.level,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return matchesDay && (!query || searchableText.includes(query));
    });
  }, [activeDay, search]);

  const groupedClasses = days
    .filter((day) => day !== "All Days")
    .map((day) => ({
      day,
      classes: filteredClasses.filter((danceClass) => danceClass.day === day),
    }))
    .filter((group) => group.classes.length > 0);

  const resetFilters = () => {
    setSearch("");
    setActiveDay("All Days");
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-white">
      <IndependentHero />

      <section
        id="independent-schedule"
        className="mx-auto max-w-7xl scroll-mt-28 px-5 py-16 sm:px-8"
      >
        <IndependentNotice />

        {/* SECTION TITLE */}

        <div className="mb-8 mt-12">
          <p className="text-xs font-black uppercase tracking-widest text-amber-400">
            Explore Our Weekly Programs
          </p>

          <h2 className="mt-3 text-4xl font-black tracking-tight sm:text-5xl">
            Independent Class Schedule
          </h2>

          <p className="mt-4 max-w-2xl text-sm leading-7 text-zinc-400">
            Find a class by day, instructor, or dance style. Discover new ways
            to move, learn, and express yourself.
          </p>
        </div>

        {/* SEARCH */}

        <div className="relative">
          <Search className="pointer-events-none absolute left-5 top-1/2 size-5 -translate-y-1/2 text-zinc-500" />

          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search Reparto, Hip-Hop, Salsa, Acting..."
            aria-label="Search independent classes"
            className="w-full rounded-2xl border border-white/10 bg-zinc-900 py-4 pl-14 pr-14 text-sm text-white outline-none placeholder:text-zinc-500 focus:border-amber-400/50"
          />

          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              aria-label="Clear search"
              className="absolute right-4 top-1/2 -translate-y-1/2 rounded-lg p-2 text-zinc-400 hover:bg-white/5"
            >
              <X className="size-5" />
            </button>
          )}
        </div>

        {/* DAY FILTERS */}

        <div
          role="group"
          aria-label="Filter classes by day"
          className="mt-5 flex flex-wrap gap-2"
        >
          {days.map((day) => {
            const isActive = activeDay === day;

            const count =
              day === "All Days"
                ? independentClasses.length
                : independentClasses.filter(
                    (danceClass) => danceClass.day === day,
                  ).length;

            return (
              <button
                key={day}
                type="button"
                aria-pressed={isActive}
                onClick={() => setActiveDay(day)}
                className={`inline-flex items-center gap-2 rounded-xl border px-4 py-3 text-xs font-bold transition-colors sm:text-sm ${
                  isActive
                    ? "border-amber-400 bg-amber-400 text-zinc-950"
                    : "border-white/10 bg-zinc-900 text-zinc-400 hover:border-amber-400/30 hover:text-amber-400"
                }`}
              >
                {day}

                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] ${
                    isActive ? "bg-black/10" : "bg-white/5"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* RESULTS COUNT */}

        <div
          aria-live="polite"
          className="mb-10 mt-6 flex flex-wrap items-center justify-between gap-3"
        >
          <p className="text-sm text-zinc-500">
            Showing{" "}
            <span className="font-bold text-amber-400">
              {filteredClasses.length}
            </span>{" "}
            of {independentClasses.length} classes
          </p>

          {(search || activeDay !== "All Days") && (
            <button
              type="button"
              onClick={resetFilters}
              className="text-sm font-semibold text-amber-400 hover:text-amber-300"
            >
              Reset Filters
            </button>
          )}
        </div>

        {/* EMPTY STATE */}

        {groupedClasses.length === 0 && (
          <div className="rounded-3xl border border-white/10 bg-zinc-900 p-12 text-center">
            <CalendarDays className="mx-auto size-12 text-amber-400" />

            <h3 className="mt-5 text-2xl font-black">No Classes Found</h3>

            <p className="mt-3 text-sm text-zinc-400">
              Try selecting another day or changing your search.
            </p>

            <button
              type="button"
              onClick={resetFilters}
              className={`mt-6 ${goldButton}`}
            >
              Show All Classes
            </button>
          </div>
        )}

        {/* WEEKLY CLASS GROUPS */}

        <div className="space-y-14">
          {groupedClasses.map(({ day, classes }) => (
            <section key={day}>
              <div className="mb-6 flex items-center justify-between border-b border-white/10 pb-4">
                <h3 className="flex items-center gap-3 text-2xl font-black sm:text-3xl">
                  <CalendarDays className="size-6 text-amber-400" />
                  {day}
                </h3>

                <span className="text-xs font-medium text-zinc-400">
                  {classes.length} {classes.length === 1 ? "Class" : "Classes"}
                </span>
              </div>

              <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {classes.map((danceClass) => {
                  const instructor = independentInstructors.find(
                    (item) => item.id === danceClass.instructorId,
                  );

                  return (
                    <IndependentClassCard
                      key={danceClass.id}
                      danceClass={danceClass}
                      instructor={instructor}
                      onViewProfile={setSelectedInstructor}
                    />
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      </section>

      <IndependentInstructorProgram />

      {/* FINAL CONTACT SECTION */}

      <section className="mx-auto max-w-7xl px-5 py-16 text-center sm:px-8">
        <MapPin className="mx-auto size-10 text-amber-400" />

        <h2 className="mt-5 text-3xl font-black sm:text-4xl">
          One Studio. Endless Possibilities.
        </h2>

        <p className="mt-4 text-zinc-400">Freedom Dance Studio</p>

        <p className="mt-2 text-sm leading-7 text-zinc-400">
          3110 E Sunset Rd, Suite C
          <br />
          Las Vegas, NV 89120
        </p>

        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <Link to="/instructors" className={goldButton}>
            <Users className="size-4" />
            Meet All Instructors
          </Link>

          <Link to="/schedule" className={outlineButton}>
            <CalendarDays className="size-4" />
            Freedom Class Schedule
          </Link>

          <a
            href={getWhatsAppUrl(
              "Hello Freedom Dance Studio! I would like more information about your independent classes.",
            )}
            target="_blank"
            rel="noopener noreferrer"
            className={outlineButton}
          >
            <MessageCircle className="size-4" />
            Contact Studio
          </a>
        </div>
      </section>

      {/* SHARED INSTRUCTOR PROFILE */}

      <InstructorProfileModal
        instructor={selectedInstructor}
        onClose={() => setSelectedInstructor(null)}
      />
    </div>
  );
}
