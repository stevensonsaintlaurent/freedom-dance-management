import MembershipCatalog from "../../components/checkout/MembershipCatalog";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";

import {
  ArrowRight,
  Check,
  CalendarDays,
  Gift,
  Sparkles,
  Music2,
  UserRound,
  Users,
  GraduationCap,
  MessageCircle,
  ChevronDown,
  ShieldCheck,
  MapPin,
  Ticket,
  Wallet,
  Clock,
} from "lucide-react";

import { plans, pricingCategories, studioPricing } from "../../data/plans";
import RouteSEO from "@/components/seo/RouteSEO";

// ==========================================
// CONFIGURATION
// ==========================================

const categoryIcons = {
  all: Sparkles,
  group: Music2,
  private: UserRound,
  couples: Users,
  instructor: GraduationCap,
};

const categoryNames = {
  group: "Group Classes & Memberships",
  private: "Individual Private Coaching",
  couples: "Couples Dance Programs",
  instructor: "Independent Instructor Program",
};

const whatsappNumber = studioPricing.whatsappNumber;

const goldButton =
  "inline-flex items-center justify-center gap-2 " +
  "rounded-xl bg-amber-400 px-5 py-3.5 " +
  "text-sm font-bold text-zinc-950 transition-all " +
  "hover:bg-amber-300 focus-visible:outline-none " +
  "focus-visible:ring-2 focus-visible:ring-amber-400";

const outlineButton =
  "inline-flex items-center justify-center gap-2 " +
  "rounded-xl border border-amber-400/40 px-5 py-3.5 " +
  "text-sm font-semibold text-amber-400 transition-all " +
  "hover:border-amber-400 hover:bg-amber-400/10 " +
  "focus-visible:outline-none focus-visible:ring-2 " +
  "focus-visible:ring-amber-400";

// ==========================================
// WHATSAPP
// ==========================================

function getWhatsAppUrl(message) {
  return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
}

function getPlanInquiryUrl(plan) {
  const message = [
    "Hello Freedom Dance Studio!",
    "",
    `I am interested in the ${plan.name} program.`,
    `Advertised price: ${plan.price} ${plan.period}`,
    "",
    "Could you please provide more information",
    "about availability and how to get started?",
    "",
    "Thank you!",
  ].join("\n");

  return getWhatsAppUrl(message);
}

// ==========================================
// PRICING HERO
// ==========================================

function PricingHero() {
  return (
    <section className="relative isolate overflow-hidden border-b border-white/10">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
      >
        <div className="absolute left-1/2 top-0 h-96 w-96 -translate-x-1/2 rounded-full bg-amber-500/10 blur-[120px]" />
      </div>

      <div className="mx-auto max-w-7xl px-4 py-16 text-center sm:px-6 sm:py-24 lg:px-8">
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-amber-400/25 bg-amber-400/10 px-4 py-2 text-xs font-bold uppercase tracking-widest text-amber-400">
          <Sparkles className="size-4" />
          Freedom Dance Studio
        </div>

        <h1 className="text-4xl font-black leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl">
          Your Passion. Your Progress.
          <span className="mt-2 block text-amber-400">Your Dance Plan.</span>
        </h1>

        <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-zinc-400 sm:text-lg">
          Whether you are taking your first dance steps or looking to master
          your technique, discover flexible dance programs designed around your
          goals.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-sm text-zinc-300">
          <span className="flex items-center gap-2">
            <ShieldCheck className="size-4 text-amber-400" />
            Professional Instructors
          </span>

          <span className="flex items-center gap-2">
            <Users className="size-4 text-amber-400" />
            All Experience Levels
          </span>

          <span className="flex items-center gap-2">
            <MapPin className="size-4 text-amber-400" />
            Las Vegas & Henderson
          </span>
        </div>
      </div>
    </section>
  );
}

// ==========================================
// FIRST CLASS PROMOTION
// ==========================================

