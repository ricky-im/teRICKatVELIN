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
    <div className="relative min-h-screen flex flex-col justify-between selection:bg-rose-200 selection:text-rose-900">
      {/* Floating Petals background effect */}
      <FloatingPetals />

      {/* Navigation Bars */}
      <Navbar />

      {/* Main Page Content */}
      <main className="relative z-10 flex-1">
        {activeTab === 'home' && <Home />}
        {activeTab === 'camera' && <CameraPage />}
        {activeTab === 'snaps' && <SnapsGallery />}
        {activeTab === 'admin' && <AdminStudio />}
      </main>

      {/* Global Lightbox Modal */}
      <LightboxModal />

      {/* Floating Soft Delete Undo Toast */}
      <AnimatePresence>
        {undoToast && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-20 sm:bottom-24 left-1/2 -translate-x-1/2 z-50 flex items-center space-x-3 bg-deeppurple-950/95 text-white px-4 py-2.5 rounded-2xl shadow-2xl border border-turquoise-400/40 backdrop-blur-md text-xs sm:text-sm font-medium"
          >
            <span>{undoToast.message}</span>
            <button
              onClick={undoToast.onUndo}
              className="px-3 py-1 rounded-xl bg-turquoise-500 hover:bg-turquoise-400 text-deeppurple-950 font-bold transition-colors shadow-xs"
            >
              Undo
            </button>
            <button
              onClick={dismissUndoToast}
              className="text-lavender-400 hover:text-white p-1 text-xs"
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
