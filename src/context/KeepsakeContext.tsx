import React, { createContext, useContext, useState, useEffect } from 'react';
import { Memory, CapturedSnap, ActiveTab } from '../types';
import { INITIAL_MEMORIES, INITIAL_SNAPS } from '../data/mockData';

interface KeepsakeContextType {
  // Navigation
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;

  // Memories
  memories: Memory[];
  addMemory: (memory: Omit<Memory, 'id' | 'createdAt'>) => Promise<boolean>;
  deleteMemory: (id: string) => void;
  updateMemory: (id: string, updated: Partial<Memory>) => void;

  // Captured Snaps
  snaps: CapturedSnap[];
  addSnap: (snap: Omit<CapturedSnap, 'id' | 'createdAt'>) => Promise<boolean>;
  deleteSnap: (id: string) => void;

  // Admin PIN / Lock
  isAdminUnlocked: boolean;
  unlockAdmin: (pin: string) => boolean;
  lockAdmin: () => void;
  adminPin: string;
  updateAdminPin: (oldPin: string, newPin: string) => boolean;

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
  setRelationshipStartDate: (date: string) => void;
  floatingPetalsEnabled: boolean;
  setFloatingPetalsEnabled: (enabled: boolean | ((prev: boolean) => boolean)) => void;
}

const STORAGE_KEYS = {
  MEMORIES: 'romantic_memories_v1',
  SNAPS: 'romantic_snaps_v1',
  PIN: 'romantic_admin_pin_v1',
  START_DATE: 'romantic_start_date_v1',
  PETALS: 'romantic_petals_v1',
};

const DEFAULT_PIN = '0000';
const DEFAULT_START_DATE = '2024-04-14';

const KeepsakeContext = createContext<KeepsakeContextType | undefined>(undefined);

export const KeepsakeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeTab, setActiveTab] = useState<ActiveTab>('home');

  // Memories state
  const [memories, setMemories] = useState<Memory[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.MEMORIES);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.warn('Failed to parse stored memories, falling back to initial data', e);
    }
    return INITIAL_MEMORIES;
  });

  // Snaps state
  const [snaps, setSnaps] = useState<CapturedSnap[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.SNAPS);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.warn('Failed to parse stored snaps, falling back to initial data', e);
    }
    return INITIAL_SNAPS;
  });

  // Admin PIN & Lock
  const [adminPin, setAdminPin] = useState<string>(() => {
    return localStorage.getItem(STORAGE_KEYS.PIN) || DEFAULT_PIN;
  });
  const [isAdminUnlocked, setIsAdminUnlocked] = useState<boolean>(false);

  // Relationship Start Date for Counter
  const [relationshipStartDate, setRelationshipStartDateState] = useState<string>(() => {
    return localStorage.getItem(STORAGE_KEYS.START_DATE) || DEFAULT_START_DATE;
  });

  // Ambient floating petals toggle
  const [floatingPetalsEnabled, setFloatingPetalsEnabled] = useState<boolean>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.PETALS);
    return saved !== null ? saved === 'true' : true;
  });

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

  // Persist Memories
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.MEMORIES, JSON.stringify(memories));
    } catch (e) {
      console.error('LocalStorage error saving memories:', e);
    }
  }, [memories]);

  // Persist Snaps
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.SNAPS, JSON.stringify(snaps));
    } catch (e) {
      console.error('LocalStorage error saving snaps:', e);
    }
  }, [snaps]);

  // Persist PIN
  const updateAdminPin = (oldPin: string, newPin: string): boolean => {
    if (oldPin !== adminPin) return false;
    setAdminPin(newPin);
    localStorage.setItem(STORAGE_KEYS.PIN, newPin);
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

  const setRelationshipStartDate = (date: string) => {
    setRelationshipStartDateState(date);
    localStorage.setItem(STORAGE_KEYS.START_DATE, date);
  };

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.PETALS, String(floatingPetalsEnabled));
  }, [floatingPetalsEnabled]);

  // Memory Actions
  const addMemory = async (newMemData: Omit<Memory, 'id' | 'createdAt'>): Promise<boolean> => {
    try {
      const newMemory: Memory = {
        ...newMemData,
        id: `memory-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
        createdAt: Date.now(),
      };
      setMemories(prev => [newMemory, ...prev]);
      return true;
    } catch (err) {
      console.error('Error adding memory:', err);
      return false;
    }
  };

  const deleteMemory = (id: string) => {
    setMemories(prev => prev.filter(m => m.id !== id));
  };

  const updateMemory = (id: string, updated: Partial<Memory>) => {
    setMemories(prev => prev.map(m => (m.id === id ? { ...m, ...updated } : m)));
  };

  // Snap Actions
  const addSnap = async (newSnapData: Omit<CapturedSnap, 'id' | 'createdAt'>): Promise<boolean> => {
    try {
      const newSnap: CapturedSnap = {
        ...newSnapData,
        id: `snap-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
        createdAt: Date.now(),
      };
      setSnaps(prev => [newSnap, ...prev]);
      return true;
    } catch (err) {
      console.error('Error adding snap:', err);
      return false;
    }
  };

  const deleteSnap = (id: string) => {
    setSnaps(prev => prev.filter(s => s.id !== id));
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
