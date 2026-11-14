import React, { useEffect } from 'react';
import { KeepsakeProvider, useKeepsake } from './context/KeepsakeContext';
import { Navbar } from './components/Navbar';
import { FloatingPetals } from './components/FloatingPetals';
import { LightboxModal } from './components/LightboxModal';
import { Home } from './pages/Home';
import { CameraPage } from './pages/CameraPage';
import { SnapsGallery } from './pages/SnapsGallery';
import { AdminStudio } from './pages/AdminStudio';

const MainContent: React.FC = () => {
  const { activeTab, setActiveTab } = useKeepsake();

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
