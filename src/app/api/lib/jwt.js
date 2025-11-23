
import jwt from "jsonwebtoken";
import { dbConnect } from "./dbConnect";
import User from "../models/User";

export function generateToken(user) {
  return jwt.sign(
    { id: user._id, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
}


export const verifyToken = async (req) => {
  try {
    const authHeader = req.headers.get("authorization");
    if (!authHeader || !authHeader.startsWith("Bearer "))
      return null;

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    await dbConnect();
    const user = await User.findById(decoded.id).select("-password");
    return user;
  } catch (error) {
    console.error("Token verification error:", error.message);
    return null;
  }
};

