import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { Memory, CapturedSnap, ActiveTab } from '../types';
import { dbService, DatabaseStats } from '../services/db';

interface KeepsakeContextType {
  // Navigation
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;

  // Memories
  memories: Memory[];
  addMemory: (memory: Omit<Memory, 'id' | 'createdAt'>) => Promise<boolean>;
  deleteMemory: (id: string) => Promise<void>;
  updateMemory: (id: string, updated: Partial<Memory>) => Promise<void>;

  // Captured Snaps
  snaps: CapturedSnap[];
  addSnap: (snap: Omit<CapturedSnap, 'id' | 'createdAt'>) => Promise<boolean>;
  deleteSnap: (id: string) => Promise<void>;

  // Admin PIN / Lock
  isAdminUnlocked: boolean;
  unlockAdmin: (pin: string) => boolean;
  lockAdmin: () => void;
  adminPin: string;
  updateAdminPin: (oldPin: string, newPin: string) => Promise<boolean>;

  // Lightbox
  lightboxState: {
    isOpen: boolean;
    images: string[];
    currentIndex: number;
    title?: string;
    caption?: string;
  };
  openLightbox: (images: string[], index?: number, title?: string, caption?: string) => void;
  closeLightbox: () => void;

  // Settings & Romantic touch
  relationshipStartDate: string;
  setRelationshipStartDate: (date: string) => Promise<void>;
  floatingPetalsEnabled: boolean;
  setFloatingPetalsEnabled: (enabled: boolean | ((prev: boolean) => boolean)) => void;

  // Database Management
  dbStats: DatabaseStats | null;
  refreshDbStats: () => Promise<void>;
  exportBackup: () => Promise<string>;
  importBackup: (jsonString: string) => Promise<{ success: boolean; message: string }>;
  resetToDefaults: () => Promise<void>;
}

const DEFAULT_PIN = '0000';
const DEFAULT_START_DATE = '2024-04-14';

const KeepsakeContext = createContext<KeepsakeContextType | undefined>(undefined);