function FirstClassPromotion() {
  return (
    <section className="relative overflow-hidden rounded-3xl border border-amber-400/30 bg-gradient-to-br from-amber-500/15 via-zinc-900 to-zinc-950 p-6 sm:p-10">
      <div className="relative flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
          <div className="flex size-16 shrink-0 items-center justify-center rounded-2xl border border-amber-400/25 bg-amber-400/10">
            <Gift className="size-8 text-amber-400" />
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-amber-400">
              New Student Special
            </p>

            <h2 className="mt-2 text-2xl font-black text-white sm:text-3xl">
              Your First Beginner Class Is FREE!
            </h2>

            <p className="mt-3 max-w-xl leading-relaxed text-zinc-400">
              No experience? No problem. Discover a new passion, meet our
              community, and take your first dance steps with our professional
              instructors.
            </p>
          </div>
        </div>

        <Link to="/schedule" className={`${goldButton} shrink-0`}>
          <CalendarDays className="size-5" />
          Book Your First Class
          <ArrowRight className="size-4" />
        </Link>
      </div>
    </section>
  );
}

// ==========================================
// ONLINE RESERVATION SAVINGS
// ==========================================

function ReservationSavings() {
  return (
    <section className="rounded-3xl border border-white/10 bg-zinc-900/70 p-6 sm:p-8">
      <div className="grid items-center gap-8 lg:grid-cols-2">
        <div>
          <div className="mb-4 flex size-12 items-center justify-center rounded-xl bg-amber-400/10">
            <Wallet className="size-6 text-amber-400" />
          </div>

          <h2 className="text-2xl font-bold text-white">
            Book Online. Dance More. Save More.
          </h2>

          <p className="mt-3 text-sm leading-relaxed text-zinc-400 sm:text-base">
            Reserve your group dance class through our website and save $10
            compared to the regular walk-in price. No monthly membership
            required.
          </p>

          <Link to="/schedule" className={`${outlineButton} mt-5`}>
            View Class Schedule
            <ArrowRight className="size-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:gap-5">
          <div className="rounded-2xl border border-amber-400/30 bg-amber-400/5 p-4 text-center sm:p-6">
            <p className="text-xs font-bold uppercase tracking-wide text-amber-400">
              Online Reservation
            </p>

            <p className="mt-4 text-4xl font-black text-amber-400 sm:text-5xl">
              ${studioPricing.onlineDropInCents / 100}
            </p>

            <p className="mt-1 text-sm text-zinc-400">per class</p>

            <p className="mt-4 text-xs font-bold text-amber-400">SAVE $10</p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-zinc-950 p-4 text-center sm:p-6">
            <p className="text-xs font-bold uppercase tracking-wide text-zinc-400">
              Regular Walk-In
            </p>

            <p className="mt-4 text-4xl font-black text-white sm:text-5xl">
              ${studioPricing.walkInDropInCents / 100}
            </p>

            <p className="mt-1 text-sm text-zinc-400">per class</p>

            <p className="mt-4 text-xs text-zinc-500">Regular Price</p>
          </div>
        </div>
      </div>
    </section>
  );
}

// ==========================================
// PRICING CARD
// ==========================================

