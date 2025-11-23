import { verifyToken } from "@/app/api/lib/auth";
import { dbConnect } from "@/app/api/lib/dbConnect";
import Course from "@/app/api/models/Course";


export async function PATCH(req, { params }) {
  try {
    await dbConnect();
    const user = await verifyToken(req);
    if (!user) return Response.json({ message: "Unauthorized" }, { status: 401 });

    const { courseId, videoId } = params;
    const { type, comment } = await req.json();

    const course = await Course.findById(courseId);
    if (!course) return Response.json({ message: "Course not found" }, { status: 404 });

    const video = course.videos.id(videoId);
    if (!video) return Response.json({ message: "Video not found" }, { status: 404 });

    switch (type) {
      case "like":
        const uid = user._id.toString();
        const exists = video.likes.some(id => id.toString() === uid);
        exists ? video.likes.pull(uid) : video.likes.push(uid);
        break;

      case "comment":
        if (!comment?.trim()) return Response.json({ message: "Comment required" }, { status: 400 });
        video.comments.push({ user: user._id, text: comment.trim() });
        break;

      case "view":
        video.views++;
        break;

      default:
        return Response.json({ message: "Invalid action type" }, { status: 400 });
    }

    await course.save();
    return Response.json({ message: "Updated", video });

  } catch (err) {
    return Response.json({ message: err.message }, { status: 500 });
  }
}
