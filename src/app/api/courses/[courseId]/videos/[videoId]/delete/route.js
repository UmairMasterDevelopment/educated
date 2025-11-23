import { verifyToken } from "@/app/api/lib/auth";
import { dbConnect } from "@/app/api/lib/dbConnect";
import Course from "@/app/api/models/Course";


export async function DELETE(req, { params }) {
  try {
    await dbConnect();
    const user = await verifyToken(req);
    if (!user || user.role !== "instructor")
      return Response.json({ message: "Unauthorized" }, { status: 401 });

    const { courseId, videoId } = params;

    const course = await Course.findById(courseId);
    if (!course) return Response.json({ message: "Course not found" }, { status: 404 });

    course.videos.pull(videoId);
    await course.save();

    return Response.json({ message: "Video deleted" });
  } catch (err) {
    return Response.json({ message: err.message }, { status: 500 });
  }
}
