import { middleware } from "../../../../middleware";
import cloudinary from "../lib/cloudinary";



export async function POST(req) {
  try {
    // ✅ Authenticate instructor (optional)
    const user = await middleware(req);
    console.log(user);
    
    if (!user) {
      return new Response(JSON.stringify({ message: "Unauthorized" }), { status: 401 });
    }

    // ✅ Parse file from form data
    const formData = await req.formData();
    const file = formData.get("file");

    if (!file) {
      return new Response(JSON.stringify({ message: "No file uploaded" }), { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // ✅ Upload to Cloudinary using stream
    const result = await new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder: "lms_uploads",
          resource_type: "auto",
        },
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        }
      );
      uploadStream.end(buffer);
    });

    // ✅ Return uploaded URL
    return new Response(JSON.stringify({ url: result.secure_url }), { status: 200 });
  } catch (error) {
    console.error("Cloudinary Upload Error:", error);
    return new Response(JSON.stringify({ message: error.message }), { status: 500 });
  }
}
