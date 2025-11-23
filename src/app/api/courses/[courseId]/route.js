import { NextResponse } from "next/server";
import { dbConnect } from "../../lib/dbConnect";
import Course from "../../models/Course";
import { verifyToken } from "../../lib/auth";

export async function GET(req, context) {
  try {
    await dbConnect();
    const { courseId } = await context.params; // important: await params

    const course = await Course.findById(courseId)
      .populate("instructor", "name email")
      .populate({
        path: "videos.comments.user",
        select: "name email",
      });

    if (!course) {
      return NextResponse.json({ message: "Course not found" }, { status: 404 });
    }

    return NextResponse.json(course);
  } catch (err) {
    console.error("GET course error:", err);
    return NextResponse.json({ message: err.message || "Server error" }, { status: 500 });
  }
}

export async function PATCH(req, { params }) {
  try {
    await dbConnect();

    const { courseId, videoId } = params;
    const user = await verifyToken(req); // should return user doc or null
    if (!user) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    const { action, comment } = body; // action: 'like' | 'comment' | 'view'
    const course = await Course.findById(courseId);
    if (!course) return NextResponse.json({ message: "Course not found" }, { status: 404 });

    const video = course.videos.id(videoId);
    if (!video) return NextResponse.json({ message: "Video not found" }, { status: 404 });

    // LIKE: toggle (if user id exists -> remove, else add)
    if (action === "like") {
      const uid = user._id.toString();
      const has = video.likes.find((id) => id.toString() === uid);
      if (has) {
        video.likes.pull(uid);
      } else {
        video.likes.push(uid);
      }
    }

    // COMMENT: append comment
    else if (action === "comment") {
      if (!comment || !comment.trim())
        return NextResponse.json({ message: "Comment empty" }, { status: 400 });
      video.comments.push({ user: user._id, text: comment.trim(), createdAt: new Date() });
    }

    // VIEW: increment (consider idempotency on client)
    else if (action === "view") {
      video.views = (video.views || 0) + 1;
    }

    else {
      return NextResponse.json({ message: "Invalid action" }, { status: 400 });
    }

    await course.save();

    // return the updated video subdoc (populate minimal user info for comments optional)
    const updatedVideo = course.videos.id(videoId);
    return NextResponse.json(updatedVideo);
  } catch (err) {
    console.error("video action error:", err);
    return NextResponse.json({ message: err.message || "Server error" }, { status: 500 });
  }
}
