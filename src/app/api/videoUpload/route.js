import { v2 as cloudinary } from "cloudinary";
import formidable from "formidable";
import fs from "fs";
import { dbConnect } from "../lib/dbConnect";
import { verifyToken } from "../lib/auth";

export const config = {
  api: { bodyParser: false },
};

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME || "dkt5bl5u2",
  api_key: process.env.CLOUDINARY_API_KEY || "537571476856766",
  api_secret: process.env.CLOUDINARY_API_SECRET || "tZI6EpTpPpMgpCkulnmIaAb3iVg",
});


export async function POST(req) {
  try {
    await dbConnect();
    const user = await verifyToken(req);
    if (!user || user.role !== "instructor")
      return new Response(JSON.stringify({ message: "Unauthorized" }), { status: 401 });

    const form = formidable();
    const [fields, files] = await new Promise((resolve, reject) => {
      form.parse(req, (err, fields, files) => {
        if (err) reject(err);
        else resolve([fields, files]);
      });
    });

    const file = files.file[0];
    const type = fields.type[0]; // 'video' or 'pdf'

    const uploadRes = await cloudinary.uploader.upload(file.filepath, {
      resource_type: type === "video" ? "video" : "raw",
      folder: `courses/${user._id}`,
    });

    fs.unlinkSync(file.filepath);
    return new Response(JSON.stringify({ url: uploadRes.secure_url }), { status: 200 });
  } catch (error) {
    console.error("Upload Error:", error.message);
    return new Response(JSON.stringify({ message: error.message }), { status: 500 });
  }
}
