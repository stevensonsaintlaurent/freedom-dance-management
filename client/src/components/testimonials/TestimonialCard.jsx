import { useId, useState } from "react";

import {
  Star,
  Quote,
  UserRound,
  ChevronDown,
  ChevronUp,
  GraduationCap,
  MessageSquare,
} from "lucide-react";

// ==========================================
// TESTIMONIAL PHOTO
// ==========================================

function TestimonialPhoto({ testimonial }) {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <div className="relative size-20 shrink-0 overflow-hidden rounded-full border-2 border-amber-400/60 bg-zinc-800 p-0.5 sm:size-24">
      {testimonial.image && !imageFailed ? (
        <img
          src={testimonial.image}
          alt={testimonial.name || "Freedom Dance Studio reviewer"}
          loading="lazy"
          decoding="async"
          onError={() => setImageFailed(true)}
          className="h-full w-full rounded-full object-cover object-center"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center rounded-full bg-zinc-800">
          <UserRound className="size-9 text-amber-400" aria-hidden="true" />
        </div>
      )}
    </div>
  );
}

// ==========================================
// STAR RATING
// ==========================================

function TestimonialRating({ rating }) {
  const value = Number(rating);

  // Never assign a rating when one was not provided.
  if (
    rating === null ||
    rating === undefined ||
    rating === "" ||
    !Number.isInteger(value) ||
    value < 1 ||
    value > 5
  ) {
    return null;
  }

  return (
    <div
      role="img"
      aria-label={`${value} out of 5 stars`}
      className="flex items-center gap-1.5"
    >
      {Array.from({ length: 5 }).map((_, index) => (
        <Star
          key={index}
          aria-hidden="true"
          className={`size-4 sm:size-5 ${
            index < value
              ? "fill-amber-400 text-amber-400"
              : "fill-transparent text-zinc-700"
          }`}
        />
      ))}
    </div>
  );
}

// ==========================================
// MAIN TESTIMONIAL CARD
// ==========================================

export default function TestimonialCard({ testimonial, previewLength = 180 }) {
  const [isExpanded, setIsExpanded] = useState(false);

  const reviewId = useId();

  if (!testimonial) return null;

  const review = testimonial.review?.trim() || "";

  const limit =
    Number.isInteger(previewLength) && previewLength > 0 ? previewLength : 180;

  const isLongReview = review.length > limit;

  const isInstructor = testimonial.type === "instructor";

  const preview = review
    .slice(0, limit)
    .replace(/\s+\S*$/, "")
    .trim();

  const displayedReview =
    isLongReview && !isExpanded
      ? `${preview || review.slice(0, limit)}...`
      : review;

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-white/10 bg-zinc-900 p-6 transition-colors duration-300 hover:border-amber-400/30 sm:p-7">
      {/* DECORATIVE BACKGROUND */}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 -top-16 size-40 rounded-full bg-amber-400/5 blur-3xl"
      />

      {/* REVIEWER INFORMATION */}

      <div className="relative flex items-center gap-4">
        <TestimonialPhoto
          key={`${testimonial.id}-${testimonial.image}`}
          testimonial={testimonial}
        />

        <div className="min-w-0 flex-1">
          <h3 className="break-words text-lg font-black leading-tight text-white sm:text-xl">
            {testimonial.name || "Freedom Dance Studio Reviewer"}
          </h3>

          {testimonial.title && (
            <p className="mt-2 text-xs font-medium leading-5 text-amber-400 sm:text-sm">
              {testimonial.title}
            </p>
          )}

          <div className="mt-2 flex items-center gap-1.5">
            {isInstructor ? (
              <GraduationCap className="size-3.5 shrink-0 text-zinc-400" />
            ) : (
              <UserRound className="size-3.5 shrink-0 text-zinc-400" />
            )}

            <span className="text-xs text-zinc-400">
              {isInstructor ? "Instructor Experience" : "Student Experience"}
            </span>
          </div>
        </div>
      </div>

      {/* ORIGINAL RATING */}

      <div className="mt-6">
        <TestimonialRating rating={testimonial.rating} />
      </div>

      {/* WRITTEN REVIEW */}

      <div className="relative mt-5 flex-1">
        <Quote
          aria-hidden="true"
          className="mb-3 size-8 fill-amber-400/10 text-amber-400"
        />

        {review && (
          <blockquote
            id={reviewId}
            className="whitespace-pre-line break-words text-sm leading-7 text-zinc-300 sm:text-base sm:leading-8"
          >
            &ldquo;{displayedReview}&rdquo;
          </blockquote>
        )}

        {/* EXPAND / COLLAPSE */}

        {isLongReview && (
          <button
            type="button"
            aria-expanded={isExpanded}
            aria-controls={reviewId}
            onClick={() => setIsExpanded((previous) => !previous)}
            className="mt-4 inline-flex items-center gap-2 rounded-md text-sm font-bold text-amber-400 transition-colors hover:text-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
          >
            {isExpanded ? "Read Less" : "Read Full Story"}

            {isExpanded ? (
              <ChevronUp className="size-4" />
            ) : (
              <ChevronDown className="size-4" />
            )}
          </button>
        )}
      </div>

      {/* STUDIO AFFILIATION DISCLOSURE */}

      {testimonial.affiliation && (
        <div className="mt-6 rounded-xl border border-amber-400/15 bg-amber-400/5 p-3">
          <div className="flex items-start gap-2">
            <GraduationCap className="mt-0.5 size-4 shrink-0 text-amber-400" />

            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-amber-400">
                Current Studio Affiliation
              </p>

              <p className="mt-1 text-xs leading-5 text-zinc-400">
                {testimonial.affiliation}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* CARD FOOTER */}

      <div className="mt-6 border-t border-white/10 pt-4">
        <div className="flex items-center gap-2">
          <MessageSquare aria-hidden="true" className="size-4 text-amber-400" />

          <span className="text-xs font-medium tracking-wide text-zinc-500">
            The Freedom Experience
          </span>
        </div>
      </div>
    </article>
  );
}
