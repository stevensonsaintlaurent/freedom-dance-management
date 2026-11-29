import { useMemo, useState } from "react";
import { Link } from "react-router-dom";

import {
  Search,
  Users,
  GraduationCap,
  Music2,
  Theater,
  Sparkles,
  ArrowRight,
  CalendarDays,
  MessageCircle,
  Check,
  Building2,
  Clock,
  X,
  UserRound,
  MapPin,
  HeartHandshake,
} from "lucide-react";

import {
  allInstructors,
  instructorFilters,
  instructorStats,
} from "../../data/instructorDirectory";

import { studioPricing } from "../../data/plans";

import InstructorCard from "../../components/instructors/InstructorCard";

import InstructorProfileModal from "../../components/instructors/InstructorProfileModal";

// ==========================================
// SHARED STYLES
// ==========================================

const goldButton =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-amber-400 px-6 py-3.5 text-sm font-bold text-zinc-950 transition-all hover:bg-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400";

const outlineButton =
  "inline-flex items-center justify-center gap-2 rounded-xl border border-amber-400/30 px-6 py-3.5 text-sm font-bold text-amber-400 transition-all hover:bg-amber-400/10";

// ==========================================
// FILTER ICONS
// ==========================================

const filterIcons = {
  all: Users,
  freedom: GraduationCap,
  independent: Building2,
  dance: Sparkles,
  music: Music2,
  acting: Theater,
};

// ==========================================
// WHATSAPP INQUIRY
// ==========================================

