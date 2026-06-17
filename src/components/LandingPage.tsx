import { Sparkles, Users, Heart, Share2, Compass, ArrowRight } from 'lucide-react';

interface LandingPageProps {
  onNavigate: (page: 'login' | 'signup') => void;
}

export default function LandingPage({ onNavigate }: LandingPageProps) {
  return (
    <div className="min-h-screen flex flex-col justify-between">
      {/* Hero Section */}
      <section className="relative px-6 py-20 md:py-32 overflow-hidden flex flex-col items-center justify-center text-center">
        {/* Background glow effects */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-72 md:w-[600px] h-72 md:h-[600px] bg-indigo-600/5 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-1/2 left-1/3 w-48 md:w-96 h-48 md:h-96 bg-purple-600/5 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-4xl mx-auto space-y-6 relative z-10">
          <div className="inline-flex items-center space-x-2 bg-indigo-50 text-indigo-600 px-4 py-1.5 rounded-full border border-indigo-100 text-xs md:text-sm font-medium animate-pulse mb-2">
            <Sparkles className="w-4 h-4" />
            <span>Discover the next generation of social interaction</span>
          </div>

          <h1 className="font-display font-extrabold text-4xl sm:text-6xl md:text-7xl tracking-tight text-slate-900 leading-tight">
            Connect & Share <br />
            <span className="bg-gradient-to-r from-indigo-600 via-indigo-500 to-purple-600 bg-clip-text text-transparent">
              Without Boundaries
            </span>
          </h1>

          <p className="text-slate-600 text-base md:text-xl max-w-2xl mx-auto font-light leading-relaxed">
            Yo-Chat redefines social microblogging. Powered by serverless fast storage, rich comments, instant profiles, follow circles, and AI caption support.
          </p>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={() => onNavigate('signup')}
              className="w-full sm:w-auto bg-gradient-to-r from-indigo-500 to-indigo-650 hover:from-indigo-600 hover:to-indigo-750 text-white font-semibold px-8 py-3.5 rounded-2xl shadow-lg shadow-indigo-500/10 transition-all flex items-center justify-center space-x-2 group shrink-0 cursor-pointer"
            >
              <span>Get Started Free</span>
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
            <button
              onClick={() => onNavigate('login')}
              className="w-full sm:w-auto bg-white hover:bg-slate-50 text-slate-750 font-semibold px-8 py-3.5 rounded-2xl border border-slate-200 transition-all text-center cursor-pointer shadow-xs"
            >
              Login to Account
            </button>
          </div>
        </div>
      </section>

      {/* Features Overview */}
      <section className="px-6 py-16 bg-slate-50/50 border-y border-slate-200/80">
        <div className="max-w-7xl mx-auto">
          <div className="text-center space-y-3 mb-16">
            <h2 className="font-display font-bold text-3xl md:text-4xl text-slate-900">
              Packed with Core Social Pillars
            </h2>
            <p className="text-slate-500 max-w-xl mx-auto text-sm">
              Everything you expect from an elite social platform, designed with desktop precision and fluid speed.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <div className="glass-panel p-6 rounded-2xl space-y-4 hover:border-indigo-500/30 hover:scale-[1.01] transition-all bg-white">
              <div className="bg-indigo-50 w-12 h-12 rounded-xl flex items-center justify-center text-indigo-600">
                <Users className="w-6 h-6" />
              </div>
              <h3 className="font-semibold text-lg text-slate-900">Rich User Circles</h3>
              <p className="text-slate-600 text-sm leading-relaxed">
                Connect deeply with follow & unfollow models. Explore follower counts, following directories, custom bios, and avatars to curate your private ring.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="glass-panel p-6 rounded-2xl space-y-4 hover:border-indigo-500/30 hover:scale-[1.01] transition-all bg-white">
              <div className="bg-purple-50 w-12 h-12 rounded-xl flex items-center justify-center text-purple-600">
                <Sparkles className="w-6 h-6" />
              </div>
              <h3 className="font-semibold text-lg text-slate-900">AI Caption Assist</h3>
              <p className="text-slate-600 text-sm leading-relaxed">
                Stuck on a title? Drop a quick draft or mood, and our server-side integration powered by Google Gemini will produce an eye-catching creative caption.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="glass-panel p-6 rounded-2xl space-y-4 hover:border-indigo-500/30 hover:scale-[1.01] transition-all bg-white">
              <div className="bg-emerald-50 w-12 h-12 rounded-xl flex items-center justify-center text-emerald-600">
                <Heart className="w-6 h-6" />
              </div>
              <h3 className="font-semibold text-lg text-slate-900">Interactive Feed</h3>
              <p className="text-slate-600 text-sm leading-relaxed">
                Post ideas with instant image upload attachment, react dynamically with zero-duplicate likes, and discuss thoughts in robust thread timelines.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose Yo-Chat */}
      <section className="px-6 py-20 max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        <div className="space-y-6">
          <h2 className="font-display font-extrabold text-3xl md:text-4xl text-slate-900 tracking-tight leading-tight">
            Designed for Creators, <br />
            Configured for Absolute Speed.
          </h2>
          <p className="text-slate-600 leading-relaxed font-light">
            Yo-Chat uses zero bloated libraries. We build around lightning quick responses, lightweight payloads, JWT-based secure sessions, and beautiful minimal structures. Whether on desktop or mobile, it stays ultra-fluid.
          </p>

          <ul className="space-y-3.5">
            {[
              'Password protection using optimized bcrypt algorithms',
              'Completely client-server synced state machine',
              'Real-time updates via responsive file persistence',
              'Seamless base64 and filesystem image rendering support',
            ].map((item, index) => (
              <li key={index} className="flex items-center space-x-3 text-slate-600 text-sm">
                <div className="bg-indigo-50 border border-indigo-100 p-1 rounded-full text-indigo-600">
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="relative rounded-2xl overflow-hidden shadow-lg border border-slate-200 aspect-video glass-panel bg-white flex flex-col justify-center items-center p-8 text-center space-y-4">
          <div className="absolute top-2.5 left-3 flex space-x-1.5">
            <span className="w-2.5 h-2.5 bg-red-400 rounded-full" />
            <span className="w-2.5 h-2.5 bg-yellow-400 rounded-full" />
            <span className="w-2.5 h-2.5 bg-green-400 rounded-full" />
          </div>
          <Compass className="w-14 h-14 text-indigo-500 animate-spin-slow" />
          <div className="space-y-2">
            <div className="font-semibold text-slate-900">Join Suggested Circles</div>
            <div className="text-slate-500 text-xs max-w-sm">
              Discover active creators on the sidebar, follow trending ideas, and build your own voice today.
            </div>
          </div>
        </div>
      </section>

      {/* Call To Action */}
      <section className="relative bg-white rounded-3xl mx-6 mb-16 p-8 md:p-16 text-center max-w-5xl md:mx-auto w-[calc(100%-3rem)] md:w-full overflow-hidden border border-slate-200">
        <div className="absolute -bottom-10 -right-10 w-44 md:w-80 h-44 md:h-80 bg-indigo-500/5 rounded-full blur-3xl" />
        <div className="absolute -top-10 -left-10 w-44 md:w-80 h-44 md:h-80 bg-purple-500/5 rounded-full blur-3xl" />

        <div className="max-w-2xl mx-auto space-y-6 relative z-10">
          <h2 className="font-display font-bold text-3xl md:text-5xl text-slate-900 tracking-tight">
            Ready to Speak Your Mind?
          </h2>
          <p className="text-slate-600 font-light text-sm md:text-base">
            Create an account in less than 30 seconds. No credit card required, 100% free to chat and share with friends.
          </p>
          <button
            onClick={() => onNavigate('signup')}
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 px-8 rounded-2xl shadow-md shadow-indigo-500/10 transition-all inline-flex items-center space-x-2 shrink-0 cursor-pointer"
          >
            <span>Create Free Account</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="px-6 py-8 border-t border-slate-200 bg-white text-center text-slate-500 text-xs md:text-sm">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <span className="font-display font-bold text-sm text-slate-800">Yo-Chat © 2026.</span> All rights reserved. Registered under standard cloud hosting structures.
          </div>
          <div className="flex space-x-4">
            <span className="hover:text-slate-800 cursor-pointer">Privacy</span>
            <span>•</span>
            <span className="hover:text-slate-800 cursor-pointer">Terms</span>
            <span>•</span>
            <span className="hover:text-slate-800 cursor-pointer">API Specs</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
