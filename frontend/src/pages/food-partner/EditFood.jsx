// src/pages/EditFood.jsx
import React, { useEffect, useRef, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import "../../styles/theme.css";


const MAX_FILE_BYTES = 50 * 1024 * 1024;
const ACCEPTED_TYPES = ["video/mp4", "video/webm", "video/quicktime", "video/x-m4v"];

export default function EditFood(){
  const { id } = useParams(); // food id
  const navigate = useNavigate();

  const fileInputRef = useRef(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState(null);
  const [errors, setErrors] = useState({});
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [videoUrl, setVideoUrl] = useState(""); // existing video url
  const [file, setFile] = useState(null);
  const [previewSrc, setPreviewSrc] = useState(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      try {
        const res = await axios.get(`http://localhost:3000/api/food/${id}`, { withCredentials: true });
        const f = res.data?.food ?? res.data;
        if (cancelled) return;
        setName(f?.name ?? "");
        setDescription(f?.description ?? "");
        setVideoUrl(f?.video ?? "");
      } catch (err) {
        console.error("Failed to fetch food", err);
        setNotice({ type: "error", text: err?.response?.data?.message || err.message });
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => { cancelled = true; };
  }, [id]);

  useEffect(() => {
    if (file) {
      const u = URL.createObjectURL(file);
      setPreviewSrc(u);
      return () => URL.revokeObjectURL(u);
    } else {
      setPreviewSrc(videoUrl || null);
    }
  }, [file, videoUrl]);

  function handleFileChoice(e){
    const f = e.target.files?.[0];
    if (!f) return;
    if (!ACCEPTED_TYPES.includes(f.type)) {
      setErrors({ file: "Please select an mp4/webm/mov file." });
      return;
    }
    if (f.size > MAX_FILE_BYTES) {
      setErrors({ file: `File too large (max ${MAX_FILE_BYTES/(1024*1024)}MB).`});
      return;
    }
    setFile(f);
    setErrors({});
  }

  function validate(){
    const e = {};
    if (!name.trim()) e.name = "Name required";
    if (!description.trim()) e.description = "Description required";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSubmit(evt){
    evt.preventDefault();
    setNotice(null);
    if (!validate()) return;

    setSaving(true);
    try {
      if (file) {
        // send multipart (replace video)
        const form = new FormData();
        form.append("name", name.trim());
        form.append("description", description.trim());
        form.append("video", file); // backend should expect 'video' field
        // if you pass foodPartnerId it's optional here as backend should infer from auth
        const res = await axios.put(`http://localhost:3000/api/food/${id}`, form, {
          withCredentials: true,
          headers: { "Content-Type": "multipart/form-data" },
          maxContentLength: Infinity,
          maxBodyLength: Infinity
        });
        setNotice({ type: "success", text: res.data?.message ?? "Updated" });
      } else {
        // send JSON (no file)
        const res = await axios.put(`http://localhost:3000/api/food/${id}`, {
          name: name.trim(),
          description: description.trim(),
          video: videoUrl // keep same or new URL if you support editing url
        }, { withCredentials: true });
        setNotice({ type: "success", text: res.data?.message ?? "Updated" });
      }

      // short delay then back to profile
      setTimeout(() => navigate(-1), 700);
    } catch (err) {
      console.error("Update failed", err);
      setNotice({ type: "error", text: err?.response?.data?.message || err.message });
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <div className="card-wrap"><div className="card">Loading…</div></div>;

  return (
    <main className="partner-page">
      <div className="card-wrap" style={{ maxWidth: 720 }}>
        <div className="card">
          <h2 className="h-title">Edit Food</h2>
          {notice && <div style={{ marginBottom: 12, padding: 10, borderRadius: 8, background: notice.type === "error" ? "rgba(255,0,0,0.06)" : "rgba(0,255,0,0.04)" }}>{notice.text}</div>}

          <form onSubmit={handleSubmit} className="form" noValidate>
            <div className="field">
              <label className="label">Food name</label>
              <input className="input" value={name} onChange={(e)=>setName(e.target.value)} />
              {errors.name && <div className="field-error">{errors.name}</div>}
            </div>

            <div className="field">
              <label className="label">Description</label>
              <textarea className="input" rows={3} value={description} onChange={(e)=>setDescription(e.target.value)} />
              {errors.description && <div className="field-error">{errors.description}</div>}
            </div>

            <div className="field">
              <label className="label">Replace video (optional)</label>
              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <button type="button" className="btn btn-ghost" onClick={()=>fileInputRef.current?.click()}>Choose file</button>
                <input ref={fileInputRef} type="file" accept="video/*" onChange={handleFileChoice} style={{ display: "none" }} />
                <div style={{ color: "rgba(var(--muted),0.9)" }}>{file ? file.name : (videoUrl ? "Using existing video" : "No video")}</div>
              </div>
              {errors.file && <div className="field-error">{errors.file}</div>}
            </div>

            {previewSrc && (
              <div style={{ marginBottom: 12 }}>
                <label className="label">Preview</label>
                <div className="preview-box">
                  <video src={previewSrc} controls muted loop className="preview-video" />
                </div>
              </div>
            )}

            <div className="actions">
              <button className="btn btn-primary" disabled={saving}>{saving ? "Saving..." : "Save changes"}</button>
              <button type="button" className="btn btn-ghost" onClick={()=>navigate(-1)}>Cancel</button>
            </div>
          </form>
        </div>
      </div>
    </main>
  );
}
