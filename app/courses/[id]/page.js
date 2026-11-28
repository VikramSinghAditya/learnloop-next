import CourseView from "../../../components/CourseView";

export const metadata = { title: "Course – Learnloop" };

// In Next.js 15, params is a Promise, so we await it
export default async function CoursePage({ params }) {
  const { id } = await params;
  return <CourseView id={id} />;
}
