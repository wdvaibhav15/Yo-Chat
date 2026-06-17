import fs from 'fs';
import path from 'path';

// Define the directory for JSON database files
const DATA_DIR = path.join(process.cwd(), '.data');
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Define the directory for image uploads
export const UPLOADS_DIR = path.join(process.cwd(), 'uploads');
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

export interface User {
  _id: string;
  username: string;
  displayName: string;
  email: string;
  password?: string;
  profileImage: string;
  bio: string;
  followers: string[]; // user ID strings
  following: string[]; // user ID strings
  createdAt: string;
  updatedAt: string;
}

export interface Post {
  _id: string;
  author: string; // user ID
  content: string;
  image?: string;
  likes: string[]; // user ID strings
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
}

class Database {
  private usersFile = path.join(DATA_DIR, 'users.json');
  private postsFile = path.join(DATA_DIR, 'posts.json');
  private commentsFile = path.join(DATA_DIR, 'comments.json');

  private usersList: User[] = [];
  private postsList: Post[] = [];
  private commentsList: Comment[] = [];

  constructor() {
    this.loadData();
  }

  private loadData() {
    try {
      if (fs.existsSync(this.usersFile)) {
        this.usersList = JSON.parse(fs.readFileSync(this.usersFile, 'utf8'));
      }
      if (fs.existsSync(this.postsFile)) {
        this.postsList = JSON.parse(fs.readFileSync(this.postsFile, 'utf8'));
      }
      if (fs.existsSync(this.commentsFile)) {
        this.commentsList = JSON.parse(fs.readFileSync(this.commentsFile, 'utf8'));
      }
    } catch (e) {
      console.error('Error loading database, resetting to empty lists', e);
    }
  }

  private saveData() {
    try {
      fs.writeFileSync(this.usersFile, JSON.stringify(this.usersList, null, 2), 'utf8');
      fs.writeFileSync(this.postsFile, JSON.stringify(this.postsList, null, 2), 'utf8');
      fs.writeFileSync(this.commentsFile, JSON.stringify(this.commentsList, null, 2), 'utf8');
    } catch (e) {
      console.error('Error saving database files', e);
    }
  }

  // Generate unique IDs
  private generateId() {
    return Math.random().toString(36).substring(2, 11) + Date.now().toString(36);
  }

  // --- USERS ---
  public getUsers() {
    return this.usersList;
  }

  public findUserById(id: string): User | undefined {
    return this.usersList.find((u) => u._id === id);
  }

  public findUserByUsername(username: string): User | undefined {
    return this.usersList.find((u) => u.username.toLowerCase() === username.toLowerCase());
  }

  public findUserByEmail(email: string): User | undefined {
    return this.usersList.find((u) => u.email.toLowerCase() === email.toLowerCase());
  }

  public createUser(user: Omit<User, '_id' | 'followers' | 'following' | 'createdAt' | 'updatedAt'>): User {
    const newUser: User = {
      _id: this.generateId(),
      followers: [],
      following: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ...user,
    };
    this.usersList.push(newUser);
    this.saveData();
    return newUser;
  }

  public updateUser(id: string, updates: Partial<Omit<User, '_id' | 'createdAt' | 'updatedAt'>>): User | undefined {
    const idx = this.usersList.findIndex((u) => u._id === id);
    if (idx === -1) return undefined;

    const updatedUser = {
      ...this.usersList[idx],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    this.usersList[idx] = updatedUser;
    this.saveData();
    return updatedUser;
  }

  // --- POSTS ---
  public getPosts() {
    return this.postsList;
  }

  public findPostById(id: string): Post | undefined {
    return this.postsList.find((p) => p._id === id);
  }

  public createPost(post: Omit<Post, '_id' | 'likes' | 'commentsCount' | 'createdAt' | 'updatedAt'>): Post {
    const newPost: Post = {
      _id: this.generateId(),
      likes: [],
      commentsCount: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ...post,
    };
    this.postsList.push(newPost);
    this.saveData();
    return newPost;
  }

  public updatePost(id: string, content: string, image?: string): Post | undefined {
    const idx = this.postsList.findIndex((p) => p._id === id);
    if (idx === -1) return undefined;

    const updatedPost = {
      ...this.postsList[idx],
      content,
      image: image !== undefined ? image : this.postsList[idx].image,
      updatedAt: new Date().toISOString(),
    };
    this.postsList[idx] = updatedPost;
    this.saveData();
    return updatedPost;
  }

  public deletePost(id: string): boolean {
    const postIdx = this.postsList.findIndex((p) => p._id === id);
    if (postIdx === -1) return false;

    // Remove post
    this.postsList.splice(postIdx, 1);

    // Remove reviews/comments for this post
    this.commentsList = this.commentsList.filter((c) => c.postId !== id);

    this.saveData();
    return true;
  }

  public toggleLikePost(postId: string, userId: string): { likesCount: number; liked: boolean } | undefined {
    const post = this.findPostById(postId);
    if (!post) return undefined;

    const likeIdx = post.likes.indexOf(userId);
    let liked = false;
    if (likeIdx === -1) {
      post.likes.push(userId);
      liked = true;
    } else {
      post.likes.splice(likeIdx, 1);
      liked = false;
    }
    post.updatedAt = new Date().toISOString();
    this.saveData();
    return { likesCount: post.likes.length, liked };
  }

  // --- COMMENTS ---
  public getComments(postId: string) {
    return this.commentsList.filter((c) => c.postId === postId);
  }

  public findCommentById(id: string): Comment | undefined {
    return this.commentsList.find((c) => c._id === id);
  }

  public createComment(postId: string, userId: string, content: string): Comment | undefined {
    const post = this.findPostById(postId);
    if (!post) return undefined;

    const newComment: Comment = {
      _id: this.generateId(),
      postId,
      userId,
      content,
      createdAt: new Date().toISOString(),
    };

    this.commentsList.push(newComment);
    post.commentsCount = this.getComments(postId).length;
    this.saveData();
    return newComment;
  }

  public deleteComment(commentId: string): boolean {
    const idx = this.commentsList.findIndex((c) => c._id === commentId);
    if (idx === -1) return false;

    const postId = this.commentsList[idx].postId;
    this.commentsList.splice(idx, 1);

    const post = this.findPostById(postId);
    if (post) {
      post.commentsCount = this.getComments(postId).length;
    }

    this.saveData();
    return true;
  }

  // --- FOLLOWS ---
  public toggleFollowUser(currentUserId: string, targetUserId: string): { following: boolean; followersCount: number; followingCount: number } | undefined {
    if (currentUserId === targetUserId) return undefined;

    const currentUser = this.findUserById(currentUserId);
    const targetUser = this.findUserById(targetUserId);
    if (!currentUser || !targetUser) return undefined;

    const followingIdx = currentUser.following.indexOf(targetUserId);
    let following = false;

    if (followingIdx === -1) {
      currentUser.following.push(targetUserId);
      targetUser.followers.push(currentUserId);
      following = true;
    } else {
      currentUser.following.splice(followingIdx, 1);
      const followerIdx = targetUser.followers.indexOf(currentUserId);
      if (followerIdx !== -1) {
        targetUser.followers.splice(followerIdx, 1);
      }
      following = false;
    }

    currentUser.updatedAt = new Date().toISOString();
    targetUser.updatedAt = new Date().toISOString();
    this.saveData();

    return {
      following,
      followersCount: targetUser.followers.length,
      followingCount: currentUser.following.length,
    };
  }
}

export const db = new Database();
