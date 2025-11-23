import { NextResponse } from "next/server";
import { dbConnect } from "../../lib/dbConnect";
import { verifyToken } from "../../lib/auth";
import User from "../../models/User";


export async function GET(req) {
  try {
    await dbConnect();
    const token = req.cookies.get("token")?.value;
    const decoded = verifyToken(token);
    if (!decoded) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const user = await User.findById(decoded.id).select("-password");
    return NextResponse.json({ user });
  } catch {
    return NextResponse.json({ message: "Server error" }, { status: 500 });
  }
}
