import React, { useState, useEffect } from 'react';
import { api } from '../api';
import { Post, User } from '../types';
import PostCard from './PostCard';
import { Send, Image, Sparkles, Search, TrendingUp, Users, RefreshCw, X, FileText } from 'lucide-react';

interface FeedPageProps {
  currentUser: User | null;
  onNavigateToUser: (userId: string) => void;
  onNavigateToPost: (postId: string) => void;
}

export default function FeedPage({ currentUser, onNavigateToUser, onNavigateToPost }: FeedPageProps) {
  const [posts, setPosts] = useState<Post[]>([]);
  const [suggestedUsers, setSuggestedUsers] = useState<User[]>([]);
  const [isLoadingFeed, setIsLoadingFeed] = useState(true);
  const [isLoadingSuggestions, setIsLoadingSuggestions] = useState(false);

  // New post fields
  const [content, setContent] = useState('');
  const [image, setImage] = useState('');
  const [isSubmittingPost, setIsSubmittingPost] = useState(false);
  const [errorPost, setErrorPost] = useState('');

  // AI assist state
  const [aiPrompt, setAiPrompt] = useState('');
  const [isAIGenerating, setIsAIGenerating] = useState(false);
  const [showAIAssist, setShowAIAssist] = useState(false);

  // Search filter
  const [searchQuery, setSearchQuery] = useState('');

  const loadFeed = async () => {
    setIsLoadingFeed(true);
    try {
      const data = await api.getPosts();
      setPosts(data);
    } catch (err) {
      console.error('Failed to load feed:', err);
    } finally {
      setIsLoadingFeed(false);
    }
  };

  const loadSuggestions = async () => {
    if (!currentUser) return;
    setIsLoadingSuggestions(true);
    try {
      const users = await api.getSuggestedUsers();
      setSuggestedUsers(users);
    } catch (err) {
      console.error('Failed to load suggested partners:', err);
    } finally {
      setIsLoadingSuggestions(false);
    }
  };

  useEffect(() => {
    loadFeed();
    loadSuggestions();
  }, [currentUser]);

  // Handle local image uploads
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) {
      setErrorPost('Post content cannot be empty');
      return;
    }

    setIsSubmittingPost(true);
    setErrorPost('');
    try {
      const newPost = await api.createPost(content, image || undefined);
      // Prepend to top of feed
      setPosts((prev) => [newPost, ...prev]);
      setContent('');
      setImage('');
      setShowAIAssist(false);
    } catch (err: any) {
      setErrorPost(err.message || 'Failed to create post');
    } finally {
      setIsSubmittingPost(false);
    }
  };

  // Trigger Gemini API Server-Side Caption Generation via our API Routing
  const handleAIAssist = async () => {
    if (!aiPrompt.trim()) return;

    setIsAIGenerating(true);
    try {
      const res = await api.getAICaption(aiPrompt);
      if (res.caption) {
        setContent(res.caption);
        setAiPrompt('');
      }
    } catch (err: any) {
      alert(err.message || 'AI Content Suggestion failed. Check your API token or topic parameters.');
    } finally {
      setIsAIGenerating(false);
    }
  };

  const handleFollowSuggestion = async (userId: string) => {
    try {
      await api.followUser(userId);
      // Remove followed user from suggested list
      setSuggestedUsers((prev) => prev.filter((u) => u._id !== userId));
      // Reload feed to pull followed user posts
      loadFeed();
    } catch (err) {
      alert('Failed to follow developer');
    }
  };

  // Filter posts based on search query
  const filteredPosts = posts.filter(
    (post) =>
      post.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.author.displayName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.author.username.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Left panel & Middle timeline feed */}
      <div className="lg:col-span-8 space-y-6">
        {/* Create Post Area */}
        {currentUser && (
          <div className="glass-panel rounded-2xl p-5 border border-slate-205 shadow-md relative overflow-hidden bg-white">
            <div className="flex items-start space-x-3.5 mb-4">
              <img
                src={currentUser.profileImage}
                alt={currentUser.displayName}
                className="w-11 h-11 rounded-full object-cover ring-2 ring-indigo-50"
              />
              <div className="flex-1">
                <h3 className="text-slate-900 font-semibold text-sm">Create standard text or image post</h3>
                <p className="text-slate-500 text-xs mt-0.5">What is exciting in your space today?</p>
              </div>

              {/* Toggle AI Assist */}
              <button
                onClick={() => setShowAIAssist(!showAIAssist)}
                className={`py-1.5 px-3 rounded-lg text-xs font-semibold flex items-center space-x-1.5 transition-all cursor-pointer ${
                  showAIAssist
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-indigo-50 text-indigo-600 hover:bg-indigo-100 border border-indigo-100/80'
                }`}
                title="AI Assist Caption Suggestion"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>AI Assist</span>
              </button>
            </div>

            {/* AI Suggestion Panel */}
            {showAIAssist && (
              <div className="mb-4 p-4 bg-indigo-50/50 rounded-xl border border-indigo-100/60 space-y-3.5 animate-fadeIn">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-indigo-600 flex items-center space-x-1.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Gemini AI Content Suggestion</span>
                  </span>
                  <button onClick={() => setShowAIAssist(false)} className="text-slate-500 hover:text-slate-800 cursor-pointer">
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
                <p className="text-slate-600 text-[11px]">
                  Describe what you want to post about (mood, topic, details) and let Gemini frame an engaging caption with hashtags!
                </p>
                <div className="flex space-x-2">
                  <input
                    type="text"
                    value={aiPrompt}
                    onChange={(e) => setAiPrompt(e.target.value)}
                    placeholder="e.g. Kyoto traveling in sunset sunshine feel happy"
                    className="flex-1 bg-white border border-slate-200 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100 rounded-xl px-3.5 py-2 text-slate-850 placeholder-slate-400 text-xs focus:outline-none"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleAIAssist();
                    }}
                  />
                  <button
                    type="button"
                    onClick={handleAIAssist}
                    disabled={isAIGenerating || !aiPrompt.trim()}
                    className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-medium px-4 py-2 rounded-xl text-xs transition-all shrink-0 cursor-pointer"
                  >
                    {isAIGenerating ? 'Generating...' : 'Form Caption'}
                  </button>
                </div>
              </div>
            )}

            {/* Post formulation form */}
            <form onSubmit={handleCreatePost} className="space-y-4">
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder={`Compose standard text, paste markdown, or use AI assist...`}
                className="w-full bg-slate-50/50 text-slate-900 placeholder-slate-400 focus:placeholder-slate-500 rounded-xl p-3.5 border border-slate-200 focus:outline-none focus:ring-4 focus:ring-indigo-100 text-sm md:text-base resize-none"
                rows={4}
                required
              />

              {image && (
                <div className="relative rounded-xl overflow-hidden max-h-56 bg-slate-50 border border-slate-100">
                  <img src={image} alt="Upload Preview" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => setImage('')}
                    className="absolute top-2.5 right-2.5 bg-slate-900/80 hover:bg-rose-600 text-white p-1.5 rounded-full transition-all cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}

              <div className="flex items-center justify-between border-t border-slate-100 pt-3.5 text-xs">
                <label className="cursor-pointer bg-slate-100/60 hover:bg-slate-100 text-slate-600 py-2 px-4 rounded-xl border border-slate-200 transition-all flex items-center space-x-2">
                  <Image className="w-4 h-4 text-emerald-500" />
                  <span className="font-semibold">Add Image Asset</span>
                  <input type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
                </label>

                <button
                  type="submit"
                  disabled={isSubmittingPost || !content.trim()}
                  className="bg-gradient-to-r from-indigo-500 to-indigo-600 hover:from-indigo-620 hover:to-indigo-720 text-white font-semibold py-2.5 px-5 rounded-xl transition-all shadow-md shadow-indigo-500/10 flex items-center space-x-1.5 disabled:opacity-50 cursor-pointer shrink-0"
                >
                  <Send className="w-4 h-4" />
                  <span>{isSubmittingPost ? 'Publishing...' : 'Post'}</span>
                </button>
              </div>

              {errorPost && <div className="text-xs text-rose-600 pt-1 font-medium">{errorPost}</div>}
            </form>
          </div>
        )}

        {/* Search Feed Bar */}
        <div className="flex items-center space-x-3.5">
          <div className="relative flex-1">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <Search className="w-4 h-4" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter posts by keywords, users, display names..."
              className="w-full bg-white text-slate-900 placeholder-slate-450 rounded-2xl py-3 pl-11 pr-4 border border-slate-200 focus:outline-none focus:ring-4 focus:ring-indigo-100 focus:border-indigo-400 text-sm transition-all shadow-[0_1px_3px_rgba(0,0,0,0.01)]"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-800 text-xs font-semibold cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>

          <button
            onClick={loadFeed}
            className="bg-white hover:bg-slate-50 border border-slate-200 p-3 rounded-2xl text-slate-550 hover:text-slate-900 transition-all cursor-pointer shadow-xs"
            title="Reload Timeline"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>

        {/* Timeline Posts Feed */}
        <div className="space-y-4">
          {isLoadingFeed ? (
            <div className="text-center py-20 text-slate-500 flex flex-col items-center justify-center space-y-3">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600" />
              <p className="text-sm font-light">Loading Yo-Chat public timeline feed...</p>
            </div>
          ) : filteredPosts.length === 0 ? (
            <div className="glass-panel rounded-2xl p-12 text-center text-slate-500 bg-white border border-slate-200">
              <TrendingUp className="w-10 h-10 mx-auto text-slate-400 mb-2.5" />
              <p className="font-semibold text-slate-900">No active posts match search filter</p>
              <p className="text-xs text-slate-500 mt-1">Be the first to publish topics under this filter topic!</p>
            </div>
          ) : (
            filteredPosts.map((post) => (
              <PostCard
                key={post._id}
                post={post}
                currentUser={currentUser}
                onNavigateToUser={onNavigateToUser}
                onNavigateToPost={onNavigateToPost}
                onPostDeleted={(deletedId) => {
                  setPosts((prev) => prev.filter((p) => p._id !== deletedId));
                }}
                onPostEdited={(updated) => {
                  setPosts((prev) => prev.map((p) => (p._id === updated._id ? { ...p, ...updated } : p)));
                }}
              />
            ))
          )}
        </div>
      </div>

      {/* Suggested & Trending Profiles Sidebar */}
      <div className="lg:col-span-4 space-y-6">
        {currentUser && (
          <div className="glass-panel rounded-2xl p-5 border border-slate-205 shadow-md relative overflow-hidden bg-white">
            <h3 className="font-display font-bold text-lg text-slate-900 mb-4 flex items-center space-x-2">
              <Users className="w-5 h-5 text-indigo-500" />
              <span>Suggested Circles</span>
            </h3>

            {isLoadingSuggestions ? (
              <div className="py-6 text-center text-xs text-slate-400">Loading suggestions...</div>
            ) : suggestedUsers.length === 0 ? (
              <div className="p-4 rounded-xl text-center bg-slate-50 border border-slate-100 text-xs text-slate-500">
                You are following all available creators on Yo-Chat! 🎉
              </div>
            ) : (
              <div className="space-y-4">
                {suggestedUsers.map((user) => (
                  <div key={user._id} className="flex items-center justify-between pb-3 last:pb-0 border-b border-slate-100 last:border-0">
                    <div
                      onClick={() => onNavigateToUser(user._id)}
                      className="flex items-center space-x-3 cursor-pointer group"
                    >
                      <img
                        src={user.profileImage}
                        alt={user.displayName}
                        className="w-10 h-10 rounded-full object-cover group-hover:scale-105 transition-all bg-slate-100"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = `https://api.dicebear.com/7.x/adventurer/svg?seed=${user.username}`;
                        }}
                      />
                      <div className="max-w-[120px] md:max-w-[150px]">
                        <div className="font-semibold text-xs text-slate-800 group-hover:text-indigo-600 transition-all truncate">
                          {user.displayName}
                        </div>
                        <div className="text-[10px] text-slate-500 truncate">@{user.username}</div>
                      </div>
                    </div>

                    <button
                      onClick={() => handleFollowSuggestion(user._id)}
                      className="bg-indigo-50 hover:bg-indigo-100 text-indigo-600 font-semibold text-xs py-1.5 px-3 rounded-lg border border-indigo-100 transition-all shrink-0 cursor-pointer"
                    >
                      Follow
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Global Stats Overview panel */}
        <div className="glass-panel rounded-2xl p-5 border border-slate-200 bg-white text-xs space-y-3">
          <div className="font-semibold uppercase tracking-wider text-[10px] text-slate-500">
            Yo-Chat Platform Overview
          </div>
          <div className="flex justify-between items-center text-slate-600">
            <span>Online Server Ingress</span>
            <span className="text-indigo-600 font-semibold font-mono">LIVE / Cloud Run</span>
          </div>
          <div className="flex justify-between items-center text-slate-600">
            <span>Database Schema</span>
            <span className="text-indigo-600 font-semibold font-mono">Integrated JSON DB</span>
          </div>
          <div className="flex justify-between items-center text-slate-600">
            <span>Cognitive Model Service</span>
            <span className="text-indigo-600 font-semibold font-mono">Gemini 3.5 Flash</span>
          </div>
          <div className="pt-2 border-t border-slate-100 text-[10px] text-slate-400 text-center">
            Designed for Desktop and Touch Viewports
          </div>
        </div>
      </div>
    </div>
  );
}