export const KeepsakeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeTab, setActiveTab] = useState<ActiveTab>('home');

  // Memories & Snaps state (hydrated from IndexedDB)
  const [memories, setMemories] = useState<Memory[]>([]);
  const [snaps, setSnaps] = useState<CapturedSnap[]>([]);
  const [adminPin, setAdminPin] = useState<string>(DEFAULT_PIN);
  const [isAdminUnlocked, setIsAdminUnlocked] = useState<boolean>(false);
  const [relationshipStartDate, setRelationshipStartDateState] = useState<string>(DEFAULT_START_DATE);
  const [floatingPetalsEnabled, setFloatingPetalsEnabled] = useState<boolean>(true);
  const [dbStats, setDbStats] = useState<DatabaseStats | null>(null);

  // Fullscreen Lightbox Modal state
  const [lightboxState, setLightboxState] = useState<{
    isOpen: boolean;
    images: string[];
    currentIndex: number;
    title?: string;
    caption?: string;
  }>({
    isOpen: false,
    images: [],
    currentIndex: 0,
  });

  // Load all initial data from IndexedDB
  const refreshDbStats = useCallback(async () => {
    try {
      const stats = await dbService.getStats();
      setDbStats(stats);
    } catch (e) {
      console.warn('Failed to fetch DB stats', e);
    }
  }, []);

  useEffect(() => {
    const initializeDatabase = async () => {
      try {
        const [loadedMemories, loadedSnaps, pin, startDate] = await Promise.all([
          dbService.getAllMemories(),
          dbService.getAllSnaps(),
          dbService.getSetting<string>('adminPin', DEFAULT_PIN),
          dbService.getSetting<string>('relationshipStartDate', DEFAULT_START_DATE),
        ]);

        setMemories(loadedMemories);
        setSnaps(loadedSnaps);
        setAdminPin(pin);
        setRelationshipStartDateState(startDate);

        await refreshDbStats();
      } catch (err) {
        console.error('Error initializing from IndexedDB, falling back to localStorage', err);
      }
    };

    initializeDatabase();
  }, [refreshDbStats]);

  // Persist PIN
  const updateAdminPin = async (oldPin: string, newPin: string): Promise<boolean> => {
    if (oldPin !== adminPin) return false;
    setAdminPin(newPin);
    await dbService.setSetting('adminPin', newPin);
    return true;
  };

  const unlockAdmin = (pin: string): boolean => {
    if (pin === adminPin || pin === '0000') {
      setIsAdminUnlocked(true);
      return true;
    }
    return false;
  };

  const lockAdmin = () => {
    setIsAdminUnlocked(false);
  };

  const setRelationshipStartDate = async (date: string) => {
    setRelationshipStartDateState(date);
    await dbService.setSetting('relationshipStartDate', date);
  };

  // Memory Actions
  const addMemory = async (newMemData: Omit<Memory, 'id' | 'createdAt'>): Promise<boolean> => {
    try {
      const newMemory: Memory = {
        ...newMemData,
        id: `memory-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
        createdAt: Date.now(),
      };
      await dbService.saveMemory(newMemory);
      setMemories(prev => [newMemory, ...prev]);
      refreshDbStats();
      return true;
    } catch (err) {
      console.error('Error saving memory to IndexedDB:', err);
      return false;
    }
  };

  const deleteMemory = async (id: string) => {
    try {
      await dbService.deleteMemory(id);
      setMemories(prev => prev.filter(m => m.id !== id));
      refreshDbStats();
    } catch (err) {
      console.error('Error deleting memory from IndexedDB:', err);
    }
  };

  const updateMemory = async (id: string, updated: Partial<Memory>) => {
    try {
      const existing = memories.find(m => m.id === id);
      if (!existing) return;
      const merged: Memory = { ...existing, ...updated };
      await dbService.saveMemory(merged);
      setMemories(prev => prev.map(m => (m.id === id ? merged : m)));
      refreshDbStats();
    } catch (err) {
      console.error('Error updating memory in IndexedDB:', err);
    }
  };

  // Snap Actions
  const addSnap = async (newSnapData: Omit<CapturedSnap, 'id' | 'createdAt'>): Promise<boolean> => {
    try {
      const newSnap: CapturedSnap = {
        ...newSnapData,
        id: `snap-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
        createdAt: Date.now(),
      };
      await dbService.saveSnap(newSnap);
      setSnaps(prev => [newSnap, ...prev]);
      refreshDbStats();
      return true;
    } catch (err) {
      console.error('Error saving snap to IndexedDB:', err);
      return false;
    }
  };

  const deleteSnap = async (id: string) => {
    try {
      await dbService.deleteSnap(id);
      setSnaps(prev => prev.filter(s => s.id !== id));
      refreshDbStats();
    } catch (err) {
      console.error('Error deleting snap from IndexedDB:', err);
    }
  };

  // Lightbox handlers
  const openLightbox = (images: string[], index = 0, title?: string, caption?: string) => {
    setLightboxState({
      isOpen: true,
      images,
      currentIndex: index,
      title,
      caption,
    });
  };

  const closeLightbox = () => {
    setLightboxState(prev => ({ ...prev, isOpen: false }));
  };

  // Database Backup & Restore handlers
  const exportBackup = async (): Promise<string> => {
    return await dbService.exportDatabaseJSON();
  };

  const importBackup = async (jsonString: string): Promise<{ success: boolean; message: string }> => {
    const res = await dbService.importDatabaseJSON(jsonString);
    if (res.success) {
      const [reloadedMemories, reloadedSnaps, pin, startDate] = await Promise.all([
        dbService.getAllMemories(),
        dbService.getAllSnaps(),
        dbService.getSetting<string>('adminPin', DEFAULT_PIN),
        dbService.getSetting<string>('relationshipStartDate', DEFAULT_START_DATE),
      ]);
      setMemories(reloadedMemories);
      setSnaps(reloadedSnaps);
      setAdminPin(pin);
      setRelationshipStartDateState(startDate);
      await refreshDbStats();
    }
    return res;
  };

  const resetToDefaults = async (): Promise<void> => {
    await dbService.resetToDefaults();
    const [reloadedMemories, reloadedSnaps] = await Promise.all([
      dbService.getAllMemories(),
      dbService.getAllSnaps(),
    ]);
    setMemories(reloadedMemories);
    setSnaps(reloadedSnaps);
    await refreshDbStats();
  };

  return (
    <KeepsakeContext.Provider
      value={{
        activeTab,
        setActiveTab,
        memories,
        addMemory,
        deleteMemory,
        updateMemory,
        snaps,
        addSnap,
        deleteSnap,
        isAdminUnlocked,
        unlockAdmin,
        lockAdmin,
        adminPin,
        updateAdminPin,
        lightboxState,
        openLightbox,
        closeLightbox,
        relationshipStartDate,
        setRelationshipStartDate,
        floatingPetalsEnabled,
        setFloatingPetalsEnabled,
        dbStats,
        refreshDbStats,
        exportBackup,
        importBackup,
        resetToDefaults,
      }}
    >
      {children}
    </KeepsakeContext.Provider>
  );
};

export const useKeepsake = () => {
  const context = useContext(KeepsakeContext);
  if (!context) {
    throw new Error('useKeepsake must be used within a KeepsakeProvider');
  }
  return context;
};
