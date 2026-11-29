import { useMemo, useState } from "react";
import { Link } from "react-router-dom";

import {
  ArrowRight,
  Quote,
  Search,
  Users,
  GraduationCap,
  MessageCircle,
  MessageSquare,
  Play,
  Sparkles,
  CalendarDays,
  X,
} from "lucide-react";

import {
  activeTestimonials,
  studentVideoTestimonials,
  instructorInterviews,
  testimonialFilters,
  testimonialStats,
} from "../../data/testimonials";

import { studioPricing } from "../../data/plans";

import TestimonialCard from "../../components/testimonials/TestimonialCard";

import TestimonialVideoCard from "../../components/testimonials/TestimonialVideoCard";

// ==========================================
// SHARED STYLES
// ==========================================

const primaryButton =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-amber-400 px-6 py-4 text-sm font-bold text-black transition hover:bg-amber-300 focus-visible:ring-2 focus-visible:ring-amber-400";

const secondaryButton =
  "inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-6 py-4 text-sm font-bold text-white transition hover:border-amber-400/40 hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-amber-400";

const whatsappUrl = `https://wa.me/${
  studioPricing.whatsappNumber
}?text=${encodeURIComponent(
  "Hello Freedom Dance Studio! I would love to share my dance experience and submit a testimonial.",
)}`;

// ==========================================
// PAGE HERO
// ==========================================

