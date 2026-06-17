import React, { useState, useEffect } from 'react';
import { api } from '../api';
import { User, Post, UserShort } from '../types';
import PostCard from './PostCard';
import { Edit2, LogOut, Camera, Users, Calendar, AtSign, Globe, Check, X, Grid, LayoutList } from 'lucide-react';

interface ProfilePageProps {
  userId: string;
  currentUser: User | null;
  onRefreshCurrentUser: (updatedUser: User) => void;
  onNavigateToUser: (userId: string) => void;
  onNavigateToPost: (postId: string) => void;
}

export default function ProfilePage({
  userId,
  currentUser,
  onRefreshCurrentUser,
  onNavigateToUser,
  onNavigateToPost,
}: ProfilePageProps) {
  const [profile, setProfile] = useState<User | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Edit fields
  const [isEditing, setIsEditing] = useState(false);
  const [editDisplayName, setEditDisplayName] = useState('');
  const [editBio, setEditBio] = useState('');
  const [editUsername, setEditUsername] = useState('');
  const [editPic, setEditPic] = useState('');
  const [isSubmittingEdit, setIsSubmittingEdit] = useState(false);
  const [errorEdit, setErrorEdit] = useState('');

  // Overlay modual listings
  const [overlayTitle, setOverlayTitle] = useState<'followers' | 'following' | null>(null);

  // Following state info on loading
  const [isFollowing, setIsFollowing] = useState(false);
  const [isFollowTransitioning, setIsFollowTransitioning] = useState(false);

  const isOwnProfile = currentUser ? currentUser._id === userId : false;

  const loadProfile = async () => {
    setIsLoading(true);
    try {
      // 1. Load profile details
      const profileData = await api.getUserProfile(userId);
      setProfile(profileData);

      // Load initial edit variables
      setEditDisplayName(profileData.displayName);
      setEditBio(profileData.bio);
      setEditUsername(profileData.username);
      setEditPic(profileData.profileImage);

      // Check if current user is following this profile
      if (currentUser) {
        setIsFollowing(profileData.followers.includes(currentUser._id));
      }

      // 2. Load user's own posts directly
      const allPosts: Post[] = await api.getPosts();
      const userOwnPosts = allPosts.filter((p) => p.author._id === userId);
      setPosts(userOwnPosts);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, [userId, currentUser]);

  const handleFollowAction = async () => {
    if (!currentUser || isFollowTransitioning) return;
    setIsFollowTransitioning(true);

    try {
      const res = await api.followUser(userId);
      setIsFollowing(res.following);
      
      // Update profile stats counter locally
      if (profile) {
        const updatedFollowersList = [...profile.followers];
        if (res.following) {
          updatedFollowersList.push(currentUser._id);
        } else {
          const idx = updatedFollowersList.indexOf(currentUser._id);
          if (idx !== -1) updatedFollowersList.splice(idx, 1);
        }

        setProfile((prev) =>
          prev
            ? {
                ...prev,
                followers: updatedFollowersList,
              }
            : null
        );
      }
    } catch (err) {
      alert('Failed to handle follow action');
    } finally {
      setIsFollowTransitioning(false);
    }
  };

  const handleEditPicChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setEditPic(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editDisplayName.trim()) {
      setErrorEdit('Display name cannot be empty');
      return;
    }

    setIsSubmittingEdit(true);
    setErrorEdit('');

    try {
      const res = await api.updateProfile(userId, {
        displayName: editDisplayName.trim(),
        bio: editBio.trim(),
        username: editUsername.trim(),
        profileImage: editPic,
      });

      // Update local profile and bubble update to top App component
      setProfile((prev) => (prev ? { ...prev, ...res.user } : null));
      onRefreshCurrentUser(res.user);
      setIsEditing(false);
    } catch (err: any) {
      setErrorEdit(err.message || 'Failed to update user profile');
    } finally {
      setIsSubmittingEdit(false);
    }
  };

  if (isLoading) {
    return (
      <div className="text-center py-24 text-slate-550 flex flex-col items-center justify-center space-y-3">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600" />
        <p className="text-sm font-light">Retrieving profile and workspace analytics...</p>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="max-w-md mx-auto my-12 text-center p-8 bg-white border border-slate-200 rounded-3xl shadow-sm">
        <X className="w-12 h-12 text-rose-500 mx-auto mb-3" />
        <h3 className="font-bold text-slate-900 text-lg">Failed to retrieve profile</h3>
        <p className="text-slate-500 text-sm mt-1">This user account may have been modified or deleted.</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 md:px-8 py-8 space-y-8 relative">
      {/* Profile Overview Card */}
      <div className="glass-panel rounded-3xl p-6 md:p-8 border border-slate-200 shadow-md relative overflow-hidden bg-white animate-fadeIn">
        {/* Colorful backdrop header effect */}
        <div className="absolute top-0 inset-x-0 h-32 bg-slate-50 pointer-events-none" />

        <div className="relative flex flex-col md:flex-row items-center md:items-end justify-between gap-6 pt-12 z-10">
          <div className="flex flex-col md:flex-row items-center md:items-end space-x-0 md:space-x-6 text-center md:text-left">
            <img
              src={profile.profileImage}
              alt={profile.displayName}
              className="w-24 h-24 md:w-28 md:h-28 rounded-full object-cover ring-4 ring-indigo-50 bg-slate-100 shadow-md"
              onError={(e) => {
                (e.target as HTMLImageElement).src = `https://api.dicebear.com/7.x/adventurer/svg?seed=${profile.username}`;
              }}
            />
            <div className="space-y-1 mt-4 md:mt-0">
              <h2 className="font-display font-bold text-2xl md:text-3xl text-slate-900 flex items-center justify-center md:justify-start space-x-2">
                <span>{profile.displayName}</span>
              </h2>
              <div className="text-slate-500 text-sm flex items-center justify-center md:justify-start space-x-1.5 md:space-x-1">
                <AtSign className="w-3.5 h-3.5 text-indigo-655 shrink-0" />
                <span className="font-mono">@{profile.username}</span>
              </div>
            </div>
          </div>

          <div className="flex gap-3 shrink-0">
            {isOwnProfile ? (
              <button
                onClick={() => setIsEditing(true)}
                className="bg-white hover:bg-slate-50 border border-slate-200 p-3 rounded-2xl text-slate-800 font-semibold flex items-center space-x-2 transition-all cursor-pointer text-sm shadow-xs"
              >
                <Edit2 className="w-4 h-4 text-indigo-600" />
                <span>Edit Profile</span>
              </button>
            ) : (
              currentUser && (
                <button
                  onClick={handleFollowAction}
                  disabled={isFollowTransitioning}
                  className={`px-8 py-3 rounded-2xl font-semibold text-sm shadow-md transition-all cursor-pointer shrink-0 ${
                    isFollowing
                      ? 'bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200'
                      : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-500/8'
                  }`}
                >
                  {isFollowing ? 'Unfollow' : 'Follow'}
                </button>
              )
            )}
          </div>
        </div>

        {/* Bio content */}
        <div className="mt-8 border-t border-slate-100 pt-6">
          <h4 className="text-[10px] font-semibold text-slate-400 block uppercase tracking-wider mb-2">About chatter</h4>
          <p className="text-slate-700 text-sm leading-relaxed max-w-2xl whitespace-pre-wrap">
            {profile.bio || "No description provided yet. Let's start chatting!"}
          </p>
        </div>

        {/* Dynamic Stats Counters */}
        <div className="grid grid-cols-3 gap-4 mt-8 bg-slate-50 p-4 rounded-2xl border border-slate-150">
          <div className="text-center">
            <div className="font-display font-bold text-xl md:text-3xl text-slate-900">{posts.length}</div>
            <div className="text-[10px] uppercase font-semibold text-slate-500 tracking-wider mt-0.5">Posts</div>
          </div>

          <div
            onClick={() => {
              if (profile.followersList && profile.followersList.length > 0) {
                setOverlayTitle('followers');
              }
            }}
            className="text-center cursor-pointer hover:bg-slate-100/60 rounded-xl py-1 transition-all"
          >
            <div className="font-display font-bold text-xl md:text-3xl text-slate-900">{profile.followers.length}</div>
            <div className="text-[10px] uppercase font-semibold text-slate-500 tracking-wider mt-0.5 flex items-center justify-center space-x-1">
              <span>Followers</span>
            </div>
          </div>

          <div
            onClick={() => {
              if (profile.followingList && profile.followingList.length > 0) {
                setOverlayTitle('following');
              }
            }}
            className="text-center cursor-pointer hover:bg-slate-100/60 rounded-xl py-1 transition-all"
          >
            <div className="font-display font-bold text-xl md:text-3xl text-slate-900">{profile.following.length}</div>
            <div className="text-[10px] uppercase font-semibold text-slate-500 tracking-wider mt-0.5">Following</div>
          </div>
        </div>
      </div>

      {/* Edit Profile Modal Dialog */}
      {isEditing && (
        <div className="fixed inset-0 z-50 bg-slate-900/65 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="glass-panel bg-white border border-slate-200 shadow-xl w-full max-w-md rounded-3xl p-6 relative overflow-hidden animate-fadeIn">
            <h3 className="font-display font-bold text-xl text-slate-900 mb-4 flex items-center space-x-2">
              <Edit2 className="w-5 h-5 text-indigo-600" />
              <span>Modify space configurations</span>
            </h3>

            {errorEdit && <div className="p-3 bg-rose-50 border border-rose-100 text-rose-600 text-xs rounded-xl mb-4">{errorEdit}</div>}

            <form onSubmit={handleProfileUpdate} className="space-y-4">
              {/* Picture Upload in modal */}
              <div className="flex flex-col items-center justify-center space-y-2 pb-2">
                <div className="relative group">
                  <img
                    src={editPic || 'https://api.dicebear.com/7.x/adventurer/svg?seed=preview'}
                    alt="Edit Profile"
                    className="w-16 h-16 rounded-full object-cover ring-4 ring-indigo-50 bg-slate-50"
                  />
                  <label className="absolute bottom-0 right-0 bg-indigo-600 hover:bg-indigo-700 text-white p-1.5 rounded-full cursor-pointer border-2 border-white shadow-md">
                    <Camera className="w-3.5 h-3.5" />
                    <input type="file" accept="image/*" className="hidden" onChange={handleEditPicChange} />
                  </label>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-semibold text-slate-500 block uppercase tracking-wider">Username</label>
                <input
                  type="text"
                  value={editUsername}
                  onChange={(e) => setEditUsername(e.target.value.toLowerCase().replace(/\s/g, ''))}
                  className="w-full bg-slate-50/50 text-slate-900 border border-slate-200 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100 focus:outline-none text-xs rounded-xl py-2 px-3 transition-all"
                  placeholder="Username"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-semibold text-slate-500 block uppercase tracking-wider">Display Name</label>
                <input
                  type="text"
                  value={editDisplayName}
                  onChange={(e) => setEditDisplayName(e.target.value)}
                  className="w-full bg-slate-50/50 text-slate-900 border border-slate-200 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100 focus:outline-none text-xs rounded-xl py-2 px-3 transition-all"
                  placeholder="Display Name"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-semibold text-slate-500 block uppercase tracking-wider">Profile Bio</label>
                <textarea
                  value={editBio}
                  onChange={(e) => setEditBio(e.target.value)}
                  className="w-full bg-slate-50/50 text-slate-900 border border-slate-200 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100 focus:outline-none text-xs rounded-xl py-2 px-3 transition-all"
                  placeholder="Write a tiny bio..."
                  rows={3}
                />
              </div>

              <div className="flex gap-2.5 pt-4">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-705 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer"
                >
                  Discard
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingEdit}
                  className="flex-1 bg-gradient-to-r from-indigo-500 to-indigo-600 hover:from-indigo-620 hover:to-indigo-720 text-white py-2.5 rounded-xl text-xs font-semibold transition-all disabled:opacity-50 cursor-pointer"
                >
                  {isSubmittingEdit ? 'Saving...' : 'Save Profile'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Followers & Following Lists Overlay Modals */}
      {overlayTitle && (
        <div className="fixed inset-0 z-50 bg-slate-900/65 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="glass-panel border border-slate-200 w-full max-w-sm rounded-3xl p-5 relative max-h-[400px] flex flex-col justify-between overflow-hidden bg-white shadow-xl animate-fadeIn">
            <div>
              <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
                <h3 className="font-display font-semibold text-slate-900 capitalize text-base flex items-center space-x-2">
                  <Users className="w-4 h-4 text-indigo-600" />
                  <span>{overlayTitle === 'followers' ? 'Followers Directory' : 'Following Circle'}</span>
                </h3>
                <button onClick={() => setOverlayTitle(null)} className="text-slate-400 hover:text-slate-800 transition-all cursor-pointer">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-3.5 overflow-y-auto max-h-[250px] pr-2">
                {((overlayTitle === 'followers' ? profile.followersList : profile.followingList) || []).map((user: UserShort) => (
                  <div
                     key={user._id}
                     onClick={() => {
                       setOverlayTitle(null);
                       onNavigateToUser(user._id);
                     }}
                     className="flex items-center space-x-3 hover:bg-slate-50 p-2 rounded-xl cursor-pointer group transition-all"
                  >
                    <img
                      src={user.profileImage}
                      alt={user.displayName}
                      className="w-10 h-10 rounded-full object-cover group-hover:scale-105 transition-all bg-slate-100"
                    />
                    <div>
                      <div className="font-semibold text-xs text-slate-850 group-hover:text-indigo-600 transition-all">
                        {user.displayName}
                      </div>
                      <div className="text-[10px] text-slate-500">@{user.username}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <button
              onClick={() => setOverlayTitle(null)}
              className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 py-2.5 rounded-xl text-xs font-semibold mt-4 transition-all cursor-pointer text-center"
            >
              Close directory
            </button>
          </div>
        </div>
      )}

      {/* Grid List headers */}
      <div className="border-t border-slate-150 pt-8">
        <h3 className="font-display font-semibold text-lg text-slate-900 mb-6">Published Topics ({posts.length})</h3>

        {posts.length === 0 ? (
          <div className="glass-panel rounded-2xl p-12 text-center text-slate-500 bg-white border border-slate-200 shadow-xs">
            <LayoutList className="w-12 h-12 text-slate-400 mx-auto mb-2.5" />
            <p className="font-semibold text-slate-900">This chatter has not published posts yet</p>
            <p className="text-xs text-slate-500 mt-1">Check back soon for content developments!</p>
          </div>
        ) : (
          <div className="space-y-4">
            {posts.map((post) => (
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
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
