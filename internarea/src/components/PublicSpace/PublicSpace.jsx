import React, { useState, useEffect } from "react";
import axios from "axios";
import "./PublicSpace.css";
import PostCard from "./PostCard";
import CreatePost from "./CreatePost";
import FriendsPanel from "./FriendsPanel";

const PublicSpace = ({ currentUserId, userEmail }) => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [hasMorePosts, setHasMorePosts] = useState(true);
  const [friendCount, setFriendCount] = useState(0);
  const [canPost, setCanPost] = useState(true);

  const API_BASE = process.env.REACT_APP_API_URL || "http://localhost:5000/api";

  // Fetch posts
  const fetchPosts = async (pageNum = 1) => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_BASE}/social/posts`, {
        params: { page: pageNum, limit: 10 },
      });

      if (pageNum === 1) {
        setPosts(response.data.posts);
      } else {
        setPosts((prev) => [...prev, ...response.data.posts]);
      }

      const { pagination } = response.data;
      setHasMorePosts(pageNum < pagination.pages);
    } catch (err) {
      console.error("Error fetching posts:", err);
      setError("Failed to load posts");
    } finally {
      setLoading(false);
    }
  };

  // Check friend count and posting limits
  const checkPostingLimits = async () => {
    try {
      const response = await axios.get(`${API_BASE}/social/friends/count/${currentUserId}`);
      setFriendCount(response.data.friendCount);

      if (response.data.friendCount === 0) {
        setCanPost(false);
      } else {
        setCanPost(true);
      }
    } catch (err) {
      console.error("Error checking posting limits:", err);
    }
  };

  useEffect(() => {
    fetchPosts(1);
    checkPostingLimits();
  }, [currentUserId]);

  const handlePostCreated = (newPost) => {
    setPosts([newPost, ...posts]);
  };

  const handleLoadMore = () => {
    setPage((prev) => {
      const nextPage = prev + 1;
      fetchPosts(nextPage);
      return nextPage;
    });
  };

  const handlePostDeleted = (postId) => {
    setPosts(posts.filter((p) => p._id !== postId));
  };

  const handlePostLiked = (postId, newLikesCount) => {
    setPosts(
      posts.map((p) =>
        p._id === postId ? { ...p, likesCount: newLikesCount } : p
      )
    );
  };

  return (
    <div className="public-space">
      <div className="public-space__container">
        <div className="public-space__main">
          <div className="public-space__header">
            <h1>Public Space</h1>
            <p className="public-space__subtitle">
              Connect, share, and engage with the internship community
            </p>
          </div>

          {!canPost && (
            <div className="public-space__notice">
              <p>
                You need at least 1 friend to start posting. Send friend requests to get started!
              </p>
            </div>
          )}

          {canPost && (
            <CreatePost
              currentUserId={currentUserId}
              userEmail={userEmail}
              onPostCreated={handlePostCreated}
              friendCount={friendCount}
            />
          )}

          <div className="posts-feed">
            {loading && posts.length === 0 ? (
              <div className="loading">Loading posts...</div>
            ) : error ? (
              <div className="error">{error}</div>
            ) : posts.length === 0 ? (
              <div className="empty-state">
                <p>No posts yet. Be the first to share something!</p>
              </div>
            ) : (
              <>
                {posts.map((post) => (
                  <PostCard
                    key={post._id}
                    post={post}
                    currentUserId={currentUserId}
                    onDeleted={handlePostDeleted}
                    onLiked={handlePostLiked}
                  />
                ))}
                {hasMorePosts && (
                  <button
                    className="load-more-btn"
                    onClick={handleLoadMore}
                    disabled={loading}
                  >
                    {loading ? "Loading..." : "Load More Posts"}
                  </button>
                )}
              </>
            )}
          </div>
        </div>

        <aside className="public-space__sidebar">
          <FriendsPanel currentUserId={currentUserId} />
        </aside>
      </div>
    </div>
  );
};

export default PublicSpace;
