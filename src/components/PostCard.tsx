import React, { useState } from 'react';
import { Post, User } from '../types';
import { Heart, MessageCircle, Edit3, Trash2, Calendar, FileText, Check, X, Sparkles } from 'lucide-react';
import { api } from '../api';

interface PostCardProps {
  key?: React.Key;
  post: Post;
  currentUser: User | null;
  onNavigateToUser: (userId: string) => void;
  onNavigateToPost: (postId: string) => void;
  onPostDeleted?: (postId: string) => void;
  onPostEdited?: (updatedPost: Post) => void;
}

export default function PostCard({
  post,
  currentUser,
  onNavigateToUser,
  onNavigateToPost,
  onPostDeleted,
  onPostEdited,
}: PostCardProps) {
  const [likes, setLikes] = useState<string[]>(post.likes);
  const [isLiking, setIsLiking] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(post.content);
  const [editImage, setEditImage] = useState(post.image || '');
  const [isSubmittingEdit, setIsSubmittingEdit] = useState(false);
  const [error, setError] = useState('');

  const isLikedByMe = currentUser ? likes.includes(currentUser._id) : false;
  const isOwnPost = currentUser ? post.author._id === currentUser._id : false;

  const handleLike = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!currentUser) return;
    if (isLiking) return;

    setIsLiking(true);
    try {
      const res = await api.likePost(post._id);
      if (res.liked) {
        setLikes((prev) => [...prev, currentUser._id]);
      } else {
        setLikes((prev) => prev.filter((id) => id !== currentUser._id));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLiking(false);
    }
  };

  const handleDelete = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!window.confirm('Are you sure you want to delete this post?')) return;

    try {
      await api.deletePost(post._id);
      if (onPostDeleted) onPostDeleted(post._id);
    } catch (err) {
      alert('Failed to delete post');
    }
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editContent.trim()) {
      setError('Post content cannot be empty');
      return;
    }

    setIsSubmittingEdit(true);
    setError('');
    try {
      const updated = await api.editPost(post._id, editContent, editImage || undefined);
      setIsEditing(false);
      if (onPostEdited) onPostEdited(updated);
    } catch (err: any) {
      setError(err.message || 'Failed to edit post');
    } finally {
      setIsSubmittingEdit(false);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setEditImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Nice date formatter
  const formatDate = (isoStr: string) => {
    try {
      const d = new Date(isoStr);
      return d.toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return isoStr;
    }
  };

  return (
    <div
      onClick={() => onNavigateToPost(post._id)}
      className="glass-panel bg-white hover:bg-slate-50/40 hover:shadow-md transition-all rounded-2xl p-5 mb-5 border border-slate-200/80 cursor-pointer duration-350 transform"
    >
      {/* Header section */}
      <div className="flex items-start justify-between mb-4">
        <div
          onClick={(e) => {
            e.stopPropagation();
            onNavigateToUser(post.author._id);
          }}
          className="flex items-center space-x-3 group cursor-pointer"
        >
          <img
            src={post.author.profileImage || 'https://api.dicebear.com/7.x/adventurer/svg?seed=avatar'}
            alt={post.author.displayName}
            className="w-11 h-11 rounded-full object-cover ring-2 ring-indigo-50 group-hover:ring-indigo-200 transition-all bg-slate-100"
            onError={(e) => {
              (e.target as HTMLImageElement).src = `https://api.dicebear.com/7.x/adventurer/svg?seed=${post.author.username}`;
            }}
          />
          <div>
            <div className="flex items-center space-x-1">
              <span className="font-semibold text-slate-800 group-hover:text-indigo-600 transition-all text-sm md:text-base">
                {post.author.displayName}
              </span>
              {isOwnPost && (
                <span className="text-[10px] bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded-full border border-indigo-100">
                  you
                </span>
              )}
            </div>
            <div className="text-xs text-slate-500">@{post.author.username}</div>
          </div>
        </div>

        <div className="flex items-center space-x-2 text-slate-500 text-xs">
          <Calendar className="w-3.5 h-3.5" />
          <span>{formatDate(post.createdAt)}</span>

          {currentUser && isOwnPost && !isEditing && (
            <div className="flex items-center space-x-1.5 ml-3 border-l border-slate-200 pl-3">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setIsEditing(true);
                }}
                className="p-1 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all cursor-pointer"
                title="Edit Post"
              >
                <Edit3 className="w-4 h-4" />
              </button>
              <button
                onClick={handleDelete}
                className="p-1 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all cursor-pointer"
                title="Delete Post"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Post body */}
      {isEditing ? (
        <div onClick={(e) => e.stopPropagation()} className="bg-slate-50/80 p-4 rounded-xl border border-slate-200">
          <form onSubmit={handleEditSubmit} className="space-y-3">
            <textarea
              value={editContent}
              onChange={(e) => setEditContent(e.target.value)}
              className="w-full bg-white text-slate-900 rounded-xl p-3 border border-slate-200 focus:outline-none focus:ring-4 focus:ring-indigo-150 text-sm"
              rows={3}
              placeholder="Edit your post content..."
              required
            />

            {editImage && (
              <div className="relative rounded-xl overflow-hidden max-h-48 border border-slate-200 bg-slate-50">
                <img src={editImage} alt="Post Attachment" className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => setEditImage('')}
                  className="absolute top-2 right-2 bg-slate-900/80 hover:bg-rose-600 text-white p-1.5 rounded-full transition-all cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            <div className="flex justify-between items-center text-xs">
              <label className="cursor-pointer bg-white hover:bg-slate-50 text-slate-600 py-1.5 px-3 rounded-xl border border-slate-200 transition-all flex items-center space-x-1.5">
                <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                <span>Change Image</span>
                <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
              </label>

              <div className="flex items-center space-x-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsEditing(false);
                    setEditContent(post.content);
                    setEditImage(post.image || '');
                  }}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 py-1.5 px-3 rounded-xl transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingEdit}
                  className="bg-gradient-to-r from-indigo-500 to-indigo-600 hover:from-indigo-620 hover:to-indigo-720 text-white py-1.5 px-3 rounded-xl font-medium transition-all flex items-center space-x-1 disabled:opacity-50 cursor-pointer"
                >
                  {isSubmittingEdit ? 'Saving...' : 'Save'}
                </button>
              </div>
            </div>
            {error && <div className="text-xs text-rose-600 pt-1">{error}</div>}
          </form>
        </div>
      ) : (
        <div className="space-y-3">
          <p className="text-slate-800 text-sm md:text-base leading-relaxed whitespace-pre-wrap select-text">
            {post.content}
          </p>

          {post.image && (
            <div className="rounded-xl overflow-hidden max-h-96 border border-slate-200 bg-slate-50/50">
              <img
                src={post.image}
                alt="Post attachment"
                className="w-full object-cover hover:scale-[1.005] transition-all duration-300"
                loading="lazy"
              />
            </div>
          )}
        </div>
      )}

      {/* Footer system (Likes and comments count) */}
      <div className="flex items-center space-x-6 mt-4 pt-3 border-t border-slate-100">
        <button
          onClick={handleLike}
          disabled={!currentUser}
          className={`flex items-center space-x-2 text-sm transition-all py-1.5 px-3 rounded-xl cursor-pointer ${
            isLikedByMe
              ? 'text-rose-600 bg-rose-50 hover:bg-rose-100'
              : 'text-slate-500 hover:text-rose-600 hover:bg-rose-50/50'
          }`}
        >
          <Heart className={`w-4 h-4 ${isLikedByMe ? 'fill-rose-500 text-rose-600' : ''}`} />
          <span className="font-semibold">{likes.length}</span>
        </button>

        <button
          onClick={(e) => {
            e.stopPropagation();
            onNavigateToPost(post._id);
          }}
          className="flex items-center space-x-2 text-sm text-slate-500 hover:text-indigo-600 hover:bg-indigo-50/50 transition-all py-1.5 px-3 rounded-xl cursor-pointer"
        >
          <MessageCircle className="w-4 h-4" />
          <span className="font-semibold">{post.commentsCount}</span>
        </button>
      </div>
    </div>
  );
}
