import React, { useMemo } from 'react';
import { Home, Camera, Images, PenLine, Lock, Unlock } from 'lucide-react';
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

  const { daysTogether, startYear } = useMemo(() => {
    try {
      const start = new Date(relationshipStartDate);
      const now = new Date();
      const diff = Math.max(0, now.getTime() - start.getTime());
      return {
        daysTogether: Math.max(1, Math.floor(diff / (1000 * 60 * 60 * 24))),
        startYear: isNaN(start.getFullYear()) ? '2026' : String(start.getFullYear()),
      };
    } catch {
      return { daysTogether: 1, startYear: '2026' };
    }
  }, [relationshipStartDate]);

  const navItems: { id: ActiveTab; label: string; icon: React.ReactNode; badge?: number }[] = [
    {
      id: 'home',
      label: 'Archive',
      icon: <Home className="w-[17px] h-[17px] sm:w-[16px] sm:h-[16px]" strokeWidth={1.6} />,
    },
    {
      id: 'camera',
      label: 'Capture',
      icon: <Camera className="w-[17px] h-[17px] sm:w-[16px] sm:h-[16px]" strokeWidth={1.7} />,
    },
    {
      id: 'snaps',
      label: 'Polaroids',
      icon: <Images className="w-[17px] h-[17px] sm:w-[16px] sm:h-[16px]" strokeWidth={1.6} />,
      badge: snaps.length,
    },
    {
      id: 'admin',
      label: 'Atelier',
      icon: <PenLine className="w-[17px] h-[17px] sm:w-[16px] sm:h-[16px]" strokeWidth={1.6} />,
    },
  ];

  return (
    <>
      {/* Top Editorial Header Bar — Golden-ratio editorial proportions */}
      <header className="fixed top-0 left-0 right-0 z-30 w-full bg-[#0C0A09]/90 backdrop-blur-xl border-b border-[#C9A97E]/15">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-12 sm:h-14 flex items-center justify-between gap-3">
          {/* Editorial Monogram Wordmark */}
          <button
            onClick={() => setActiveTab('home')}
            className="flex items-center text-left focus:outline-none group min-w-0"
            aria-label="#teRICKatVELIN Home"
          >
            <span className="font-serif text-[19px] sm:text-[22px] font-normal tracking-[0.025em] text-[#F5EFE6] group-hover:text-[#DFC5A0] transition-colors leading-none whitespace-nowrap">
              <span className="text-[#C9A97E] font-light mr-[1px]">#</span>teRICKatVELIN
            </span>
          </button>

          {/* Right Status Pill */}
          <div className="flex items-center gap-2 flex-shrink-0">
            <div
              title={`Together since ${relationshipStartDate}`}
              className="h-7 sm:h-8 flex items-center gap-1.5 sm:gap-2 bg-[#141110]/90 border border-[#C9A97E]/20 text-[#E8DFD3] px-3 sm:px-3.5 rounded-full text-[10px] sm:text-[10.5px] tracking-[0.14em] sm:tracking-[0.15em] uppercase font-normal whitespace-nowrap leading-none"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[#C9A97E] animate-pulse-subtle flex-shrink-0" />
              <span>Day {daysTogether}</span>
              <span className="text-[#C9A97E]/40 hidden sm:inline">·</span>
              <span className="text-[#9E9388] hidden sm:inline">Est. {startYear}</span>
            </div>

            {isAdminUnlocked && (
              <button
                onClick={lockAdmin}
                title="Lock Atelier"
                className="h-7 sm:h-8 flex items-center gap-1.5 text-[10px] tracking-[0.13em] uppercase bg-[#1B2620]/90 text-[#A3B5A8] border border-[#7E9686]/30 px-2.5 sm:px-3 rounded-full hover:bg-[#233229] transition-colors leading-none"
              >
                <Unlock className="w-3 h-3" strokeWidth={1.6} />
                <span className="hidden sm:inline">Open</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Bottom Floating Navigation Dock — Uniform Heights & Proportions */}
      <nav
        aria-label="Primary Navigation"
        className="fixed bottom-0 inset-x-0 z-40 flex justify-center px-3 sm:px-6 pb-[max(0.75rem,env(safe-area-inset-bottom,0px))] pointer-events-none"
      >
        <div className="pointer-events-auto w-full max-w-[376px] sm:w-auto sm:max-w-none h-[54px] sm:h-[50px] grid grid-cols-4 sm:flex sm:items-center gap-1 sm:gap-1.5 p-1.5 rounded-full bg-[#120F0D]/90 backdrop-blur-2xl border border-[#C9A97E]/25 shadow-capsule text-[#F5EFE6]">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            const isCamera = item.id === 'camera';

            if (isCamera) {
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`h-full sm:h-10 sm:px-5 flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-2 rounded-full border border-transparent transition-all duration-300 active:scale-95 whitespace-nowrap ${
                    isActive
                      ? 'bg-[#DFC5A0] text-[#0C0A09] shadow-candle'
                      : 'bg-[#F5EFE6] text-[#0C0A09] hover:bg-[#DFC5A0]'
                  }`}
                >
                  {item.icon}
                  <span className="text-[9.5px] sm:text-[11px] font-medium tracking-[0.06em] sm:tracking-[0.12em] uppercase leading-none">
                    {item.label}
                  </span>
                </button>
              );
            }

            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`h-full sm:h-10 sm:px-4 flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-2 rounded-full border transition-all duration-300 active:scale-95 whitespace-nowrap ${
                  isActive
                    ? 'bg-[#C9A97E]/15 text-[#F5EFE6] border-[#C9A97E]/30'
                    : 'text-[#9E9388] hover:text-[#F5EFE6] border-transparent hover:bg-[#F5EFE6]/[0.04]'
                }`}
              >
                <span className={`relative flex items-center justify-center ${isActive ? 'text-[#DFC5A0]' : ''}`}>
                  {item.icon}
                  {item.badge !== undefined && item.badge > 0 && (
                    <span className="sm:hidden absolute -top-1.5 -right-2 min-w-[14px] h-[14px] px-1 flex items-center justify-center text-[8px] font-semibold rounded-full bg-[#DFC5A0] text-[#0C0A09] leading-none">
                      {item.badge}
                    </span>
                  )}
                </span>

                <span className="text-[9.5px] sm:text-[11px] tracking-[0.06em] sm:tracking-[0.12em] uppercase font-normal leading-none">
                  {item.label}
                </span>

                {item.badge !== undefined && item.badge > 0 && (
                  <span className="hidden sm:flex items-center justify-center min-w-[18px] h-[18px] px-1 text-[9.5px] font-medium rounded-full bg-[#C9A97E]/20 text-[#DFC5A0] leading-none">
                    {item.badge}
                  </span>
                )}

                {item.id === 'admin' && (
                  <span className="hidden sm:flex items-center justify-center">
                    {isAdminUnlocked ? (
                      <Unlock className="w-3 h-3 text-[#A3B5A8]" strokeWidth={1.6} />
                    ) : (
                      <Lock className="w-3 h-3 text-[#7D7268]" strokeWidth={1.5} />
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
