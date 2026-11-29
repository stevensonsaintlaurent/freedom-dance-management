import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";

import {
  X,
  CalendarDays,
  Clock,
  MapPin,
  PlayCircle,
  ExternalLink,
  MessageCircle,
  Camera,
  Phone,
  Users,
  Info,
} from "lucide-react";

import {
  InstructorPhoto,
  InstructorContactButton,
  getInstructorInquiryUrl,
} from "./InstructorCard";

import { videos } from "../../data/video";
import { studioPricing } from "../../data/plans";

// ==========================================
// SHARED STYLES
// ==========================================

const goldButton =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-amber-400 px-5 py-3.5 text-sm font-bold text-zinc-950 transition-colors hover:bg-amber-300";

const outlineButton =
  "inline-flex items-center justify-center gap-2 rounded-xl border border-amber-400/30 px-5 py-3.5 text-sm font-bold text-amber-400 transition-colors hover:bg-amber-400/10";

// ==========================================
// VIDEO LINKS
// ==========================================

function getInstructorVideos(instructor) {
  const profileVideos = (instructor.videoIds || [])
    .map((id) => videos.find((video) => video.id === id))
    .filter(Boolean)
    .map((video) => ({
      title: video.title,
      url: video.url,
    }));

  const classVideos = (instructor.classes || [])
    .filter((danceClass) => danceClass.video)
    .map((danceClass) => ({
      title: `${danceClass.title} with ${instructor.name}`,
      url: danceClass.video,
    }));

  const uniqueVideos = new Map();

  [...profileVideos, ...classVideos].forEach((video) => {
    if (!video.url) return;

    try {
      const url = new URL(video.url);

      if (url.protocol !== "https:") return;

      const key = `${url.origin}${url.pathname}${
        url.searchParams.get("v") || ""
      }`;

      if (!uniqueVideos.has(key)) {
        uniqueVideos.set(key, video);
      }
    } catch {
      // Ignore invalid video URLs.
    }
  });

  return [...uniqueVideos.values()];
}

// ==========================================
// INDEPENDENT CLASS DETAILS
// ==========================================

function IndependentClassDetails({ danceClass }) {
  return (
    <article className="rounded-2xl border border-white/10 bg-zinc-950/70 p-5">
      <h4 className="text-lg font-bold text-white">{danceClass.title}</h4>

      <p className="mt-1 text-xs font-semibold text-amber-400">
        {danceClass.category}
      </p>

      <div className="mt-4 space-y-3">
        <div className="flex items-center gap-3 text-sm text-zinc-300">
          <CalendarDays className="size-4 shrink-0 text-amber-400" />
          {danceClass.date || danceClass.day}
        </div>

        <div className="flex items-center gap-3 text-sm text-zinc-300">
          <Clock className="size-4 shrink-0 text-amber-400" />
          {danceClass.time}
        </div>

        {danceClass.level && (
          <div className="flex items-center gap-3 text-sm text-zinc-300">
            <Users className="size-4 shrink-0 text-amber-400" />
            {danceClass.level}
          </div>
        )}

        {danceClass.ageGroup && (
          <p className="text-sm text-zinc-400">Ages: {danceClass.ageGroup}</p>
        )}
      </div>

      <p className="mt-4 text-sm leading-7 text-zinc-400">
        {danceClass.description}
      </p>

      <div className="mt-5 flex flex-wrap gap-3 border-t border-white/10 pt-4">
        {danceClass.drop && (
          <div className="rounded-xl border border-white/10 bg-zinc-900 px-4 py-3">
            <p className="text-xs text-zinc-400">Drop-in</p>
            <p className="mt-1 text-xl font-black text-amber-400">
              {danceClass.drop}
            </p>
          </div>
        )}

        {danceClass.monthly && (
          <div className="rounded-xl border border-white/10 bg-zinc-900 px-4 py-3">
            <p className="text-xs text-zinc-400">Monthly</p>
            <p className="mt-1 text-xl font-black text-amber-400">
              {danceClass.monthly}
            </p>
          </div>
        )}

        {!danceClass.drop && !danceClass.monthly && (
          <p className="text-sm text-zinc-400">
            Contact the instructor for current pricing.
          </p>
        )}
      </div>
    </article>
  );
}

