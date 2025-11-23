// POST /api/quizzes/attempt

import Course from "../../models/Course";

export async function POST(req) {
  const { userId, courseId, answers } = await req.json();
  const course = await Course.findById(courseId);
  if (!course) return new Response(JSON.stringify({ message: "Course not found" }), { status: 404 });

  let score = 0;
  course.quizzes.forEach((q, i) => {
    if (q.correctAnswer === answers[i]) score++;
  });

  return new Response(JSON.stringify({ score, total: course.quizzes.length }), { status: 200 });
}