function PricingCard({ plan }) {
  const Icon = categoryIcons[plan.category] || Ticket;

  const highlighted = plan.popular || plan.special;

  return (
    <article
      className={`relative flex h-full flex-col rounded-3xl border p-6 transition-all duration-300 hover:-translate-y-1 sm:p-7 ${
        highlighted
          ? "border-amber-400/50 bg-gradient-to-b from-amber-400/5 to-zinc-900 shadow-xl shadow-amber-500/5"
          : "border-white/10 bg-zinc-900/70 hover:border-amber-400/30"
      }`}
    >
      {plan.badge && (
        <div className="mb-5">
          <span className="inline-flex rounded-full bg-amber-400 px-3 py-1.5 text-[10px] font-black uppercase tracking-wider text-zinc-950">
            {plan.badge}
          </span>
        </div>
      )}

      <div className="mb-5 flex size-12 items-center justify-center rounded-xl border border-amber-400/20 bg-amber-400/10">
        <Icon className="size-6 text-amber-400" />
      </div>

      <p className="text-xs font-bold uppercase tracking-wider text-amber-400">
        {categoryNames[plan.category]}
      </p>

      <h3 className="mt-3 text-2xl font-bold text-white">{plan.name}</h3>

      <p className="mt-3 text-sm leading-relaxed text-zinc-400">
        {plan.description}
      </p>

      <div className="my-6 border-y border-white/10 py-6">
        {plan.regularPrice && (
          <p className="mb-2 text-sm text-zinc-500">
            Regular price:{" "}
            <span className="line-through">{plan.regularPrice}</span>
          </p>
        )}

        <div className="flex flex-wrap items-baseline gap-2">
          <span className="text-5xl font-black tracking-tight text-white">
            {plan.price}
          </span>

          <span className="text-sm font-medium text-zinc-400">
            {plan.period}
          </span>
        </div>
      </div>

      <p className="mb-4 text-sm font-bold text-white">What's included</p>

      <ul className="mb-8 flex-1 space-y-3.5">
        {plan.features.map((feature, index) => (
          <li key={`${plan.id}-${index}`} className="flex items-start gap-3">
            <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-amber-400/10">
              <Check className="size-3.5 text-amber-400" />
            </span>

            <span className="text-sm leading-relaxed text-zinc-300">
              {feature}
            </span>
          </li>
        ))}
      </ul>

      <div className="mt-auto">
        {plan.action === "schedule" ? (
          <Link to="/schedule" className={`${goldButton} w-full`}>
            <CalendarDays className="size-4 shrink-0" />
            {plan.button}
            <ArrowRight className="size-4 shrink-0" />
          </Link>
        ) : (
          <a
            href={getPlanInquiryUrl(plan)}
            target="_blank"
            rel="noopener noreferrer"
            className={`${highlighted ? goldButton : outlineButton} w-full`}
          >
            <MessageCircle className="size-4 shrink-0" />
            {plan.button}
          </a>
        )}

        <p className="mt-3 text-center text-xs text-zinc-500">
          {plan.action === "schedule"
            ? "Reserve online"
            : "Contact us for enrollment and availability"}
        </p>
      </div>
    </article>
  );
}

// ==========================================
// WHY CHOOSE FREEDOM
// ==========================================

const benefits = [
  {
    icon: GraduationCap,
    title: "Professional Instruction",
    description:
      "Learn from experienced instructors who are passionate about helping you improve.",
  },
  {
    icon: Music2,
    title: "Multiple Dance Styles",
    description:
      "Explore Salsa, Bachata, Kizomba, Konpa, Ladies Styling and more.",
  },
  {
    icon: Users,
    title: "A Welcoming Community",
    description:
      "Meet new people, build confidence and enjoy dancing in a supportive environment.",
  },
  {
    icon: Clock,
    title: "Flexible Training Options",
    description:
      "Choose group classes, monthly memberships or personalized private coaching.",
  },
];

