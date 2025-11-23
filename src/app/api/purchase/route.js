// GET /api/courses

import { dbConnect } from "../lib/dbConnect";
import Course from "../models/Course";
import User from "../models/User";


export async function GET() {
  await dbConnect();
  const courses = await Course.find();
  return new Response(JSON.stringify(courses), { status: 200 });
}

export async function POST(req) {
  await dbConnect();
  const { courseId, userId } = await req.json();
  const user = await User.findById(userId);
  if (!user) return new Response(JSON.stringify({ message: "User not found" }), { status: 404 });
  if (!user.purchasedCourses.includes(courseId)) user.purchasedCourses.push(courseId);
  await user.save();
  return new Response(JSON.stringify({ message: "Course purchased" }), { status: 200 });
}
