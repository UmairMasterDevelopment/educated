import { verifyToken } from "../lib/auth";
import { dbConnect } from "../lib/dbConnect";
import Course from "../models/Course";


export async function POST(req) {
  try {
    await dbConnect();
    const user = await verifyToken(req);

    if (!user || user.role !== "instructor") {
      return new Response(JSON.stringify({ message: "Unauthorized" }), { status: 401 });
    }

    const body = await req.json();
    const course = await Course.create({
      ...body,
      instructor: user._id,
    });

    return new Response(JSON.stringify(course), { status: 201 });
  } catch (error) {
    return new Response(JSON.stringify({ message: error.message }), { status: 500 });
  }
}

export async function GET(req) {
  try {
    await dbConnect();
    const user = await verifyToken(req);

    if (!user)
      return new Response(JSON.stringify({ message: "Unauthorized" }), { status: 401 });

    const courses = user.role === "instructor"
      ? await Course.find({ instructor: user._id })
      : await Course.find();

    return new Response(JSON.stringify(courses), { status: 200 });
  } catch (e) {
    return new Response(JSON.stringify({ message: e.message }), { status: 500 });
  }
}
export async function PATCH(req) {
  try {
    await dbConnect();
    const user = await verifyToken(req);
    if (!user || user.role !== "instructor")
      return new Response(JSON.stringify({ message: "Unauthorized" }), { status: 401 });

    const body = await req.json();
    const { id, ...updateData } = body;

    const course = await Course.findOneAndUpdate(
      { _id: id, instructor: user._id },
      updateData,
      { new: true }
    );

    if (!course)
      return new Response(JSON.stringify({ message: "Not found" }), { status: 404 });

    return new Response(JSON.stringify(course), { status: 200 });
  } catch (error) {
    return new Response(JSON.stringify({ message: error.message }), { status: 500 });
  }
}

export async function DELETE(req) {
  try {
    await dbConnect();
    const user = await verifyToken(req);
    if (!user || user.role !== "instructor")
      return new Response(JSON.stringify({ message: "Unauthorized" }), { status: 401 });

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    const course = await Course.findOneAndDelete({ _id: id, instructor: user._id });

    if (!course)
      return new Response(JSON.stringify({ message: "Not found" }), { status: 404 });

    return new Response(JSON.stringify({ message: "Deleted" }), { status: 200 });
  } catch (error) {
    return new Response(JSON.stringify({ message: error.message }), { status: 500 });
  }
}
