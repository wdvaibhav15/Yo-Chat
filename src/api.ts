// Yo-Chat frontend endpoint helper

const getHeaders = () => {
  const token = localStorage.getItem('yo_chat_token');
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
};

export const api = {
  // Auth
  register: async (data: any) => {
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Registration failed');
    }
    return res.json();
  },

  login: async (data: any) => {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Login failed');
    }
    return res.json();
  },

  // Users
  getUserProfile: async (id: string) => {
    const res = await fetch(`/api/users/${id}`, {
      headers: getHeaders(),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to load user profile');
    }
    return res.json();
  },

  updateProfile: async (id: string, data: any) => {
    const res = await fetch(`/api/users/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to update profile');
    }
    return res.json();
  },

  followUser: async (id: string) => {
    const res = await fetch(`/api/users/follow/${id}`, {
      method: 'POST',
      headers: getHeaders(),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to follow user');
    }
    return res.json();
  },

  unfollowUser: async (id: string) => {
    const res = await fetch(`/api/users/unfollow/${id}`, {
      method: 'POST',
      headers: getHeaders(),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to unfollow user');
    }
    return res.json();
  },

  getSuggestedUsers: async () => {
    const res = await fetch('/api/users/suggested', {
      headers: getHeaders(),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to retrieve suggestions');
    }
    return res.json();
  },

  // Posts
  createPost: async (content: string, image?: string) => {
    const res = await fetch('/api/posts', {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ content, image }),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to create post');
    }
    return res.json();
  },

  getPosts: async () => {
    const res = await fetch('/api/posts', {
      headers: getHeaders(),
    });
    if (!res.ok) {
      throw new Error('Failed to load posts feed');
    }
    return res.json();
  },

  getPostDetails: async (id: string) => {
    const res = await fetch(`/api/posts/${id}`, {
      headers: getHeaders(),
    });
    if (!res.ok) {
      throw new Error('Post not found');
    }
    return res.json();
  },

  editPost: async (id: string, content: string, image?: string) => {
    const res = await fetch(`/api/posts/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify({ content, image }),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to edit post');
    }
    return res.json();
  },

  deletePost: async (id: string) => {
    const res = await fetch(`/api/posts/${id}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    if (!res.ok) {
      throw new Error('Failed to delete post');
    }
    return res.json();
  },

  // Likes
  likePost: async (id: string) => {
    const res = await fetch(`/api/posts/${id}/like`, {
      method: 'POST',
      headers: getHeaders(),
    });
    if (!res.ok) {
      throw new Error('Failed to like post');
    }
    return res.json();
  },

  // Comments
  getComments: async (postId: string) => {
    const res = await fetch(`/api/comments/${postId}`, {
      headers: getHeaders(),
    });
    if (!res.ok) {
      throw new Error('Failed to load comments');
    }
    return res.json();
  },

  addComment: async (postId: string, content: string) => {
    const res = await fetch('/api/comments', {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ postId, content }),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to add comment');
    }
    return res.json();
  },

  deleteComment: async (id: string) => {
    const res = await fetch(`/api/comments/${id}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    if (!res.ok) {
      throw new Error('Failed to delete comment');
    }
    return res.json();
  },

  // AI Assist
  getAICaption: async (topic: string) => {
    const res = await fetch('/api/ai/caption', {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ topic }),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'AI generation failed');
    }
    return res.json();
  },
};
