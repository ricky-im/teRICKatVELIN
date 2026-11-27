import React, { useMemo } from 'react';
import { Home, Camera, Images, PenSquare, Lock, Unlock, Sparkles } from 'lucide-react';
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
      {/* Top Header Bar — Bioluminescent Night Garden Glass */}
      <header className="sticky top-0 z-30 w-full bg-[#060919]/80 backdrop-blur-xl border-b border-turquoise-300/20 transition-all shadow-[0_4px_24px_rgba(2,3,10,0.5)]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          {/* Logo / Brand */}
          <button
            onClick={() => setActiveTab('home')}
            className="h-full flex flex-col justify-center text-left focus:outline-none"
          >
            <span className="font-serif text-lg sm:text-xl font-bold tracking-tight text-[#d8f6ff] leading-tight">
              Forever &amp; Always
            </span>
            <p className="font-cormorant italic text-xs text-lavender-300/80 hidden sm:block leading-tight mt-0.5 font-medium">
              Our story written in bioluminescent light &amp; petals
            </p>
          </button>

          {/* Right Header Badges */}
          <div className="flex items-center space-x-2 sm:space-x-3">
            {/* Days Together Pill */}
            <div
              title={`Together since ${relationshipStartDate}`}
              className="flex items-center space-x-1.5 bg-gradient-to-r from-[#0b112c]/90 via-[#2e1065]/75 to-[#0b112c]/90 border border-turquoise-300/30 text-[#d8f6ff] px-3 py-1.5 rounded-full shadow-[0_0_15px_rgba(107,91,255,0.25)] text-xs sm:text-sm font-medium"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#60efff] animate-spin-slow" />
              <span>Day {daysTogether} with you</span>
              <span className="text-lavender-300">🌷</span>
            </div>

            {/* Admin Lock Status */}
            {isAdminUnlocked && (
              <button
                onClick={lockAdmin}
                title="Lock Studio"
                className="hidden sm:flex items-center space-x-1 text-xs bg-[#064e3b]/70 text-[#5eead4] border border-[#5eead4]/40 px-2.5 py-1.5 rounded-full hover:bg-[#064e3b] transition-colors"
              >
                <Unlock className="w-3.5 h-3.5 text-[#5eead4]" />
                <span>Unlocked</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Floating Bottom Navigation Bar */}
      <nav className="fixed bottom-4 sm:bottom-6 left-1/2 -translate-x-1/2 z-40 w-auto max-w-[95vw]">
        <div className="flex items-center gap-1 sm:gap-2 bg-[#060919]/90 backdrop-blur-xl border border-turquoise-300/25 px-3 py-2 sm:px-4 sm:py-2.5 rounded-full shadow-[0_12px_36px_rgba(2,3,10,0.8),0_0_24px_rgba(107,91,255,0.28)] text-white">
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
                      ? 'bg-gradient-to-r from-[#60efff] via-[#6b5bff] to-[#a855f7] text-[#02030a] font-bold shadow-[0_0_22px_rgba(96,239,255,0.55)] scale-105'
                      : 'bg-gradient-to-r from-[#59c3ff] via-[#6b5bff] to-[#a855f7] text-white hover:brightness-110 shadow-[0_0_16px_rgba(107,91,255,0.45)]'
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
                    ? 'bg-[#6b5bff]/25 text-[#60efff] border border-turquoise-300/35 shadow-[0_0_12px_rgba(96,239,255,0.25)]'
                    : 'text-lavender-200/80 hover:text-[#d8f6ff] hover:bg-white/10'
                }`}
              >
                {item.icon}
                <span className="hidden xs:inline sm:inline">{item.label}</span>

                {/* Badge count for snaps */}
                {item.badge !== undefined && item.badge > 0 && (
                  <span className="ml-1 text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-gradient-to-r from-[#59c3ff] to-[#a855f7] text-white">
                    {item.badge}
                  </span>
                )}

                {/* Lock icon for Studio if locked */}
                {item.id === 'admin' && (
                  <span className="ml-0.5 text-lavender-300">
                    {isAdminUnlocked ? (
                      <Unlock className="w-3 h-3 text-[#5eead4]" />
                    ) : (
                      <Lock className="w-3 h-3 text-lavender-400" />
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
