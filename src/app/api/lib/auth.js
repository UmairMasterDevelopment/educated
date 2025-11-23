import jwt from "jsonwebtoken";
import User from "../models/User";

export function generateToken(user) {
  return jwt.sign(
    { id: user._id, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
}

export async function verifyToken(req) {
  try {
    const authHeader = req.headers.get("authorization") || "";
    if (!authHeader) return null;

    const token = authHeader.replace("Bearer ", "");
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);
    return user;
  } catch {
    return null;
  }
}

