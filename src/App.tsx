import { useState, useEffect } from 'react';
import { User, Page, RouteState } from './types';
import Navbar from './components/Navbar';
import LandingPage from './components/LandingPage';
import LoginPage from './components/LoginPage';
import SignupPage from './components/SignupPage';
import FeedPage from './components/FeedPage';
import ProfilePage from './components/ProfilePage';
import PostDetailsPage from './components/PostDetailsPage';
import { api } from './api';

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [route, setRoute] = useState<RouteState>({ page: 'landing' });
  const [isLoadingSession, setIsLoadingSession] = useState(true);

  // Initialize and check for existing session on mount
  useEffect(() => {
    const initializeSession = async () => {
      const storedToken = localStorage.getItem('yo_chat_token');
      const storedUserId = localStorage.getItem('yo_chat_user_id');

      if (storedToken && storedUserId) {
        try {
          // Verify and pull updated user details on startup
          const userDetails = await api.getUserProfile(storedUserId);
          setCurrentUser(userDetails);
          setRoute({ page: 'feed' });
        } catch (err) {
          console.warn('Session expired or connection failed, cleared cache keys', err);
          localStorage.removeItem('yo_chat_token');
          localStorage.removeItem('yo_chat_user_id');
          setRoute({ page: 'landing' });
        }
      } else {
        setRoute({ page: 'landing' });
      }
      setIsLoadingSession(false);
    };

    initializeSession();
  }, []);

  // Set up responsive pushState and popState sync to support browser Back and Forward buttons seamlessly!
  useEffect(() => {
    const handlePopState = (event: PopStateEvent) => {
      if (event.state && event.state.page) {
        setRoute({
          page: event.state.page,
          params: event.state.params,
        });
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, []);

  // Update navigation and history stack
  const handleNavigate = (page: Page, params?: any) => {
    setRoute({ page, params });
    window.history.pushState({ page, params }, '', `#/${page}${params?.id ? `/${params.id}` : ''}`);
  };

  const handleLoginSuccess = (user: User, token: string) => {
    localStorage.setItem('yo_chat_token', token);
    localStorage.setItem('yo_chat_user_id', user._id);
    setCurrentUser(user);
    handleNavigate('feed');
  };

  const handleSignupSuccess = (user: User, token: string) => {
    localStorage.setItem('yo_chat_token', token);
    localStorage.setItem('yo_chat_user_id', user._id);
    setCurrentUser(user);
    handleNavigate('feed');
  };

  const handleLogout = () => {
    localStorage.removeItem('yo_chat_token');
    localStorage.removeItem('yo_chat_user_id');
    setCurrentUser(null);
    handleNavigate('landing');
  };

  if (isLoadingSession) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center text-slate-600 space-y-4">
        <div className="relative">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-4 w-4 bg-indigo-500 rounded-full animate-ping" />
        </div>
        <div className="text-center">
          <p className="font-display font-bold text-lg text-slate-800">Yo-Chat Systems</p>
          <p className="text-xs text-slate-500 font-light mt-0.5">Authorizing workspace tokens and databases...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-800 flex flex-col justify-between selection:bg-indigo-500/30 selection:text-white">
      <div>
        {/* Navigation Head */}
        <Navbar
          currentUser={currentUser}
          currentPage={route.page}
          onNavigate={handleNavigate}
          onLogout={handleLogout}
        />

        {/* Dynamic Area Loading */}
        <main className="animate-fadeIn">
          {route.page === 'landing' && (
            <LandingPage onNavigate={(target) => handleNavigate(target)} />
          )}

          {route.page === 'login' && (
            <LoginPage
              onLoginSuccess={handleLoginSuccess}
              onNavigateToSignup={() => handleNavigate('signup')}
            />
          )}

          {route.page === 'signup' && (
            <SignupPage
              onSignupSuccess={handleSignupSuccess}
              onNavigateToLogin={() => handleNavigate('login')}
            />
          )}

          {route.page === 'feed' && (
            <FeedPage
              currentUser={currentUser}
              onNavigateToUser={(userId) => handleNavigate('profile', { id: userId })}
              onNavigateToPost={(postId) => handleNavigate('post-details', { id: postId })}
            />
          )}

          {route.page === 'profile' && route.params?.id && (
            <ProfilePage
              userId={route.params.id}
              currentUser={currentUser}
              onRefreshCurrentUser={(updatedUser) => {
                setCurrentUser((prev) => (prev ? { ...prev, ...updatedUser } : null));
              }}
              onNavigateToUser={(userId) => handleNavigate('profile', { id: userId })}
              onNavigateToPost={(postId) => handleNavigate('post-details', { id: postId })}
            />
          )}

          {route.page === 'post-details' && route.params?.id && (
            <PostDetailsPage
              postId={route.params.id}
              currentUser={currentUser}
              onNavigateBack={() => handleNavigate('feed')}
              onNavigateToUser={(userId) => handleNavigate('profile', { id: userId })}
              onNavigateToPost={(postId) => handleNavigate('post-details', { id: postId })}
            />
          )}
        </main>
      </div>

      {/* Floating dynamic support widget details for guest users */}
      {!currentUser && route.page !== 'landing' && (
        <div className="text-center py-4 text-xs text-slate-500 border-t border-slate-200 bg-white/60">
          Yo-Chat is built for speed and powered by the latest fullstack technologies.
        </div>
      )}
    </div>
  );
}
