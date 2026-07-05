const express = require("express");
const router = express.Router();
const Post = require("../Model/Post");
const Friend = require("../Model/Friend");
const { canUserPost } = require("../utils/postingLimits");

// 1. Create a new post (with friend count validation)
router.post("/posts/create", async (req, res) => {
  try {
    const { userId, content, mediaType, mediaData } = req.body;

    if (!userId) {
      return res.status(400).json({ message: "User ID is required" });
    }

    // Check posting limit
    const postingCheck = await canUserPost(userId, Friend, Post);

    if (!postingCheck.canPost) {
      return res.status(403).json({
        message: postingCheck.reason,
        limit: postingCheck.limit,
        usedToday: postingCheck.usedToday,
      });
    }

    const post = new Post({
      userId,
      content: content || "",
      mediaType: mediaType || "text",
      mediaData: mediaData || null,
      likes: [],
      comments: [],
      sharedWith: [],
    });

    await post.save();

    res.status(201).json({
      message: "Post created successfully",
      post,
      remaining: postingCheck.remainingToday,
    });
  } catch (error) {
    console.error("Error creating post:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// 2. Get all posts with pagination
router.get("/posts", async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const skip = (page - 1) * limit;

    const posts = await Post.find()
      .populate("userId", "name email")
      .populate("likes", "name email")
      .populate("comments.userId", "name email")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Post.countDocuments();

    res.json({
      message: "Posts retrieved successfully",
      posts,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Error fetching posts:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// 3. Get posts by user
router.get("/posts/user/:userId", async (req, res) => {
  try {
    const { userId } = req.params;
    const { page = 1, limit = 10 } = req.query;
    const skip = (page - 1) * limit;

    const posts = await Post.find({ userId })
      .populate("userId", "name email")
      .populate("likes", "name email")
      .populate("comments.userId", "name email")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Post.countDocuments({ userId });

    res.json({
      message: "User posts retrieved successfully",
      posts,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Error fetching user posts:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// 4. Like a post
router.post("/posts/:postId/like", async (req, res) => {
  try {
    const { postId } = req.params;
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({ message: "User ID is required" });
    }

    const post = await Post.findById(postId);

    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    // Check if already liked
    if (post.likes.includes(userId)) {
      // Unlike
      post.likes = post.likes.filter(
        (id) => id.toString() !== userId.toString()
      );
    } else {
      // Like
      post.likes.push(userId);
    }

    await post.save();

    res.json({
      message: post.likes.includes(userId) ? "Post liked" : "Post unliked",
      likesCount: post.likes.length,
    });
  } catch (error) {
    console.error("Error liking post:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// 5. Add comment to post
router.post("/posts/:postId/comment", async (req, res) => {
  try {
    const { postId } = req.params;
    const { userId, text } = req.body;

    if (!userId || !text) {
      return res.status(400).json({
        message: "User ID and comment text are required",
      });
    }

    const post = await Post.findById(postId);

    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    const comment = {
      userId,
      text,
      createdAt: new Date(),
    };

    post.comments.push(comment);
    await post.save();

    res.status(201).json({
      message: "Comment added successfully",
      comment,
      totalComments: post.comments.length,
    });
  } catch (error) {
    console.error("Error adding comment:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// 6. Get comments for a post
router.get("/posts/:postId/comments", async (req, res) => {
  try {
    const { postId } = req.params;

    const post = await Post.findById(postId).populate(
      "comments.userId",
      "name email"
    );

    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    res.json({
      message: "Comments retrieved successfully",
      postId,
      comments: post.comments,
      totalComments: post.comments.length,
    });
  } catch (error) {
    console.error("Error fetching comments:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// 7. Delete a post (only by owner)
router.delete("/posts/:postId", async (req, res) => {
  try {
    const { postId } = req.params;
    const { userId } = req.body;

    const post = await Post.findById(postId);

    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    if (post.userId.toString() !== userId.toString()) {
      return res.status(403).json({
        message: "You are not authorized to delete this post",
      });
    }

    await Post.findByIdAndDelete(postId);

    res.json({
      message: "Post deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting post:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// 8. Share post with users
router.post("/posts/:postId/share", async (req, res) => {
  try {
    const { postId } = req.params;
    const { userIds } = req.body;

    if (!Array.isArray(userIds) || userIds.length === 0) {
      return res.status(400).json({
        message: "User IDs array is required",
      });
    }

    const post = await Post.findById(postId);

    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    // Add users to sharedWith if not already there
    userIds.forEach((userId) => {
      if (!post.sharedWith.includes(userId)) {
        post.sharedWith.push(userId);
      }
    });

    await post.save();

    res.json({
      message: "Post shared successfully",
      sharedWith: post.sharedWith,
    });
  } catch (error) {
    console.error("Error sharing post:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// 9. Add friend
router.post("/friends/add", async (req, res) => {
  try {
    const { userId, friendId } = req.body;

    if (!userId || !friendId) {
      return res.status(400).json({
        message: "User ID and Friend ID are required",
      });
    }

    if (userId === friendId) {
      return res.status(400).json({
        message: "Cannot add yourself as a friend",
      });
    }

    // Check if already friends
    const existingFriend = await Friend.findOne({
      $or: [
        { userId, friendId },
        { userId: friendId, friendId: userId },
      ],
    });

    if (existingFriend) {
      if (existingFriend.status === "accepted") {
        return res.status(400).json({
          message: "Already friends",
        });
      }
    }

    const friend = new Friend({
      userId,
      friendId,
      status: "pending",
    });

    await friend.save();

    res.status(201).json({
      message: "Friend request sent",
      friend,
    });
  } catch (error) {
    console.error("Error adding friend:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// 10. Accept friend request
router.post("/friends/accept", async (req, res) => {
  try {
    const { friendRequestId } = req.body;

    if (!friendRequestId) {
      return res.status(400).json({
        message: "Friend request ID is required",
      });
    }

    const friendRequest = await Friend.findById(friendRequestId);

    if (!friendRequest) {
      return res.status(404).json({
        message: "Friend request not found",
      });
    }

    friendRequest.status = "accepted";
    friendRequest.acceptedAt = new Date();

    await friendRequest.save();

    res.json({
      message: "Friend request accepted",
      friend: friendRequest,
    });
  } catch (error) {
    console.error("Error accepting friend request:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// 11. Get friend count for user
router.get("/friends/count/:userId", async (req, res) => {
  try {
    const { userId } = req.params;

    const friendCount = await Friend.countDocuments({
      $or: [
        { userId, status: "accepted" },
        { friendId: userId, status: "accepted" },
      ],
    });

    res.json({
      userId,
      friendCount,
    });
  } catch (error) {
    console.error("Error fetching friend count:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

module.exports = router;
