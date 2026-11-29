import { videos } from "./video";

// ==========================================
// WRITTEN TESTIMONIALS
// ==========================================

export const testimonials = [
  {
    id: 1,
    name: "Gabriela Oman",
    title: "Bachata Sensual, Kizomba",
    rating: 5,
    review:
      "The instructors at Freedom Dance are amazing. I'm so happy I found this company. Stevenson is very humble and patient. He encourages you to own your sexiness and motivates you to keep learning and coming back by always being so inclusive and friendly.",
    image: "/testimonials/gabriel.jpg",
    type: "student",
    affiliation: null,
    featured: true,
    isActive: true,
  },
  {
    id: 2,
    name: "Zagir",
    title: "Bachata Sensual, Kizomba",
    rating: 5,
    review:
      "The instructors are super patient and professional, they constantly motivate and challenge you to continue learning in a positive, respectful way, on your time and free of pressure. They completely understand that we are all different and learn differently. In Freedom Dance I have found a family.",
    image: "/testimonials/zagir.jpg",
    type: "instructor",
    affiliation: "Freedom Dance Studio Instructor",
    featured: false,
    isActive: true,
  },
  {
    id: 3,
    name: "Allyson Corella",
    title: "Bachata Sensual, Kizomba",
    rating: 5,
    review:
      "My first ever dance class was with Stevenson at Freedom Dance. What I appreciate the most about Stevenson is he encourages diversity and inclusivity by suggesting students explore different instructors. My favorite part about class is the combination of learning and fun, plus the new friends I've made along the way. I would encourage anyone who wants to find new joy in their life, to sign up for Bachata and Kizomba with Freedom Dance💓",
    image: "/testimonials/ally3.jpg",
    type: "instructor",
    affiliation: "Freedom Dance Studio Assistant Instructor",
    featured: false,
    isActive: true,
  },
  {
    id: 4,
    name: "Maribel Magana",
    title: "Bachata Sensual, Kizomba",
    rating: 5,
    review:
      "I started taking Bachata and Kizomba classes with Stevenson at Freedom Dance earlier this year. Stevenson is a very skilled and talented dancer who makes it his goal to encourage and teach his students to improve their dance skills while boosting their confidence. Not only is he a great teacher but his classes are also really fun. I highly recommend anyone who has a passion for dancing to go take his classes. You'll be learning from the best!",
    image: "/testimonials/maribel.jpg",
    type: "student",
    affiliation: null,
    featured: true,
    isActive: true,
  },
  {
    id: 5,
    name: "Adriana Luna Blake",
    title: "Bachata Sensual",
    rating: 5,
    review:
      "I love attending Freedom Dance Company because the classes are fun. They focus on correcting and perfectioning the techniques, and Stevenson is very patient and professional with his students. They give each student the right amount of attention and encouragement. I would highly recommend this dance studio.",
    image: "/testimonials/adriana.jpg",
    type: "instructor",
    affiliation: "Freedom Dance Studio Instructor",
    featured: false,
    isActive: true,
  },
  {
    id: 6,
    name: "Kanani Jane",
    title: "Kizomba, UrbanKiz",
    rating: 5,
    review:
      "Freedom Dance is actually where I fell in love with Kizomba. 💜 Just walked into Stevenson's class, knowing nothing about Kizomba, and BAMM!! Melted, lol. Later I took a Bachata Bootcamp and learned from a dancer from Romania. Such a beautiful dancer with so much skill and experience. I was blessed with being able to learn from her as well as Stevenson.",
    image: "/testimonials/kanani.jpg",
    type: "student",
    affiliation: null,
    featured: true,
    isActive: true,
  },
  {
    id: 7,
    name: "Jesús Silva",
    title: "Bachata Sensual, Kizomba and Salsa",
    rating: 5,
    review:
      "Freedom dance is one of the best dance studio in Vegas instructor Stevenson is a very nice and funny teacher He knows the dances he is teaching and puts all the enthusiasm to each class so come and join the team you will not regret it Personally I am very happy because there is a very good vibe with all the students come and practice Bachata and Kizomba.",
    image: "/testimonials/jesus.jpg",
    type: "student",
    affiliation: null,
    featured: true,
    isActive: true,
  },
];

// ==========================================
// VIDEO TESTIMONIALS
// ==========================================

const studentVideoIds = [1, 2];

const instructorInterviewIds = [3, 4, 5];

export const studentVideoTestimonials = videos
  .filter((video) => studentVideoIds.includes(video.id))
  .map((video) => ({
    ...video,
    type: "student",
    featured: true,
    isActive: true,
  }));

export const instructorInterviews = videos
  .filter((video) => instructorInterviewIds.includes(video.id))
  .map((video) => ({
    ...video,
    type: "instructor",
    featured: false,
    isActive: true,
  }));

// ==========================================
// ACTIVE TESTIMONIALS
// ==========================================

export const activeTestimonials = testimonials.filter(
  (testimonial) => testimonial.isActive,
);

export const studentTestimonials = activeTestimonials.filter(
  (testimonial) => testimonial.type === "student",
);

export const instructorTestimonials = activeTestimonials.filter(
  (testimonial) => testimonial.type === "instructor",
);

export const featuredTestimonials = studentTestimonials.filter(
  (testimonial) => testimonial.featured,
);

// ==========================================
// TESTIMONIAL FILTERS
// ==========================================

export const testimonialFilters = [
  {
    id: "all",
    label: "All Testimonials",
  },
  {
    id: "student",
    label: "Student Experiences",
  },
  {
    id: "instructor",
    label: "Instructor Experiences",
  },
];

// ==========================================
// TESTIMONIAL STATISTICS
// ==========================================

export const testimonialStats = {
  total: activeTestimonials.length,

  students: studentTestimonials.length,

  instructors: instructorTestimonials.length,

  studentVideos: studentVideoTestimonials.length,

  instructorVideos: instructorInterviews.length,

  totalVideos: studentVideoTestimonials.length + instructorInterviews.length,
};

// ==========================================
// YOUTUBE UTILITIES
// ==========================================

export function getYouTubeId(url) {
  if (!url) return null;

  try {
    const parsedUrl = new URL(url);

    if (parsedUrl.protocol !== "https:") {
      return null;
    }

    const hostname = parsedUrl.hostname.toLowerCase().replace(/^www\./, "");

    let videoId = null;

    if (hostname === "youtu.be") {
      videoId = parsedUrl.pathname.split("/")[1];
    } else if (
      ["youtube.com", "m.youtube.com", "youtube-nocookie.com"].includes(
        hostname,
      )
    ) {
      videoId = parsedUrl.searchParams.get("v");

      if (!videoId) {
        const parts = parsedUrl.pathname.split("/").filter(Boolean);

        if (["shorts", "embed", "live"].includes(parts[0])) {
          videoId = parts[1];
        }
      }
    }

    return /^[A-Za-z0-9_-]{11}$/.test(videoId || "") ? videoId : null;
  } catch {
    return null;
  }
}

export function getYouTubeThumbnail(url) {
  const videoId = getYouTubeId(url);

  return videoId ? `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg` : null;
}

export function getYouTubeEmbedUrl(url) {
  const videoId = getYouTubeId(url);

  return videoId
    ? `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0`
    : null;
}

export default testimonials;
