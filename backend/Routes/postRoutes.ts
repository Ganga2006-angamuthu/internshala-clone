import { Router } from "express";
import { postStore, userStore } from "../db";

const router = Router();

// Retrieve all posts
router.get("/", (req, res) => {
  const posts = Array.from(postStore.values()).sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
  return res.json({ success: true, posts });
});

// Create a new post
router.post("/", (req, res) => {
  const { email, content, mediaUrl, mediaType } = req.body;
  if (!email || !content) {
    return res.status(400).json({ success: false, error: "Email and content are required." });
  }

  const user = userStore.get(email.toLowerCase());
  const authorName = user ? user.fullName : "Anonymous Intern";
  const authorAvatar = user ? "👨‍💻" : "👤";

  const newPostId = `post_${Date.now()}`;
  const newPost = {
    id: newPostId,
    authorEmail: email.toLowerCase(),
    authorName,
    authorAvatar,
    content,
    mediaUrl,
    mediaType,
    likes: [],
    comments: [],
    createdAt: new Date().toISOString()
  };

  postStore.set(newPostId, newPost);
  return res.json({ success: true, post: newPost });
});

// Like/Unlike a post
router.post("/:id/like", (req, res) => {
  const { email } = req.body;
  const { id } = req.params;

  if (!email) {
    return res.status(400).json({ success: false, error: "Email is required to like a post." });
  }

  const post = postStore.get(id);
  if (!post) {
    return res.status(404).json({ success: false, error: "Post not found." });
  }

  const alreadyLiked = post.likes.includes(email.toLowerCase());
  if (alreadyLiked) {
    // Unlike
    post.likes = post.likes.filter((e) => e !== email.toLowerCase());
  } else {
    // Like
    post.likes.push(email.toLowerCase());
  }

  postStore.set(id, post);
  return res.json({ success: true, likes: post.likes });
});

// Add comment to a post
router.post("/:id/comment", (req, res) => {
  const { email, content } = req.body;
  const { id } = req.params;

  if (!email || !content) {
    return res.status(400).json({ success: false, error: "Email and comment content are required." });
  }

  const post = postStore.get(id);
  if (!post) {
    return res.status(404).json({ success: false, error: "Post not found." });
  }

  const user = userStore.get(email.toLowerCase());
  const authorName = user ? user.fullName : "Anonymous Intern";

  const commentId = `comment_${Date.now()}`;
  const newComment = {
    id: commentId,
    authorName,
    authorEmail: email.toLowerCase(),
    content,
    createdAt: new Date().toISOString()
  };

  post.comments.push(newComment);
  postStore.set(id, post);

  return res.json({ success: true, comments: post.comments });
});

export default router;
