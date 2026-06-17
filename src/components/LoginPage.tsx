import React, { useState } from 'react';
import { api } from '../api';
import { User } from '../types';
import { LogIn, Mail, Lock, AlertCircle, ArrowRight, Eye, EyeOff } from 'lucide-react';

interface LoginPageProps {
  onLoginSuccess: (user: User, token: string) => void;
  onNavigateToSignup: () => void;
}

export default function LoginPage({ onLoginSuccess, onNavigateToSignup }: LoginPageProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please fill in all layout credentials.');
      return;
    }

    setIsLoading(true);
    setError('');
    try {
      const res = await api.login({ email, password });
      if (res.token && res.user) {
        onLoginSuccess(res.user, res.token);
      }
    } catch (err: any) {
      setError(err.message || 'Authentication failed. Please verify credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto my-16 p-8 glass-panel rounded-3xl border border-slate-250 shadow-lg relative overflow-hidden bg-white">
      {/* Visual background glow */}
      <div className="absolute -top-12 -right-12 w-32 h-32 bg-indigo-500/5 rounded-full blur-2xl pointer-events-none" />

      <div className="text-center mb-8 relative z-10">
        <h2 className="font-display font-bold text-3xl text-slate-900">Welcome Back</h2>
        <p className="text-slate-500 text-sm mt-1">Provide your credentials to access Yo-Chat</p>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-rose-50 border border-rose-100 rounded-2xl flex items-start space-x-3 text-rose-600 text-sm">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5 relative z-10">
        <div className="space-y-2">
          <label className="text-xs font-semibold text-slate-750 block uppercase tracking-wider">
            Email or Username
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <Mail className="w-4 h-4" />
            </div>
            <input
              type="text"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-slate-50/80 rounded-xl py-3 pl-10 pr-4 text-slate-900 placeholder-slate-400 border border-slate-200 focus:outline-none focus:ring-4 focus:ring-indigo-100 focus:border-indigo-400 text-sm transition-all"
              placeholder="e.g. Elena or elena@example.com"
              required
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-semibold text-slate-750 block uppercase tracking-wider">Password</label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <Lock className="w-4 h-4" />
            </div>
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-slate-50/80 rounded-xl py-3 pl-10 pr-10 text-slate-900 placeholder-slate-400 border border-slate-200 focus:outline-none focus:ring-4 focus:ring-indigo-100 focus:border-indigo-400 text-sm transition-all"
              placeholder="••••••••"
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-indigo-600 transition-all cursor-pointer"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full bg-gradient-to-r from-indigo-500 to-indigo-600 hover:from-indigo-620 hover:to-indigo-720 text-white font-semibold py-3.5 rounded-2xl shadow-md shadow-indigo-500/10 transition-all duration-200 flex items-center justify-center space-x-2 shrink-0 cursor-pointer disabled:opacity-50"
        >
          <LogIn className="w-4 h-4" />
          <span>{isLoading ? 'Authenticating...' : 'Sign In'}</span>
        </button>
      </form>

      <div className="mt-8 text-center text-xs text-slate-500 relative z-10 border-t border-slate-100 pt-6">
        <span>Don't have an account yet? </span>
        <button
          onClick={onNavigateToSignup}
          className="text-indigo-600 hover:text-indigo-700 font-semibold inline-flex items-center space-x-1 cursor-pointer"
        >
          <span>Create an Account</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
