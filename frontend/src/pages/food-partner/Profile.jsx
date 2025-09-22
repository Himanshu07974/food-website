// src/pages/PartnerProfile.jsx
import React, { useEffect, useState, useRef } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import axios from "axios";
import "../../styles/theme.css";

axios.defaults.withCredentials = true;

export default function PartnerProfile() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [partner, setPartner] = useState(null);
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // menu state & refs for outside-click detection
  const [openMenuId, setOpenMenuId] = useState(null);
  const menusRef = useRef(new Map()); // maps id -> container element for that tile

  useEffect(() => {
    if (!id) {
      setError("No partner id provided");
      setLoading(false);
      return;
    }

    let cancelled = false;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const [pRes, vRes] = await Promise.all([
          axios.get(`http://localhost:3000/api/food-partner/${id}`),
          axios.get(`http://localhost:3000/api/food?foodPartnerId=${id}`),
        ]);

        if (cancelled) return;

        const partnerData = pRes.data?.foodPartner ?? pRes.data ?? null;
        const videosRaw = vRes.data?.food ?? vRes.data?.data ?? vRes.data ?? [];
        const foods = Array.isArray(videosRaw) ? videosRaw : [];
        const uniq = Array.from(new Map(foods.map((f) => [f._id ?? f.id, f])).values());

        setPartner(partnerData);
        setVideos(uniq);
      } catch (err) {
        console.error("partner fetch failed:", err);
        setError(err.response?.data?.message ?? err.message ?? "Failed to load partner");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [id]);

  async function refetchVideos() {
    try {
      const res = await axios.get(`http://localhost:3000/api/food?foodPartnerId=${id}`);
      const foods = Array.isArray(res.data?.food) ? res.data.food : res.data?.data ?? [];
      setVideos(Array.from(new Map(foods.map((f) => [f._id ?? f.id, f])).values()));
    } catch (err) {
      console.error("Failed to refresh videos:", err);
    }
  }

  async function handleDelete(foodId) {
    const ok = window.confirm("Delete this food item? This can't be undone.");
    if (!ok) return;

    setOpenMenuId(null);
    const prev = videos;
    setVideos((arr) => arr.filter((v) => (v._id ?? v.id) !== foodId));

    try {
      await axios.delete(`http://localhost:3000/api/food/${foodId}`, { withCredentials: true });
      // success -> maybe refetch or leave as-is
    } catch (err) {
      console.error("failed to delete food:", err);
      // rollback & try to refresh from server
      await refetchVideos();
      alert(err.response?.data?.message || err.message || "Delete failed");
      setVideos(prev);
    }
  }

  function handleShare(foodId) {
    const url = `${window.location.origin}/video/${foodId}`;
    navigator.clipboard?.writeText(url).then(
      () => alert("Link copied."),
      () => alert("Could not copy link.")
    );
    setOpenMenuId(null);
  }

  // close menu on outside click or Escape
  useEffect(() => {
    function onDocClick(e) {
      if (!openMenuId) return;
      const node = menusRef.current.get(openMenuId);
      if (!node || !node.contains(e.target)) setOpenMenuId(null);
    }
    function onEsc(e) {
      if (e.key === "Escape") setOpenMenuId(null);
    }
    document.addEventListener("click", onDocClick);
    document.addEventListener("keydown", onEsc);
    return () => {
      document.removeEventListener("click", onDocClick);
      document.removeEventListener("keydown", onEsc);
    };
  }, [openMenuId]);

  if (loading) {
    return (
      <main className="partner-page">
        <div className="card" style={{ maxWidth: 520, margin: "18px auto" }}>
          <div style={{ textAlign: "center", padding: 12 }}>Loading…</div>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="partner-page">
        <div className="card" style={{ maxWidth: 520, margin: "18px auto" }}>
          <div style={{ color: "rgba(var(--muted),0.9)", padding: 12 }}>Error: {error}</div>
        </div>
      </main>
    );
  }

  return (
    <main className="partner-page">
      <header className="partner-card" role="region" aria-label="Partner summary">
        <div className="partner-top">
          <div className="partner-avatar" aria-hidden>
            {partner?.avatar ? (
              <img src={partner.avatar} alt={partner.name || "avatar"} loading="lazy" />
            ) : (
              <img
                src="https://images.unsplash.com/photo-1628851479386-3f6db0efa7fa?w=1000&auto=format&fit=crop&q=60"
                alt="avatar"
                loading="lazy"
              />
            )}
          </div>

          <div className="partner-meta" style={{ minWidth: 0 }}>
            <div className="partner-name">{partner?.name ?? "Unknown partner"}</div>
            <div className="partner-address">{partner?.email ?? partner?.address ?? ""}</div>

            <div className="partner-stats" style={{ marginTop: 12 }}>
              <div className="stat">
                <div className="stat-label">Total meals</div>
                <div className="stat-value">{videos.length}</div>
              </div>

              <div className="stat">
                <div className="stat-label">Customers served</div>
                <div className="stat-value">{partner?.customers ?? "—"}</div>
              </div>
            </div>
          </div>

          <div style={{ marginLeft: 12, display: "flex", flexDirection: "column", gap: 8 }}>
            <button
              className="btn btn-primary"
              style={{ padding: "8px 12px", fontSize: 13 }}
              onClick={() => navigate(`/create-food/${partner?._id ?? id}`)}
            >
              Add Food
            </button>
            <button
              className="btn btn-ghost"
              style={{ padding: "8px 10px", width: 120 }}
              onClick={() => navigate(`/edit-partner/${partner?._id ?? id}`)}
            >
              Edit Profile
            </button>
          </div>
        </div>
      </header>

      {/* grid of tiles (two-per-row on wider screens, single column on very narrow screens) */}
      <section className="profile-grid" aria-label="Videos">
        {videos.map((it) => {
          const fid = it._id ?? it.id;
          return (
            <article key={fid} className="profile-grid-item" aria-labelledby={`title-${fid}`}>
              <div
                // wrapper that contains both the thumbnail and the menu; used for outside-click detection
                ref={(el) => {
                  if (!el) {
                    menusRef.current.delete(fid);
                  } else {
                    menusRef.current.set(fid, el);
                  }
                }}
                style={{ width: "100%", height: "100%", position: "relative" }}
              >
                <Link className="profile-grid-item-link" to={`/video/${fid}`} aria-label={it.name || it.title || "video"}>
                  <div className="profile-grid-video" style={{ width: "100%", height: "100%" }}>
                    {it.thumb ? (
                      <img src={it.thumb} alt={it.name || it.title || ""} />
                    ) : it.video ? (
                      <video src={it.video} muted playsInline preload="metadata" />
                    ) : (
                      <div style={{ height: "100%", background: "#111" }} />
                    )}
                  </div>
                </Link>

                {/* small top-right menu button */}
                <div style={{ position: "absolute", top: 8, right: 8, pointerEvents: "auto" }}>
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setOpenMenuId((prev) => (prev === fid ? null : fid));
                    }}
                    aria-haspopup="menu"
                    aria-expanded={openMenuId === fid}
                    style={{
                      background: "rgba(0,0,0,0.45)",
                      color: "#fff",
                      border: "none",
                      padding: "6px 8px",
                      borderRadius: 8,
                      cursor: "pointer",
                    }}
                    title="Actions"
                  >
                    ⋯
                  </button>

                  {openMenuId === fid && (
                    <div
                      role="menu"
                      style={{
                        marginTop: 8,
                        minWidth: 140,
                        background: "linear-gradient(180deg, rgba(36,41,47,0.95), rgba(18,20,24,0.95))",
                        borderRadius: 10,
                        boxShadow: "0 10px 28px rgba(0,0,0,0.5)",
                        padding: 8,
                        zIndex: 50,
                        position: "absolute",
                        right: 0,
                        top: 36,
                      }}
                    >
                      <button
                        role="menuitem"
                        onClick={() => {
                          setOpenMenuId(null);
                          navigate(`/edit-food/${fid}`);
                        }}
                        className="btn-ghost"
                        style={{ display: "block", width: "100%", textAlign: "left", marginBottom: 6 }}
                      >
                        Edit
                      </button>

                      <button
                        role="menuitem"
                        onClick={() => handleDelete(fid)}
                        style={{
                          display: "block",
                          width: "100%",
                          textAlign: "left",
                          marginBottom: 6,
                          background: "transparent",
                          color: "rgb(255,120,120)",
                          border: "none",
                          padding: "6px 8px",
                          cursor: "pointer",
                          borderRadius: 6,
                        }}
                      >
                        Delete
                      </button>

                      <button
                        role="menuitem"
                        onClick={() => handleShare(fid)}
                        style={{
                          display: "block",
                          width: "100%",
                          textAlign: "left",
                          background: "transparent",
                          border: "none",
                          padding: "6px 8px",
                          cursor: "pointer",
                          borderRadius: 6,
                          color: "white",
                        }}
                      >
                        Copy link
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {(it.name || it.title) && (
                <div id={`title-${fid}`} className="media-title">
                  {it.name || it.title}
                </div>
              )}
            </article>
          );
        })}
      </section>
    </main>
  );
}
