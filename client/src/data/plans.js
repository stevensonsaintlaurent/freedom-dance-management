export const pricingCategories = [
  { id: "all", label: "All Plans" },
  { id: "group", label: "Group Classes" },
  { id: "private", label: "Private Lessons" },
  { id: "couples", label: "Couples Programs" },
  { id: "instructor", label: "Instructor Program" },
];

export const plans = [
  // ==========================================
  // GROUP CLASSES
  // ==========================================

  {
    id: 10,
    slug: "first-class-free",
    name: "First Class Free",
    category: "group",
    price: "FREE",
    priceCents: 0,
    period: "/first class",

    description:
      "Discover your passion for dance with your first beginner class at Freedom Dance Studio.",

    features: [
      "For New Students",
      "One Free Beginner Group Class",
      "No Dance Experience Required",
      "Professional Dance Instructors",
      "Friendly and Welcoming Community",
      "Online Reservation Recommended",
    ],

    button: "Book Your Free Class",
    action: "schedule",
    popular: false,
    special: true,
    badge: "NEW STUDENTS",
  },

  {
    id: 0,
    slug: "online-drop-in",
    name: "Online Drop-In",
    category: "group",
    price: "$20",
    priceCents: 2000,
    regularPriceCents: 3000,
    regularPrice: "$30",
    period: "/class",

    description:
      "Reserve your dance class online and save $10 compared to our regular walk-in price.",

    features: [
      "1 Group Dance Class",
      "Save $10 When You Reserve Online",
      "Regular Walk-In Price: $30",
      "Professional Dance Instructor",
      "Beginner to Advanced Levels",
      "No Monthly Commitment",
      "Choose Your Preferred Dance Style",
    ],

    button: "Reserve Online",
    action: "schedule",
    popular: false,
    special: false,
    badge: "ONLINE SAVINGS",
  },

  {
    id: 1,
    slug: "monthly-basic",
    name: "Monthly Basic",
    category: "group",
    price: "$79",
    priceCents: 7900,
    period: "/month",

    description:
      "Build your dance foundation with consistent weekly training at your own pace.",

    features: [
      "1 Group Class Per Week",
      "4 Group Classes Per Month",
      "Free Ladies Styling",
      "Beginner Friendly",
      "Professional Dance Instruction",
      "Supportive Dance Community",
    ],

    button: "Choose Basic",
    action: "inquiry",
    popular: false,
    special: false,
  },

  {
    id: 2,
    slug: "monthly-plus",
    name: "Monthly Plus",
    category: "group",
    price: "$99",
    priceCents: 9900,
    period: "/month",

    description:
      "Enjoy more dancing, greater flexibility, and more opportunities to improve your skills.",

    features: [
      "8 Group Classes Per Month",
      "Access to Classes on Selected Days",
      "Free Ladies Styling",
      "Multiple Dance Styles",
      "Professional Dance Instruction",
      "More Opportunities to Practice",
    ],

    button: "Choose Plus",
    action: "inquiry",
    popular: true,
    special: false,
    badge: "MOST POPULAR",
  },

  {
    id: 3,
    slug: "unlimited-membership",
    name: "Unlimited Membership",
    category: "group",
    price: "$125",
    priceCents: 12500,
    period: "/month",

    description:
      "Dance without limits, improve faster, and become part of our growing dance community.",

    features: [
      "Unlimited Freedom Group Classes",
      "Social Dance Nights",
      "Free Ladies Styling",
      "Salsa, Bachata, Kizomba & More",
      "All Dance Levels Welcome",
      "Train Multiple Days Per Week",
    ],

    button: "Go Unlimited",
    action: "inquiry",
    popular: false,
    special: true,
    badge: "BEST VALUE",
  },

  // ==========================================
  // INDIVIDUAL PRIVATE LESSONS
  // ==========================================

  {
    id: 5,
    slug: "individual-private-lesson",
    name: "Individual Private Lesson",
    category: "private",
    price: "$85",
    priceCents: 8500,
    period: "/session",

    description:
      "Accelerate your progress with personalized one-on-one dance instruction.",

    features: [
      "Dedicated Private Instructor",
      "Customized Dance Training",
      "Flexible Scheduling",
      "Individual Progress Tracking",
      "Technique & Musicality",
      "Beginner to Advanced Levels",
    ],

    button: "Book Private Lesson",
    action: "inquiry",
    popular: false,
    special: false,
  },

  {
    id: 8,
    slug: "individual-monthly-special",
    name: "Individual Monthly Special",
    category: "private",
    price: "$150",
    priceCents: 15000,
    period: "/month",

    description:
      "Combine personalized private instruction with unlimited group classes at Freedom Dance Studio.",

    features: [
      "1 Hour of Private Training Per Month",
      "Unlimited Freedom Group Classes",
      "One-on-One Coaching",
      "Participating Professional Instructors",
      "Beginner to Advanced Levels",
      "Salsa, Bachata, Kizomba & More",
      "Personalized Dance Training",
      "For Individual Students",
    ],

    button: "Claim This Special",
    action: "inquiry",
    popular: false,
    special: true,
    badge: "SPECIAL OF THE YEAR",
  },

  // ==========================================
  // COUPLES PRIVATE LESSONS
  // ==========================================

  {
    id: 6,
    slug: "couples-private-lesson",
    name: "Couples Private Lesson",
    category: "couples",
    price: "$125",
    priceCents: 12500,
    period: "/hour",

    description:
      "Share a memorable dance experience with personalized private instruction for two.",

    features: [
      "1 Hour of Private Dance Instruction",
      "Designed for Two People",
      "Customized Training",
      "Lead & Follow Techniques",
      "Partner Connection",
      "Flexible Scheduling",
      "No Experience Required",
    ],

    button: "Book Couples Lesson",
    action: "inquiry",
    popular: false,
    special: false,
  },

  {
    id: 7,
    slug: "zero-to-hero-couples",
    name: "From Zero to Hero — Couples",
    category: "couples",
    price: "$650",
    priceCents: 65000,
    period: "/3 months",

    description:
      "A structured three-month couples program designed to develop confidence, technique, and connection on the dance floor.",

    features: [
      "3-Month Couples Dance Program",
      "1 Hour of Couples Private Lessons Per Week",
      "No Experience Required",
      "Unlimited Group Classes",
      "Step-by-Step Dance Training",
      "Lead & Follow Techniques",
      "Confidence & Partner Connection",
      "Personalized Progress Tracking",
    ],

    button: "Start Your Dance Journey",
    action: "inquiry",
    popular: false,
    special: true,
    badge: "COUPLES SPECIAL",
  },

  {
    id: 9,
    slug: "zero-to-hero-couples-vip",
    name: "From Zero to Hero — Couples VIP",
    category: "couples",
    price: "$450",
    priceCents: 45000,
    period: "/month",

    description:
      "An exclusive couples dance experience with personalized coaching from Steven and his assistant.",

    features: [
      "2 Hours of Private Lessons Every Week",
      "8 Hours of Private Training Per Month",
      "Personal Coaching with Steven",
      "Assistant Instructor",
      "Unlimited Freedom Group Classes",
      "No Dance Experience Required",
      "Lead & Follow Techniques",
      "Musicality, Connection & Confidence",
      "Personalized Couples Training Plan",
      "Learn Salsa, Bachata & More",
    ],

    button: "Start Your VIP Journey",
    action: "inquiry",
    popular: false,
    special: true,
    badge: "VIP COUPLES PROGRAM",
  },

  // ==========================================
  // INDEPENDENT INSTRUCTOR PROGRAM
  // ==========================================

  {
    id: 11,
    slug: "independent-instructor-program",
    name: "Independent Instructor Program",
    category: "instructor",
    price: "$150",
    priceCents: 15000,
    period: "/month",

    description:
      "Grow your dance business and share your passion with your own students at Freedom Dance Studio.",

    features: [
      "2 Hours of Studio Access Per Week",
      "Host Your Own Dance Classes",
      "Practice and Rehearse",
      "Professional Dance Studio Environment",
      "Build Your Own Dance Community",
      "Connect with Other Dance Instructors",
      "Studio Time Subject to Availability",
    ],

    button: "Become an Independent Instructor",
    action: "inquiry",
    popular: false,
    special: true,
    badge: "INSTRUCTOR SPECIAL",
  },
];

// ==========================================
// STUDIO PRICING CONFIGURATION
// ==========================================

export const studioPricing = {
  currency: "USD",

  firstBeginnerClassFree: true,

  onlineDropInCents: 2000,
  walkInDropInCents: 3000,

  onlineSavingsCents: 1000,

  monthlyBasicCents: 7900,
  monthlyPlusCents: 9900,
  unlimitedMembershipCents: 12500,

  individualPrivateCents: 8500,
  couplesPrivateCents: 12500,

  individualMonthlySpecialCents: 15000,
  couplesProgramCents: 65000,
  couplesVipCents: 45000,

  instructorProgramCents: 15000,

  whatsappNumber: "17257240962",
};

export const formatPrice = (priceCents) => {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: studioPricing.currency,
    maximumFractionDigits: 2,
  }).format(priceCents / 100);
};

console.log("Pricing Categories:", pricingCategories);
console.log("Plans:", plans);
console.log("Studio Pricing:", studioPricing);
