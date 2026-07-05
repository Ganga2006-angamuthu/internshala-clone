import React, { useState } from "react";
import axios from "axios";
import "./PostCard.css";
import CommentSection from "./CommentSection";

const PostCard = ({ post, currentUserId, onDeleted, onLiked }) => {
  const [likes, setLikes] = useState(post.likes?.length || 0);
  const [isLiked, setIsLiked] = useState(
    post.likes?.some((like) => like === currentUserId)
  );
  const [showComments, setShowComments] = useState(false);
  const [commentsCount, setCommentsCount] = useState(
    post.comments?.length || 0
  );
  const [loading, setLoading] = useState(false);

  const API_BASE = process.env.REACT_APP_API_URL || "http://localhost:5000/api";

  const handleLike = async () => {
    try {
      setLoading(true);
      const response = await axios.post(
        `${API_BASE}/social/posts/${post._id}/like`,
        { userId: currentUserId }
      );

      const newLikeCount = response.data.likesCount;
      setLikes(newLikeCount);
      setIsLiked(!isLiked);
      onLiked(post._id, newLikeCount);
    } catch (err) {
      console.error("Error liking post:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to delete this post?")) return;

    try {
      await axios.delete(`${API_BASE}/social/posts/${post._id}`, {
        data: { userId: currentUserId },
      });
      onDeleted(post._id);
    } catch (err) {
      console.error("Error deleting post:", err);
    }
  };

  const handleCommentAdded = () => {
    setCommentsCount((prev) => prev + 1);
  };

  const isOwner = post.userId === currentUserId;

  return (
    <div className="post-card">
      <div className="post-card__header">
        <div className="post-card__user-info">
          <div className="post-card__avatar">
            {post.userId?.substring(0, 2).toUpperCase() || "U"}
          </div>
          <div>
            <p className="post-card__username">{post.userId?.name || "User"}</p>
            <p className="post-card__date">
              {new Date(post.createdAt).toLocaleDateString()}
            </p>
          </div>
        </div>

        {isOwner && (
          <button
            className="post-card__delete"
            onClick={handleDelete}
            title="Delete post"
          >
            ✕
          </button>
        )}
      </div>

      <div className="post-card__content">
        <p>{post.content}</p>
      </div>

      {post.mediaData && (
        <div className="post-card__media">
          {post.mediaType === "photo" ? (
            <img src={post.mediaData} alt="post media" />
          ) : post.mediaType === "video" ? (
            <video controls>
              <source src={post.mediaData} type="video/mp4" />
              Your browser does not support the video tag.
            </video>
          ) : null}
        </div>
      )}

      <div className="post-card__stats">
        <span>{likes} likes</span>
        <span>{commentsCount} comments</span>
      </div>

      <div className="post-card__actions">
        <button
          className={`post-card__action ${isLiked ? "liked" : ""}`}
          onClick={handleLike}
          disabled={loading}
        >
          {isLiked ? "❤️" : "🤍"} Like
        </button>
        <button
          className="post-card__action"
          onClick={() => setShowComments(!showComments)}
        >
          💬 Comment
        </button>
      </div>

      {showComments && (
        <CommentSection
          postId={post._id}
          currentUserId={currentUserId}
          onCommentAdded={handleCommentAdded}
        />
      )}
    </div>
  );
};

export default PostCard;
