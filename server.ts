import express, { Request, Response, NextFunction } from 'express';
import path from 'path';
import fs from 'fs';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { createServer as createViteServer } from 'vite';
import { db, User, Post, Comment } from './server/db.js';
import { GoogleGenAI } from '@google/genai';

const JWT_SECRET = process.env.JWT_SECRET || 'yo-chat-super-secure-jwt-secret-key-9988';
const PORT = 3000;

// Initialize express app
const app = express();

// Increase JSON body payload size to support base64 image uploads
app.use(express.json({ limit: '15mb' }));
app.use(express.urlencoded({ limit: '15mb', extended: true }));

// Serve static uploads
const uploadsPath = path.join(process.cwd(), 'uploads');
if (!fs.existsSync(uploadsPath)) {
  fs.mkdirSync(uploadsPath, { recursive: true });
}
app.use('/uploads', express.static(uploadsPath));

// Initialize Gemini if key exists
let ai: GoogleGenAI | null = null;
if (process.env.GEMINI_API_KEY) {
  try {
    ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
    console.log('Gemini AI initialized successfully');
  } catch (err) {
    console.error('Failed to initialize Gemini AI SDK:', err);
  }
}

// Ensure default users exist for better first-time experience (Suggested profiles/trending users)
const createDefaultUsersIfNeeded = () => {
  const existingUsers = db.getUsers();
  if (existingUsers.length === 0) {
    const defaultUsers = [
      {
        username: 'alice',
        displayName: 'Alice Wonderland',
        email: 'alice@example.com',
        bio: 'Just another wanderer in the digital rabbit hole. Tech lover & explorer ✨',
        profileImage: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
      },
      {
        username: 'tech_guru',
        displayName: 'David Tech',
        email: 'david@example.com',
        bio: 'Frontend Architect. Sharing thoughts on Vite, React 19, and fullstack frameworks! 💻📈',
        profileImage: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150',
      },
      {
        username: 'travel_lens',
        displayName: 'Elena Rostova',
        email: 'elena@example.com',
        bio: 'Photographer & nomad. Catching frames and sunsets around the world 📸✈️',
        profileImage: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150',
      },
    ];

    for (const u of defaultUsers) {
      const hashedPassword = bcrypt.hashSync('default123', 10);
      db.createUser({
        username: u.username,
        displayName: u.displayName,
        email: u.email,
        password: hashedPassword,
        profileImage: u.profileImage,
        bio: u.bio,
      });
    }

    // Add a few initial posts so the feed is not empty
    const created = db.getUsers();
    const alice = created.find((u) => u.username === 'alice');
    const david = created.find((u) => u.username === 'tech_guru');
    const elena = created.find((u) => u.username === 'travel_lens');

    if (alice && david && elena) {
      db.createPost({
        author: alice._id,
        content: 'Excited to be on Yo-Chat! This interface looks polished and super clean. Let me know what you think of my first post! 🚀🌸',
      });

      db.createPost({
        author: david._id,
        content: 'React 19 with the compiler is going to change state management completely. Highly recommend looking into Vite configs for fullstack integration!',
        image: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=600',
      });

      db.createPost({
        author: elena._id,
        content: 'Lost in the beauty of Kyoto mornings. Strolling through bamboo forests at sunrise. 🌄🇯🇵',
        image: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=600',
      });
    }
  }
};
createDefaultUsersIfNeeded();

// Helper to save base64 string directly to an image file inside uploads/
function saveBase64Image(base64Str: string): string | undefined {
  if (!base64Str || !base64Str.startsWith('data:image/')) return undefined;

  const matches = base64Str.match(/^data:([a-zA-Z0-9]+\/[a-zA-Z0-9-.+]+);base64,(.+)$/);
  if (!matches || matches.length !== 3) return undefined;

  const mimeType = matches[1];
  const base64Data = matches[2];

  let extension = 'png';
  if (mimeType.includes('jpeg') || mimeType.includes('jpg')) extension = 'jpg';
  else if (mimeType.includes('gif')) extension = 'gif';
  else if (mimeType.includes('webp')) extension = 'webp';

  const fileName = `upload_${Math.random().toString(36).substring(2, 11)}_${Date.now()}.${extension}`;
  const filePath = path.join(process.cwd(), 'uploads', fileName);

  fs.writeFileSync(filePath, Buffer.from(base64Data, 'base64'));
  return `/uploads/${fileName}`;
}

