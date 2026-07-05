import React, { useState, useEffect } from "react";
import axios from "axios";
import "./CommentSection.css";

const CommentSection = ({ postId, currentUserId, onCommentAdded }) => {
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const API_BASE = process.env.REACT_APP_API_URL || "http://localhost:5000/api";

  useEffect(() => {
    fetchComments();
  }, [postId]);

  const fetchComments = async () => {
    try {
      setLoading(true);
      const response = await axios.get(
        `${API_BASE}/social/posts/${postId}/comments`
      );
      setComments(response.data.comments);
    } catch (err) {
      console.error("Error fetching comments:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitComment = async (e) => {
    e.preventDefault();

    if (!commentText.trim()) return;

    try {
      setSubmitting(true);
      const response = await axios.post(
        `${API_BASE}/social/posts/${postId}/comment`,
        {
          userId: currentUserId,
          text: commentText,
        }
      );

      setComments([...comments, response.data.comment]);
      setCommentText("");
      onCommentAdded();
    } catch (err) {
      console.error("Error adding comment:", err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="comment-section">
      <div className="comment-section__form">
        <form onSubmit={handleSubmitComment}>
          <div className="comment-section__input-group">
            <input
              type="text"
              placeholder="Write a comment..."
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              disabled={submitting}
              className="comment-section__input"
            />
            <button
              type="submit"
              className="comment-section__submit"
              disabled={!commentText.trim() || submitting}
            >
              Post
            </button>
          </div>
        </form>
      </div>

      <div className="comment-section__list">
        {loading ? (
          <p>Loading comments...</p>
        ) : comments.length === 0 ? (
          <p>No comments yet. Be the first to comment!</p>
        ) : (
          comments.map((comment, index) => (
            <div key={index} className="comment">
              <div className="comment__avatar">
                {comment.userId?.substring?.(0, 2).toUpperCase() || "C"}
              </div>
              <div className="comment__content">
                <p className="comment__username">
                  {comment.userId?.name || "User"}
                </p>
                <p className="comment__text">{comment.text}</p>
                <p className="comment__date">
                  {new Date(comment.createdAt).toLocaleDateString()}
                </p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default CommentSection;
