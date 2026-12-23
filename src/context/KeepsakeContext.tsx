import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { Memory, CapturedSnap, ActiveTab } from '../types';
import { dbService, DatabaseStats } from '../services/db';
import { cloudDbService, uploadMediaToCloud } from '../services/cloudDb';
import { isSupabaseConfigured } from '../services/supabase';

const activeDb = isSupabaseConfigured ? cloudDbService : dbService;

interface UndoToast {
  id: string;
  message: string;
  onUndo: () => Promise<void>;
}

interface KeepsakeContextType {
  // Navigation
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;

  // Active Memories
  memories: Memory[];
  addMemory: (memory: Omit<Memory, 'id' | 'createdAt'>) => Promise<boolean>;
  deleteMemory: (id: string, permanent?: boolean) => Promise<void>;
  updateMemory: (id: string, updated: Partial<Memory>) => Promise<void>;
  restoreMemory: (id: string) => Promise<void>;

  // Active Captured Snaps
  snaps: CapturedSnap[];
  addSnap: (snap: Omit<CapturedSnap, 'id' | 'createdAt'>) => Promise<boolean>;
  deleteSnap: (id: string, permanent?: boolean) => Promise<void>;
  restoreSnap: (id: string) => Promise<void>;

  // Trash & Soft Delete Management
  deletedMemories: Memory[];
  deletedSnaps: CapturedSnap[];
  refreshTrash: () => Promise<void>;

