import { useMemo, useState } from "react";
import { Link } from "react-router-dom";

import {
  ArrowRight,
  Users,
  GraduationCap,
  Building2,
  Sparkles,
  MessageCircle,
  Clock,
} from "lucide-react";

import { allInstructors, instructorStats } from "../data/instructorDirectory";

import { studioPricing } from "../data/plans";

import InstructorCard from "./instructors/InstructorCard";
import InstructorProfileModal from "./instructors/InstructorProfileModal";

// ==========================================
// SHARED STYLES
// ==========================================

const goldButton =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-amber-400 px-6 py-3.5 text-sm font-bold text-zinc-950 transition-colors hover:bg-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400";

const outlineButton =
  "inline-flex items-center justify-center gap-2 rounded-xl border border-amber-400/30 px-6 py-3.5 text-sm font-bold text-amber-400 transition-colors hover:bg-amber-400/10";

// ==========================================
// HOMEPAGE FILTERS
// ==========================================

const filters = [
  {
    id: "all",
    label: "All Instructors",
    icon: Users,
  },
  {
    id: "freedom",
    label: "Freedom Team",
    icon: GraduationCap,
  },
  {
    id: "independent",
    label: "Independent",
    icon: Building2,
  },
];

// ==========================================
// INSTRUCTOR STATISTICS
// ==========================================

