import { useState } from "react";

import { Play, ArrowRight, Video, X, MessageSquare } from "lucide-react";

import {
  getYouTubeId,
  getYouTubeThumbnail,
  getYouTubeEmbedUrl,
} from "../../data/testimonials";

export default function TestimonialVideoCard({ video, index = 0 }) {
  const [playing, setPlaying] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);

  const videoId = getYouTubeId(video?.url);
  const thumbnail = getYouTubeThumbnail(video?.url);
  const embedUrl = getYouTubeEmbedUrl(video?.url);

  if (!videoId) return null;

  const isInstructor = video.type === "instructor";

  const title = video.title || "The Freedom Dance Studio Experience";

  const category = isInstructor ? "Instructor Interview" : "Student Experience";

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-3xl border border-white/10 bg-zinc-900 transition-colors duration-300 hover:border-amber-400/30">
      {/* VIDEO PLAYER */}

      <div className="relative aspect-video overflow-hidden bg-black">
        {playing ? (
          <>
            <iframe
              src={embedUrl}
              title={`${title} — ${index + 1}`}
              className="absolute inset-0 h-full w-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />

            <button
              type="button"
              onClick={() => setPlaying(false)}
              aria-label="Close video player"
              className="absolute right-3 top-3 z-10 flex size-10 items-center justify-center rounded-full border border-white/20 bg-black/80 text-white transition hover:bg-zinc-800 focus-visible:ring-2 focus-visible:ring-amber-400"
            >
              <X className="size-5" />
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={() => setPlaying(true)}
            aria-label={`Play ${title}, video ${index + 1}`}
            className="group/player absolute inset-0 h-full w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-amber-400"
          >
            {/* ORIGINAL YOUTUBE THUMBNAIL */}

            {thumbnail && !imageFailed ? (
              <img
                src={thumbnail}
                alt=""
                loading="lazy"
                decoding="async"
                onError={() => setImageFailed(true)}
                className="h-full w-full object-cover transition-transform duration-500 motion-safe:group-hover/player:scale-105"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-zinc-800">
                <Video className="size-20 text-zinc-700" />
              </div>
            )}

            {/* DARK OVERLAY */}

            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-black/20" />

            {/* CATEGORY */}

            <span className="absolute left-4 top-4 rounded-full border border-white/20 bg-black/70 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur-md">
              {category}
            </span>

            {/* PLAY BUTTON */}

            <span className="absolute inset-0 flex items-center justify-center">
              <span className="flex size-16 items-center justify-center rounded-full bg-amber-400 text-black shadow-2xl shadow-amber-400/20 transition-transform duration-300 motion-safe:group-hover/player:scale-110 sm:size-20">
                <Play
                  className="ml-1 size-7 fill-current sm:size-9"
                  aria-hidden="true"
                />
              </span>
            </span>

            <span className="absolute bottom-4 left-0 right-0 text-center text-xs font-semibold uppercase tracking-widest text-white">
              Watch Their Story
            </span>
          </button>
        )}
      </div>

      {/* VIDEO INFORMATION */}

      <div className="flex flex-1 flex-col p-6 sm:p-7">
        <div className="flex items-center gap-2">
          <MessageSquare className="size-4 text-amber-400" />

          <span className="text-xs font-bold uppercase tracking-widest text-amber-400">
            {category}
          </span>
        </div>

        <h3 className="mt-4 text-xl font-black leading-snug text-white">
          {title}
        </h3>

        {video.style && (
          <p className="mt-2 text-sm font-semibold text-amber-400">
            {video.style}
          </p>
        )}

        <p className="mt-3 flex-1 text-sm leading-7 text-zinc-400">
          {isInstructor
            ? video.category ||
              "Meet the instructors who share their passion for dance with our community."
            : "Hear directly from our students about their experiences learning and dancing at Freedom Dance Studio."}
        </p>

        <div className="mt-6 border-t border-white/10 pt-5">
          <a
            href={`https://www.youtube.com/watch?v=${videoId}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-md text-sm font-bold text-amber-400 transition hover:text-amber-300 focus-visible:ring-2 focus-visible:ring-amber-400"
          >
            Watch on YouTube
            <ArrowRight className="size-4" />
          </a>
        </div>
      </div>
    </article>
  );
}
