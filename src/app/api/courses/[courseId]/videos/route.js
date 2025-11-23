import { verifyToken } from "@/app/api/lib/auth";
import { dbConnect } from "@/app/api/lib/dbConnect";
import Course from "@/app/api/models/Course";
import { NextResponse } from "next/server";


// GET all videos
export async function GET(req, { params }) {
  await dbConnect();
  const content = await params
  const { courseId } = content; // ✅ remove 'await'

  const course = await Course.findById(courseId);
  if (!course) return NextResponse.json({ message: "Course not found" }, { status: 404 });

  return NextResponse.json(course.videos || []);
}

// PATCH add video
export async function PATCH(req, { params }) {
  await dbConnect();
  const content = await params
  const { courseId } = content; // ✅ remove 'await'

  const user = await verifyToken(req);
  if (!user || user.role !== "instructor") return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  const { title, url } = await req.json();

  const course = await Course.findById(courseId);
  if (!course) return NextResponse.json({ message: "Course not found" }, { status: 404 });

  course.videos.push({ title, url, views: 0, likes: [] });
  await course.save();

  return NextResponse.json({ message: "Video added", videos: course.videos });
}
