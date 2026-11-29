import { Link } from "react-router-dom";

import {
  ArrowRight,
  Check,
  Sparkles,
  CalendarDays,
  MessageCircle,
  Wallet,
  Crown,
  Zap,
  Music2,
} from "lucide-react";

import { plans, studioPricing } from "../data/plans";

// ==========================================
// MEMBERSHIP CONFIGURATION
// ==========================================

const membershipSlugs = [
  "monthly-basic",
  "monthly-plus",
  "unlimited-membership",
];

const membershipPlans = membershipSlugs
  .map((slug) => plans.find((plan) => plan.slug === slug))
  .filter(Boolean);

const membershipIcons = {
  "monthly-basic": Music2,
  "monthly-plus": Zap,
  "unlimited-membership": Crown,
};

// ==========================================
// WHATSAPP INQUIRY
// ==========================================

function getMembershipUrl(plan) {
  const message = [
    "Hello Freedom Dance Studio!",
    "",
    `I am interested in the ${plan.name}.`,
    `Price: ${plan.price} ${plan.period}`,
    "",
    "I would like more information about enrollment.",
    "Thank you!",
  ].join("\n");

  return `https://wa.me/${studioPricing.whatsappNumber}?text=${encodeURIComponent(
    message,
  )}`;
}

// ==========================================
// MEMBERSHIP CARD
// ==========================================

function MembershipCard({ plan }) {
  const Icon = membershipIcons[plan.slug] || Music2;
  const isPopular = Boolean(plan.popular);

  return (
    <article
      className={`relative flex h-full flex-col rounded-3xl border p-6 transition-all duration-300 hover:-translate-y-1 sm:p-8 ${
        isPopular
          ? "border-amber-400/60 bg-gradient-to-b from-amber-400/10 via-zinc-900 to-zinc-900 shadow-xl shadow-amber-500/5"
          : "border-white/10 bg-zinc-900/70 hover:border-amber-400/30"
      }`}
    >
      {/* PLAN BADGE */}

      <div className="mb-5 min-h-7">
        {plan.badge ? (
          <span
            className={`inline-flex rounded-full px-3 py-1.5 text-[10px] font-black uppercase tracking-widest ${
              isPopular
                ? "bg-amber-400 text-zinc-950"
                : "border border-amber-400/20 bg-amber-400/10 text-amber-400"
            }`}
          >
            {plan.badge}
          </span>
        ) : (
          <span className="text-xs font-semibold uppercase tracking-widest text-zinc-500">
            Start Your Journey
          </span>
        )}
      </div>

      {/* PLAN ICON */}

      <div className="mb-5 flex size-14 items-center justify-center rounded-2xl border border-amber-400/20 bg-amber-400/10">
        <Icon className="size-7 text-amber-400" />
      </div>

      {/* PLAN INFORMATION */}

      <h3 className="text-2xl font-bold text-white">{plan.name}</h3>

      <p className="mt-3 text-sm leading-relaxed text-zinc-400">
        {plan.description}
      </p>

      {/* PRICE */}

      <div className="my-6 border-y border-white/10 py-6">
        <div className="flex flex-wrap items-baseline gap-2">
          <span className="text-5xl font-black tracking-tight text-white">
            {plan.price}
          </span>

          <span className="text-sm text-zinc-400">{plan.period}</span>
        </div>
      </div>

      {/* FEATURES */}

      <ul className="mb-8 flex-1 space-y-4">
        {plan.features.slice(0, 5).map((feature) => (
          <li key={feature} className="flex items-start gap-3">
            <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-amber-400/10">
              <Check className="size-3.5 text-amber-400" />
            </span>

            <span className="text-sm leading-relaxed text-zinc-300">
              {feature}
            </span>
          </li>
        ))}
      </ul>

      {/* MEMBERSHIP INQUIRY */}

      <a
        href={getMembershipUrl(plan)}
        target="_blank"
        rel="noopener noreferrer"
        className={`inline-flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-sm font-bold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
          isPopular
            ? "bg-amber-400 text-zinc-950 hover:bg-amber-300"
            : "border border-amber-400/40 text-amber-400 hover:bg-amber-400/10"
        }`}
      >
        <MessageCircle className="size-4 shrink-0" />

        {plan.button}

        <ArrowRight className="size-4 shrink-0" />
      </a>

      <p className="mt-3 text-center text-xs text-zinc-500">
        Contact us to enroll
      </p>
    </article>
  );
}

