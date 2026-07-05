// Determine posting limit based on friend count
function getPostingLimit(friendCount) {
  if (friendCount === 0) {
    return 0; // Cannot post
  }
  if (friendCount === 1) {
    return 1; // 1 post per day
  }
  if (friendCount === 2) {
    return 2; // 2 posts per day
  }
  if (friendCount >= 10) {
    return -1; // Unlimited posts (represented as -1)
  }
  // For 3-9 friends, use a linear progression
  return Math.floor(friendCount / 2);
}

// Check if user can post today
async function canUserPost(userId, Friend, Post) {
  try {
    // Count accepted friends
    const friendCount = await Friend.countDocuments({
      $or: [
        { userId: userId, status: "accepted" },
        { friendId: userId, status: "accepted" },
      ],
    });

    const limit = getPostingLimit(friendCount);

    if (limit === 0) {
      return { canPost: false, reason: "You need at least 1 friend to post" };
    }

    if (limit === -1) {
      return { canPost: true, limit: "unlimited" };
    }

    // Count posts created today
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const postsToday = await Post.countDocuments({
      userId: userId,
      createdAt: { $gte: today, $lt: tomorrow },
    });

    if (postsToday >= limit) {
      return {
        canPost: false,
        reason: `You have reached your daily posting limit of ${limit}`,
        limit,
        usedToday: postsToday,
      };
    }

    return {
      canPost: true,
      limit,
      usedToday: postsToday,
      remainingToday: limit - postsToday,
    };
  } catch (error) {
    console.error("Error checking posting limit:", error);
    throw error;
  }
}

module.exports = { getPostingLimit, canUserPost };