function StudioBenefits() {
  return (
    <section className="border-y border-white/10 bg-zinc-900/40">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-10 text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-amber-400">
            The Freedom Experience
          </p>

          <h2 className="mt-3 text-3xl font-black text-white">
            More Than Just Dance Classes
          </h2>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {benefits.map((benefit) => {
            const Icon = benefit.icon;

            return (
              <article
                key={benefit.title}
                className="rounded-2xl border border-white/10 bg-zinc-950 p-6"
              >
                <div className="mb-5 flex size-12 items-center justify-center rounded-xl bg-amber-400/10">
                  <Icon className="size-6 text-amber-400" />
                </div>

                <h3 className="text-lg font-bold text-white">
                  {benefit.title}
                </h3>

                <p className="mt-3 text-sm leading-relaxed text-zinc-400">
                  {benefit.description}
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

// ==========================================
// FREQUENTLY ASKED QUESTIONS
// ==========================================

const faqs = [
  {
    question: "Do I need dance experience to join?",
    answer:
      "No. Freedom Dance Studio offers beginner-friendly classes and programs for students with no previous dance experience, as well as training for intermediate and advanced dancers.",
  },
  {
    question: "Is my first dance class really free?",
    answer:
      "Yes. New students can attend their first eligible beginner group class for free. Contact us if you need help choosing the right class.",
  },
  {
    question: "How much does a regular group class cost?",
    answer:
      "Our regular walk-in price is $30 per class. When you reserve online through our website, the drop-in price is $20 per class.",
  },
  {
    question: "Do I need to bring a dance partner?",
    answer:
      "You do not need to bring a partner to join our regular group classes. Couples private lessons are designed for two people.",
  },
  {
    question: "What is included in the $150 individual special?",
    answer:
      "The individual monthly special includes one hour of private dance instruction per month with a participating instructor, plus unlimited eligible Freedom Dance Studio group classes.",
  },
  {
    question: "Are independent instructor classes included in memberships?",
    answer:
      "Independent instructors may operate their own pricing and registration policies. Please contact us to confirm which classes are included in your membership.",
  },
  {
    question: "How do I purchase a membership?",
    answer:
      "Choose your preferred membership and contact us directly through WhatsApp. Our team will help you confirm the program, payment arrangements and enrollment.",
  },
  {
    question: "Can I rent the studio to teach my own classes?",
    answer:
      "Yes. We offer an independent instructor program for $150 per month, including two hours of studio access per week, subject to availability. We also offer separate studio rental options.",
  },
];

function PricingFAQ() {
  const [openIndex, setOpenIndex] = useState(null);

  return (
    <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6 sm:py-24">
      <div className="mb-10 text-center">
        <p className="text-xs font-bold uppercase tracking-widest text-amber-400">
          Have Questions?
        </p>

        <h2 className="mt-3 text-3xl font-black text-white">
          Frequently Asked Questions
        </h2>

        <p className="mt-4 text-zinc-400">
          Everything you need to know before getting started.
        </p>
      </div>

      <div className="space-y-3">
        {faqs.map((faq, index) => {
          const isOpen = openIndex === index;

          return (
            <div
              key={faq.question}
              className={`overflow-hidden rounded-2xl border bg-zinc-900/70 transition-colors ${
                isOpen ? "border-amber-400/30" : "border-white/10"
              }`}
            >
              <h3>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`pricing-faq-${index}`}
                  onClick={() => setOpenIndex(isOpen ? null : index)}
                  className="flex w-full items-center justify-between gap-4 p-5 text-left text-sm font-semibold text-white hover:text-amber-400 sm:text-base"
                >
                  {faq.question}

                  <ChevronDown
                    className={`size-5 shrink-0 text-amber-400 transition-transform ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
              </h3>

              <div
                id={`pricing-faq-${index}`}
                hidden={!isOpen}
                className="px-5 pb-5 text-sm leading-relaxed text-zinc-400"
              >
                {faq.answer}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

// ==========================================
// CONTACT SECTION
// ==========================================

function PricingContact() {
  const contactUrl = getWhatsAppUrl(
    "Hello Freedom Dance Studio! I would like help choosing the right dance program.",
  );

  return (
    <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
      <div className="rounded-3xl border border-amber-400/25 bg-gradient-to-br from-amber-400/10 via-zinc-900 to-zinc-950 p-8 text-center sm:p-12">
        <div className="mx-auto mb-5 flex size-14 items-center justify-center rounded-2xl bg-amber-400/10">
          <MessageCircle className="size-7 text-amber-400" />
        </div>

        <h2 className="text-3xl font-black text-white">
          Not Sure Which Plan Is Right for You?
        </h2>

        <p className="mx-auto mt-4 max-w-2xl leading-relaxed text-zinc-400">
          Whether you want to learn your first dance, prepare for a wedding,
          improve your technique, or start teaching your own classes, we are
          here to help.
        </p>

        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <a
            href={contactUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={goldButton}
          >
            <MessageCircle className="size-5" />
            Contact Us on WhatsApp
          </a>

          <Link to="/rental" className={outlineButton}>
            Explore Studio Rental
            <ArrowRight className="size-4" />
          </Link>
        </div>

        <div className="mt-8 space-y-2 text-sm text-zinc-400">
          <p className="font-semibold text-white">Freedom Dance Studio</p>

          <p>3110 E Sunset Rd, Suite C</p>

          <p>Las Vegas, NV 89120</p>

          <a
            href="tel:+17257240962"
            className="inline-block text-amber-400 hover:underline"
          >
            (725) 724-0962
          </a>
        </div>
      </div>
    </section>
  );
}

// ==========================================
// MAIN PRICING PAGE
// ==========================================

export default function Pricing() {
  const [activeCategory, setActiveCategory] = useState("group");

  const filteredPlans = useMemo(() => {
    // The first free class already has its own promotion.
    const availablePlans = plans.filter(
      (plan) => plan.slug !== "first-class-free",
    );

    if (activeCategory === "all") {
      return availablePlans;
    }

    return availablePlans.filter((plan) => plan.category === activeCategory);
  }, [activeCategory]);

  return (
    <main className="min-h-screen bg-zinc-950 text-white">
      <PricingHero />
      <MembershipCatalog />

      <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <FirstClassPromotion />
        <ReservationSavings />
      </div>

      {/* PRICING PLANS */}

      <section
        id="pricing-plans"
        className="mx-auto max-w-7xl scroll-mt-24 px-4 pb-20 pt-8 sm:px-6 lg:px-8"
      >
        <div className="mb-10 text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-amber-400">
            Find Your Perfect Plan
          </p>

          <h2 className="mt-3 text-3xl font-black text-white sm:text-4xl">
            Invest in Your Passion
          </h2>

          <p className="mx-auto mt-4 max-w-2xl leading-relaxed text-zinc-400">
            Choose a dance program that matches your goals, experience, schedule
            and budget.
          </p>
        </div>

        {/* CATEGORY FILTERS */}

        <div
          role="group"
          aria-label="Filter pricing plans"
          className="mb-10 flex flex-wrap justify-center gap-2 sm:gap-3"
        >
          {pricingCategories.map((category) => {
            const Icon = categoryIcons[category.id] || Sparkles;

            const isActive = activeCategory === category.id;

            return (
              <button
                key={category.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => setActiveCategory(category.id)}
                className={`inline-flex items-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold transition-all ${
                  isActive
                    ? "border-amber-400 bg-amber-400 text-zinc-950"
                    : "border-white/10 bg-zinc-900 text-zinc-400 hover:border-amber-400/40 hover:text-white"
                }`}
              >
                <Icon className="size-4" />
                {category.label}
              </button>
            );
          })}
        </div>

        {/* RESULTS */}

        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-lg font-bold text-white">
            {activeCategory === "all"
              ? "All Dance Programs"
              : categoryNames[activeCategory]}
          </h3>

          <p aria-live="polite" className="text-sm text-zinc-500">
            {filteredPlans.length}{" "}
            {filteredPlans.length === 1 ? "plan" : "plans"} available
          </p>
        </div>

        {/* PRICING GRID */}

        {filteredPlans.length > 0 ? (
          <div
            className={`grid items-stretch gap-6 ${
              filteredPlans.length === 1
                ? "mx-auto max-w-lg"
                : filteredPlans.length === 2
                  ? "mx-auto max-w-4xl md:grid-cols-2"
                  : "md:grid-cols-2 xl:grid-cols-3"
            }`}
          >
            {filteredPlans.map((plan) => (
              <PricingCard key={plan.id} plan={plan} />
            ))}
          </div>
        ) : (
          <div className="rounded-3xl border border-white/10 bg-zinc-900 p-12 text-center">
            <Ticket className="mx-auto size-10 text-amber-400" />

            <h3 className="mt-5 text-xl font-bold">No plans available</h3>

            <p className="mt-3 text-zinc-400">
              Please select another category.
            </p>

            <button
              type="button"
              onClick={() => setActiveCategory("all")}
              className={`${goldButton} mt-6`}
            >
              View All Plans
            </button>
          </div>
        )}

        <div className="mt-10 rounded-2xl border border-white/10 bg-zinc-900/50 p-5 text-center">
          <p className="text-sm leading-relaxed text-zinc-400">
            Memberships apply to eligible Freedom Dance Studio classes.
            Independent instructor classes, special workshops and intensive
            events may have separate pricing. Contact us to confirm program
            inclusions.
          </p>
        </div>
      </section>

      <StudioBenefits />

      <RouteSEO />

      <PricingFAQ />

      <PricingContact />
    </main>
  );
}