function TestimonialsHero() {
  const stats = [
    {
      icon: MessageSquare,
      value: testimonialStats.total,
      label: "Written Experiences",
    },
    {
      icon: Users,
      value: testimonialStats.studentVideos,
      label: "Student Videos",
    },
    {
      icon: GraduationCap,
      value: testimonialStats.instructorVideos,
      label: "Instructor Interviews",
    },
  ];

  return (
    <section className="relative overflow-hidden border-b border-white/10 bg-zinc-950 px-4 py-20 sm:px-6 sm:py-28">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-0 size-96 -translate-x-1/2 rounded-full bg-amber-400/10 blur-[120px]"
      />

      <div className="relative mx-auto max-w-7xl">
        <div className="mx-auto max-w-4xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/20 bg-amber-400/5 px-4 py-2">
            <Quote className="size-4 text-amber-400" />

            <span className="text-xs font-bold uppercase tracking-widest text-amber-400">
              The Freedom Experience
            </span>
          </div>

          <h1 className="mt-7 text-4xl font-black leading-tight tracking-tight text-white sm:text-6xl lg:text-7xl">
            Real People.
            <span className="block text-amber-400">Real Stories.</span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-zinc-400 sm:text-lg">
            Discover the experiences of our students, instructors and dance
            community at Freedom Dance Studio in Las Vegas, Nevada.
          </p>

          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <a href="#community-reviews" className={primaryButton}>
              Explore Testimonials
              <ArrowRight className="size-5" />
            </a>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={secondaryButton}
            >
              <MessageCircle className="size-5" />
              Share Your Story
            </a>
          </div>
        </div>

        <div className="mx-auto mt-14 grid max-w-4xl gap-4 sm:grid-cols-3">
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.label}
                className="rounded-2xl border border-white/10 bg-zinc-900/80 p-6 text-center"
              >
                <Icon className="mx-auto size-6 text-amber-400" />

                <p className="mt-4 text-4xl font-black text-white">
                  {stat.value}
                </p>

                <p className="mt-2 text-sm text-zinc-400">{stat.label}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

// ==========================================
// WRITTEN TESTIMONIAL DIRECTORY
// ==========================================

function WrittenTestimonials() {
  const [activeFilter, setActiveFilter] = useState("all");

  const [search, setSearch] = useState("");

  const filteredTestimonials = useMemo(() => {
    const query = search.trim().toLowerCase();

    return activeTestimonials.filter((testimonial) => {
      const matchesFilter =
        activeFilter === "all" || testimonial.type === activeFilter;

      const searchableText = [
        testimonial.name,
        testimonial.title,
        testimonial.review,
        testimonial.affiliation,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const matchesSearch = !query || searchableText.includes(query);

      return matchesFilter && matchesSearch;
    });
  }, [activeFilter, search]);

  const students = filteredTestimonials.filter(
    (testimonial) => testimonial.type === "student",
  );

  const instructors = filteredTestimonials.filter(
    (testimonial) => testimonial.type === "instructor",
  );

  const resetFilters = () => {
    setActiveFilter("all");
    setSearch("");
  };

  return (
    <section
      id="community-reviews"
      className="scroll-mt-28 px-4 py-16 sm:px-6 sm:py-24"
    >
      <div className="mx-auto max-w-7xl">
        {/* SECTION HEADER */}

        <div className="mb-10">
          <p className="text-xs font-bold uppercase tracking-widest text-amber-400">
            In Their Own Words
          </p>

          <h2 className="mt-4 text-3xl font-black text-white sm:text-5xl">
            Community Testimonials
          </h2>

          <p className="mt-4 max-w-2xl leading-7 text-zinc-400">
            Personal stories from people who have experienced our classes and
            dance community.
          </p>
        </div>

        {/* SEARCH AND FILTERS */}

        <div className="rounded-3xl border border-white/10 bg-zinc-900 p-5 sm:p-7">
          <label
            htmlFor="testimonial-search"
            className="mb-3 block text-sm font-bold text-white"
          >
            Find a testimonial
          </label>

          <div className="relative">
            <Search className="absolute left-4 top-1/2 size-5 -translate-y-1/2 text-zinc-500" />

            <input
              id="testimonial-search"
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by name, dance style or experience..."
              className="w-full rounded-xl border border-white/10 bg-black/40 py-4 pl-12 pr-12 text-sm text-white outline-none placeholder:text-zinc-500 focus:border-amber-400"
            />

            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-2 text-zinc-400 hover:bg-white/10 hover:text-white"
              >
                <X className="size-4" />
              </button>
            )}
          </div>

          <div className="mt-5 flex flex-wrap gap-2">
            {testimonialFilters.map((filter) => (
              <button
                key={filter.id}
                type="button"
                aria-pressed={activeFilter === filter.id}
                onClick={() => setActiveFilter(filter.id)}
                className={`rounded-xl px-4 py-3 text-xs font-bold transition sm:text-sm ${
                  activeFilter === filter.id
                    ? "bg-amber-400 text-black"
                    : "border border-white/10 bg-white/5 text-zinc-300 hover:border-amber-400/40"
                }`}
              >
                {filter.label}
              </button>
            ))}
          </div>
        </div>

        {/* RESULTS COUNT */}

        <div className="my-7 flex flex-wrap items-center justify-between gap-3">
          <p aria-live="polite" className="text-sm text-zinc-400">
            Showing{" "}
            <span className="font-bold text-amber-400">
              {filteredTestimonials.length}
            </span>{" "}
            of {activeTestimonials.length} testimonials
          </p>

          {(search || activeFilter !== "all") && (
            <button
              type="button"
              onClick={resetFilters}
              className="text-sm font-semibold text-amber-400 hover:underline"
            >
              Reset Filters
            </button>
          )}
        </div>

        {/* STUDENT REVIEWS */}

        {students.length > 0 && (
          <div>
            <div className="mb-6 flex items-center gap-3">
              <div className="flex size-11 items-center justify-center rounded-xl bg-amber-400/10">
                <Users className="size-5 text-amber-400" />
              </div>

              <div>
                <h3 className="text-xl font-black text-white sm:text-2xl">
                  Student Experiences
                </h3>

                <p className="mt-1 text-sm text-zinc-400">
                  Stories from our dancers
                </p>
              </div>
            </div>

            <div className="grid items-start gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {students.map((testimonial) => (
                <TestimonialCard
                  key={testimonial.id}
                  testimonial={testimonial}
                  previewLength={300}
                />
              ))}
            </div>
          </div>
        )}

        {/* INSTRUCTOR REVIEWS */}

        {instructors.length > 0 && (
          <div className={students.length > 0 ? "mt-16" : ""}>
            <div className="mb-6 flex items-center gap-3">
              <div className="flex size-11 items-center justify-center rounded-xl bg-amber-400/10">
                <GraduationCap className="size-5 text-amber-400" />
              </div>

              <div>
                <h3 className="text-xl font-black text-white sm:text-2xl">
                  Instructor Experiences
                </h3>

                <p className="mt-1 text-sm text-zinc-400">
                  Stories from members of our teaching team
                </p>
              </div>
            </div>

            <div className="grid items-start gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {instructors.map((testimonial) => (
                <TestimonialCard
                  key={testimonial.id}
                  testimonial={testimonial}
                  previewLength={300}
                />
              ))}
            </div>
          </div>
        )}

        {/* EMPTY STATE */}

        {filteredTestimonials.length === 0 && (
          <div className="rounded-3xl border border-dashed border-white/15 bg-zinc-900/50 px-6 py-16 text-center">
            <Search className="mx-auto size-12 text-zinc-600" />

            <h3 className="mt-5 text-xl font-bold text-white">
              No Testimonials Found
            </h3>

            <p className="mt-3 text-sm text-zinc-400">
              Try another search or select a different category.
            </p>

            <button
              type="button"
              onClick={resetFilters}
              className={`${primaryButton} mt-6`}
            >
              Clear All Filters
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

// ==========================================
// VIDEO EXPERIENCES
// ==========================================

function VideoTestimonials() {
  return (
    <section className="border-y border-white/10 bg-zinc-900/40 px-4 py-16 sm:px-6 sm:py-24">
      <div className="mx-auto max-w-7xl">
        <div className="mx-auto mb-12 max-w-3xl text-center">
          <Play className="mx-auto size-8 text-amber-400" />

          <p className="mt-4 text-xs font-bold uppercase tracking-widest text-amber-400">
            Watch Their Stories
          </p>

          <h2 className="mt-4 text-3xl font-black text-white sm:text-5xl">
            Real Voices. <span className="text-amber-400">Real Journeys.</span>
          </h2>

          <p className="mt-5 leading-7 text-zinc-400">
            Hear directly from our students and meet the instructors who share
            their passion for dance.
          </p>
        </div>

        {/* STUDENT VIDEOS */}

        {studentVideoTestimonials.length > 0 && (
          <div>
            <h3 className="mb-6 text-2xl font-black text-white">
              Student Video Testimonials
            </h3>

            <div className="grid gap-7 md:grid-cols-2">
              {studentVideoTestimonials.map((video, index) => (
                <TestimonialVideoCard
                  key={video.id}
                  video={video}
                  index={index}
                />
              ))}
            </div>
          </div>
        )}

        {/* INDEPENDENT INSTRUCTOR INTERVIEWS */}

        {instructorInterviews.length > 0 && (
          <div className="mt-16 sm:mt-24">
            <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-amber-400">
                  Meet Our Independent Instructors
                </p>

                <h3 className="mt-3 text-2xl font-black text-white sm:text-3xl">
                  Instructor Interviews
                </h3>

                <p className="mt-3 max-w-xl text-sm leading-7 text-zinc-400">
                  Discover their dance styles, teaching experiences and passion
                  for sharing dance with our community.
                </p>
              </div>

              <Link to="/instructors" className={secondaryButton}>
                Meet All Instructors
                <ArrowRight className="size-4" />
              </Link>
            </div>

            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {instructorInterviews.map((video, index) => (
                <TestimonialVideoCard
                  key={video.id}
                  video={video}
                  index={index}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

// ==========================================
// SHARE YOUR EXPERIENCE
// ==========================================

function ShareExperience() {
  return (
    <section className="px-4 py-16 sm:px-6 sm:py-24">
      <div className="mx-auto max-w-7xl">
        <div className="relative overflow-hidden rounded-[2rem] border border-amber-400/20 bg-zinc-900 p-7 sm:p-12 lg:p-16">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-20 -top-20 size-80 rounded-full bg-amber-400/10 blur-3xl"
          />

          <div className="relative grid items-center gap-10 lg:grid-cols-2">
            <div>
              <MessageCircle className="size-10 text-amber-400" />

              <h2 className="mt-6 text-3xl font-black text-white sm:text-4xl">
                Your Story <span className="text-amber-400">Matters.</span>
              </h2>

              <p className="mt-5 max-w-lg leading-8 text-zinc-400">
                Have you attended our classes, workshops, dance socials or
                private lessons? We would love to hear about your experience.
                Your story could inspire someone else to begin their dance
                journey.
              </p>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={`${primaryButton} mt-7`}
              >
                <MessageCircle className="size-5" />
                Share Your Testimonial
              </a>

              <p className="mt-4 text-xs leading-6 text-zinc-500">
                Testimonials are reviewed before publication. Photographs and
                videos will only be published with permission.
              </p>
            </div>

            <div className="rounded-3xl border border-white/10 bg-black/30 p-7">
              <h3 className="text-xl font-black text-white">
                Not Dancing With Us Yet?
              </h3>

              <p className="mt-4 text-sm leading-7 text-zinc-400">
                Discover our beginner-friendly classes, professional instructors
                and membership options.
              </p>

              {studioPricing.firstBeginnerClassFree && (
                <div className="mt-6 rounded-xl border border-amber-400/20 bg-amber-400/5 p-5">
                  <div className="flex items-center gap-2">
                    <Sparkles className="size-5 text-amber-400" />

                    <span className="font-bold text-amber-400">
                      First Beginner Class FREE
                    </span>
                  </div>

                  <p className="mt-3 text-xs leading-6 text-zinc-400">
                    Available to eligible new beginner students. Contact our
                    studio to confirm eligibility before booking.
                  </p>
                </div>
              )}

              <div className="mt-6 flex flex-col gap-3">
                <Link to="/schedule" className={primaryButton}>
                  <CalendarDays className="size-5" />
                  Explore Class Schedule
                </Link>

                <Link to="/pricing" className={secondaryButton}>
                  View Memberships
                  <ArrowRight className="size-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ==========================================
// MAIN PAGE
// ==========================================

export default function Testimonials() {
  return (
    <main className="min-h-screen bg-zinc-950 text-white">
      <TestimonialsHero />

      <WrittenTestimonials />

      <VideoTestimonials />

      <ShareExperience />
    </main>
  );
}