// ==========================================
// PROFILE MODAL
// ==========================================

export default function InstructorProfileModal({ instructor, onClose }) {
  const dialogRef = useRef(null);
  const isOpen = Boolean(instructor);

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog || !isOpen) return;

    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;

    if (!dialog.open) {
      dialog.showModal();
    }

    document.body.style.overflow = "hidden";

    return () => {
      if (dialog.open) {
        dialog.close();
      }

      document.body.style.overflow = previousOverflow;

      if (previousFocus instanceof HTMLElement) {
        previousFocus.focus();
      }
    };
  }, [isOpen]);

  if (!instructor) return null;

  const isIndependent = instructor.type === "independent";

  const instructorVideos = getInstructorVideos(instructor);

  const privateLessonMessage = [
    "Hello Freedom Dance Studio!",
    "",
    `I am interested in private lessons with ${instructor.name}.`,
    "Could you please confirm availability and pricing?",
    "",
    "Thank you!",
  ].join("\n");

  const privateLessonUrl = `https://wa.me/${studioPricing.whatsappNumber}?text=${encodeURIComponent(privateLessonMessage)}`;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="instructor-profile-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
      className="fixed inset-0 m-auto max-h-[92dvh] w-[calc(100%-1.5rem)] max-w-4xl overflow-y-auto rounded-3xl border border-white/10 bg-zinc-900 p-0 text-white shadow-2xl backdrop:bg-black/80 backdrop:backdrop-blur-sm"
    >
      <div className="relative">
        {/* CLOSE BUTTON */}

        <button
          type="button"
          autoFocus
          onClick={onClose}
          aria-label="Close instructor profile"
          className="absolute right-4 top-4 z-20 flex size-11 items-center justify-center rounded-full border border-white/20 bg-black/70 text-white transition-colors hover:bg-zinc-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
        >
          <X className="size-5" />
        </button>

        {/* PROFILE HEADER */}

        <div className="grid border-b border-white/10 md:grid-cols-[280px_1fr]">
          <InstructorPhoto
            instructor={instructor}
            className="h-80 md:h-full md:min-h-[320px]"
          />

          <div className="flex flex-col justify-center p-6 sm:p-8">
            <p className="text-xs font-black uppercase tracking-widest text-amber-400">
              {isIndependent
                ? "Independent Instructor"
                : "Freedom Dance Studio Team"}
            </p>

            <h2
              id="instructor-profile-title"
              className="mt-3 text-4xl font-black tracking-tight sm:text-5xl"
            >
              {instructor.name}
            </h2>

            <p className="mt-2 text-lg font-medium text-zinc-300">
              {instructor.role}
            </p>

            <div className="mt-5 flex flex-wrap gap-2">
              {instructor.specialties.map((specialty) => (
                <span
                  key={specialty}
                  className="rounded-lg border border-amber-400/20 bg-amber-400/10 px-3 py-1.5 text-xs font-medium text-amber-300"
                >
                  {specialty}
                </span>
              ))}
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              {instructor.phone && (
                <a
                  href={`tel:${instructor.phone.replace(/[^\d+]/g, "")}`}
                  className={outlineButton}
                >
                  <Phone className="size-4" />
                  Call
                </a>
              )}

              {instructor.instagram?.startsWith("https://") && (
                <a
                  href={instructor.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={outlineButton}
                >
                  <Camera className="size-4" />
                  Instagram
                </a>
              )}
            </div>
          </div>
        </div>

        {/* PROFILE CONTENT */}

        <div className="space-y-8 p-6 sm:p-8">
          {/* BIOGRAPHY */}

          {instructor.bio && (
            <section>
              <h3 className="text-xl font-bold">About {instructor.name}</h3>

              <p className="mt-3 whitespace-pre-line text-sm leading-8 text-zinc-400 sm:text-base">
                {instructor.bio}
              </p>
            </section>
          )}

          {/* CLASS SCHEDULE */}

          <section>
            <h3 className="flex items-center gap-3 text-xl font-bold">
              <CalendarDays className="size-5 text-amber-400" />
              Classes & Training
            </h3>

            {isIndependent ? (
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {(instructor.classes || []).map((danceClass) => (
                  <IndependentClassDetails
                    key={danceClass.id}
                    danceClass={danceClass}
                  />
                ))}
              </div>
            ) : (
              <div className="mt-4 rounded-2xl border border-white/10 bg-zinc-950/60 p-5">
                <p className="text-sm leading-7 text-zinc-400">
                  Explore our current studio schedule for class times,
                  instructor assignments, available levels, and reservations.
                </p>

                <Link
                  to="/schedule"
                  onClick={onClose}
                  className={`mt-4 ${goldButton}`}
                >
                  <CalendarDays className="size-4" />
                  Explore Studio Schedule
                </Link>
              </div>
            )}
          </section>

          {/* VIDEOS */}

          {instructorVideos.length > 0 && (
            <section>
              <h3 className="flex items-center gap-3 text-xl font-bold">
                <PlayCircle className="size-5 text-amber-400" />
                Videos & Demonstrations
              </h3>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {instructorVideos.map((video) => (
                  <a
                    key={video.url}
                    href={video.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center gap-4 rounded-2xl border border-white/10 bg-zinc-950/60 p-4 transition-colors hover:border-amber-400/40"
                  >
                    <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-amber-400/10">
                      <PlayCircle className="size-6 text-amber-400" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-white">
                        {video.title}
                      </p>

                      <p className="mt-1 text-xs text-zinc-500">Watch video</p>
                    </div>

                    <ExternalLink className="size-4 shrink-0 text-zinc-500 group-hover:text-amber-400" />
                  </a>
                ))}
              </div>
            </section>
          )}

          {/* PRIVATE LESSONS */}

          {!isIndependent && instructor.privateLessons && (
            <section className="rounded-2xl border border-amber-400/20 bg-amber-400/5 p-6">
              <h3 className="text-xl font-bold">
                Personalized Private Training
              </h3>

              <p className="mt-3 text-sm leading-7 text-zinc-400">
                Interested in personalized instruction? Contact our studio to
                confirm private lesson availability with {instructor.name}.
              </p>

              <div className="mt-5 flex flex-wrap gap-3">
                <a
                  href={privateLessonUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={goldButton}
                >
                  <MessageCircle className="size-4" />
                  Request Private Lesson
                </a>

                <Link to="/pricing" onClick={onClose} className={outlineButton}>
                  View Pricing
                </Link>
              </div>
            </section>
          )}

          {/* LOCATION */}

          <div className="flex items-start gap-3 rounded-2xl border border-white/10 p-5">
            <MapPin className="mt-1 size-5 shrink-0 text-amber-400" />

            <div>
              <p className="font-semibold text-white">Freedom Dance Studio</p>

              <p className="mt-1 text-sm leading-relaxed text-zinc-400">
                3110 E Sunset Rd, Suite C
                <br />
                Las Vegas, NV 89120
              </p>
            </div>
          </div>

          {/* INDEPENDENT NOTICE */}

          {isIndependent && (
            <div className="flex items-start gap-3 rounded-2xl border border-amber-400/20 bg-amber-400/5 p-4">
              <Info className="mt-0.5 size-5 shrink-0 text-amber-400" />

              <p className="text-sm leading-6 text-zinc-400">
                This instructor independently organizes classes hosted at
                Freedom Dance Studio. Pricing, registration, and membership
                arrangements are managed separately. Please confirm class
                availability directly before attending.
              </p>
            </div>
          )}

          {/* FINAL ACTIONS */}

          <div className="flex flex-col gap-3 border-t border-white/10 pt-6 sm:flex-row">
            <InstructorContactButton
              instructor={instructor}
              className={`flex-1 ${goldButton}`}
            />

            <a
              href={getInstructorInquiryUrl(instructor)}
              target="_blank"
              rel="noopener noreferrer"
              className={`flex-1 ${outlineButton}`}
            >
              <MessageCircle className="size-4" />
              Ask the Studio
            </a>
          </div>
        </div>
      </div>
    </dialog>
  );
}
