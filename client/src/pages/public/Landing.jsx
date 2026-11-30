import { Link } from "react-router-dom";
import {
  ArrowRight,
  CalendarDays,
  MapPin,
  DoorOpen,
  Clock,
} from "lucide-react";

import heroImage from "../../assets/recentClip1.jpeg";
import HomeUpcomingEvents from "@/components/HomeUpcomingEvents";

const Landing = () => {
  return (
    <div className="min-h-screen bg-[#09090b] text-white">
      {/* COMPACT HERO */}

      <section className="relative isolate overflow-hidden border-b border-zinc-800">
        <div className="absolute inset-0 -z-10 bg-gradient-to-br from-yellow-500/10 via-zinc-950 to-black" />

        <div className="mx-auto grid max-w-7xl items-center gap-8 px-6 py-10 md:grid-cols-2 lg:px-10 lg:py-14">
          <div>
            <div className="mb-4 flex items-center gap-2 text-sm font-medium text-yellow-400">
              <MapPin size={16} />
              Las Vegas & Henderson, Nevada
            </div>

            <h1 className="text-4xl font-black leading-tight tracking-tight sm:text-5xl lg:text-6xl">
              Find Your Rhythm.
              <span className="mt-1 block text-yellow-400">
                Discover Your Freedom.
              </span>
            </h1>

            <p className="mt-4 max-w-lg text-base leading-relaxed text-zinc-400">
              Learn Salsa, Bachata, Kizomba and Konpa. Connect with our dance
              community, discover exciting events and find your freedom through
              dance.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/events"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-yellow-400 px-5 py-3 text-sm font-bold text-black transition hover:bg-yellow-300"
              >
                <CalendarDays size={18} />
                Upcoming Events
              </Link>

              <Link
                to="/schedule"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-zinc-700 px-5 py-3 text-sm font-semibold transition hover:border-yellow-400 hover:text-yellow-400"
              >
                View Schedule
                <ArrowRight size={17} />
              </Link>
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-yellow-400/20">
            <img
              src={heroImage}
              alt="Dancers at Freedom Dance Studio in Las Vegas"
              fetchPriority="high"
              className="h-56 w-full object-cover sm:h-72 lg:h-80"
            />
          </div>
        </div>
      </section>

      {/* PRIORITY 1 — UPCOMING EVENTS */}

      <HomeUpcomingEvents />

      {/* PRIORITY 2 — WEEKLY SCHEDULE */}

      <section className="border-t border-zinc-800">
        <div className="mx-auto max-w-7xl px-6 py-10 lg:px-10">
          <div className="grid items-center gap-6 rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6 md:grid-cols-[1fr_auto] md:p-8">
            <div>
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-yellow-400/10 text-yellow-400">
                <Clock size={25} />
              </div>

              <h2 className="text-2xl font-bold sm:text-3xl">
                Weekly Class Schedule
              </h2>

              <p className="mt-3 max-w-xl text-sm leading-relaxed text-zinc-400 sm:text-base">
                Find the right class for your level. From your first dance steps
                to advanced training, there is a class for you.
              </p>

              <div className="mt-4 flex flex-wrap gap-2">
                {["Salsa", "Bachata", "Kizomba", "Konpa", "Ladies Styling"].map(
                  (style) => (
                    <span
                      key={style}
                      className="rounded-full border border-zinc-700 bg-black/30 px-3 py-1.5 text-xs text-zinc-300"
                    >
                      {style}
                    </span>
                  ),
                )}
              </div>

              <p className="mt-4 text-sm font-medium text-yellow-400">
                Beginners welcome. No partner required.
              </p>
            </div>

            <Link
              to="/schedule"
              className="inline-flex items-center justify-center gap-3 rounded-xl bg-yellow-400 px-6 py-3.5 text-sm font-bold text-black transition hover:bg-yellow-300"
            >
              View Full Schedule
              <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      {/* PRIORITY 3 — STUDIO RENTAL */}

      <section className="border-t border-zinc-800 bg-gradient-to-br from-yellow-500/5 via-zinc-950 to-black">
        <div className="mx-auto max-w-7xl px-6 py-10 lg:px-10">
          <div className="grid items-center gap-6 rounded-2xl border border-yellow-400/20 bg-zinc-900/50 p-6 md:grid-cols-[1fr_auto] md:p-8">
            <div>
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-yellow-400/10 text-yellow-400">
                <DoorOpen size={25} />
              </div>

              <h2 className="text-2xl font-bold sm:text-3xl">
                Rent Our Dance Studio
              </h2>

              <p className="mt-3 max-w-xl text-sm leading-relaxed text-zinc-400 sm:text-base">
                A professional space for dance classes, private lessons,
                rehearsals, workshops and special events.
              </p>

              <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm text-zinc-300">
                <span>
                  Large Studio:
                  <strong className="ml-1 text-yellow-400">720 sq. ft.</strong>
                </span>

                <span>
                  Small Studio:
                  <strong className="ml-1 text-yellow-400">639 sq. ft.</strong>
                </span>
              </div>
            </div>

            <Link
              to="/rental"
              className="inline-flex items-center justify-center gap-3 rounded-xl bg-yellow-400 px-6 py-3.5 text-sm font-bold text-black transition hover:bg-yellow-300"
            >
              Explore Studio Rental
              <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Landing;
