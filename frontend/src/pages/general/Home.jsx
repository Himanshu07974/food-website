// src/pages/Home.jsx
import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import "../../styles/reels.css";
import axios from "axios";

const Home = () => {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // refs for observing/controlling videos
  const videoRefs = useRef(new Map());
  const containerRef = useRef(null);
  const observerRef = useRef(null);
  const [currentIdx, setCurrentIdx] = useState(0);

  // attach/detach refs reliably
  const setVideoRef = (idx, el) => {
    if (el) {
      el.dataset.index = idx;
      videoRefs.current.set(idx, el);
    } else {
      videoRefs.current.delete(idx);
    }
  };

  // load videos once on mount
  useEffect(() => {
    const ac = new AbortController();
    setLoading(true);
    setError(null);

    axios
      .get("http://localhost:3000/api/food", {
        withCredentials: true,
        signal: ac.signal,
      })
      .then((res) => {
        const items = Array.isArray(res.data?.food) ? res.data.food : [];
        setVideos(items);
      })
      .catch((err) => {
        if (axios.isCancel(err)) return;
        console.error("Failed to fetch videos:", err);
        setError(err.response?.data?.message || err.message || "Failed to load");
      })
      .finally(() => setLoading(false));

    return () => ac.abort();
  }, []); // <-- important: run only once

  // intersection observer to auto-play/pause videos
  useEffect(() => {
    // if no container or no videos, disconnect any existing observer
    if (!containerRef.current) return;

    // cleanup existing observer
    if (observerRef.current) {
      observerRef.current.disconnect();
      observerRef.current = null;
    }

    // create observer
    const observer = new IntersectionObserver(
      (entries) => {
        // sort by intersection so the most visible handled first
        const sorted = Array.from(entries).sort(
          (a, b) => b.intersectionRatio - a.intersectionRatio
        );

        sorted.forEach((entry) => {
          const el = entry.target;
          const idx = Number(el.dataset.index);
          if (!Number.isFinite(idx)) return;

          // if it's a video element, play/pause based on threshold
          if (el.tagName.toLowerCase() === "video") {
            if (entry.intersectionRatio >= 0.65) {
              // pause other playing videos
              videoRefs.current.forEach((otherEl) => {
                if (otherEl && otherEl !== el && otherEl.tagName === "VIDEO" && !otherEl.paused) {
                  otherEl.pause();
                }
              });
              // try to play this one
              if (el.paused) {
                el.play().catch(() => {
                  // autoplay may be blocked — ignore
                });
              }
              setCurrentIdx(idx);
            } else {
              if (!el.paused) el.pause();
            }
          } else {
            if (entry.intersectionRatio >= 0.65) setCurrentIdx(idx);
          }
        });
      },
      {
        root: containerRef.current,
        rootMargin: "0px",
        threshold: [0.25, 0.5, 0.65, 0.9],
      }
    );

    observerRef.current = observer;

    // observe each attached element (only videos in our layout)
    videoRefs.current.forEach((el) => {
      if (el) observer.observe(el);
    });

    // cleanup on unmount or videos change
    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect();

        
        observerRef.current = null;
      }
    };
  }, [videos]); // re-run when videos change so new elements get observed

  // UI helpers
  if (loading) {
    return (
      <div className="reels-container" style={{ alignItems: "center", justifyContent: "center" }}>
        <div style={{ color: "rgba(255,255,255,0.8)", padding: 20 }}>Loading reels…</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="reels-container" style={{ alignItems: "center", justifyContent: "center" }}>
        <div style={{ color: "rgba(255,120,120,0.9)", padding: 20 }}>Error: {error}</div>
      </div>
    );
  }

  if (!videos.length) {
    return (
      <div className="reels-container" ref={containerRef} style={{ alignItems: "flex-start", paddingTop: 40 }}>
        <div style={{ color: "rgba(255,255,255,0.75)", padding: 20 }}>No reels yet — create one!</div>
      </div>
    );
  }

  // inside Home.jsx (where you return JSX)
return (
  <div className="reels-page-fullbleed">
    <div className="reels-container" ref={containerRef}>
      {videos.map((v, idx) => (
        <section className="reel" key={v._id || idx}>
          <video ref={el => setVideoRef(idx, el)} className="reel-video" src={v.video} playsInline muted loop preload="metadata" />
          <div className="reel-overlay">
            <p className="reel-description">{v.description}</p>
            <Link className="visit-btn" to={`/food-partner/${v.foodPartnerId}`}>Visit Store</Link>
          </div>
        </section>
      ))}
    </div>
  </div>
);


};

export default Home;