  // Undo Toast
  undoToast: UndoToast | null;
  dismissUndoToast: () => void;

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

const DEFAULT_PIN = '210226';
const LEGACY_DEFAULT_PIN = '0000';
const DEFAULT_START_DATE = '2026-02-21';
const LEGACY_DEFAULT_START_DATE = '2024-04-14';

const KeepsakeContext = createContext<KeepsakeContextType | undefined>(undefined);

export const KeepsakeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeTab, setActiveTab] = useState<ActiveTab>('home');

  // Memories & Snaps state (active non-deleted)
  const [memories, setMemories] = useState<Memory[]>([]);
  const [snaps, setSnaps] = useState<CapturedSnap[]>([]);
  const [deletedMemories, setDeletedMemories] = useState<Memory[]>([]);
  const [deletedSnaps, setDeletedSnaps] = useState<CapturedSnap[]>([]);
  const [undoToast, setUndoToast] = useState<UndoToast | null>(null);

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

  const refreshTrash = useCallback(async () => {
    try {
      const [delMems, delSnaps] = await Promise.all([
        activeDb.getDeletedMemories(),
        activeDb.getDeletedSnaps(),
      ]);
      setDeletedMemories(delMems);
      setDeletedSnaps(delSnaps);
    } catch (e) {
      console.warn('Failed to refresh trash', e);
    }
  }, []);

  const refreshDbStats = useCallback(async () => {
    try {
      const stats = await activeDb.getStats();
      setDbStats(stats);
      await refreshTrash();
    } catch (e) {
      console.warn('Failed to fetch DB stats', e);
    }
  }, [refreshTrash]);

  // Load initial data from Supabase (when configured) or IndexedDB fallback
  useEffect(() => {
    const initializeDatabase = async () => {
      try {
        const [loadedMemories, loadedSnaps, pin, startDate] = await Promise.all([
          activeDb.getAllMemories(false),
          activeDb.getAllSnaps(false),
          activeDb.getSetting<string>('adminPin', DEFAULT_PIN),
          activeDb.getSetting<string>('relationshipStartDate', DEFAULT_START_DATE),
        ]);

        // Migrate legacy '0000' PIN automatically to new default PIN '210226'
        let resolvedPin = pin;
        if (pin === LEGACY_DEFAULT_PIN) {
          resolvedPin = DEFAULT_PIN;
          await activeDb.setSetting('adminPin', DEFAULT_PIN);
        }

        // Migrate legacy start date automatically to '2026-02-21'
        let resolvedStartDate = startDate;
        if (startDate === LEGACY_DEFAULT_START_DATE) {
          resolvedStartDate = DEFAULT_START_DATE;
          await activeDb.setSetting('relationshipStartDate', DEFAULT_START_DATE);
        }

        setMemories(loadedMemories);
        setSnaps(loadedSnaps);
        setAdminPin(resolvedPin);
        setRelationshipStartDateState(resolvedStartDate);

        await refreshDbStats();
      } catch (err) {
        console.error('Error initializing database:', err);
      }
    };

    initializeDatabase();
  }, [refreshDbStats]);

  // Auto-dismiss undo toast after 6 seconds
  useEffect(() => {
    if (!undoToast) return;
    const timer = setTimeout(() => {
      setUndoToast(null);
    }, 6000);
    return () => clearTimeout(timer);
  }, [undoToast]);

  const dismissUndoToast = () => setUndoToast(null);

  // Persist PIN
  const updateAdminPin = async (oldPin: string, newPin: string): Promise<boolean> => {
    if (oldPin !== adminPin) return false;
    setAdminPin(newPin);
    await activeDb.setSetting('adminPin', newPin);
    return true;
  };

  const unlockAdmin = (pin: string): boolean => {
    if (pin === adminPin) {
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
    await activeDb.setSetting('relationshipStartDate', date);
  };

  // Memory Actions (with Soft Delete & Undo)
  const addMemory = async (newMemData: Omit<Memory, 'id' | 'createdAt'>): Promise<boolean> => {
    try {
      const uploadedPhotos = isSupabaseConfigured
        ? await Promise.all(
            newMemData.photos.map((p) => (p.startsWith('data:') ? uploadMediaToCloud(p, 'memories') : p))
          )
        : newMemData.photos;

      const newMemory: Memory = {
        ...newMemData,
        photos: uploadedPhotos,
        id: `memory-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
        createdAt: Date.now(),
      };
      await activeDb.saveMemory(newMemory);
      setMemories(prev => [newMemory, ...prev]);
      refreshDbStats();
      return true;
    } catch (err) {
      console.error('Error saving memory to IndexedDB:', err);
      return false;
    }
  };

  const deleteMemory = async (id: string, permanent = false) => {
    try {
      const memToDelete = memories.find(m => m.id === id);
      await activeDb.deleteMemory(id, permanent);
      setMemories(prev => prev.filter(m => m.id !== id));
      refreshDbStats();

      // Trigger soft delete undo toast if not permanent
      if (!permanent && memToDelete) {
        setUndoToast({
          id: `undo-${Date.now()}`,
          message: `"${memToDelete.title}" moved to trash.`,
          onUndo: async () => {
            await restoreMemory(id);
            setUndoToast(null);
          },
        });
      }
    } catch (err) {
      console.error('Error deleting memory from IndexedDB:', err);
    }
  };

  const restoreMemory = async (id: string) => {
    try {
      await activeDb.restoreMemory(id);
      const active = await activeDb.getAllMemories(false);
      setMemories(active);
      refreshDbStats();
    } catch (err) {
      console.error('Error restoring memory:', err);
    }
  };

  const updateMemory = async (id: string, updated: Partial<Memory>) => {
    try {
      const existing = memories.find(m => m.id === id);
      if (!existing) return;
      const uploadedPhotos =
        isSupabaseConfigured && updated.photos
          ? await Promise.all(
              updated.photos.map((p) => (p.startsWith('data:') ? uploadMediaToCloud(p, 'memories') : p))
            )
          : updated.photos;
      const merged: Memory = {
        ...existing,
        ...updated,
        ...(uploadedPhotos ? { photos: uploadedPhotos } : {}),
      };
      await activeDb.saveMemory(merged);
      setMemories(prev => prev.map(m => (m.id === id ? merged : m)));
      refreshDbStats();
    } catch (err) {
      console.error('Error updating memory in IndexedDB:', err);
    }
  };

  // Snap Actions (with Soft Delete & Undo)
  const addSnap = async (newSnapData: Omit<CapturedSnap, 'id' | 'createdAt'>): Promise<boolean> => {
    try {
      const imageUrl =
        isSupabaseConfigured && newSnapData.imageData.startsWith('data:')
          ? await uploadMediaToCloud(newSnapData.imageData, 'snaps')
          : newSnapData.imageData;

      const newSnap: CapturedSnap = {
        ...newSnapData,
        imageData: imageUrl,
        id: `snap-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
        createdAt: Date.now(),
      };
      await activeDb.saveSnap(newSnap);
      setSnaps(prev => [newSnap, ...prev]);
      refreshDbStats();
      return true;
    } catch (err) {
      console.error('Error saving snap to IndexedDB:', err);
      return false;
    }
  };

  const deleteSnap = async (id: string, permanent = false) => {
    try {
      const snapToDelete = snaps.find(s => s.id === id);
      await activeDb.deleteSnap(id, permanent);
      setSnaps(prev => prev.filter(s => s.id !== id));
      refreshDbStats();

      if (!permanent && snapToDelete) {
        setUndoToast({
          id: `undo-${Date.now()}`,
          message: 'Snap photo moved to trash.',
          onUndo: async () => {
            await restoreSnap(id);
            setUndoToast(null);
          },
        });
      }
    } catch (err) {
      console.error('Error deleting snap from IndexedDB:', err);
    }
  };

  const restoreSnap = async (id: string) => {
    try {
      await activeDb.restoreSnap(id);
      const active = await activeDb.getAllSnaps(false);
      setSnaps(active);
      refreshDbStats();
    } catch (err) {
      console.error('Error restoring snap:', err);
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
    return await activeDb.exportDatabaseJSON();
  };

  const importBackup = async (jsonString: string): Promise<{ success: boolean; message: string }> => {
    const res = await activeDb.importDatabaseJSON(jsonString);
    if (res.success) {
      const [reloadedMemories, reloadedSnaps, pin, startDate] = await Promise.all([
        activeDb.getAllMemories(false),
        activeDb.getAllSnaps(false),
        activeDb.getSetting<string>('adminPin', DEFAULT_PIN),
        activeDb.getSetting<string>('relationshipStartDate', DEFAULT_START_DATE),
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
    await activeDb.resetToDefaults();
    const [reloadedMemories, reloadedSnaps] = await Promise.all([
      activeDb.getAllMemories(false),
      activeDb.getAllSnaps(false),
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
        restoreMemory,
        snaps,
        addSnap,
        deleteSnap,
        restoreSnap,
        deletedMemories,
        deletedSnaps,
        refreshTrash,
        undoToast,
        dismissUndoToast,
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
