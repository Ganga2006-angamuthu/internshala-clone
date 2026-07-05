export interface CommentModel {
  id: string;
  authorName: string;
  authorEmail: string;
  content: string;
  createdAt: string;
}

export interface PostModel {
  id: string;
  authorEmail: string;
  authorName: string;
  authorAvatar: string;
  content: string;
  mediaUrl?: string;
  mediaType?: 'image' | 'video';
  likes: string[]; // List of user emails who liked the post
  comments: CommentModel[];
  createdAt: string;
}
