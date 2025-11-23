import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { dbConnect } from "../../lib/dbConnect";
import User from "../../models/User";
import { generateToken } from "../../lib/auth";

export async function POST(req) {
  try {
    const { email, password } = await req.json();
    await dbConnect();

    const user = await User.findOne({ email });
    if (!user) return NextResponse.json({ message: "Invalid credentials" }, { status: 400 });

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return NextResponse.json({ message: "Invalid password" }, { status: 400 });

    const token = generateToken(user);

    // Include token in response JSON
    const res = NextResponse.json({
      message: "Login successful",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
      token, // ✅ Send token to frontend
    });

    // Also set token as cookie for middleware
    res.cookies.set("token", token, {
      httpOnly: true,
      maxAge: 60 * 60 * 24 * 7,
      path: "/",
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
    });

    return res;
  } catch (err) {
    console.error(err);
    return NextResponse.json({ message: "Server error" }, { status: 500 });
  }
}
