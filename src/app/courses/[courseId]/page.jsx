// src/app/courses/[courseId]/page.jsx  (or CourseDetailPage.jsx)
"use client";

import { useParams } from "next/navigation";
import { useEffect, useState, useRef } from "react";
import VideoPlayer from "./components/VideoPlayer";
import VideoList from "./components/VideoList";
import CommentSection from "./components/CommentSection";

export default function CourseDetailPage() {
  const { courseId } = useParams();
  const [course, setCourse] = useState(null);
  const [videos, setVideos] = useState([]);
  const [currentVideo, setCurrentVideo] = useState(null);
  const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
  const playedRef = useRef(new Set());

  // load course and videos
  useEffect(() => {
    if (!courseId) return;
    (async () => {
      try {
        const [courseRes, videosRes] = await Promise.all([
          fetch(`/api/courses/${courseId}`, { headers: token ? { Authorization: `Bearer ${token}` } : {} }),
          fetch(`/api/courses/${courseId}/videos`, { headers: token ? { Authorization: `Bearer ${token}` } : {} }),
        ]);

        if (!courseRes.ok) throw new Error("Failed to load course");
        if (!videosRes.ok) throw new Error("Failed to load videos");

        const courseData = await courseRes.json();
        const videosData = await videosRes.json();

        setCourse(courseData);
        setVideos(videosData);
        if (videosData.length) setCurrentVideo(videosData[0]);
      } catch (err) {
        console.error(err);
      }
    })();
  }, [courseId, token]);

  // unified action caller (like/comment/view/progress)
  async function callVideoAction(videoId, action, payload = {}) {
    if (!videoId) return null;
    try {
      const res = await fetch(`/api/courses/${courseId}/videos/${videoId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: token ? `Bearer ${token}` : "" },
        body: JSON.stringify({ action, ...payload }),
      });
      if (!res.ok) {
        const txt = await res.text().catch(() => null);
        console.error("video action failed:", res.status, txt);
        return null;
      }
      const updatedVideo = await res.json();
      // update videos list and currentVideo
      setVideos(prev => prev.map(v => (v._id === updatedVideo._id ? updatedVideo : v)));
      setCurrentVideo(prev => (prev && prev._id === updatedVideo._id ? updatedVideo : prev));
      return updatedVideo;
    } catch (err) {
      console.error("callVideoAction error:", err);
      return null;
    }
  }

  // onProgress (called from VideoPlayer)
  const handleProgress = (time) => {
    if (!currentVideo?._id) return;
    // send progress to server (throttled inside player already)
    callVideoAction(currentVideo._id, "progress", { time });
    // also store locally (optional) to resume quicker
    localStorage.setItem(`progress:${currentVideo._id}`, String(time));
  };

  // auto next when video ends: pass a callback to VideoPlayer? We'll detect using updated video state
  // we can implement by listening to video end inside player and then calling this:
  const handleAutoNext = () => {
    if (!videos || !currentVideo) return;
    const idx = videos.findIndex(v => v._id === currentVideo._id);
    if (idx === -1) return;
    const next = videos[idx + 1];
    if (next) setCurrentVideo(next);
  };

  // pass to VideoPlayer: onViewed, onLike, onProgress
  if (!course) return <div className="p-6">Loading course...</div>;

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      <div className="space-y-3">
        <img src={course.thumbnail} alt="Course thumbnail" className="w-full h-64 object-cover rounded" />
        <h1 className="text-3xl font-bold">{course.title}</h1>
        <p className="text-gray-600">{course.description}</p>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        <div className="md:col-span-2">
          <VideoPlayer
            video={currentVideo}
            onLike={() => callVideoAction(currentVideo._id, "like")}
            onViewed={() => {
              // prevent duplicate multiple view increments per session
              if (!playedRef.current.has(currentVideo._id)) {
                playedRef.current.add(currentVideo._id);
                callVideoAction(currentVideo._id, "view");
              }
            }}
            onProgress={(time) => handleProgress(time)}
            onEnded={() => {
              // when player ends, go to next
              const idx = videos.findIndex(v => v._id === currentVideo._id);
              const next = videos[idx + 1];
              if (next) setCurrentVideo(next);
            }}
          />

          <CommentSection
            video={currentVideo}
            onPostComment={(text) => callVideoAction(currentVideo._id, "comment", { comment: text })}
          />
        </div>

        <aside>
          <VideoList videos={videos} currentVideoId={currentVideo?._id} onSelect={(v) => setCurrentVideo(v)} />
        </aside>
      </div>
    </div>
  );
}
