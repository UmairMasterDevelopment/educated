// src/app/courses/[courseId]/components/VideoList.jsx
"use client";

export default function VideoList({ videos = [], currentVideoId, onSelect }) {
  return (
    <div>
      <h4 className="font-semibold mb-3">Videos ({videos.length})</h4>
      <div className="space-y-3">
        {videos.map(v => (
          <div
            key={v._id}
            onClick={() => onSelect(v)}
            className={`flex gap-3 items-center p-2 rounded cursor-pointer ${v._id === currentVideoId ? "bg-gray-100" : ""}`}
          >
            <img src={v.thumbnail} alt={v.title} className="w-24 h-14 object-cover rounded" />
            <div>
              <div className="font-medium text-sm">{v.title}</div>
              <div className="text-xs text-gray-500">{v.views || 0} views • {v.likes?.length || 0} likes</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