// ==========================================
// DROP-IN PROMOTION
// ==========================================

function DropInPromotion() {
  const onlinePrice = studioPricing.onlineDropInCents / 100;

  const walkInPrice = studioPricing.walkInDropInCents / 100;

  const savings = walkInPrice - onlinePrice;

  return (
    <div className="mt-8 rounded-3xl border border-white/10 bg-zinc-900/70 p-6 sm:p-8">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-amber-400/10">
            <Wallet className="size-7 text-amber-400" />
          </div>

          <div>
            <h3 className="text-xl font-bold text-white">
              Not Ready for a Membership?
            </h3>

            <p className="mt-2 max-w-xl text-sm leading-relaxed text-zinc-400">
              Reserve your class online and save ${savings}. Enjoy professional
              dance instruction without a monthly commitment.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Online Drop-In
            </p>

            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-4xl font-black text-amber-400">
                ${onlinePrice}
              </span>

              <span className="text-sm text-zinc-500">/class</span>
            </div>

            <p className="mt-1 text-xs text-zinc-400">
              Walk-in: ${walkInPrice}
            </p>
          </div>

          <Link
            to="/schedule"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-400 px-5 py-3.5 text-sm font-bold text-zinc-950 transition-colors hover:bg-amber-300"
          >
            <CalendarDays className="size-4" />
            Reserve Online
          </Link>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// HOMEPAGE PRICING SECTION
// ==========================================

export default function HomePricing() {
  return (
    <section
      id="memberships"
      aria-labelledby="home-pricing-heading"
      className="relative isolate overflow-hidden border-y border-white/10 bg-zinc-950 py-16 sm:py-24"
    >
      {/* BACKGROUND */}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
      >
        <div className="absolute left-1/2 top-0 size-96 -translate-x-1/2 rounded-full bg-amber-500/5 blur-[120px]" />
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* SECTION HEADING */}

        <div className="mb-12 text-center">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-amber-400/20 bg-amber-400/10 px-4 py-2 text-xs font-bold uppercase tracking-widest text-amber-400">
            <Sparkles className="size-4" />
            Flexible Memberships
          </div>

          <h2
            id="home-pricing-heading"
            className="text-3xl font-black tracking-tight text-white sm:text-4xl lg:text-5xl"
          >
            More Dancing.
            <span className="block text-amber-400">More Freedom.</span>
          </h2>

          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-zinc-400">
            Invest in yourself, build confidence, and discover the joy of
            dancing. Choose a monthly membership that fits your lifestyle and
            goals.
          </p>
        </div>

        {/* MEMBERSHIP CARDS */}

        <div className="grid items-stretch gap-6 md:grid-cols-2 lg:grid-cols-3">
          {membershipPlans.map((plan) => (
            <MembershipCard key={plan.id} plan={plan} />
          ))}
        </div>

        {/* DROP-IN OPTION */}

        <DropInPromotion />

        {/* ADDITIONAL PROGRAMS */}

        <div className="mt-12 text-center">
          <p className="mx-auto max-w-xl text-sm leading-relaxed text-zinc-400">
            Looking for private lessons, couples programs, special offers, or
            opportunities to teach your own classes? Discover all our available
            programs.
          </p>

          <Link
            to="/pricing"
            className="mt-6 inline-flex items-center justify-center gap-3 rounded-xl border border-amber-400/40 px-7 py-4 text-sm font-bold text-amber-400 transition-all hover:border-amber-400 hover:bg-amber-400/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
          >
            Explore All Pricing & Programs
            <ArrowRight className="size-5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
