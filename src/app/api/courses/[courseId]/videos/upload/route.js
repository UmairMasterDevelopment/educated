
import formidable from "formidable";
import fs from "fs";
import { v2 as cloudinary } from "cloudinary";
import { dbConnect } from "@/app/api/lib/dbConnect";
import { verifyToken } from "@/app/api/lib/auth";
import Course from "@/app/api/models/Course";

export const config = { api: { bodyParser: false } };

export async function POST(req, { params }) {
  try {
    await dbConnect();
    const user = await verifyToken(req);
    if (!user || user.role !== "instructor")
      return Response.json({ message: "Unauthorized" }, { status: 401 });

    const { courseId } = params;

    const form = formidable();
    const [fields, files] = await new Promise((resolve, reject) => {
      form.parse(req, (err, fields, files) => err ? reject(err) : resolve([fields, files]));
    });

    const file = files.file?.[0];
    const title = fields.title?.[0] || "Untitled";

    if (!file) return Response.json({ message: "File missing" }, { status: 400 });

    const uploadVid = await cloudinary.uploader.upload(file.filepath, {
      folder: `courses/videos/${courseId}`,
      resource_type: "video",
    });

    fs.unlinkSync(file.filepath);

    const course = await Course.findById(courseId);
    if (!course) return Response.json({ message: "Course not found" }, { status: 404 });

    const videoData = {
      title,
      url: uploadVid.secure_url,
      thumbnail: uploadVid.secure_url.replace(".mp4", ".jpg")
    };

    course.videos.push(videoData);
    await course.save();

    return Response.json({ message: "Video added", video: videoData }, { status: 201 });

  } catch (error) {
    return Response.json({ message: error.message }, { status: 500 });
  }
}
