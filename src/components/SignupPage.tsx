import React, { useState } from 'react';
import { api } from '../api';
import { User } from '../types';
import { UserPlus, User as UserIcon, Type, Mail, Lock, FileText, Camera, AlertCircle, ArrowRight } from 'lucide-react';

interface SignupPageProps {
  onSignupSuccess: (user: User, token: string) => void;
  onNavigateToLogin: () => void;
}

export default function SignupPage({ onSignupSuccess, onNavigateToLogin }: SignupPageProps) {
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [bio, setBio] = useState('');
  const [profileImage, setProfileImage] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfileImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !displayName || !email || !password) {
      setError('Username, display name, email, and password are required.');
      return;
    }

    if (username.length < 3) {
      setError('Username must be at least 3 characters long.');
      return;
    }

    setIsLoading(true);
    setError('');
    try {
      const payload = {
        username: username.trim(),
        displayName: displayName.trim(),
        email: email.trim().toLowerCase(),
        password,
        bio: bio.trim(),
        profileImage,
      };

      const res = await api.register(payload);
      if (res.token && res.user) {
        onSignupSuccess(res.user, res.token);
      }
    } catch (err: any) {
      setError(err.message || 'Registration failed. Try a different username or email.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto my-12 p-8 glass-panel rounded-3xl border border-slate-250 shadow-lg relative overflow-hidden bg-white">
      {/* Background radial highlight */}
      <div className="absolute -top-12 -left-12 w-32 h-32 bg-purple-500/5 rounded-full blur-2xl pointer-events-none" />

      <div className="text-center mb-6 relative z-10">
        <h2 className="font-display font-bold text-3xl text-slate-900">Join Yo-Chat</h2>
        <p className="text-slate-500 text-sm mt-1">Configure your personal profile and start posting</p>
      </div>

      {error && (
        <div className="mb-5 p-4 bg-rose-50 border border-rose-100 rounded-2xl flex items-start space-x-3 text-rose-600 text-sm">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4 relative z-10">
        {/* Profile Picture Upload Section */}
        <div className="flex flex-col items-center justify-center space-y-2 pb-2">
          <div className="relative group">
            <img
              src={profileImage || 'https://api.dicebear.com/7.x/adventurer/svg?seed=newuser'}
              alt="Avatar preview"
              className="w-20 h-20 rounded-full object-cover ring-4 ring-indigo-100 group-hover:ring-indigo-200 transition-all bg-slate-50"
            />
            <label className="absolute bottom-0 right-0 bg-indigo-600 hover:bg-indigo-700 text-white p-1.5 rounded-full cursor-pointer shadow-md transition-all border border-white">
              <Camera className="w-4 h-4" />
              <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
            </label>
          </div>
          <span className="text-slate-505 text-[11px] font-medium block">Upload Profile Photo (Optional)</span>
        </div>

        {/* Username */}
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <label className="text-[10px] font-semibold text-slate-700 uppercase tracking-wider block">Username</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <UserIcon className="w-3.5 h-3.5" />
              </div>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/\s/g, ''))}
                className="w-full bg-slate-50/80 rounded-xl py-2.5 pl-9 pr-3 text-slate-900 placeholder-slate-400 border border-slate-200 focus:outline-none focus:ring-4 focus:ring-indigo-100 focus:border-indigo-400 text-xs transition-all"
                placeholder="e.g. elena"
                required
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-semibold text-slate-700 uppercase tracking-wider block">
              Display Name
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <Type className="w-3.5 h-3.5" />
              </div>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full bg-slate-50/80 rounded-xl py-2.5 pl-9 pr-3 text-slate-900 placeholder-slate-400 border border-slate-200 focus:outline-none focus:ring-4 focus:ring-indigo-100 focus:border-indigo-400 text-xs transition-all"
                placeholder="e.g. Elena R"
                required
              />
            </div>
          </div>
        </div>

        {/* Email */}
        <div className="space-y-1">
          <label className="text-[10px] font-semibold text-slate-700 uppercase tracking-wider block">Email Address</label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
              <Mail className="w-3.5 h-3.5" />
            </div>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-slate-50/80 rounded-xl py-2.5 pl-9 pr-3 text-slate-900 placeholder-slate-400 border border-slate-200 focus:outline-none focus:ring-4 focus:ring-indigo-100 focus:border-indigo-400 text-xs transition-all"
              placeholder="e.g. elena@example.com"
              required
            />
          </div>
        </div>

        {/* Password */}
        <div className="space-y-1">
          <label className="text-[10px] font-semibold text-slate-700 uppercase tracking-wider block">Password</label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
              <Lock className="w-3.5 h-3.5" />
            </div>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-slate-50/80 rounded-xl py-2.5 pl-9 pr-3 text-slate-900 placeholder-slate-400 border border-slate-200 focus:outline-none focus:ring-4 focus:ring-indigo-100 focus:border-indigo-400 text-xs transition-all"
              placeholder="Min 6 characters"
              required
            />
          </div>
        </div>

        {/* Bio */}
        <div className="space-y-1">
          <label className="text-[10px] font-semibold text-slate-700 uppercase tracking-wider block">
            Bio (Optional)
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 pt-3 flex items-start pointer-events-none text-slate-400">
              <FileText className="w-3.5 h-3.5" />
            </div>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full bg-slate-50/80 rounded-xl py-2.5 pl-9 pr-3 text-slate-900 placeholder-slate-400 border border-slate-200 focus:outline-none focus:ring-4 focus:ring-indigo-100 focus:border-indigo-400 text-xs transition-all"
              placeholder="Tell other chatters about yourself..."
              rows={2}
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full bg-gradient-to-r from-indigo-500 to-indigo-600 hover:from-indigo-620 hover:to-indigo-720 text-white font-semibold py-3 rounded-2xl shadow-md shadow-indigo-500/10 transition-all duration-200 flex items-center justify-center space-x-2 shrink-0 cursor-pointer disabled:opacity-50 mt-2"
        >
          <UserPlus className="w-4 h-4" />
          <span>{isLoading ? 'Registrating...' : 'Create Account'}</span>
        </button>
      </form>

      <div className="mt-6 text-center text-xs text-slate-500 relative z-10 border-t border-slate-100 pt-5">
        <span>Already have an account? </span>
        <button
          onClick={onNavigateToLogin}
          className="text-indigo-600 hover:text-indigo-700 font-semibold inline-flex items-center space-x-1 cursor-pointer"
        >
          <span>Login here</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
