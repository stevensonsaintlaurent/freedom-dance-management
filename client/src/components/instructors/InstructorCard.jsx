import { useState } from "react";
import { Link } from "react-router-dom";

import {
  ArrowRight,
  CalendarDays,
  GraduationCap,
  MessageCircle,
  Music2,
  Theater,
  UserRound,
  Phone,
  Camera,
} from "lucide-react";

import { studioPricing } from "../../data/plans";

export function getInstructorInquiryUrl(instructor) {
  const message = [
    "Hello Freedom Dance Studio!",
    "",
    `I would like more information about ${instructor.name}.`,
    "Could you please share class availability and registration details?",
    "",
    "Thank you!",
  ].join("\n");

  return `https://wa.me/${studioPricing.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

export function InstructorPhoto({ instructor, className = "" }) {
  const [failedImage, setFailedImage] = useState(null);

  const hasImage = instructor.image && failedImage !== instructor.image;

  return (
    <div className={`relative overflow-hidden bg-zinc-800 ${className}`}>
      {hasImage ? (
        <img
          src={instructor.image}
          alt={instructor.name}
          loading="lazy"
          onError={() => setFailedImage(instructor.image)}
          className="h-full w-full object-cover object-center"
        />
      ) : (
        <div className="flex h-full min-h-48 flex-col items-center justify-center gap-4 bg-gradient-to-br from-zinc-800 to-zinc-950">
          <div className="flex size-24 items-center justify-center rounded-full border border-amber-400/20 bg-amber-400/10">
            <UserRound className="size-12 text-amber-400" />
          </div>

          <span className="text-sm font-medium text-zinc-400">
            {instructor.name}
          </span>
        </div>
      )}
    </div>
  );
}

export function InstructorContactButton({ instructor, className = "" }) {
  const styles = `inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${className}`;

  if (instructor.type === "freedom" && instructor.bookingType === "studio") {
    return (
      <Link to="/schedule" className={styles}>
        <CalendarDays className="size-4" />
        View Class Schedule
      </Link>
    );
  }

  if (
    instructor.type === "independent" &&
    instructor.bookingUrl?.startsWith("https://")
  ) {
    return (
      <a
        href={instructor.bookingUrl}
        target="_blank"
        rel="noopener noreferrer"
        className={styles}
      >
        <MessageCircle className="size-4" />
        Contact Instructor
      </a>
    );
  }

  if (instructor.type === "independent" && instructor.phone) {
    return (
      <a
        href={`tel:${instructor.phone.replace(/[^\d+]/g, "")}`}
        className={styles}
      >
        <Phone className="size-4" />
        Contact Instructor
      </a>
    );
  }

  if (
    instructor.type === "independent" &&
    instructor.instagram?.startsWith("https://")
  ) {
    return (
      <a
        href={instructor.instagram}
        target="_blank"
        rel="noopener noreferrer"
        className={styles}
      >
        <Camera className="size-4" />
        Contact Instructor
      </a>
    );
  }

  return (
    <a
      href={getInstructorInquiryUrl(instructor)}
      target="_blank"
      rel="noopener noreferrer"
      className={styles}
    >
      <MessageCircle className="size-4" />
      Contact Studio
    </a>
  );
}

export default function InstructorCard({ instructor, onViewProfile }) {
  const isIndependent = instructor.type === "independent";

  const CategoryIcon =
    instructor.category === "Music"
      ? Music2
      : instructor.category === "Acting"
        ? Theater
        : GraduationCap;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-3xl border border-white/10 bg-zinc-900 transition-all duration-300 hover:-translate-y-1 hover:border-amber-400/40 hover:shadow-xl hover:shadow-amber-500/5">
      {/* INSTRUCTOR PHOTO */}

      <div className="relative">
        <InstructorPhoto
          instructor={instructor}
          className="h-80 sm:h-[360px]"
        />

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />

        <div className="absolute left-4 top-4">
          <span
            className={`inline-flex items-center gap-2 rounded-full px-3 py-2 text-[10px] font-black uppercase tracking-wider backdrop-blur-md ${
              isIndependent
                ? "border border-white/20 bg-black/70 text-white"
                : "bg-amber-400 text-zinc-950"
            }`}
          >
            <CategoryIcon className="size-3.5" />

            {isIndependent ? "Independent Instructor" : "Freedom Team"}
          </span>
        </div>

        <div className="absolute inset-x-0 bottom-0 p-6">
          <h3 className="text-3xl font-black tracking-tight text-white">
            {instructor.name}
          </h3>

          <p className="mt-1 text-sm font-medium text-amber-300">
            {instructor.role}
          </p>
        </div>
      </div>

      {/* INSTRUCTOR INFORMATION */}

      <div className="flex flex-1 flex-col p-6">
        <p className="mb-3 text-xs font-bold uppercase tracking-widest text-zinc-500">
          Specialties
        </p>

        <div className="flex flex-wrap gap-2">
          {instructor.specialties.map((specialty) => (
            <span
              key={specialty}
              className="rounded-lg border border-amber-400/15 bg-amber-400/5 px-3 py-1.5 text-xs font-medium text-amber-300"
            >
              {specialty}
            </span>
          ))}
        </div>

        {instructor.bio && (
          <p className="mt-5 line-clamp-3 text-sm leading-7 text-zinc-400">
            {instructor.bio}
          </p>
        )}

        {/* INDEPENDENT CLASS PREVIEW */}

        {isIndependent && instructor.classes?.length > 0 && (
          <div className="mt-5 space-y-3 rounded-2xl border border-white/5 bg-black/20 p-4">
            {instructor.classes.map((danceClass) => (
              <div key={danceClass.id} className="flex items-start gap-3">
                <CalendarDays className="mt-1 size-4 shrink-0 text-amber-400" />

                <div>
                  <p className="text-sm font-semibold text-white">
                    {danceClass.title}
                  </p>

                  <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                    {danceClass.day} · {danceClass.time}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ACTION BUTTONS */}

        <div className="mt-auto space-y-3 pt-6">
          <button
            type="button"
            onClick={() => onViewProfile(instructor)}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-amber-400 px-5 py-3.5 text-sm font-bold text-zinc-950 transition-colors hover:bg-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
          >
            View Profile
            <ArrowRight className="size-4" />
          </button>

          <InstructorContactButton
            instructor={instructor}
            className="w-full border border-amber-400/30 text-amber-400 hover:bg-amber-400/10"
          />
        </div>
      </div>
    </article>
  );
}
