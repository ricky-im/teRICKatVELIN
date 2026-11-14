import React, { useMemo } from 'react';
import { Home, Camera, Images, PenSquare, Lock, Unlock, Sparkles, Heart } from 'lucide-react';
import { useKeepsake } from '../context/KeepsakeContext';
import { ActiveTab } from '../types';

export const Navbar: React.FC = () => {
  const {
    activeTab,
    setActiveTab,
    snaps,
    isAdminUnlocked,
    lockAdmin,
    relationshipStartDate,
    floatingPetalsEnabled,
    setFloatingPetalsEnabled,
  } = useKeepsake();

  // Calculate days together
  const daysTogether = useMemo(() => {
    try {
      const start = new Date(relationshipStartDate).getTime();
      const now = new Date().getTime();
      const diff = Math.max(0, now - start);
      return Math.floor(diff / (1000 * 60 * 60 * 24));
    } catch {
      return 1;
    }
  }, [relationshipStartDate]);

  const navItems: { id: ActiveTab; label: string; icon: React.ReactNode; badge?: number }[] = [
    {
      id: 'home',
      label: 'Home',
      icon: <Home className="w-5 h-5" />,
    },
    {
      id: 'camera',
      label: 'Camera',
      icon: <Camera className="w-5 h-5" />,
    },
    {
      id: 'snaps',
      label: 'Snaps',
      icon: <Images className="w-5 h-5" />,
      badge: snaps.length,
    },
    {
      id: 'admin',
      label: 'Studio',
      icon: <PenSquare className="w-5 h-5" />,
    },
  ];

  return (
    <>
      {/* Top Header Bar */}
      <header className="sticky top-0 z-30 w-full bg-cream-50/80 backdrop-blur-md border-b border-rosegold-200/50 transition-all">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          {/* Logo / Brand */}
          <button
            onClick={() => setActiveTab('home')}
            className="group flex items-center space-x-2.5 text-left focus:outline-none"
          >
            <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-rose-400 via-rose-300 to-amber-200 flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
              <Heart className="w-4 h-4 text-white fill-white animate-pulse" />
            </div>
            <div>
              <span className="font-serif text-lg sm:text-xl font-bold tracking-tight text-stone-800 flex items-center gap-1.5">
                Forever & Always
                <span className="hidden sm:inline-block text-xs font-sans font-medium px-2 py-0.5 rounded-full bg-rose-100 text-rose-600 border border-rose-200/60">
                  Keepsake
                </span>
              </span>
              <p className="font-cormorant italic text-xs text-rosegold-500 hidden sm:block -mt-1">
                A love letter written in moments
              </p>
            </div>
          </button>

          {/* Right Header Badges */}
          <div className="flex items-center space-x-2 sm:space-x-3">
            {/* Days Together Pill */}
            <div
              title={`Together since ${relationshipStartDate}`}
              className="flex items-center space-x-1.5 bg-gradient-to-r from-rose-50 to-orange-50 border border-rose-200/70 text-rose-700 px-3 py-1.5 rounded-full shadow-sm text-xs sm:text-sm font-medium"
            >
              <Sparkles className="w-3.5 h-3.5 text-rose-500 animate-spin-slow" />
              <span>Day {daysTogether} with you</span>
              <span className="text-rose-500">💖</span>
            </div>

            {/* Petals Toggle */}
            <button
              onClick={() => setFloatingPetalsEnabled(p => !p)}
              title={floatingPetalsEnabled ? 'Disable floating petals' : 'Enable floating petals'}
              className={`p-2 rounded-full border transition-all text-xs flex items-center justify-center ${
                floatingPetalsEnabled
                  ? 'bg-rose-100 text-rose-700 border-rose-300 shadow-sm'
                  : 'bg-stone-100 text-stone-400 border-stone-200'
              }`}
            >
              <span className="text-sm">🌸</span>
            </button>

            {/* Admin Lock Status */}
            {isAdminUnlocked && (
              <button
                onClick={lockAdmin}
                title="Lock Studio"
                className="hidden sm:flex items-center space-x-1 text-xs bg-amber-50 text-amber-800 border border-amber-300 px-2.5 py-1.5 rounded-full hover:bg-amber-100 transition-colors"
              >
                <Unlock className="w-3.5 h-3.5 text-amber-600" />
                <span>Unlocked</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Floating Bottom Navigation Bar (Optimized for Mobile & Desktop) */}
      <nav className="fixed bottom-4 sm:bottom-6 left-1/2 -translate-x-1/2 z-40 w-auto max-w-[95vw]">
        <div className="flex items-center gap-1 sm:gap-2 bg-stone-900/90 backdrop-blur-xl border border-white/15 px-3 py-2 sm:px-4 sm:py-2.5 rounded-full shadow-2xl shadow-rose-950/20 text-white">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            const isCamera = item.id === 'camera';

            if (isCamera) {
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`relative flex items-center justify-center px-4 py-2 sm:px-5 sm:py-2.5 rounded-full font-medium transition-all group ${
                    isActive
                      ? 'bg-gradient-to-r from-rose-500 to-rose-400 text-white shadow-lg shadow-rose-500/40 scale-105'
                      : 'bg-rose-500/20 text-rose-300 hover:bg-rose-500/30'
                  }`}
                >
                  <div className="flex items-center space-x-1.5">
                    <Camera className="w-4 h-4 sm:w-5 sm:h-5 group-hover:rotate-6 transition-transform" />
                    <span className="text-xs sm:text-sm font-semibold tracking-wide">
                      Snap
                    </span>
                  </div>
                </button>
              );
            }

            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`relative flex items-center space-x-1.5 px-3 py-2 sm:px-4 sm:py-2 rounded-full text-xs sm:text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-white/15 text-rose-300 shadow-sm'
                    : 'text-stone-300 hover:text-white hover:bg-white/10'
                }`}
              >
                {item.icon}
                <span className="hidden xs:inline sm:inline">{item.label}</span>

                {/* Badge count for snaps */}
                {item.badge !== undefined && item.badge > 0 && (
                  <span className="ml-1 text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-rose-500 text-white">
                    {item.badge}
                  </span>
                )}

                {/* Lock icon for Studio if locked */}
                {item.id === 'admin' && (
                  <span className="ml-0.5 text-stone-400">
                    {isAdminUnlocked ? (
                      <Unlock className="w-3 h-3 text-emerald-400" />
                    ) : (
                      <Lock className="w-3 h-3 text-stone-400" />
                    )}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
};
