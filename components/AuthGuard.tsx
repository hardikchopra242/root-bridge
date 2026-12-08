'use client';

import { useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, User } from 'firebase/auth';
import { auth, googleProvider } from '@/lib/firebase';
import { Loader2, TreePine, Share2, Shield, Zap, Layout, Download, MousePointer2, User as UserIcon } from 'lucide-react';
import { ThemeToggle } from '@/components/ThemeToggle';

export default function AuthGuard({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleLogin = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      console.error('Login error:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-[#0a0a0a]">
        <Loader2 className="w-8 h-8 animate-spin text-gray-400 dark:text-white/50" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-[#0a0a0a] text-gray-900 dark:text-white transition-colors duration-300">
        <header className="px-6 py-6 flex items-center justify-between max-w-7xl mx-auto w-full">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gray-900 dark:bg-white rounded-xl flex items-center justify-center">
              <svg className="w-6 h-6 text-white dark:text-black" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
            </div>
            <h1 className="text-2xl font-bold tracking-tight">RootBridge</h1>
          </div>
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <button
              onClick={handleLogin}
              className="text-sm font-medium px-3.5 py-2 rounded-lg text-gray-700 dark:text-white/90 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-white/10 transition-colors cursor-pointer"
            >
              Sign In
            </button>
          </div>
        </header>

        <main className="flex-1 flex flex-col items-center px-6 text-center max-w-6xl mx-auto w-full py-20">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gray-100 dark:bg-white/10 text-sm font-medium text-gray-600 dark:text-white/70 mb-8 border border-gray-200 dark:border-white/10">
            <span className="w-2 h-2 rounded-full bg-green-500"></span>
            Now with intelligent auto-layout
          </div>
          <h2 className="text-5xl sm:text-7xl font-bold tracking-tight mb-8 leading-tight">
            Map your family history, <br className="hidden sm:block" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600 dark:from-blue-400 dark:to-purple-400">
              beautifully.
            </span>
          </h2>
          <p className="text-xl text-gray-500 dark:text-white/60 mb-12 max-w-2xl leading-relaxed mx-auto">
            RootBridge is a modern, interactive genealogy workspace. Build your family tree, preserve memories, and bridge roots across generations with ease.
          </p>
          
          <button
            onClick={handleLogin}
            className="flex items-center justify-center gap-3 bg-gray-900 dark:bg-white text-white dark:text-black rounded-full px-8 py-4 text-lg font-medium hover:bg-gray-800 dark:hover:bg-gray-100 transition-all hover:scale-105 shadow-xl hover:shadow-2xl cursor-pointer mb-24"
          >
            <svg className="w-6 h-6" viewBox="0 0 24 24">
              <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
              <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
              <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
              <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
            </svg>
            Get Started for Free
          </button>

          {/* Feature Sections */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 w-full text-left mb-32">
            <div className="space-y-4">
              <div className="w-12 h-12 bg-blue-50 dark:bg-blue-500/10 rounded-2xl flex items-center justify-center text-blue-600 dark:text-blue-400">
                <TreePine className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold">Interactive Trees</h3>
              <p className="text-gray-500 dark:text-white/50 leading-relaxed">
                Build complex family hierarchies with a simple drag-and-drop interface. Add parents, spouses, and children with a single click.
              </p>
            </div>
            <div className="space-y-4">
              <div className="w-12 h-12 bg-purple-50 dark:bg-purple-500/10 rounded-2xl flex items-center justify-center text-purple-600 dark:text-purple-400">
                <Zap className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold">Auto-Layout</h3>
              <p className="text-gray-500 dark:text-white/50 leading-relaxed">
                Tired of messy trees? Our intelligent algorithm automatically organizes your family members for maximum clarity and beauty.
              </p>
            </div>
            <div className="space-y-4">
              <div className="w-12 h-12 bg-amber-50 dark:bg-amber-500/10 rounded-2xl flex items-center justify-center text-amber-600 dark:text-amber-400">
                <Share2 className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold">Easy Export</h3>
              <p className="text-gray-500 dark:text-white/50 leading-relaxed">
                Download your family tree as a portable JSON file. Share it with relatives or keep it as a permanent digital archive.
              </p>
            </div>
          </div>

          {/* Visual Showcase */}
          <div className="w-full bg-white dark:bg-[#111] rounded-[2.5rem] border border-gray-200 dark:border-white/10 p-4 sm:p-8 shadow-2xl mb-32 overflow-hidden relative group">
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-white/50 dark:to-black/50 pointer-events-none" />
            <div className="flex items-center justify-between mb-8 px-4">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-red-400" />
                <div className="w-3 h-3 rounded-full bg-amber-400" />
                <div className="w-3 h-3 rounded-full bg-green-400" />
              </div>
              <div className="px-4 py-1.5 bg-gray-100 dark:bg-white/5 rounded-full text-xs font-medium text-gray-500 dark:text-white/40">
                rootbridge / workspace / family-heritage
              </div>
              <div className="w-8" />
            </div>
            
            <div className="aspect-[16/9] bg-gray-50 dark:bg-[#0a0a0a] rounded-2xl border border-gray-100 dark:border-white/5 flex items-center justify-center relative overflow-hidden">
               {/* Mock Tree Visualization */}
               <div className="flex flex-col items-center gap-16 scale-75 sm:scale-100">
                  <div className="w-48 h-24 bg-white dark:bg-[#1a1a1a] border-2 border-amber-400 dark:border-amber-500/50 rounded-2xl shadow-xl flex items-center p-3 gap-3">
                    <div className="w-10 h-10 rounded-full bg-gray-100 dark:bg-white/10 flex items-center justify-center"><UserIcon className="w-6 h-6 text-gray-400" /></div>
                    <div className="text-left"><div className="font-bold text-sm">John Smith</div><div className="text-[10px] text-gray-400 uppercase">Root</div></div>
                  </div>
                  <div className="flex gap-12">
                    <div className="w-48 h-24 bg-white dark:bg-[#1a1a1a] border border-gray-200 dark:border-white/10 rounded-2xl shadow-lg flex items-center p-3 gap-3">
                      <div className="w-10 h-10 rounded-full bg-blue-50 dark:bg-blue-500/10 flex items-center justify-center"><UserIcon className="w-6 h-6 text-blue-400" /></div>
                      <div className="text-left"><div className="font-bold text-sm">David Smith</div><div className="text-[10px] text-gray-400 uppercase">Child</div></div>
                    </div>
                    <div className="w-48 h-24 bg-white dark:bg-[#1a1a1a] border border-gray-200 dark:border-white/10 rounded-2xl shadow-lg flex items-center p-3 gap-3">
                      <div className="w-10 h-10 rounded-full bg-rose-50 dark:bg-rose-500/10 flex items-center justify-center"><UserIcon className="w-6 h-6 text-rose-400" /></div>
                      <div className="text-left"><div className="font-bold text-sm">Sarah Smith</div><div className="text-[10px] text-gray-400 uppercase">Child</div></div>
                    </div>
                  </div>
               </div>
               {/* Floating UI elements */}
               <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-2 bg-white/90 dark:bg-[#111]/90 backdrop-blur-md p-2 rounded-2xl border border-gray-200 dark:border-white/10 shadow-2xl">
                  <div className="w-8 h-8 rounded-lg bg-gray-100 dark:bg-white/10 flex items-center justify-center"><Layout className="w-4 h-4" /></div>
                  <div className="w-8 h-8 rounded-lg bg-gray-100 dark:bg-white/10 flex items-center justify-center"><MousePointer2 className="w-4 h-4" /></div>
                  <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center shadow-lg"><Download className="w-4 h-4" /></div>
               </div>
            </div>
          </div>

          {/* Trust Section */}
          <div className="max-w-3xl mx-auto space-y-12">
            <h3 className="text-3xl font-bold">Secure and Private</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
              <div className="flex items-start gap-4 text-left">
                <div className="w-10 h-10 rounded-full bg-green-50 dark:bg-green-500/10 flex items-center justify-center shrink-0 text-green-600 dark:text-green-400">
                  <Shield className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold mb-1">Data Ownership</h4>
                  <p className="text-sm text-gray-500 dark:text-white/50">Your data is yours. We never sell or share your family history with third parties.</p>
                </div>
              </div>
              <div className="flex items-start gap-4 text-left">
                <div className="w-10 h-10 rounded-full bg-blue-50 dark:bg-blue-500/10 flex items-center justify-center shrink-0 text-blue-600 dark:text-blue-400">
                  <Layout className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold mb-1">Cloud Sync</h4>
                  <p className="text-sm text-gray-500 dark:text-white/50">Access your trees from any device. Changes are synced in real-time across all your browsers.</p>
                </div>
              </div>
            </div>
          </div>
        </main>
        
        <footer className="py-8 text-center text-gray-400 dark:text-white/40 text-sm">
          &copy; {new Date().getFullYear()} RootBridge. All rights reserved.
        </footer>
      </div>
    );
  }

  return <>{children}</>;
}
