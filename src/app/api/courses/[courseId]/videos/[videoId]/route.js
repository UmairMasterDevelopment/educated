import { verifyToken } from "@/app/api/lib/auth";
import { dbConnect } from "@/app/api/lib/dbConnect";
import Course from "@/app/api/models/Course";
import { NextResponse } from "next/server";

export async function PATCH(req, { params }) {
  try {
    await dbConnect();
    const content = await params
    const { courseId, videoId } = content; // params is a plain object in route handlers
    const user = await verifyToken(req);
    if (!user) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    const { action } = body;

    const course = await Course.findById(courseId);
    if (!course) return NextResponse.json({ message: "Course not found" }, { status: 404 });

    const video = course.videos.id(videoId);
    if (!video) return NextResponse.json({ message: "Video not found" }, { status: 404 });

    // LIKE toggle
    if (action === "like") {
      const uid = user._id.toString();
      const exists = video.likes.some(id => id.toString() === uid);
      exists ? video.likes.pull(uid) : video.likes.push(uid);
    }

    // VIEW increment
    else if (action === "view") {
      video.views = (video.views || 0) + 1;
    }

    // COMMENT
    else if (action === "comment") {
      const { comment } = body;
      if (!comment || !comment.trim()) return NextResponse.json({ message: "Comment required" }, { status: 400 });
      video.comments.push({ user: user._id, text: comment.trim(), createdAt: new Date() });
    }

    // PROGRESS (save resume time for user)
    // store per-user progress inside video.progress array: [{ user: ObjectId, time: Number, updatedAt }]
    else if (action === "progress") {
      const { time } = body; // seconds
      if (typeof time !== "number") return NextResponse.json({ message: "Invalid time" }, { status: 400 });

      // ensure video.progress is an array
      video.progress = video.progress || [];

      // find existing entry
      const existing = video.progress.find(p => p.user?.toString() === user._id.toString());
      if (existing) {
        existing.time = time;
        existing.updatedAt = new Date();
      } else {
        video.progress.push({ user: user._id, time, updatedAt: new Date() });
      }
    }

    else {
      return NextResponse.json({ message: "Invalid action" }, { status: 400 });
    }

    await course.save();

    // Optionally return the updated video object with newly populated counts/comments/progress
    const updatedVideo = course.videos.id(videoId);
    return NextResponse.json(updatedVideo);
  } catch (err) {
    console.error("video action error:", err);
    return NextResponse.json({ message: err.message || "Server error" }, { status: 500 });
  }
}