import { NextResponse } from "next/server";
import { dbConnect } from "../../lib/dbConnect";
import { verifyToken } from "../../lib/auth";
import User from "../../models/User";

export async function DELETE(req) {
  try {
    await dbConnect();
    const token = req.cookies.get("token")?.value;
    const decoded = verifyToken(token);
    if (!decoded) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    await User.findByIdAndDelete(decoded.id);
    const res = NextResponse.json({ message: "Profile deleted successfully" });
    res.cookies.delete("token");
    return res;
  } catch {
    return NextResponse.json({ message: "Server error" }, { status: 500 });
  }
}
