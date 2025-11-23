// src/app/courses/[courseId]/components/VideoPlayer.jsx
"use client";
import { useEffect, useRef, useState } from "react";

/**
 * Props:
 * - video: video object { _id, title, url, thumbnail, likes, comments, progress, views }
 * - onLike(): callback
 * - onViewed(): callback
 * - onProgress(time): callback to save progress (throttled)
 */
export default function VideoPlayer({ video, onLike, onViewed, onProgress }) {
  const vidRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);

  // resume from saved time if provided
  useEffect(() => {
    if (!video || !vidRef.current) return;

    // find progress for current user in video.progress if exists
    const saved = (video.progress || []).find(p => p?.user === window.localStorage.getItem("userId") || false);

    // prefer saved.time from backend object (it will be an ObjectId/string compare mismatch in many apps).
    const t = saved?.time ?? 0;
    if (t && vidRef.current) {
      vidRef.current.currentTime = t;
    }

    setCurrentTime(vidRef.current?.currentTime || 0);
  }, [video]);

  // onTimeUpdate -> save progress (call onProgress at intervals)
  const progressTimer = useRef(0);
  const lastSaved = useRef(0);

  function handleTimeUpdate(e) {
    const t = e.target.currentTime;
    setCurrentTime(t);

    // call onViewed callback if passed when passes 3s
    if (t > 3 && typeof onViewed === "function") {
      onViewed();
    }

    // throttle saves to avoid spamming server (save every 5 seconds)
    const now = Date.now();
    if (now - lastSaved.current > 5000) {
      lastSaved.current = now;
      if (typeof onProgress === "function") onProgress(Math.floor(t));
    }
  }

  function handleEnded() {
    setIsPlaying(false);
    // final progress save at end
    if (typeof onProgress === "function") onProgress(Math.floor(vidRef.current.currentTime || 0));
  }

  const togglePlay = () => {
    if (!vidRef.current) return;
    if (vidRef.current.paused) {
      vidRef.current.play();
      setIsPlaying(true);
    } else {
      vidRef.current.pause();
      setIsPlaying(false);
    }
  };

  if (!video) return <div className="h-64 bg-gray-100 flex items-center justify-center">No video selected</div>;

  return (
    <div>
      <div className="bg-black rounded overflow-hidden">
        <video
          ref={vidRef}
          src={video.url}
          controls
          className="w-full"
          onTimeUpdate={handleTimeUpdate}
          onEnded={handleEnded}
          poster={video.thumbnail}
        />
      </div>

      <div className="flex items-center justify-between mt-3">
        <div>
          <h3 className="text-lg font-semibold">{video.title}</h3>
          <div className="text-sm text-gray-600">{video.views || 0} views • {video.likes?.length || 0} likes</div>
        </div>

        <div className="flex gap-2">
          <button onClick={togglePlay} className="px-3 py-1 bg-gray-200 rounded">
            {isPlaying ? "Pause" : "Play"}
          </button>
          <button onClick={() => onLike && onLike()} className="px-3 py-1 bg-blue-600 text-white rounded">
            👍 Like
          </button>
        </div>
      </div>

      <div className="text-xs text-gray-500 mt-2">Current: {Math.floor(currentTime)}s</div>
    </div>
  );
}
