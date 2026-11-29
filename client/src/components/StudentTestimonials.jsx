import { useState } from "react";

import { Link } from "react-router-dom";

import {
  ArrowRight,
  MessageCircle,
  MessageSquare,
  Quote,
  Play,
  Users,
  HeartHandshake,
  GraduationCap,
  Music2,
  Sparkles,
  CalendarDays,
  Check,
  Building2,
} from "lucide-react";

import {
  featuredTestimonials,
  activeTestimonials,
  studentVideoTestimonials,
} from "../data/testimonials";

import { studioPricing } from "../data/plans";

import TestimonialCard from "./testimonials/TestimonialCard";

import TestimonialVideoCard from "./testimonials/TestimonialVideoCard";

// ==========================================
// SHARED BUTTON STYLES
// ==========================================

const primaryButton =
  "inline-flex items-center justify-center gap-3 rounded-xl bg-amber-400 px-7 py-4 text-sm font-black text-black transition hover:bg-amber-300 focus-visible:ring-2 focus-visible:ring-amber-400";

const secondaryButton =
  "inline-flex items-center justify-center gap-3 rounded-xl border border-white/15 bg-white/5 px-7 py-4 text-sm font-bold text-white transition hover:border-amber-400/40 hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-amber-400";

// ==========================================
// STUDIO BENEFITS
// ==========================================

const benefits = [
  {
    id: 1,
    icon: GraduationCap,
    title: "Experienced Instructors",
    description:
      "Develop your technique, musicality and confidence with instructors who are passionate about teaching.",
  },
  {
    id: 2,
    icon: Music2,
    title: "Discover Your Rhythm",
    description:
      "Explore Salsa, Bachata Sensual, Kizomba, Konpa and more dance styles.",
  },
  {
    id: 3,
    icon: HeartHandshake,
    title: "A Welcoming Community",
    description:
      "Meet new people, build friendships and enjoy learning in a supportive environment.",
  },
  {
    id: 4,
    icon: Sparkles,
    title: "Beautiful Dance Spaces",
    description:
      "Practice and develop your skills in dedicated dance spaces with mirrors and sound systems.",
  },
  {
    id: 5,
    icon: CalendarDays,
    title: "Workshops & Social Events",
    description:
      "Discover special workshops, guest instructors, dance socials and live music experiences.",
  },
  {
    id: 6,
    icon: Building2,
    title: "Space to Create",
    description:
      "Host your own classes, private lessons, rehearsals and special events at our studio.",
  },
];

// ==========================================
// WHATSAPP LINKS
// ==========================================

const getWhatsAppUrl = (message) =>
  `https://wa.me/${studioPricing.whatsappNumber}?text=${encodeURIComponent(
    message,
  )}`;

const testimonialInquiry = getWhatsAppUrl(
  "Hello Freedom Dance Studio! I would love to share my experience and submit a testimonial.",
);

const firstClassInquiry = getWhatsAppUrl(
  "Hello Freedom Dance Studio! I am interested in taking my first beginner dance class. Could you help me with the free first-class offer and class availability?",
);

// ==========================================
// SECTION LABEL
// ==========================================

function SectionLabel({ icon: Icon, children }) {
  return (
    <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/20 bg-amber-400/5 px-4 py-2">
      <Icon className="size-4 text-amber-400" />

      <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-amber-400 sm:text-xs">
        {children}
      </span>
    </div>
  );
}

// ==========================================
// STUDIO BENEFITS
// ==========================================

function StudioBenefits() {
  return (
    <div className="mt-20 sm:mt-28">
      <div className="mx-auto mb-10 max-w-2xl text-center">
        <SectionLabel icon={HeartHandshake}>
          The Freedom Difference
        </SectionLabel>

        <h2 className="mt-5 text-3xl font-black tracking-tight text-white sm:text-4xl">
          More Than Just a <span className="text-amber-400">Dance Studio</span>
        </h2>

        <p className="mt-4 leading-7 text-zinc-400">
          A place to learn, express yourself, connect with others and discover
          your passion for dance.
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {benefits.map((benefit) => {
          const Icon = benefit.icon;

          return (
            <article
              key={benefit.id}
              className="group rounded-2xl border border-white/10 bg-zinc-900/70 p-6 transition-colors duration-300 hover:border-amber-400/30"
            >
              <div className="flex size-12 items-center justify-center rounded-xl border border-amber-400/15 bg-amber-400/10">
                <Icon className="size-6 text-amber-400" />
              </div>

              <h3 className="mt-5 text-lg font-bold text-white">
                {benefit.title}
              </h3>

              <p className="mt-3 text-sm leading-7 text-zinc-400">
                {benefit.description}
              </p>
            </article>
          );
        })}
      </div>
    </div>
  );
}

