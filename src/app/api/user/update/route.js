import { NextResponse } from "next/server";
import { dbConnect } from "../../lib/dbConnect";
import { verifyToken } from "../../lib/auth";
import User from "../../models/User";


export async function PUT(req) {
  try {
    await dbConnect();
    const token = req.cookies.get("token")?.value;
    const decoded = verifyToken(token);
    if (!decoded) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const { name, avatar } = await req.json();
    const updated = await User.findByIdAndUpdate(decoded.id, { name, avatar }, { new: true });

    return NextResponse.json({ message: "Profile updated", user: updated });
  } catch {
    return NextResponse.json({ message: "Server error" }, { status: 500 });
  }
}
