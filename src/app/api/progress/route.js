// PATCH /api/progress

import User from "../models/User";

export async function PATCH(req) {
  const { userId, courseId, videoId } = await req.json();
  const user = await User.findById(userId);
  if (!user) return new Response(JSON.stringify({ message: "User not found" }), { status: 404 });

  const existing = user.progress.find(p => p.course.toString() === courseId && p.videoId === videoId);
  if (!existing) user.progress.push({ course: courseId, videoId, watched: true });
  await user.save();
  return new Response(JSON.stringify({ message: "Progress updated" }), { status: 200 });
}
