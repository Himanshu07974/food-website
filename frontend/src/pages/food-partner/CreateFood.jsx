// src/pages/CreateFood.jsx
import React, { useState, useRef, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import "../../styles/theme.css";

const MAX_FILE_BYTES = 50 * 1024 * 1024; // 50 MB
const ACCEPTED_TYPES = ["video/mp4", "video/webm", "video/quicktime", "video/x-m4v"];

export default function CreateFood() {
  const { id: foodPartnerIdFromRoute } = useParams();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [file, setFile] = useState(null);           // File object chosen
  const [urlInput, setUrlInput] = useState("");     // Optional URL if user prefers
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState(null);
  const [errors, setErrors] = useState({});
  const [previewSrc, setPreviewSrc] = useState(null);

  const fileInputRef = useRef(null);

  // create preview URL when file or urlInput changes
  useEffect(() => {
    if (file) {
      const obj = URL.createObjectURL(file);
      setPreviewSrc(obj);
      return () => URL.revokeObjectURL(obj);
    }

    if (urlInput && /^https?:\/\//i.test(urlInput)) {
      setPreviewSrc(urlInput);
    } else {
      setPreviewSrc(null);
    }
  }, [file, urlInput]);

  function handleFileChoice(e) {
    const f = e.target.files && e.target.files[0];
    handlePickedFile(f);
  }

  function handlePickedFile(f) {
    setNotice(null);
    setErrors({});
    if (!f) {
      setFile(null);
      return;
    }
    if (!ACCEPTED_TYPES.includes(f.type)) {
      setErrors({ file: "Please select an MP4 / WebM / MOV video file." });
      return;
    }
    if (f.size > MAX_FILE_BYTES) {
      setErrors({ file: `File too large. Max ${MAX_FILE_BYTES / (1024 * 1024)}MB.` });
      return;
    }
    setFile(f);
    setUrlInput(""); // clear URL if file chosen
  }

  function handleDrop(e) {
    e.preventDefault();
    e.stopPropagation();
    const f = e.dataTransfer.files && e.dataTransfer.files[0];
    handlePickedFile(f);
  }
  function handleDragOver(e) { e.preventDefault(); }

  function validate() {
    const e = {};
    if (!name.trim()) e.name = "Name is required";
    if (!description.trim()) e.description = "Description is required";
    // need either a file or a valid URL
    if (!file && !/^https?:\/\//i.test(urlInput)) {
      e.media = "Select a video file or paste a valid video URL.";
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSubmit(evt) {
    evt.preventDefault();
    setNotice(null);
    if (!validate()) return;

    setLoading(true);
    try {
      let res;
      // If file chosen send multipart/form-data
      if (file) {
        const form = new FormData();
        form.append("name", name.trim());
        form.append("description", description.trim());
        // include route partner id if available (backend uses req.foodPartner or foodPartnerId)
        if (foodPartnerIdFromRoute) form.append("foodPartnerId", foodPartnerIdFromRoute);
        form.append("video", file); // backend expects 'video'

        res = await axios.post("http://localhost:3000/api/food", form, {
          withCredentials: true,
          headers: { "Content-Type": "multipart/form-data" },
          maxContentLength: Infinity,
          maxBodyLength: Infinity,
        });
      } else {
        // Use a URL-only flow (send JSON)
        res = await axios.post(
          "http://localhost:3000/api/food",
          {
            name: name.trim(),
            description: description.trim(),
            video: urlInput.trim(),
            foodPartnerId: foodPartnerIdFromRoute,
          },
          { withCredentials: true }
        );
      }

      // success notice (brief)
      setNotice({ type: "success", text: res.data.message || "Created" });

      // determine partner id from response, fallback to route param
      const createdFood = res.data?.food || res.data;
      const partnerId =
        createdFood?.foodPartnerId ||
        createdFood?.foodPartner ||
        foodPartnerIdFromRoute ||
        (createdFood?.foodPartner?._id && createdFood.foodPartner._id);

      // Reset UI state
      setName("");
      setDescription("");
      setFile(null);
      setUrlInput("");
      setErrors({});

      // Immediately navigate back to partner profile (prefer partnerId from response)
      if (partnerId) {
        navigate(`/food-partner/${partnerId}`);
      } else {
        // fallback: go to home if no partner id found
        navigate("/");
      }
    } catch (err) {
      const msg = err?.response?.data?.message || err?.message || "Create failed";
      setNotice({ type: "error", text: msg });
      console.error("Create food error:", err);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="partner-page">
      <div className="card-wrap" style={{ maxWidth: 720 }}>
        <div className="card">
          <header style={{ textAlign: "center", marginBottom: 8 }}>
            <h2 className="h-title">Create Food Item</h2>
            <div className="h-sub">Upload a short video (or paste URL) and details.</div>
          </header>

          {notice && (
            <div
              style={{
                padding: 10,
                borderRadius: 8,
                marginBottom: 12,
                background: notice.type === "success" ? "rgba(56,161,105,0.08)" : "rgba(220,38,38,0.06)",
                color: notice.type === "success" ? "rgb(56,161,105)" : "rgb(240,240,240)",
                fontWeight: 700,
              }}
            >
              {notice.text}
            </div>
          )}

          <form className="form" onSubmit={handleSubmit} noValidate>
            <div className="field">
              <label className="label">Food name</label>
              <input
                className="input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Tasty Masala Pancakes"
              />
              {errors.name && (
                <div className="field-error" style={{ color: "rgba(255,120,120,1)", marginTop: 6 }}>
                  {errors.name}
                </div>
              )}
            </div>

            <div className="field">
              <label className="label">Description</label>
              <textarea
                className="input"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Short delicious description"
              />
              {errors.description && (
                <div className="field-error" style={{ color: "rgba(255,120,120,1)", marginTop: 6 }}>
                  {errors.description}
                </div>
              )}
            </div>

            <div className="field">
              <label className="label">Upload video (drag & drop or choose file)</label>

              <div
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                style={{
                  borderRadius: 10,
                  border: "1px dashed rgba(255,255,255,0.06)",
                  padding: 12,
                  display: "flex",
                  gap: 12,
                  alignItems: "center",
                  justifyContent: "space-between",
                  background: "rgba(255,255,255,0.01)",
                }}
              >
                <div style={{ flex: 1 }}>
                  <div style={{ color: "rgba(255,255,255,0.8)", fontSize: 13, marginBottom: 6 }}>
                    Selected file: {file ? file.name : <em style={{ color: "rgba(255,255,255,0.45)" }}>none</em>}
                  </div>
                  <div style={{ color: "rgba(var(--muted),0.85)", fontSize: 12 }}>
                    Accepts mp4, webm, mov. Max 50MB.
                  </div>
                  {errors.file && <div style={{ color: "rgba(255,120,120,1)", marginTop: 6 }}>{errors.file}</div>}
                </div>

                <div style={{ display: "flex", gap: 8 }}>
                  <button
                    type="button"
                    className="btn btn-ghost"
                    onClick={() => fileInputRef.current?.click()}
                    style={{ width: 140 }}
                    disabled={loading}
                  >
                    Choose file
                  </button>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="video/*"
                    style={{ display: "none" }}
                    onChange={handleFileChoice}
                    disabled={loading}
                  />
                </div>
              </div>

              <div style={{ marginTop: 10, textAlign: "center", color: "rgba(var(--muted),0.9)" }}> — or paste a public video URL — </div>

              <input
                className="input"
                value={urlInput}
                onChange={(e) => {
                  setUrlInput(e.target.value);
                  setFile(null);
                  setErrors({});
                }}
                placeholder="https://.../video.mp4 (optional)"
                style={{ marginTop: 10 }}
                disabled={loading}
              />
              {errors.media && <div style={{ color: "rgba(255,120,120,1)", marginTop: 6 }}>{errors.media}</div>}
            </div>

            {previewSrc && (
              <div style={{ marginBottom: 12 }}>
                <label className="label">Preview</label>
                <div className="preview-box" style={{ borderRadius: 10, overflow: "hidden", background: "#000" }}>
                  <video
                    src={previewSrc}
                    controls
                    muted
                    loop
                    playsInline
                    style={{ width: "100%", height: "280px", objectFit: "cover", display: "block" }}
                  />
                </div>
              </div>
            )}

            <div className="actions">
              <button className="btn btn-primary" type="submit" disabled={loading}>
                {loading ? "Uploading..." : "Create Food"}
              </button>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => {
                  setName("");
                  setDescription("");
                  setFile(null);
                  setUrlInput("");
                  setErrors({});
                  setNotice(null);
                }}
                disabled={loading}
              >
                Reset
              </button>
            </div>
          </form>
        </div>
      </div>
    </main>
  );
}
