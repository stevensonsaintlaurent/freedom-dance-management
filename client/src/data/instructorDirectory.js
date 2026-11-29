import { instructors } from "./instructors";
import { independentInstructors } from "./independentInstructors";

export const allInstructors = [
  ...instructors,
  ...independentInstructors,
].filter((instructor) => instructor.isActive);

export const instructorFilters = [
  { id: "all", label: "All Instructors" },
  { id: "freedom", label: "Freedom Team" },
  { id: "independent", label: "Independent Instructors" },
  { id: "dance", label: "Dance" },
  { id: "music", label: "Music" },
  { id: "acting", label: "Acting" },
];

export const instructorStats = {
  total: allInstructors.length,

  freedom: allInstructors.filter((instructor) => instructor.type === "freedom")
    .length,

  independent: allInstructors.filter(
    (instructor) => instructor.type === "independent",
  ).length,

  dance: allInstructors.filter((instructor) => instructor.category === "Dance")
    .length,

  music: allInstructors.filter((instructor) => instructor.category === "Music")
    .length,

  acting: allInstructors.filter(
    (instructor) => instructor.category === "Acting",
  ).length,
};

export const getInstructorBySlug = (slug) =>
  allInstructors.find((instructor) => instructor.slug === slug) || null;

export const getIndependentClasses = () =>
  independentInstructors
    .filter((instructor) => instructor.isActive)
    .flatMap((instructor) =>
      instructor.classes.map((danceClass) => ({
        ...danceClass,
        instructorId: instructor.id,
        instructorSlug: instructor.slug,
        instructor: instructor.name,
        image: instructor.image,
        bio: instructor.bio,
        phone: instructor.phone,
        instagram: instructor.instagram,
        booking: instructor.bookingUrl || null,
        type: "independent",
        location: "Freedom Dance Studio",
        address: "3110 E Sunset Rd, Suite C, Las Vegas, NV 89120",
      })),
    );

export default allInstructors;
