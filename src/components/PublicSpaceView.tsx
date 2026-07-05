import React, { useState, useEffect } from 'react';
import { Post, User } from '../types';

interface PublicSpaceViewProps {
  user: User | null;
  posts: Post[];
  onCreatePost: (content: string, mediaUrl?: string, mediaType?: 'image' | 'video') => void;
  onLikePost: (postId: string) => void;
  onCommentPost: (postId: string, commentContent: string) => void;
  friendsCount: number;
  t: (key: string) => string;
  onAddFriend?: (amount?: number) => void;
}

export default function PublicSpaceView({
  user,
  posts,
  onCreatePost,
  onLikePost,
  onCommentPost,
  friendsCount,
  t,
  onAddFriend
}: PublicSpaceViewProps) {
  const [content, setContent] = useState('');
  const [mediaUrl, setMediaUrl] = useState('');
  const [mediaType, setMediaType] = useState<'image' | 'video'>('image');
  const [dragOver, setDragOver] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [activeComments, setActiveComments] = useState<Record<string, string>>({});
  const [successToast, setSuccessToast] = useState<string | null>(null);

  // Suggested peers state
  const [autoAddEnabled, setAutoAddEnabled] = useState(false);
  const [suggestedPeers, setSuggestedPeers] = useState([
    { id: 'peer-1', name: 'Rohan Sharma', role: 'IIT Bombay • CS Student', avatar: '👨‍🎓', connected: false },
    { id: 'peer-2', name: 'Priya Patel', role: 'NID Ahmedabad • Designer', avatar: '👩‍🎨', connected: false },
    { id: 'peer-3', name: 'Sneha Reddy', role: 'IIM Bangalore • MBA Intern', avatar: '👩‍💼', connected: false },
    { id: 'peer-4', name: 'Vikram Malhotra', role: 'BITS Pilani • Data Science', avatar: '👨‍💻', connected: false },
    { id: 'peer-5', name: 'Anjali Mehta', role: 'SRM Chennai • Marketing Major', avatar: '👩‍🎓', connected: false },
    { id: 'peer-6', name: 'Siddharth Sen', role: 'Delhi University • Commerce Student', avatar: '👨‍💼', connected: false },
  ]);

  // Handle automatic adding of friends over time if enabled
  useEffect(() => {
    if (!autoAddEnabled) return;

    const interval = setInterval(() => {
      const unconnectedIndex = suggestedPeers.findIndex(p => !p.connected);
      if (unconnectedIndex !== -1) {
        const peer = suggestedPeers[unconnectedIndex];
        setSuggestedPeers(prev => 
          prev.map((p, idx) => idx === unconnectedIndex ? { ...p, connected: true } : p)
        );
        if (onAddFriend) {
          onAddFriend(1);
        }
        setSuccessToast(`Automatically added friend: ${peer.name}! (+1 connection)`);
        setTimeout(() => setSuccessToast(null), 3500);
      } else {
        setAutoAddEnabled(false);
        setSuccessToast('All suggested peers are now successfully connected!');
        setTimeout(() => setSuccessToast(null), 3500);
      }
    }, 6000); // Add a friend every 6 seconds when toggled on

    return () => clearInterval(interval);
  }, [autoAddEnabled, suggestedPeers, onAddFriend]);

  const handleConnectPeer = (id: string, name: string) => {
    setSuggestedPeers(prev => 
      prev.map(p => p.id === id ? { ...p, connected: true } : p)
    );
    if (onAddFriend) {
      onAddFriend(1);
    }
    setSuccessToast(`Connected with ${name}! (+1 Connection added)`);
    setTimeout(() => setSuccessToast(null), 3000);
  };

  const handleAutoAddAll = () => {
    const unconnectedCount = suggestedPeers.filter(p => !p.connected).length;
    if (unconnectedCount === 0) {
      setSuccessToast('All suggested peers are already in your connections list!');
      setTimeout(() => setSuccessToast(null), 3000);
      return;
    }

    setSuggestedPeers(prev => prev.map(p => ({ ...p, connected: true })));
    if (onAddFriend) {
      onAddFriend(unconnectedCount);
    }
    setSuccessToast(`Auto-added ${unconnectedCount} connections successfully! Your posting quota is updated.`);
    setTimeout(() => setSuccessToast(null), 4000);
  };

  // Intercept like action to automatically add author as a friend
  const handleLikeAndAutoConnect = (post: Post) => {
    onLikePost(post.id);
    if (user && !post.likes.includes(user.email) && post.authorEmail !== user.email) {
      if (onAddFriend) {
        onAddFriend(1);
        setSuccessToast(`Connected with ${post.authorName} automatically by liking their post! (+1 connection)`);
        setTimeout(() => setSuccessToast(null), 3500);
      }
    }
  };

  // Intercept comment action to automatically add author as a friend
  const handleCommentAndAutoConnect = (post: Post) => {
    const text = activeComments[post.id];
    if (!text || !text.trim()) return;

    if (!user) {
      alert(t('Sign in to leave comments.'));
      return;
    }

    onCommentPost(post.id, text);
    setActiveComments((prev) => ({ ...prev, [post.id]: '' }));

    if (post.authorEmail !== user.email) {
      if (onAddFriend) {
        onAddFriend(1);
        setSuccessToast(`${t('Connected with')} ${post.authorName} ${t('automatically by replying to their post! (+1 connection)')}`);
        setTimeout(() => setSuccessToast(null), 3500);
      }
    }
  };

  // Calculate posting limits based on friend count:
  // - 0 friends: cannot post
  // - 1 friend: 1 post per day
  // - 2 friends: 2 posts per day
  // - > 10 friends: unlimited posts
  // - Else: friendsCount posts per day
  let dailyLimit = 0;
  if (friendsCount === 1) dailyLimit = 1;
  else if (friendsCount === 2) dailyLimit = 2;
  else if (friendsCount > 10) dailyLimit = Infinity;
  else if (friendsCount > 0) dailyLimit = friendsCount;

  // Count user's posts created today
  const userPostsCreatedToday = posts.filter(
    (post) => post.authorEmail === user?.email
  ).length;

  const remainingPosts = dailyLimit === Infinity ? Infinity : Math.max(0, dailyLimit - userPostsCreatedToday);

  const handlePostSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!user) {
      setErrorMsg(t('Please sign in first to publish posts.'));
      return;
    }

    if (!content.trim()) {
      setErrorMsg(t('Please enter some text description for your post.'));
      return;
    }

    // Check constraints
    if (friendsCount === 0) {
      setErrorMsg(t('no_friends_post_warning'));
      return;
    }

    if (remainingPosts <= 0 && dailyLimit !== Infinity) {
      setErrorMsg(`${t('Posting limit exceeded: Your limit is')} ${dailyLimit} ${t('post(s) per day with')} ${friendsCount} ${t('connection(s). Add more connections to upgrade your quota!')}`);
      return;
    }

    onCreatePost(content, mediaUrl || undefined, mediaUrl ? mediaType : undefined);
    setContent('');
    setMediaUrl('');
    setSuccessToast(t('Your post has been successfully shared!'));
    setTimeout(() => setSuccessToast(null), 3000);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = () => {
    setDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      const isVideo = file.type.startsWith('video/');
      setMediaType(isVideo ? 'video' : 'image');

      const reader = new FileReader();
      reader.onload = (uploadEvent) => {
        if (uploadEvent.target?.result) {
          setMediaUrl(uploadEvent.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const isVideo = file.type.startsWith('video/');
      setMediaType(isVideo ? 'video' : 'image');

      const reader = new FileReader();
      reader.onload = (uploadEvent) => {
        if (uploadEvent.target?.result) {
          setMediaUrl(uploadEvent.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleShareClipboard = (post: Post) => {
    navigator.clipboard.writeText(`${window.location.origin}/post/${post.id}`);
    setSuccessToast(`Copied post share link to clipboard!`);
    setTimeout(() => setSuccessToast(null), 3000);
  };

  const submitComment = (postId: string) => {
    const text = activeComments[postId];
    if (!text || !text.trim()) return;

    if (!user) {
      alert('Sign in to leave comments.');
      return;
    }

    onCommentPost(postId, text);
    setActiveComments((prev) => ({ ...prev, [postId]: '' }));
  };

  return (
    <div id="public-space-section" className="grid grid-cols-12 gap-8">
      {/* Toast */}
      {successToast && (
        <div className="fixed bottom-4 right-4 bg-slate-900 text-white border border-slate-700 p-3 rounded-lg text-xs font-bold shadow-xl z-50 flex items-center gap-2">
          <span>🔔</span>
          <span>{successToast}</span>
        </div>
      )}

      {/* Post Publisher */}
      <div className="col-span-12 lg:col-span-4 space-y-6">
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 sticky top-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-bold text-slate-900 text-sm">{t('Create Public Post')}</h3>
            <span className="text-[10px] font-bold text-slate-400 bg-slate-50 px-2 py-0.5 rounded border border-slate-200 uppercase tracking-tight">
              {t('Connection limit')}
            </span>
          </div>

          {/* Guidelines on Friends Posting Limits */}
          <div className="bg-blue-50/50 p-3.5 rounded-xl border border-blue-100 text-[11px] text-blue-800 mb-4 space-y-1">
            <p className="font-bold">📝 {t('Posting Limits Guide')}:</p>
            <ul className="list-disc pl-4 space-y-0.5 font-medium">
              <li>{t('0 Friends: Cannot post')}</li>
              <li>{t('1 Friend: 1 post/day')}</li>
              <li>{t('2 Friends: 2 posts/day')}</li>
              <li>{t('&gt; 10 Friends: Unlimited posts')}</li>
            </ul>
            <div className="border-t border-blue-200/50 pt-2 mt-2 font-bold flex justify-between">
              <span>{t('Your connections')}:</span>
              <span className="text-blue-600 font-black">{friendsCount} {t('Friends')}</span>
            </div>
            <div className="flex justify-between font-bold text-[10px] uppercase text-slate-500 pt-1">
              <span>{t("Today's Limit")}:</span>
              <span>{dailyLimit === Infinity ? t('Unlimited') : `${dailyLimit} ${t('Posts')}`}</span>
            </div>
            <div className="flex justify-between font-bold text-[10px] uppercase text-slate-500">
              <span>{t('Remaining')}:</span>
              <span className={remainingPosts === 0 ? 'text-rose-600 font-extrabold' : 'text-emerald-600 font-extrabold'}>
                {remainingPosts === Infinity ? t('Unlimited') : `${remainingPosts} ${t('posts left')}`}
              </span>
            </div>
          </div>

          {errorMsg && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-lg text-xs font-semibold mb-4 flex items-center gap-2">
              <span>⚠️</span>
              <span>{t(errorMsg)}</span>
            </div>
          )}

          <form onSubmit={handlePostSubmit} className="space-y-4">
            <div>
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                rows={3}
                placeholder={t("Share experiences, study blogs, or internship achievements with other users...")}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium focus:ring-2 focus:ring-blue-500/20 outline-none resize-none"
              />
            </div>

            {/* Drag and drop zone for photo/video uploads */}
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => document.getElementById('media-upload-input')?.click()}
              className={`border-2 border-dashed rounded-lg p-4 text-center cursor-pointer transition-colors ${
                dragOver ? 'border-blue-500 bg-blue-50' : 'border-slate-200 hover:bg-slate-50'
              }`}
            >
              <input
                type="file"
                id="media-upload-input"
                className="hidden"
                accept="image/*,video/*"
                onChange={handleFileChange}
              />
              {mediaUrl ? (
                <div className="space-y-2 relative">
                  {mediaType === 'image' ? (
                    <img
                      src={mediaUrl}
                      alt="Upload Preview"
                      className="max-h-24 mx-auto rounded object-cover border border-slate-200"
                    />
                  ) : (
                    <video
                      src={mediaUrl}
                      className="max-h-24 mx-auto rounded object-cover border border-slate-200"
                      controls
                    />
                  )}
                  <p className="text-[10px] text-emerald-600 font-bold">✓ {t('Media Attached')} ({t(mediaType)})</p>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setMediaUrl('');
                    }}
                    className="absolute top-0 right-0 bg-red-500 text-white w-5 h-5 rounded-full text-xs flex items-center justify-center font-bold hover:bg-red-600 cursor-pointer"
                  >
                    ✕
                  </button>
                </div>
              ) : (
                <div className="space-y-1">
                  <span className="text-xl">📷</span>
                  <p className="text-[11px] font-bold text-slate-700">{t('Attach Photos & Videos')}</p>
                  <p className="text-[9px] text-slate-400">{t('Drag/Drop file or click to choose')}</p>
                </div>
              )}
            </div>

            {/* URL input field fallback */}
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-1">
                {t('Or enter Image/Video Link')}
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={mediaUrl && !mediaUrl.startsWith('data:') ? mediaUrl : ''}
                  onChange={(e) => {
                    setMediaUrl(e.target.value);
                    if (e.target.value.toLowerCase().includes('.mp4') || e.target.value.toLowerCase().includes('video')) {
                      setMediaType('video');
                    } else {
                      setMediaType('image');
                    }
                  }}
                  placeholder="https://..."
                  className="flex-1 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium focus:ring-2 focus:ring-blue-500/20 outline-none"
                />
                <select
                  value={mediaType}
                  onChange={(e) => setMediaType(e.target.value as any)}
                  className="bg-slate-50 border border-slate-200 rounded-lg text-[10px] font-bold outline-none cursor-pointer"
                >
                  <option value="image">{t('Img')}</option>
                  <option value="video">{t('Vid')}</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={friendsCount === 0 || (remainingPosts <= 0 && dailyLimit !== Infinity)}
              className={`w-full font-bold py-2 px-4 rounded-lg text-xs uppercase tracking-wider transition-colors shadow-sm cursor-pointer ${
                friendsCount === 0 || (remainingPosts <= 0 && dailyLimit !== Infinity)
                  ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                  : 'bg-blue-600 hover:bg-blue-700 text-white'
              }`}
            >
              {t('Publish Post')}
            </button>
          </form>
        </div>

        {/* Suggested Connections with Auto-Add Friends Option */}
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 space-y-4">
          <div className="flex justify-between items-center pb-2 border-b border-slate-100">
            <div>
              <h4 className="font-extrabold text-slate-900 text-sm">{t('Suggested Connections')}</h4>
              <p className="text-[10px] text-slate-400 font-medium">{t('Add peers to unlock post publishing')}</p>
            </div>
            <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded-full uppercase">
              {t('Students Online')}
            </span>
          </div>

          {/* Auto-Add Control Panel */}
          <div className="bg-slate-50 border border-slate-250 rounded-xl p-3.5 space-y-2.5">
            <div className="flex justify-between items-center">
              <span className="text-[11px] font-bold text-slate-700">⚡ {t('Auto-Add Peers Option')}:</span>
              <button
                onClick={handleAutoAddAll}
                className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-[10px] px-2.5 py-1 rounded shadow-xs uppercase tracking-wider cursor-pointer"
              >
                {t('Connect All')}
              </button>
            </div>
            
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={autoAddEnabled}
                onChange={(e) => setAutoAddEnabled(e.target.checked)}
                className="w-3.5 h-3.5 accent-blue-600 rounded border-slate-300 focus:ring-blue-500"
              />
              <span className="text-[10px] font-bold text-slate-600">
                {autoAddEnabled ? t('⏳ Auto-adding friends every 6s...') : t('Enable Auto-Add Friends (every 6s)')}
              </span>
            </label>
          </div>

          {/* List of Peers */}
          <div className="space-y-3">
            {suggestedPeers.map((peer) => (
              <div key={peer.id} className="flex items-center justify-between bg-slate-50/50 p-2.5 rounded-xl border border-slate-100 text-xs">
                <div className="flex items-center gap-2.5">
                  <span className="text-lg">{peer.avatar}</span>
                  <div>
                    <p className="font-bold text-slate-800 text-[11px]">{t(peer.name)}</p>
                    <p className="text-[9px] text-slate-400 font-semibold">{t(peer.role)}</p>
                  </div>
                </div>

                {peer.connected ? (
                  <span className="text-[9px] font-black text-emerald-600 bg-emerald-50 border border-emerald-100 px-2 py-1 rounded-full uppercase tracking-wider flex items-center gap-1">
                    ✓ {t('Friend')}
                  </span>
                ) : (
                  <button
                    onClick={() => handleConnectPeer(peer.id, peer.name)}
                    className="bg-slate-900 hover:bg-slate-800 text-white text-[9px] font-bold px-2.5 py-1 rounded shadow-xs uppercase tracking-wider cursor-pointer"
                  >
                    + {t('Connect')}
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Posts stream */}
      <div className="col-span-12 lg:col-span-8 space-y-6">
        <div className="flex justify-between items-center mb-1">
          <h2 className="text-lg font-bold text-slate-900">{t('Latest Feed Activities')}</h2>
          <span className="text-xs text-slate-500 font-medium">
            {posts.length} {t('shared events')}
          </span>
        </div>

        {posts.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center shadow-sm">
            <span className="text-4xl block mb-4">💬</span>
            <p className="text-slate-500 text-xs italic">{t('The public feed is empty. Be the first to start a conversation!')}</p>
          </div>
        ) : (
          <div className="space-y-6">
            {posts.map((post) => {
              const userLiked = user && post.likes.includes(user.email);
              return (
                <div key={post.id} className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden flex flex-col">
                  {/* Author Header */}
                  <div className="p-4 border-b border-slate-100 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center border border-slate-200 text-lg">
                        {post.authorAvatar || '👤'}
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-900">{post.authorName}</p>
                        <p className="text-[10px] text-slate-400">{post.authorEmail} • {new Date(post.createdAt).toLocaleDateString()}</p>
                      </div>
                    </div>
                  </div>

                  {/* Body Text */}
                  <div className="p-4 text-xs font-medium text-slate-700 leading-relaxed whitespace-pre-wrap">
                    {post.content}
                  </div>

                  {/* Attachment Media */}
                  {post.mediaUrl && (
                    <div className="border-t border-b border-slate-100 bg-slate-50 flex items-center justify-center">
                      {post.mediaType === 'video' ? (
                        <video
                          src={post.mediaUrl}
                          className="max-h-[360px] w-full object-contain"
                          controls
                        />
                      ) : (
                        <img
                          src={post.mediaUrl}
                          alt={t("Post Media")}
                          className="max-h-[360px] w-full object-contain"
                        />
                      )}
                    </div>
                  )}

                  {/* Controls Actions */}
                  <div className="px-4 py-3 border-b border-slate-100 flex items-center gap-6 text-xs font-bold text-slate-400">
                    <button
                      onClick={() => handleLikeAndAutoConnect(post)}
                      className={`flex items-center gap-1.5 transition-colors cursor-pointer ${
                        userLiked ? 'text-blue-600' : 'hover:text-blue-600'
                      }`}
                    >
                      <span>👍</span>
                      <span>{post.likes.length} {t('Likes')}</span>
                    </button>

                    <span className="flex items-center gap-1.5 cursor-pointer">
                      <span>💬</span>
                      <span>{post.comments.length} {t('Comments')}</span>
                    </span>

                    <button
                      onClick={() => handleShareClipboard(post)}
                      className="flex items-center gap-1.5 hover:text-blue-600 transition-colors cursor-pointer ml-auto"
                    >
                      <span>🔗</span>
                      <span>{t('Share')}</span>
                    </button>
                  </div>

                  {/* Comments Section */}
                  <div className="bg-slate-50/50 p-4 space-y-4">
                    {post.comments.length > 0 && (
                      <div className="space-y-3">
                        {post.comments.map((comment) => (
                          <div key={comment.id} className="bg-white border border-slate-100 p-3 rounded-xl flex gap-3 text-xs">
                            <div className="w-6 h-6 bg-slate-100 rounded-full flex items-center justify-center font-bold text-[10px]">
                              💬
                            </div>
                            <div className="flex-1">
                              <p className="font-bold text-slate-800 flex justify-between items-center text-[11px]">
                                <span>{comment.authorName}</span>
                                <span className="text-[9px] text-slate-400 font-normal">
                                  {new Date(comment.createdAt).toLocaleDateString()}
                                </span>
                              </p>
                              <p className="text-slate-600 mt-1">{comment.content}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* New Comment Field */}
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={activeComments[post.id] || ''}
                        onChange={(e) =>
                          setActiveComments((prev) => ({
                            ...prev,
                            [post.id]: e.target.value
                          }))
                        }
                        placeholder={t("Type a supportive comment...")}
                        className="flex-1 px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-medium focus:ring-2 focus:ring-blue-500/20 outline-none"
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleCommentAndAutoConnect(post);
                        }}
                      />
                      <button
                        onClick={() => handleCommentAndAutoConnect(post)}
                        className="bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs px-3 rounded-lg cursor-pointer"
                      >
                        {t('Send')}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
