// GET /api/discussions?courseId=xxx

export async function GET(req) {
  const courseId = new URL(req.url).searchParams.get("courseId");
  const discussions = await Discussion.find({ course: courseId }).populate("user", "name");
  return new Response(JSON.stringify(discussions), { status: 200 });
}

// POST /api/discussions
export async function POST(req) {
  const { courseId, userId, message } = await req.json();
  const discussion = await Discussion.create({ course: courseId, user: userId, message });
  return new Response(JSON.stringify(discussion), { status: 201 });
}
