import React, { useState, useEffect } from "react";
import axios from "axios";
import "./FriendsPanel.css";

const FriendsPanel = ({ currentUserId }) => {
  const [friends, setFriends] = useState([]);
  const [loading, setLoading] = useState(true);
  const [friendRequests, setFriendRequests] = useState([]);

  const API_BASE = process.env.REACT_APP_API_URL || "http://localhost:5000/api";

  useEffect(() => {
    fetchFriendCount();
  }, [currentUserId]);

  const fetchFriendCount = async () => {
    try {
      setLoading(true);
      const response = await axios.get(
        `${API_BASE}/social/friends/count/${currentUserId}`
      );
      setFriends(new Array(response.data.friendCount).fill(null));
    } catch (err) {
      console.error("Error fetching friends:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddFriend = async (friendEmail) => {
    // In a real app, you&apos;d resolve email to userId first
    try {
      const response = await axios.post(`${API_BASE}/social/friends/add`, {
        userId: currentUserId,
        friendId: friendEmail,
      });

      if (response.data.friend) {
        setFriendRequests([...friendRequests, response.data.friend]);
      }
    } catch (err) {
      console.error("Error adding friend:", err);
    }
  };

  return (
    <div className="friends-panel">
      <h3 className="friends-panel__title">Friends Network</h3>

      {loading ? (
        <p>Loading...</p>
      ) : (
        <>
          <div className="friends-panel__count">
            <p className="friends-panel__stat">
              You have <strong>{friends.length}</strong> friends
            </p>
            <p className="friends-panel__hint">
              Your posting limit is based on friends count
            </p>
          </div>

          <div className="friends-panel__levels">
            <div className="level">
              <span className="level__icon">0️⃣</span>
              <div>
                <p className="level__title">No Friends</p>
                <p className="level__limit">Cannot post</p>
              </div>
            </div>

            <div className="level">
              <span className="level__icon">1️⃣</span>
              <div>
                <p className="level__title">1 Friend</p>
                <p className="level__limit">1 post/day</p>
              </div>
            </div>

            <div className="level">
              <span className="level__icon">2️⃣</span>
              <div>
                <p className="level__title">2 Friends</p>
                <p className="level__limit">2 posts/day</p>
              </div>
            </div>

            <div className="level">
              <span className="level__icon">⭐</span>
              <div>
                <p className="level__title">10+ Friends</p>
                <p className="level__limit">Unlimited posts</p>
              </div>
            </div>
          </div>

          <div className="friends-panel__cta">
            <p>Add more friends to unlock higher posting limits!</p>
          </div>
        </>
      )}
    </div>
  );
};

export default FriendsPanel;