// Extend Request interface to include user
interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    username: string;
    email: string;
  };
}

// Authentication Middleware
const authenticateToken = (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    res.status(401).json({ error: 'Access token required. Please log in.' });
    return;
  }

  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) {
      res.status(403).json({ error: 'Invalid or expired session token.' });
      return;
    }
    const payload = decoded as { id: string; username: string; email: string };
    req.user = payload;
    next();
  });
};

// --- AUTHENTICATION ENDPOINTS ---

app.post('/api/auth/register', (req: Request, res: Response): void => {
  try {
    const { username, displayName, email, password, bio, profileImage } = req.body;

    if (!username || !displayName || !email || !password) {
      res.status(400).json({ error: 'Username, display name, email, and password are required' });
      return;
    }

    const cleanUsername = username.trim().toLowerCase();
    if (cleanUsername.length < 3) {
      res.status(400).json({ error: 'Username must be at least 3 characters long' });
      return;
    }

    if (db.findUserByUsername(cleanUsername)) {
      res.status(400).json({ error: 'Username is already taken' });
      return;
    }

    if (db.findUserByEmail(email)) {
      res.status(400).json({ error: 'Email is already registered' });
      return;
    }

    const hashedPassword = bcrypt.hashSync(password, 10);
    
    // Save optional custom avatar uploaded as base64
    let savedProfilePic = profileImage || '';
    if (savedProfilePic.startsWith('data:image/')) {
      const savedPath = saveBase64Image(savedProfilePic);
      if (savedPath) savedProfilePic = savedPath;
    }

    // Default avatar if none provided
    if (!savedProfilePic) {
      const dicebearSeed = encodeURIComponent(cleanUsername);
      savedProfilePic = `https://api.dicebear.com/7.x/adventurer/svg?seed=${dicebearSeed}`;
    }

    const user = db.createUser({
      username: cleanUsername,
      displayName: displayName.trim(),
      email: email.trim().toLowerCase(),
      password: hashedPassword,
      bio: bio || '',
      profileImage: savedProfilePic,
    });

    const token = jwt.sign(
      { id: user._id, username: user.username, email: user.email },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    // Don't return password
    const { password: _, ...userWithoutPassword } = user;
    res.status(201).json({
      message: 'Registration successful',
      token,
      user: userWithoutPassword,
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Internal server error during registration' });
  }
});

app.post('/api/auth/login', (req: Request, res: Response): void => {
  try {
    const { email, password } = req.body; // email could be username format too

    if (!email || !password) {
      res.status(400).json({ error: 'Email/Username and password are required' });
      return;
    }

    // Search by email or username
    let user = db.findUserByEmail(email);
    if (!user) {
      user = db.findUserByUsername(email);
    }

    if (!user || !user.password) {
      res.status(401).json({ error: 'Invalid email/username or password' });
      return;
    }

    const passwordMatch = bcrypt.compareSync(password, user.password);
    if (!passwordMatch) {
      res.status(401).json({ error: 'Invalid email/username or password' });
      return;
    }

    const token = jwt.sign(
      { id: user._id, username: user.username, email: user.email },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    const { password: _, ...userWithoutPassword } = user;
    res.json({
      message: 'Login successful',
      token,
      user: userWithoutPassword,
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Internal server error during login' });
  }
});

// --- USER PROFILE ENDPOINTS ---

app.get('/api/users/suggested', authenticateToken, (req: AuthenticatedRequest, res: Response): void => {
  try {
    const currentUserId = req.user?.id;
    const allUsers = db.getUsers();

    // Suggest profiles that current user is NOT following already, and exclude themselves
    const currentUser = db.findUserById(currentUserId!);
    const followingSet = new Set(currentUser?.following || []);

    const suggestions = allUsers
      .filter((u) => u._id !== currentUserId && !followingSet.has(u._id))
      .map((u) => {
        const { password, ...details } = u;
        return details;
      })
      .slice(0, 5); // Return up to 5 recommendations

    res.json(suggestions);
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve suggestions' });
  }
});

app.get('/api/users/:id', (req: Request, res: Response): void => {
  try {
    const id = req.params.id;
    const user = db.findUserById(id);

    if (!user) {
      res.status(404).json({ error: 'User profile not found' });
      return;
    }

    const { password, ...userWithoutPassword } = user;

    // Get followers names/avatars list for overlay panels
    const followersProfiles = user.followers.map(fId => {
      const u = db.findUserById(fId);
      return u ? { _id: u._id, username: u.username, displayName: u.displayName, profileImage: u.profileImage } : null;
    }).filter(Boolean);

    const followingProfiles = user.following.map(fId => {
      const u = db.findUserById(fId);
      return u ? { _id: u._id, username: u.username, displayName: u.displayName, profileImage: u.profileImage } : null;
    }).filter(Boolean);

    // Calculate posts count
    const postsCount = db.getPosts().filter((p) => p.author === id).length;

    res.json({
      ...userWithoutPassword,
      postsCount,
      followersList: followersProfiles,
      followingList: followingProfiles,
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to retrieve profile details' });
  }
});

app.put('/api/users/:id', authenticateToken, (req: AuthenticatedRequest, res: Response): void => {
  try {
    const id = req.params.id;
    const currentUserId = req.user?.id;

    if (id !== currentUserId) {
      res.status(403).json({ error: 'You are not authorized to edit this profile' });
      return;
    }

    const { displayName, bio, profileImage, username } = req.body;
    const updates: Partial<User> = {};

    if (displayName) updates.displayName = displayName.trim();
    if (bio !== undefined) updates.bio = bio.trim();

    if (username) {
      const cleanUsername = username.trim().toLowerCase();
      if (cleanUsername !== req.user?.username) {
        if (cleanUsername.length < 3) {
          res.status(400).json({ error: 'Username must be at least 3 characters long' });
          return;
        }
        const existing = db.findUserByUsername(cleanUsername);
        if (existing && existing._id !== currentUserId) {
          res.status(400).json({ error: 'Username already taken' });
          return;
        }
        updates.username = cleanUsername;
      }
    }

    if (profileImage) {
      if (profileImage.startsWith('data:image/')) {
        const path = saveBase64Image(profileImage);
        if (path) {
          updates.profileImage = path;
        }
      } else {
        updates.profileImage = profileImage;
      }
    }

    const updatedUser = db.updateUser(currentUserId, updates);
    if (!updatedUser) {
      res.status(404).json({ error: 'User count file not found' });
      return;
    }

    const { password, ...details } = updatedUser;
    res.json({ message: 'Profile updated successfully', user: details });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ error: 'Failed to update user profile' });
  }
});

app.post('/api/users/follow/:id', authenticateToken, (req: AuthenticatedRequest, res: Response): void => {
  try {
    const targetUserId = req.params.id;
    const currentUserId = req.user?.id;

    if (currentUserId === targetUserId) {
      res.status(400).json({ error: 'You cannot follow yourself' });
      return;
    }

    const followState = db.toggleFollowUser(currentUserId!, targetUserId);
    if (!followState) {
      res.status(404).json({ error: 'Target user not found' });
      return;
    }

    res.json({
      message: followState.following ? 'Followed successfully' : 'Unfollowed successfully',
      following: followState.following,
      followersCount: followState.followersCount,
      followingCount: followState.followingCount,
    });
  } catch (error) {
    res.status(500).json({ error: 'Error following target user' });
  }
});

app.post('/api/users/unfollow/:id', authenticateToken, (req: AuthenticatedRequest, res: Response): void => {
  try {
    const targetUserId = req.params.id;
    const currentUserId = req.user?.id;

    const followState = db.toggleFollowUser(currentUserId!, targetUserId);
    if (!followState) {
      res.status(404).json({ error: 'User does not exist' });
      return;
    }

    // Since toggle toggleFollow works both ways, if they were following, it unfollowed.
    // Ensure accurate unfollow response
    res.json({
      message: 'Unfollowed successfully',
      following: followState.following,
      followersCount: followState.followersCount,
      followingCount: followState.followingCount,
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to unfollow user' });
  }
});


// --- POSTS ENDPOINTS ---

// Populate post author details to avoid client-side waterfalls
const populatePostWithAuthor = (post: Post) => {
  const authorDetail = db.findUserById(post.author);
  return {
    ...post,
    author: authorDetail
      ? {
          _id: authorDetail._id,
          username: authorDetail.username,
          displayName: authorDetail.displayName,
          profileImage: authorDetail.profileImage,
        }
      : {
          _id: post.author,
          username: 'deleted_user',
          displayName: 'Deleted User',
          profileImage: 'https://api.dicebear.com/7.x/adventurer/svg?seed=deleted',
        },
  };
};

app.post('/api/posts', authenticateToken, (req: AuthenticatedRequest, res: Response): void => {
  try {
    const { content, image } = req.body;
    const authorId = req.user?.id!;

    if (!content) {
      res.status(400).json({ error: 'Post content is required' });
      return;
    }

    let savedImage = image || '';
    if (savedImage.startsWith('data:image/')) {
      const savedPath = saveBase64Image(savedImage);
      if (savedPath) savedImage = savedPath;
    }

    const post = db.createPost({
      author: authorId,
      content,
      image: savedImage || undefined,
    });

    res.status(201).json(populatePostWithAuthor(post));
  } catch (error) {
    res.status(500).json({ error: 'Failed to create post' });
  }
});

app.get('/api/posts', (req: Request, res: Response): void => {
  try {
    const allPosts = db.getPosts();
    // Sort reverse chronological
    const sortedPosts = [...allPosts].sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    const populated = sortedPosts.map(populatePostWithAuthor);
    res.json(populated);
  } catch (error) {
    res.status(500).json({ error: 'Failed to get feed' });
  }
});

app.get('/api/posts/:id', (req: Request, res: Response): void => {
  try {
    const post = db.findPostById(req.params.id);
    if (!post) {
      res.status(404).json({ error: 'Post not found' });
      return;
    }
    res.json(populatePostWithAuthor(post));
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch post details' });
  }
});

app.put('/api/posts/:id', authenticateToken, (req: AuthenticatedRequest, res: Response): void => {
  try {
    const postId = req.params.id;
    const { content, image } = req.body;
    const post = db.findPostById(postId);

    if (!post) {
      res.status(404).json({ error: 'Post not found' });
      return;
    }

    if (post.author !== req.user?.id) {
      res.status(403).json({ error: 'You are not authorized to edit this post' });
      return;
    }

    let updatedImage = image;
    if (updatedImage && updatedImage.startsWith('data:image/')) {
      const savedPath = saveBase64Image(updatedImage);
      if (savedPath) updatedImage = savedPath;
    }

    const updatedPost = db.updatePost(postId, content, updatedImage);
    res.json(populatePostWithAuthor(updatedPost!));
  } catch (err) {
    res.status(500).json({ error: 'Failed to edit post' });
  }
});

app.delete('/api/posts/:id', authenticateToken, (req: AuthenticatedRequest, res: Response): void => {
  try {
    const postId = req.params.id;
    const post = db.findPostById(postId);

    if (!post) {
      res.status(404).json({ error: 'Post not found' });
      return;
    }

    if (post.author !== req.user?.id) {
      res.status(403).json({ error: 'You are not authorized to delete this post' });
      return;
    }

    db.deletePost(postId);
    res.json({ message: 'Post successfully deleted' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete post' });
  }
});

// --- LIKES ENDPOINTS ---

app.post('/api/posts/:id/like', authenticateToken, (req: AuthenticatedRequest, res: Response): void => {
  try {
    const postId = req.params.id;
    const userId = req.user?.id!;

    const result = db.toggleLikePost(postId, userId);
    if (!result) {
      res.status(404).json({ error: 'Post not found' });
      return;
    }

    res.json({
      message: result.liked ? 'Post liked' : 'Post unliked',
      liked: result.liked,
      likesCount: result.likesCount,
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to toggle like' });
  }
});

app.post('/api/posts/:id/unlike', authenticateToken, (req: AuthenticatedRequest, res: Response): void => {
  try {
    const postId = req.params.id;
    const userId = req.user?.id!;

    const post = db.findPostById(postId);
    if (!post) {
      res.status(404).json({ error: 'Post not found' });
      return;
    }

    // Remove user ID if exists in likes list
    const likeIdx = post.likes.indexOf(userId);
    if (likeIdx !== -1) {
      post.likes.splice(likeIdx, 1);
      db.updatePost(postId, post.content); // Saves database
    }

    res.json({
      message: 'Post unliked',
      liked: false,
      likesCount: post.likes.length,
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to unlike post' });
  }
});


// --- COMMENTS ENDPOINTS ---

app.get('/api/comments/:postId', (req: Request, res: Response): void => {
  try {
    const postId = req.params.postId;
    const comments = db.getComments(postId);

    // Populate user info for each comment
    const populated = comments.map((c) => {
      const u = db.findUserById(c.userId);
      return {
        ...c,
        user: u
          ? {
              _id: u._id,
              username: u.username,
              displayName: u.displayName,
              profileImage: u.profileImage,
            }
          : {
              _id: c.userId,
              username: 'deleted_user',
              displayName: 'Deleted User',
              profileImage: 'https://api.dicebear.com/7.x/adventurer/svg?seed=deleted',
            },
      };
    });

    res.json(populated);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch comments' });
  }
});

app.post('/api/comments', authenticateToken, (req: AuthenticatedRequest, res: Response): void => {
  try {
    const { postId, content } = req.body;
    const userId = req.user?.id!;

    if (!postId || !content) {
      res.status(400).json({ error: 'postId and content are required' });
      return;
    }

    const comment = db.createComment(postId, userId, content);
    if (!comment) {
      res.status(404).json({ error: 'Post not found to leave comments on' });
      return;
    }

    // Populate user info on return
    const u = db.findUserById(userId);
    res.status(201).json({
      ...comment,
      user: u
        ? {
            _id: u._id,
            username: u.username,
            displayName: u.displayName,
            profileImage: u.profileImage,
          }
        : {
            _id: userId,
            username: 'deleted_user',
            displayName: 'Deleted User',
            profileImage: 'https://api.dicebear.com/7.x/adventurer/svg?seed=deleted',
          },
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to create comment' });
  }
});

app.delete('/api/comments/:id', authenticateToken, (req: AuthenticatedRequest, res: Response): void => {
  try {
    const commentId = req.params.id;
    const comment = db.findCommentById(commentId);

    if (!comment) {
      res.status(404).json({ error: 'Comment not found' });
      return;
    }

    // Authorization: Must be the author of the comment OR the author of the post
    const post = db.findPostById(comment.postId);
    const isCommentAuthor = comment.userId === req.user?.id;
    const isPostAuthor = post ? post.author === req.user?.id : false;

    if (!isCommentAuthor && !isPostAuthor) {
      res.status(403).json({ error: 'Unauthorized to delete this comment' });
      return;
    }

    db.deleteComment(commentId);
    res.json({ message: 'Comment deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete comment' });
  }
});

// --- GEMINI AI ASSIST CAPTION GENERATOR ---

app.post('/api/ai/caption', authenticateToken, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { topic } = req.body;

    if (!topic) {
      res.status(400).json({ error: 'A quick topic, phrase or mood is required' });
      return;
    }

    if (!ai) {
      // Return a nice mock caption if API key wasn't supplied yet to maintain solid offline experience
      const mockCaptions = [
        `Sparking new creativity today on Yo-Chat! "${topic}" is the style of the season. ✨🚀 #YoChat`,
        `Chasing moments, not benchmarks. Thinking about "${topic}" in full display mode. 💅📸 #vibe`,
        `That Monday workflow hitting different when "${topic}" is on my radar. 💻🔥 #mindset`,
      ];
      const randomMock = mockCaptions[Math.floor(Math.random() * mockCaptions.length)];
      res.json({ caption: randomMock });
      return;
    }

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: `Generate a single short, punchy, engaging social media status post or caption based on the following topic or draft ideas: "${topic}".
Include 1-2 relevant emojis and 1-2 hashtags. Make it sound creative, friendly, and natural. Keep it to less than 220 characters.`,
    });

    const captionText = response.text?.trim() || `Thinking about ${topic}! ✨ #yochat`;
    res.json({ caption: captionText });
  } catch (error) {
    console.error('Gemini caption assist error:', error);
    res.status(500).json({ error: 'Failed to generate visual assist caption via Gemini model' });
  }
});


// Start custom Express server with Vite integrations
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    // Mount Vite's dev middlewares
    app.use(vite.middlewares);
  } else {
    // Serve static compiled UI
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Yo-Chat fullstack server running on http://localhost:${PORT}`);
  });
}

startServer();
