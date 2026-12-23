import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { KeepsakeProvider, useKeepsake } from './context/KeepsakeContext';
import { Navbar } from './components/Navbar';
import { FloatingPetals } from './components/FloatingPetals';
import { LightboxModal } from './components/LightboxModal';
import { Home } from './pages/Home';
import { CameraPage } from './pages/CameraPage';
import { SnapsGallery } from './pages/SnapsGallery';
import { AdminStudio } from './pages/AdminStudio';

const MainContent: React.FC = () => {
  const { activeTab, setActiveTab, undoToast, dismissUndoToast } = useKeepsake();

  // Sync with browser URL / hash for direct links like /camera or #snaps
  useEffect(() => {
    const handleUrlChange = () => {
      const path = window.location.pathname.replace(/^\//, '');
      const hash = window.location.hash.replace(/^#\/?/, '');
      const route = (hash || path).toLowerCase();

      if (['camera', 'snap'].includes(route)) {
        setActiveTab('camera');
      } else if (['snaps', 'gallery', 'photos'].includes(route)) {
        setActiveTab('snaps');
      } else if (['admin', 'studio', 'new-memory'].includes(route)) {
        setActiveTab('admin');
      } else if (route === '' || route === 'home') {
        setActiveTab('home');
      }
    };

    handleUrlChange();
    window.addEventListener('popstate', handleUrlChange);
    window.addEventListener('hashchange', handleUrlChange);
    return () => {
      window.removeEventListener('popstate', handleUrlChange);
      window.removeEventListener('hashchange', handleUrlChange);
    };
  }, [setActiveTab]);

  // Keep window hash in sync when tab changes so browser refresh or back button preserves tab
  useEffect(() => {
    const currentHash = window.location.hash.replace(/^#\/?/, '');
    if (activeTab === 'home' && currentHash !== '') {
      window.history.replaceState(null, '', window.location.pathname);
    } else if (activeTab !== 'home' && currentHash !== activeTab) {
      window.history.replaceState(null, '', `#${activeTab}`);
    }
  }, [activeTab]);

  return (
    <div className="relative min-h-[100dvh] flex flex-col justify-between selection:bg-[#C9A97E]/30 selection:text-[#F5EFE6]">
      {/* iOS-smooth Fixed Atmospheric Backdrop */}
      <div className="ambient-backdrop" aria-hidden="true" />

      {/* Subtle 35mm Analog Film Grain & Soft Cinematic Vignette */}
      <div className="film-grain" aria-hidden="true" />
      <div className="cinematic-vignette" aria-hidden="true" />

      {/* Whisper-soft Candlelight Dust & Silk Petals */}
      <FloatingPetals />

      {/* Minimalist Top Bar & Floating Dock */}
      <Navbar />

      {/* Main Page Content (offset matches fixed header height: h-12 / sm:h-14) */}
      <main className="relative z-10 flex-1 pt-12 sm:pt-14 overflow-x-clip">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          >
            {activeTab === 'home' && <Home />}
            {activeTab === 'camera' && <CameraPage />}
            {activeTab === 'snaps' && <SnapsGallery />}
            {activeTab === 'admin' && <AdminStudio />}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Global Darkroom Lightbox Modal */}
      <LightboxModal />

      {/* Refined Soft Delete Undo Toast */}
      <AnimatePresence>
        {undoToast && (
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.96 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="fixed bottom-safe-toast left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 sm:gap-4 bg-[#141110]/95 text-[#F5EFE6] px-4 sm:px-5 py-3 rounded-full shadow-capsule border border-[#C9A97E]/25 backdrop-blur-xl text-xs tracking-wide max-w-[92vw]"
          >
            <span className="text-[#D8CFC4]">{undoToast.message}</span>
            <button
              onClick={undoToast.onUndo}
              className="px-3.5 py-1 rounded-full bg-[#F5EFE6] hover:bg-[#DFC5A0] text-[#0C0A09] font-medium tracking-wider uppercase text-[10px] transition-colors"
            >
              Restore
            </button>
            <button
              onClick={dismissUndoToast}
              className="text-[#9E9388] hover:text-[#F5EFE6] transition-colors text-xs px-1"
              aria-label="Dismiss notification"
            >
              ✕
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <KeepsakeProvider>
      <MainContent />
    </KeepsakeProvider>
  );
};

export default App;