// ==========================================
// FINAL CALL TO ACTION
// ==========================================

function TestimonialsCTA() {
  return (
    <div className="relative mt-20 overflow-hidden rounded-[2rem] border border-amber-400/20 bg-zinc-900 sm:mt-28">
      {/* DECORATIVE BACKGROUND */}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-28 -top-28 size-96 rounded-full bg-amber-400/10 blur-3xl"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 -left-32 size-80 rounded-full bg-amber-400/5 blur-3xl"
      />

      <div className="relative grid items-center gap-10 p-7 sm:p-12 lg:grid-cols-2 lg:p-16">
        {/* INTRODUCTION */}

        <div>
          <SectionLabel icon={Sparkles}>Your Journey Starts Here</SectionLabel>

          <h2 className="mt-6 text-3xl font-black leading-tight tracking-tight text-white sm:text-5xl">
            Everyone Starts <span className="text-amber-400">Somewhere.</span>
          </h2>

          <p className="mt-5 max-w-xl text-base leading-8 text-zinc-400">
            Whether you have never danced before or want to improve your skills,
            Freedom Dance Studio is here to help you discover your rhythm and
            build your confidence.
          </p>

          <div className="mt-7 space-y-3">
            {[
              "No previous dance experience required for beginner classes",
              "No dance partner required for regular group classes",
              "Learn at your own pace",
              "Connect with our Las Vegas dance community",
            ].map((item) => (
              <div key={item} className="flex items-start gap-3">
                <Check className="mt-0.5 size-5 shrink-0 text-amber-400" />

                <span className="text-sm leading-6 text-zinc-300">{item}</span>
              </div>
            ))}
          </div>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <Link to="/schedule" className={primaryButton}>
              Explore Class Schedule
              <ArrowRight className="size-5" />
            </Link>

            <Link to="/pricing" className={secondaryButton}>
              View Memberships
            </Link>
          </div>
        </div>

        {/* FIRST CLASS OFFER */}

        {studioPricing.firstBeginnerClassFree && (
          <div className="rounded-3xl border border-amber-400/20 bg-black/40 p-7 text-center sm:p-10">
            <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-amber-400/10">
              <Sparkles className="size-8 text-amber-400" />
            </div>

            <p className="mt-6 text-xs font-bold uppercase tracking-[0.25em] text-amber-400">
              New Beginner Students
            </p>

            <p className="mt-4 text-3xl font-black text-white sm:text-4xl">
              Your First Class
            </p>

            <p className="mt-2 text-6xl font-black tracking-tight text-amber-400 sm:text-7xl">
              FREE
            </p>

            <p className="mx-auto mt-5 max-w-xs text-sm leading-7 text-zinc-400">
              Contact our team to confirm eligibility and find the right
              beginner class for you.
            </p>

            <a
              href={firstClassInquiry}
              target="_blank"
              rel="noopener noreferrer"
              className={`${primaryButton} mt-7 w-full`}
            >
              <MessageCircle className="size-5" />
              Claim Your First Class
            </a>

            <p className="mt-4 text-xs leading-5 text-zinc-500">
              Available to eligible new beginner students. Contact the studio
              for details.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

// ==========================================
// MAIN HOMEPAGE TESTIMONIALS
// ==========================================

export default function StudentTestimonials() {
  const [showAllReviews, setShowAllReviews] = useState(false);

  const displayedTestimonials = showAllReviews
    ? activeTestimonials
    : featuredTestimonials;

  return (
    <section
      id="testimonials"
      aria-labelledby="testimonials-heading"
      className="relative overflow-hidden bg-zinc-950 px-4 py-20 sm:px-6 sm:py-28"
    >
      <div className="mx-auto max-w-7xl">
        {/* MAIN HEADER */}

        <div className="mx-auto mb-12 max-w-3xl text-center">
          <SectionLabel icon={Quote}>
            Real People. Real Experiences.
          </SectionLabel>

          <h2
            id="testimonials-heading"
            className="mt-6 text-4xl font-black leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl"
          >
            More Than Dancing.
            <span className="mt-2 block text-amber-400">
              A Community Where You Belong.
            </span>
          </h2>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-zinc-400 sm:text-lg">
            Every dancer has a story. Discover the experiences, friendships and
            dance journeys shared by our Freedom Dance Studio community.
          </p>
        </div>

        {/* COMMUNITY SUMMARY */}

        <div className="mx-auto mb-12 grid max-w-3xl grid-cols-3 gap-3 sm:gap-5">
          <div className="rounded-2xl border border-white/10 bg-zinc-900/70 p-4 text-center sm:p-6">
            <MessageSquare className="mx-auto size-5 text-amber-400 sm:size-6" />

            <p className="mt-3 text-2xl font-black text-white sm:text-4xl">
              {activeTestimonials.length}
            </p>

            <p className="mt-2 text-[11px] text-zinc-400 sm:text-sm">
              Written Experiences
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-zinc-900/70 p-4 text-center sm:p-6">
            <Play className="mx-auto size-5 text-amber-400 sm:size-6" />

            <p className="mt-3 text-2xl font-black text-white sm:text-4xl">
              {studentVideoTestimonials.length}
            </p>

            <p className="mt-2 text-[11px] text-zinc-400 sm:text-sm">
              Student Videos
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-zinc-900/70 p-4 text-center sm:p-6">
            <Users className="mx-auto size-5 text-amber-400 sm:size-6" />

            <p className="mt-3 text-2xl font-black text-white sm:text-4xl">
              One
            </p>

            <p className="mt-2 text-[11px] text-zinc-400 sm:text-sm">
              Dance Community
            </p>
          </div>
        </div>

        {/* WRITTEN TESTIMONIALS */}

        <div>
          <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-amber-400">
                In Their Own Words
              </p>

              <h2 className="mt-3 text-2xl font-black text-white sm:text-3xl">
                What Our Community Says
              </h2>

              <p className="mt-3 text-sm leading-6 text-zinc-400">
                Personal experiences shared by our dancers and instructors.
              </p>
            </div>

            <a
              href={testimonialInquiry}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-fit items-center gap-2 rounded-xl border border-white/10 px-4 py-3 text-sm font-semibold text-amber-400 transition hover:border-amber-400/30 hover:bg-amber-400/5"
            >
              <MessageCircle className="size-4" />
              Share Your Experience
            </a>
          </div>

          <div
            id="written-testimonials"
            className="grid items-start gap-6 sm:grid-cols-2 xl:grid-cols-4"
          >
            {displayedTestimonials.map((testimonial) => (
              <TestimonialCard
                key={testimonial.id}
                testimonial={testimonial}
                previewLength={180}
              />
            ))}
          </div>

          {/* SHOW ALL REVIEWS */}

          {activeTestimonials.length > featuredTestimonials.length && (
            <div className="mt-9 text-center">
              <button
                type="button"
                aria-expanded={showAllReviews}
                aria-controls="written-testimonials"
                onClick={() => setShowAllReviews((previous) => !previous)}
                className={secondaryButton}
              >
                {showAllReviews
                  ? "Show Featured Testimonials"
                  : `Read All ${activeTestimonials.length} Testimonials`}

                <ArrowRight className="size-4" />
              </button>

              <div className="mt-5 text-center">
                <Link
                  to="/testimonials"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-amber-400/30 px-6 py-3 text-sm font-bold text-amber-400 transition hover:bg-amber-400/10"
                >
                  Explore All Community Experiences
                  <ArrowRight className="size-4" />
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* STUDENT VIDEO TESTIMONIALS */}

        {studentVideoTestimonials.length > 0 && (
          <div className="mt-20 sm:mt-28">
            <div className="mx-auto mb-10 max-w-2xl text-center">
              <SectionLabel icon={Play}>Watch Their Stories</SectionLabel>

              <h2 className="mt-5 text-3xl font-black tracking-tight text-white sm:text-4xl">
                Real Voices.{" "}
                <span className="text-amber-400">Real Journeys.</span>
              </h2>

              <p className="mt-4 leading-7 text-zinc-400">
                Hear directly from our students about their experiences at
                Freedom Dance Studio.
              </p>
            </div>

            <div className="grid gap-7 md:grid-cols-2">
              {studentVideoTestimonials.map((video, index) => (
                <TestimonialVideoCard
                  key={video.id}
                  video={video}
                  index={index}
                />
              ))}
            </div>

            <div className="mt-9 text-center">
              <Link to="/gallery" className={secondaryButton}>
                Explore Our Dance Gallery
                <ArrowRight className="size-4" />
              </Link>
            </div>
          </div>
        )}

        {/* WHY CHOOSE FREEDOM */}

        <StudioBenefits />

        {/* CONVERSION SECTION */}

        <TestimonialsCTA />
      </div>
    </section>
  );
}
