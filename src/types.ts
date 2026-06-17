export interface UserShort {
  _id: string;
  username: string;
  displayName: string;
  profileImage: string;
}

export interface User {
  _id: string;
  username: string;
  displayName: string;
  email: string;
  profileImage: string;
  bio: string;
  followers: string[];
  following: string[];
  createdAt: string;
  updatedAt: string;
  postsCount?: number;
  followersList?: UserShort[];
  followingList?: UserShort[];
}

export interface Post {
  _id: string;
  author: UserShort;
  content: string;
  image?: string;
  likes: string[];
  commentsCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface Comment {
  _id: string;
  postId: string;
  userId: string;
  content: string;
  createdAt: string;
  user: UserShort;
}

export type Page = 'landing' | 'feed' | 'login' | 'signup' | 'profile' | 'post-details';

export interface RouteState {
  page: Page;
  params?: {
    id?: string; // target user ID for profile, or post ID for post-details
  };
}
