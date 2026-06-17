import React, { useState, useEffect } from 'react';
import { api } from '../api';
import { Post, Comment, User } from '../types';
import PostCard from './PostCard';
import { ArrowLeft, Send, Trash2, Calendar, MessageSquareOff, MessageSquare } from 'lucide-react';

interface PostDetailsPageProps {
  postId: string;
  currentUser: User | null;
  onNavigateBack: () => void;
  onNavigateToUser: (userId: string) => void;
  onNavigateToPost: (postId: string) => void;
}

export default function PostDetailsPage({
  postId,
  currentUser,
  onNavigateBack,
  onNavigateToUser,
  onNavigateToPost,
}: PostDetailsPageProps) {
  const [post, setPost] = useState<Post | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // New comment draft
  const [newComment, setNewComment] = useState('');
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);
  const [errorComment, setErrorComment] = useState('');

  const loadPostAndComments = async () => {
    setIsLoading(true);
    try {
      // 1. Fetch single post info
      const postDetail = await api.getPostDetails(postId);
      setPost(postDetail);

      // 2. Fetch comments for this post
      const commentsList = await api.getComments(postId);
      setComments(commentsList);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadPostAndComments();
  }, [postId]);

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    setIsSubmittingComment(true);
    setErrorComment('');
    try {
      const added = await api.addComment(postId, newComment.trim());
      // Append comment
      setComments((prev) => [...prev, added]);
      setNewComment('');

      // Increment local count representing comments counter
      if (post) {
        setPost({
          ...post,
          commentsCount: post.commentsCount + 1,
        });
      }
    } catch (err: any) {
      setErrorComment(err.message || 'Failed to submit comment');
    } finally {
      setIsSubmittingComment(false);
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    if (!window.confirm('Are you sure you want to delete this comment?')) return;

    try {
      await api.deleteComment(commentId);
      // Remove from state
      setComments((prev) => prev.filter((c) => c._id !== commentId));

      // Decrement counter locally
      if (post) {
        setPost({
          ...post,
          commentsCount: Math.max(0, post.commentsCount - 1),
        });
      }
    } catch (err) {
      alert('Failed to delete comment');
    }
  };

  const formatCommentDate = (isoStr: string) => {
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

  if (isLoading) {
    return (
      <div className="text-center py-24 text-slate-500 flex flex-col items-center justify-center space-y-3">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600" />
        <p className="text-sm font-light">Assembling discussion timeline...</p>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="max-w-md mx-auto my-12 text-center p-8 bg-white border border-slate-200 rounded-3xl shadow-md animate-fadeIn">
        <MessageSquareOff className="w-12 h-12 text-rose-500 mx-auto mb-3" />
        <h3 className="font-bold text-slate-900 text-lg">Post Not Found</h3>
        <p className="text-slate-500 text-sm mt-1">This post may have been deleted or archived by the author.</p>
        <button
          onClick={onNavigateBack}
          className="mt-5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs px-5 py-2.5 rounded-xl font-semibold transition-all cursor-pointer shadow-md shadow-indigo-550/15"
        >
          Return to Feed
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 md:px-8 py-8 space-y-6">
      {/* Back button */}
      <button
        onClick={onNavigateBack}
        className="flex items-center space-x-2.5 text-slate-500 hover:text-slate-900 transition-all text-sm font-semibold group cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1.5 transition-transform" />
        <span>Return to timeline</span>
      </button>

      {/* Main post body card */}
      <PostCard
        post={post}
        currentUser={currentUser}
        onNavigateToUser={onNavigateToUser}
        onNavigateToPost={onNavigateToPost}
        onPostDeleted={(deletedId) => {
          onNavigateBack();
        }}
        onPostEdited={(updated) => {
          setPost((prev) => (prev ? { ...prev, ...updated } : null));
        }}
      />

      {/* Comment formulating board */}
      {currentUser ? (
        <form
          onSubmit={handleAddComment}
          className="glass-panel rounded-2xl p-5 border border-slate-200 shadow-md space-y-3.5 bg-white"
        >
          <div className="flex items-center space-x-3">
            <img src={currentUser.profileImage} alt="" className="w-8 h-8 rounded-full object-cover ring-2 ring-indigo-50" />
            <div className="text-xs text-indigo-600 font-semibold uppercase tracking-wider">Leave a reply</div>
          </div>

          <div className="flex gap-3">
            <textarea
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Write a supportive reply or share your thoughts..."
              className="flex-1 bg-slate-50/50 text-slate-900 placeholder-slate-400 rounded-xl p-3 border border-slate-200 focus:outline-none focus:ring-4 focus:ring-indigo-100 text-sm"
              rows={2}
              required
            />
            <button
              type="submit"
              disabled={isSubmittingComment || !newComment.trim()}
              className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white px-5 rounded-xl flex items-center justify-center cursor-pointer transition-all hover:scale-[1.01]"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
          {errorComment && <div className="text-xs text-rose-600 pt-0.5">{errorComment}</div>}
        </form>
      ) : (
        <div className="p-4 bg-slate-50 border border-slate-100 text-center text-xs text-slate-500 rounded-2xl">
          Please log in to participate and leave a reply on this chat topic.
        </div>
      )}

      {/* Discussion timeline comments list */}
      <div className="space-y-4">
        <h3 className="font-display font-bold text-lg text-slate-900 pt-2 flex items-center space-x-2">
          <MessageSquare className="w-4 h-4 text-indigo-500" />
          <span>Discussion Timeline ({comments.length})</span>
        </h3>

        {comments.length === 0 ? (
          <div className="p-8 text-center text-slate-500 text-xs bg-white rounded-2xl border border-slate-200 shadow-xs">
            No replies published on this topic yet. Be the first to express thoughts!
          </div>
        ) : (
          <div className="space-y-3.5">
            {comments.map((comment) => {
              const matchesOwnComment = currentUser && comment.userId === currentUser._id;
              const matchesPostAuthor = currentUser && post.author._id === currentUser._id;
              const canDelete = matchesOwnComment || matchesPostAuthor;

              return (
                <div
                  key={comment._id}
                  className="bg-white border border-slate-150 rounded-2xl p-4 flex items-start space-x-3.5 hover:bg-slate-50/50 transition-all shadow-xs"
                >
                  <img
                    onClick={() => onNavigateToUser(comment.user._id)}
                    src={comment.user.profileImage}
                    alt=""
                    className="w-10 h-10 rounded-full object-cover cursor-pointer ring-2 ring-indigo-50"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = `https://api.dicebear.com/7.x/adventurer/svg?seed=${comment.user.username}`;
                    }}
                  />
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <div
                        onClick={() => onNavigateToUser(comment.user._id)}
                        className="font-bold text-slate-800 hover:text-indigo-600 cursor-pointer"
                      >
                        {comment.user.displayName} <span className="font-normal text-[11px] text-slate-500">@{comment.user.username}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Calendar className="w-3.5 h-3.5 opacity-60" />
                        <span>{formatCommentDate(comment.createdAt)}</span>
                        {canDelete && (
                          <button
                            onClick={() => handleDeleteComment(comment._id)}
                            className="p-1 hover:text-rose-600 hover:bg-rose-50 rounded-lg text-slate-400 transition-all ml-1.5 cursor-pointer"
                            title="Delete Reply"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                    <p className="text-slate-700 text-sm whitespace-pre-wrap leading-relaxed">
                      {comment.content}
                    </p>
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
