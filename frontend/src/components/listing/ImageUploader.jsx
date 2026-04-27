import { useState, useRef } from "react";

function clipCorner(px = 12) {
  return `polygon(0 0, calc(100% - ${px}px) 0, 100% ${px}px, 100% 100%, ${px}px 100%, 0 calc(100% - ${px}px))`;
}

export default function ImageUploader({ images, setImages }) {
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);

  const handleUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    if (images.length + files.length > 5) {
      alert("Maximum 5 images allowed");
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      files.forEach((file) => formData.append("images", file));

      const res = await fetch("/api/upload/multiple", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();

      if (data.success) {
        setImages([...images, ...data.images.map((img) => img.url)]);
      } else {
        alert(data.error || "Upload failed");
      }
    } catch (err) {
      console.error(err);
      alert("Upload failed. Is the backend running?");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const removeImage = (index) => {
    setImages(images.filter((_, i) => i !== index));
  };

  return (
    <div>
      <label style={{
        fontSize: 9, color: "#4A6080", display: "block",
        marginBottom: 7, fontFamily: "'Share Tech Mono', monospace",
        letterSpacing: "0.1em",
      }}>
        PROPERTY_IMAGES
      </label>

      {images.length > 0 && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10, marginBottom: 14 }}>
          {images.map((url, i) => (
            <div key={i} style={{ position: "relative", clipPath: clipCorner(8), overflow: "hidden", height: 100, border: "1px solid rgba(0,245,255,0.1)" }}>
              <img src={url} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              <button
                onClick={() => removeImage(i)}
                style={{
                  position: "absolute", top: 6, right: 6,
                  width: 22, height: 22,
                  background: "rgba(0,0,0,0.8)", border: "1px solid rgba(255,0,128,0.3)",
                  color: "#FF0080", cursor: "pointer", fontSize: 10,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  clipPath: clipCorner(4),
                }}
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      )}

      <div
        onClick={() => !uploading && fileInputRef.current?.click()}
        style={{
          border: "2px dashed rgba(0,245,255,0.12)",
          clipPath: clipCorner(12), padding: "28px 20px",
          textAlign: "center", cursor: uploading ? "wait" : "pointer",
          background: "#050810",
          transition: "border-color 0.2s",
        }}
        onMouseEnter={(e) => e.currentTarget.style.borderColor = "rgba(0,245,255,0.4)"}
        onMouseLeave={(e) => e.currentTarget.style.borderColor = "rgba(0,245,255,0.12)"}
      >
        {uploading ? (
          <div>
            <div style={{ fontSize: 20, marginBottom: 8, color: "#00F5FF" }}>◈</div>
            <div style={{ fontSize: 11, color: "#00F5FF", fontWeight: 600, fontFamily: "'Share Tech Mono', monospace", letterSpacing: "0.1em" }}>UPLOADING...</div>
          </div>
        ) : (
          <div>
            <div style={{ fontSize: 20, marginBottom: 8, color: "#4A6080" }}>⬡</div>
            <div style={{ fontSize: 11, color: "#4A6080", fontWeight: 600, marginBottom: 4, fontFamily: "'Share Tech Mono', monospace", letterSpacing: "0.06em" }}>
              CLICK TO UPLOAD IMAGES
            </div>
            <div style={{ fontSize: 10, color: "#2A3A50", fontFamily: "'Share Tech Mono', monospace" }}>
              PNG, JPG, WEBP // MAX 5MB EACH // UP TO 5 IMAGES
            </div>
          </div>
        )}
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        multiple
        onChange={handleUpload}
        style={{ display: "none" }}
      />

      <div style={{ fontSize: 10, color: "#2A3A50", marginTop: 8, fontFamily: "'Share Tech Mono', monospace" }}>
        {images.length}/5 IMAGES UPLOADED
      </div>
    </div>
  );
}
