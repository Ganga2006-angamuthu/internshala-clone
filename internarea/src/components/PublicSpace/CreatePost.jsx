import React, { useState } from "react";
import axios from "axios";
import "./CreatePost.css";

const CreatePost = ({ currentUserId, userEmail, onPostCreated, friendCount }) => {
  const [content, setContent] = useState("");
  const [mediaType, setMediaType] = useState("text");
  const [mediaData, setMediaData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [preview, setPreview] = useState(null);

  const API_BASE = process.env.REACT_APP_API_URL || "http://localhost:5000/api";

  const handleMediaChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const type = file.type.startsWith("video") ? "video" : "photo";
    setMediaType(type);

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64 = event.target?.result;
      setMediaData(base64);
      setPreview(base64);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!content.trim() && !mediaData) {
      setError("Please add some content or a photo/video");
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const response = await axios.post(`${API_BASE}/social/posts/create`, {
        userId: currentUserId,
        content,
        mediaType: mediaData ? mediaType : "text",
        mediaData: mediaData,
      });

      if (response.data.post) {
        onPostCreated(response.data.post);
        setContent("");
        setMediaData(null);
        setMediaType("text");
        setPreview(null);
      }
    } catch (err) {
      const message =
        err.response?.data?.message ||
        "Failed to create post";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="create-post">
      <div className="create-post__header">
        <div className="create-post__avatar">
          {currentUserId.substring(0, 2).toUpperCase()}
        </div>
        <form className="create-post__form" onSubmit={handleSubmit}>
          <div className="create-post__input-group">
            <textarea
              className="create-post__textarea"
              placeholder="What&apos;s on your mind? Share your internship experience..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              disabled={loading}
              rows={3}
            />
          </div>

          {preview && (
            <div className="create-post__preview">
              {mediaType === "photo" ? (
                <img src={preview} alt="preview" />
              ) : (
                <video src={preview} controls />
              )}
              <button
                type="button"
                className="create-post__remove-media"
                onClick={() => {
                  setPreview(null);
                  setMediaData(null);
                  setMediaType("text");
                }}
              >
                Remove
              </button>
            </div>
          )}

          {error && <div className="error-message">{error}</div>}

          <div className="create-post__actions">
            <div className="create-post__media-buttons">
              <label className="create-post__media-btn">
                <span>📸 Photo</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleMediaChange}
                  disabled={loading}
                  hidden
                />
              </label>
              <label className="create-post__media-btn">
                <span>🎥 Video</span>
                <input
                  type="file"
                  accept="video/*"
                  onChange={handleMediaChange}
                  disabled={loading}
                  hidden
                />
              </label>
            </div>

            <button
              type="submit"
              className="create-post__submit"
              disabled={loading || (!content.trim() && !mediaData)}
            >
              {loading ? "Posting..." : "Post"}
            </button>
          </div>
        </form>
      </div>

      <div className="create-post__info">
        <p>Friends: {friendCount}</p>
      </div>
    </div>
  );
};

export default CreatePost;