function getWhatsAppUrl(message) {
  return `https://wa.me/${studioPricing.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

// ==========================================
// HERO SECTION
// ==========================================

function InstructorsHero() {
  return (
    <section className="relative overflow-hidden border-b border-white/10">
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-amber-500/10 via-zinc-950 to-zinc-950" />

      <div className="pointer-events-none absolute -right-32 -top-32 size-96 rounded-full bg-amber-400/10 blur-[120px]" />

      <div className="relative mx-auto max-w-7xl px-5 py-20 text-center sm:px-8 lg:py-28">
        <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/20 bg-amber-400/5 px-4 py-2">
          <Users className="size-4 text-amber-400" />

          <span className="text-xs font-bold uppercase tracking-widest text-amber-400">
            Meet Our Dance Community
          </span>
        </div>

        <h1 className="mx-auto mt-7 max-w-5xl text-5xl font-black leading-tight tracking-tight text-white sm:text-6xl lg:text-7xl">
          Learn From Our
          <span className="block bg-gradient-to-r from-amber-200 via-amber-400 to-yellow-600 bg-clip-text text-transparent">
            Passionate Instructors
          </span>
        </h1>

        <p className="mx-auto mt-6 max-w-3xl text-base leading-8 text-zinc-400 sm:text-lg">
          Discover a diverse community of dance, music, and performing arts
          instructors. From your first steps to advanced training, find the
          right instructor to support your journey.
        </p>

        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <a href="#instructor-directory" className={goldButton}>
            Meet Our Instructors
            <ArrowRight className="size-4" />
          </a>

          <Link to="/schedule" className={outlineButton}>
            <CalendarDays className="size-4" />
            Explore Class Schedule
          </Link>
        </div>

        <div className="mx-auto mt-14 grid max-w-3xl grid-cols-3 gap-3 sm:gap-5">
          {[
            {
              value: instructorStats.total,
              label: "Instructors",
              icon: Users,
            },
            {
              value: instructorStats.freedom,
              label: "Freedom Team",
              icon: GraduationCap,
            },
            {
              value: instructorStats.independent,
              label: "Independent",
              icon: Building2,
            },
          ].map(({ value, label, icon: Icon }) => (
            <div
              key={label}
              className="rounded-2xl border border-white/10 bg-white/[0.03] px-2 py-6 backdrop-blur-sm sm:p-6"
            >
              <Icon className="mx-auto mb-3 size-5 text-amber-400 sm:size-6" />

              <p className="text-3xl font-black text-amber-400 sm:text-4xl">
                {value}
              </p>

              <p className="mt-2 text-xs font-medium text-zinc-400 sm:text-sm">
                {label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ==========================================
// INSTRUCTOR PROGRAMS
// ==========================================

function InstructorPrograms() {
  return (
    <section className="mx-auto max-w-7xl px-5 py-12 sm:px-8">
      <div className="grid gap-5 md:grid-cols-2">
        <article className="rounded-3xl border border-amber-400/20 bg-gradient-to-br from-amber-400/5 to-zinc-900 p-7 sm:p-8">
          <div className="flex size-14 items-center justify-center rounded-2xl bg-amber-400/10">
            <GraduationCap className="size-7 text-amber-400" />
          </div>

          <h2 className="mt-5 text-2xl font-black text-white">
            Freedom Dance Studio Team
          </h2>

          <p className="mt-3 text-sm leading-7 text-zinc-400">
            Our studio instructors provide structured training, regular group
            classes, personalized coaching, and opportunities to grow within our
            dance community.
          </p>

          <div className="mt-5 space-y-3">
            {[
              "Beginner to advanced training",
              "Regular studio class schedule",
              "Eligible membership programs",
              "Private lesson inquiries",
            ].map((feature) => (
              <div
                key={feature}
                className="flex items-center gap-3 text-sm text-zinc-300"
              >
                <Check className="size-4 shrink-0 text-amber-400" />
                {feature}
              </div>
            ))}
          </div>

          <Link
            to="/pricing"
            className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-amber-400 hover:text-amber-300"
          >
            Explore Memberships
            <ArrowRight className="size-4" />
          </Link>
        </article>

        <article className="rounded-3xl border border-white/10 bg-zinc-900 p-7 sm:p-8">
          <div className="flex size-14 items-center justify-center rounded-2xl bg-white/5">
            <Building2 className="size-7 text-amber-400" />
          </div>

          <h2 className="mt-5 text-2xl font-black text-white">
            Independent Instructors
          </h2>

          <p className="mt-3 text-sm leading-7 text-zinc-400">
            Meet talented independent professionals who host their own classes
            and specialized programs at Freedom Dance Studio.
          </p>

          <div className="mt-5 space-y-3">
            {[
              "Unique dance and performing arts styles",
              "Independent class schedules",
              "Instructor-managed pricing",
              "Direct registration and communication",
            ].map((feature) => (
              <div
                key={feature}
                className="flex items-center gap-3 text-sm text-zinc-300"
              >
                <Check className="size-4 shrink-0 text-amber-400" />
                {feature}
              </div>
            ))}
          </div>

          <p className="mt-6 text-xs leading-6 text-zinc-500">
            Independent classes have separate pricing and registration
            arrangements.
          </p>
        </article>
      </div>
    </section>
  );
}

// ==========================================
// INSTRUCTOR SEARCH AND FILTERS
// ==========================================

function InstructorSearch({
  search,
  setSearch,
  activeFilter,
  setActiveFilter,
}) {
  return (
    <div className="space-y-5">
      <div className="relative">
        <Search className="pointer-events-none absolute left-5 top-1/2 size-5 -translate-y-1/2 text-zinc-500" />

        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search by name, dance style, or class..."
          aria-label="Search instructors"
          className="w-full rounded-2xl border border-white/10 bg-zinc-900 py-4 pl-14 pr-14 text-sm text-white outline-none transition-colors placeholder:text-zinc-500 focus:border-amber-400/50"
        />

        {search && (
          <button
            type="button"
            onClick={() => setSearch("")}
            aria-label="Clear search"
            className="absolute right-4 top-1/2 -translate-y-1/2 rounded-lg p-2 text-zinc-400 hover:bg-white/5 hover:text-white"
          >
            <X className="size-5" />
          </button>
        )}
      </div>

      <div
        role="group"
        aria-label="Filter instructors"
        className="flex flex-wrap gap-2"
      >
        {instructorFilters.map((filter) => {
          const Icon = filterIcons[filter.id] || Users;

          const isActive = activeFilter === filter.id;

          return (
            <button
              key={filter.id}
              type="button"
              aria-pressed={isActive}
              onClick={() => setActiveFilter(filter.id)}
              className={`inline-flex items-center gap-2 rounded-xl border px-4 py-3 text-xs font-bold transition-all sm:text-sm ${
                isActive
                  ? "border-amber-400 bg-amber-400 text-zinc-950"
                  : "border-white/10 bg-zinc-900 text-zinc-400 hover:border-amber-400/30 hover:text-amber-400"
              }`}
            >
              <Icon className="size-4" />
              {filter.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ==========================================
// INSTRUCTOR GROUP
// ==========================================

function InstructorGroup({
  title,
  description,
  instructors,
  icon: Icon,
  onViewProfile,
}) {
  if (!instructors.length) return null;

  return (
    <section className="space-y-7">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-5">
        <div className="flex items-start gap-4">
          <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-amber-400/10">
            <Icon className="size-6 text-amber-400" />
          </div>

          <div>
            <h3 className="text-2xl font-black text-white sm:text-3xl">
              {title}
            </h3>

            <p className="mt-2 text-sm leading-6 text-zinc-400">
              {description}
            </p>
          </div>
        </div>

        <span className="rounded-full border border-white/10 px-4 py-2 text-xs font-semibold text-zinc-400">
          {instructors.length}{" "}
          {instructors.length === 1 ? "Instructor" : "Instructors"}
        </span>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
        {instructors.map((instructor) => (
          <InstructorCard
            key={instructor.id}
            instructor={instructor}
            onViewProfile={onViewProfile}
          />
        ))}
      </div>
    </section>
  );
}

// ==========================================
// EMPTY SEARCH STATE
// ==========================================

function EmptyInstructors({ onReset }) {
  return (
    <div className="rounded-3xl border border-white/10 bg-zinc-900 px-6 py-16 text-center">
      <div className="mx-auto flex size-20 items-center justify-center rounded-full bg-amber-400/10">
        <UserRound className="size-10 text-amber-400" />
      </div>

      <h3 className="mt-6 text-2xl font-black text-white">
        No instructors found
      </h3>

      <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-zinc-400">
        Try another instructor name, dance style, or category.
      </p>

      <button type="button" onClick={onReset} className={`mt-6 ${goldButton}`}>
        Clear Search & Filters
      </button>
    </div>
  );
}

// ==========================================
// BECOME AN INSTRUCTOR
// ==========================================

function BecomeInstructor() {
  const message = [
    "Hello Freedom Dance Studio!",
    "",
    "I am interested in your Independent Instructor Program.",
    "",
    "I would like more information about the monthly program and available studio hours.",
    "",
    "Thank you!",
  ].join("\n");

  const features = [
    {
      icon: Clock,
      title: "2 Hours Every Week",
      description: "Dedicated studio time, subject to availability.",
    },
    {
      icon: GraduationCap,
      title: "Host Your Own Classes",
      description: "Teach your specialty and develop your own programs.",
    },
    {
      icon: Music2,
      title: "Practice & Rehearse",
      description: "Use your reserved time to practice and prepare.",
    },
    {
      icon: HeartHandshake,
      title: "Grow Your Community",
      description: "Connect with dancers and other instructors.",
    },
  ];

  return (
    <section className="relative overflow-hidden border-y border-amber-400/10 bg-zinc-900">
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-amber-400/10 via-transparent to-transparent" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-5 py-16 sm:px-8 lg:grid-cols-2 lg:py-24">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-amber-400/20 bg-amber-400/10 px-4 py-2 text-xs font-black uppercase tracking-widest text-amber-400">
            <Sparkles className="size-4" />
            Special of the Year
          </span>

          <h2 className="mt-6 text-4xl font-black tracking-tight text-white sm:text-5xl">
            Are You an Instructor?
            <span className="mt-2 block text-amber-400">
              Grow With Freedom.
            </span>
          </h2>

          <p className="mt-5 max-w-xl text-base leading-8 text-zinc-400">
            Join our independent instructor program. Whether you teach dance,
            fitness, acting, or another performing art, Freedom Dance Studio
            provides a professional space to share your passion.
          </p>

          <div className="mt-7 flex items-end gap-2">
            <span className="text-6xl font-black tracking-tight text-amber-400">
              {new Intl.NumberFormat("en-US", {
                style: "currency",
                currency: "USD",
                maximumFractionDigits: 0,
              }).format(studioPricing.instructorProgramCents / 100)}
            </span>

            <span className="pb-2 text-zinc-400">/ month</span>
          </div>

          <p className="mt-3 font-medium text-zinc-300">
            Includes 2 hours of studio access per week.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a
              href={getWhatsAppUrl(message)}
              target="_blank"
              rel="noopener noreferrer"
              className={goldButton}
            >
              <MessageCircle className="size-4" />
              Become an Instructor
            </a>

            <Link to="/rental" className={outlineButton}>
              Explore Studio Rental
            </Link>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {features.map(({ icon: Icon, title, description }) => (
            <article
              key={title}
              className="rounded-2xl border border-white/10 bg-zinc-950/70 p-6"
            >
              <div className="flex size-12 items-center justify-center rounded-xl bg-amber-400/10">
                <Icon className="size-6 text-amber-400" />
              </div>

              <h3 className="mt-5 text-lg font-bold text-white">{title}</h3>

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
// FINAL CALL TO ACTION
// ==========================================

function InstructorsContact() {
  return (
    <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8">
      <div className="rounded-3xl border border-amber-400/20 bg-gradient-to-br from-zinc-900 to-zinc-950 p-8 text-center sm:p-14">
        <Sparkles className="mx-auto size-10 text-amber-400" />

        <h2 className="mt-5 text-3xl font-black text-white sm:text-4xl">
          Find Your Rhythm. Discover Your Freedom.
        </h2>

        <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-zinc-400 sm:text-base">
          Not sure which instructor or class is right for you? Our team will
          help you find the perfect place to begin.
        </p>

        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <Link to="/schedule" className={goldButton}>
            <CalendarDays className="size-4" />
            Explore Classes
          </Link>

          <a
            href={getWhatsAppUrl(
              "Hello Freedom Dance Studio! I would like help choosing an instructor or dance class.",
            )}
            target="_blank"
            rel="noopener noreferrer"
            className={outlineButton}
          >
            <MessageCircle className="size-4" />
            Contact Our Team
          </a>
        </div>

        <div className="mt-8 flex items-center justify-center gap-2 text-xs leading-6 text-zinc-500 sm:text-sm">
          <MapPin className="size-4 shrink-0 text-amber-400" />
          3110 E Sunset Rd, Suite C, Las Vegas, NV 89120
        </div>
      </div>
    </section>
  );
}

// ==========================================
// MAIN INSTRUCTORS PAGE
// ==========================================

export default function Instructors() {
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");

  const [selectedInstructor, setSelectedInstructor] = useState(null);

  const filteredInstructors = useMemo(() => {
    const query = search.trim().toLowerCase();

    return allInstructors.filter((instructor) => {
      const matchesFilter =
        activeFilter === "all" ||
        instructor.type === activeFilter ||
        instructor.category?.toLowerCase() === activeFilter;

      const searchableText = [
        instructor.name,
        instructor.role,
        instructor.category,
        instructor.type,
        instructor.bio,
        ...(instructor.specialties || []),
        ...(instructor.classes || []).flatMap((danceClass) => [
          danceClass.title,
          danceClass.category,
          danceClass.description,
          danceClass.day,
        ]),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const matchesSearch = !query || searchableText.includes(query);

      return matchesFilter && matchesSearch;
    });
  }, [search, activeFilter]);

  const freedomInstructors = filteredInstructors.filter(
    (instructor) => instructor.type === "freedom",
  );

  const independentInstructors = filteredInstructors.filter(
    (instructor) => instructor.type === "independent",
  );

  const resetFilters = () => {
    setSearch("");
    setActiveFilter("all");
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-white">
      <InstructorsHero />

      <InstructorPrograms />

      {/* INSTRUCTOR DIRECTORY */}

      <section
        id="instructor-directory"
        className="mx-auto max-w-7xl scroll-mt-28 px-5 pb-20 pt-10 sm:px-8"
      >
        <div className="mb-8">
          <p className="text-xs font-black uppercase tracking-widest text-amber-400">
            Discover Our Team
          </p>

          <h2 className="mt-3 text-4xl font-black tracking-tight sm:text-5xl">
            Find Your Instructor
          </h2>

          <p className="mt-4 max-w-2xl text-sm leading-7 text-zinc-400">
            Explore our instructors by name, specialty, or program and find the
            training that matches your goals.
          </p>
        </div>

        <InstructorSearch
          search={search}
          setSearch={setSearch}
          activeFilter={activeFilter}
          setActiveFilter={setActiveFilter}
        />

        <div
          aria-live="polite"
          className="mb-10 mt-6 flex flex-wrap items-center justify-between gap-3"
        >
          <p className="text-sm text-zinc-500">
            Showing{" "}
            <span className="font-bold text-amber-400">
              {filteredInstructors.length}
            </span>{" "}
            of {instructorStats.total} instructors
          </p>

          {(search || activeFilter !== "all") && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-2 text-xs font-semibold text-amber-400 hover:text-amber-300"
            >
              <X className="size-4" />
              Reset Filters
            </button>
          )}
        </div>

        {filteredInstructors.length === 0 ? (
          <EmptyInstructors onReset={resetFilters} />
        ) : (
          <div className="space-y-16">
            <InstructorGroup
              title="Freedom Dance Studio Team"
              description="Our dedicated studio instructors and performing arts team."
              instructors={freedomInstructors}
              icon={GraduationCap}
              onViewProfile={setSelectedInstructor}
            />

            <InstructorGroup
              title="Independent Instructors"
              description="Discover independently organized classes hosted at Freedom Dance Studio."
              instructors={independentInstructors}
              icon={Building2}
              onViewProfile={setSelectedInstructor}
            />
          </div>
        )}
      </section>

      <BecomeInstructor />

      <InstructorsContact />

      <InstructorProfileModal
        instructor={selectedInstructor}
        onClose={() => setSelectedInstructor(null)}
      />
    </div>
  );
}