function InstructorStats() {
  const stats = [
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
  ];

  return (
    <div className="mx-auto mt-10 grid max-w-3xl grid-cols-3 gap-3 sm:gap-5">
      {stats.map(({ value, label, icon: Icon }) => (
        <div
          key={label}
          className="rounded-2xl border border-white/10 bg-zinc-900/70 px-2 py-5 text-center sm:p-6"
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
  );
}

// ==========================================
// INSTRUCTOR RECRUITMENT
// ==========================================

function InstructorRecruitment() {
  const message = [
    "Hello Freedom Dance Studio!",
    "",
    "I am interested in the Independent Instructor Program.",
    "Could you please share the available studio hours and enrollment details?",
    "",
    "Thank you!",
  ].join("\n");

  const whatsappUrl = `https://wa.me/${studioPricing.whatsappNumber}?text=${encodeURIComponent(message)}`;

  const monthlyPrice = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(studioPricing.instructorProgramCents / 100);

  return (
    <div className="relative mt-14 overflow-hidden rounded-3xl border border-amber-400/20 bg-zinc-900">
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-amber-400/10 via-transparent to-transparent" />

      <div className="relative grid items-center gap-8 p-7 sm:p-10 lg:grid-cols-[1fr_auto]">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/20 bg-amber-400/10 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-amber-400">
            <Sparkles className="size-3.5" />
            Special of the Year
          </div>

          <h3 className="mt-5 text-3xl font-black tracking-tight text-white sm:text-4xl">
            Teach Your Passion.
            <span className="block text-amber-400">Grow With Freedom.</span>
          </h3>

          <p className="mt-4 max-w-2xl text-sm leading-7 text-zinc-400 sm:text-base">
            Are you a dance, fitness, acting, or performing arts instructor?
            Join our independent instructor program and use our professional
            studio to host your own classes, practice, and grow your community.
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-3 text-sm font-semibold text-zinc-300">
            <Clock className="size-5 text-amber-400" />2 hours of studio access
            every week
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-zinc-950/70 p-6 text-center sm:min-w-64">
          <p className="text-xs font-bold uppercase tracking-widest text-zinc-400">
            Instructor Program
          </p>

          <div className="mt-4 flex items-end justify-center gap-1">
            <span className="text-5xl font-black text-amber-400">
              {monthlyPrice}
            </span>

            <span className="pb-1 text-sm text-zinc-400">/ month</span>
          </div>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={`mt-6 w-full ${goldButton}`}
          >
            <MessageCircle className="size-4" />
            Join Our Program
          </a>

          <p className="mt-3 text-xs leading-5 text-zinc-500">
            Studio hours subject to availability.
          </p>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// MAIN HOMEPAGE COMPONENT
// ==========================================

export default function HomeInstructors() {
  const [activeFilter, setActiveFilter] = useState("all");

  const [selectedInstructor, setSelectedInstructor] = useState(null);

  const visibleInstructors = useMemo(() => {
    const freedomTeam = allInstructors
      .filter((instructor) => instructor.type === "freedom")
      .sort(
        (a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)),
      );

    const independentTeam = allInstructors.filter(
      (instructor) => instructor.type === "independent",
    );

    if (activeFilter === "freedom") {
      return freedomTeam.slice(0, 4);
    }

    if (activeFilter === "independent") {
      return independentTeam.slice(0, 4);
    }

    // Show both instructor programs on the homepage.
    return [...freedomTeam.slice(0, 2), ...independentTeam.slice(0, 2)];
  }, [activeFilter]);

  return (
    <section
      id="our-instructors"
      className="relative overflow-hidden border-y border-white/5 bg-zinc-950 py-16 text-white sm:py-24"
    >
      {/* BACKGROUND */}

      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-amber-400/[0.03] via-transparent to-transparent" />

      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        {/* SECTION HEADER */}

        <div className="mx-auto max-w-3xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/20 bg-amber-400/5 px-4 py-2">
            <GraduationCap className="size-4 text-amber-400" />

            <span className="text-xs font-bold uppercase tracking-widest text-amber-400">
              Passion · Experience · Community
            </span>
          </div>

          <h2 className="mt-6 text-4xl font-black tracking-tight sm:text-5xl lg:text-6xl">
            Meet Our
            <span className="block bg-gradient-to-r from-amber-200 via-amber-400 to-yellow-600 bg-clip-text text-transparent">
              Instructors
            </span>
          </h2>

          <p className="mt-5 text-base leading-8 text-zinc-400">
            Discover the talented instructors behind Freedom Dance Studio.
            Whether you are taking your first dance steps or developing advanced
            techniques, find a community that supports your growth.
          </p>
        </div>

        {/* STATISTICS */}

        <InstructorStats />

        {/* FILTERS */}

        <div
          role="group"
          aria-label="Filter homepage instructors"
          className="mt-10 flex flex-wrap justify-center gap-2"
        >
          {filters.map(({ id, label, icon: Icon }) => {
            const isActive = activeFilter === id;

            return (
              <button
                key={id}
                type="button"
                aria-pressed={isActive}
                onClick={() => setActiveFilter(id)}
                className={`inline-flex items-center gap-2 rounded-xl border px-4 py-3 text-xs font-bold transition-colors sm:text-sm ${
                  isActive
                    ? "border-amber-400 bg-amber-400 text-zinc-950"
                    : "border-white/10 bg-zinc-900 text-zinc-400 hover:border-amber-400/30 hover:text-amber-400"
                }`}
              >
                <Icon className="size-4" />
                {label}
              </button>
            );
          })}
        </div>

        {/* INSTRUCTOR CARDS */}

        <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {visibleInstructors.map((instructor) => (
            <InstructorCard
              key={instructor.id}
              instructor={instructor}
              onViewProfile={setSelectedInstructor}
            />
          ))}
        </div>

        {/* EMPTY STATE */}

        {visibleInstructors.length === 0 && (
          <div className="mt-8 rounded-2xl border border-white/10 bg-zinc-900 p-8 text-center text-zinc-400">
            No instructors are currently listed in this category.
          </div>
        )}

        {/* VIEW ALL */}

        <div className="mt-10 text-center">
          <Link to="/instructors" className={goldButton}>
            Meet All Our Instructors
            <ArrowRight className="size-4" />
          </Link>

          <p className="mt-4 text-sm text-zinc-500">
            Explore instructor profiles, specialties, class schedules, and
            training opportunities.
          </p>
        </div>

        {/* RECRUITMENT PROGRAM */}

        <InstructorRecruitment />
      </div>

      {/* INSTRUCTOR PROFILE MODAL */}

      <InstructorProfileModal
        instructor={selectedInstructor}
        onClose={() => setSelectedInstructor(null)}
      />
    </section>
  );
}
