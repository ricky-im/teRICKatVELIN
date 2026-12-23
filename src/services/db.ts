import { Memory, CapturedSnap } from '../types';
import { INITIAL_MEMORIES, INITIAL_SNAPS } from '../data/mockData';

const DB_NAME = 'romantic_keepsake_db';
const DB_VERSION = 1;

export interface DatabaseStats {
  memoriesCount: number;
  snapsCount: number;
  deletedMemoriesCount: number;
  deletedSnapsCount: number;
  estimatedSizeBytes: number;
  lastUpdated: string;
}

class KeepsakeDB {
  private db: IDBDatabase | null = null;
  private isInitializing: Promise<IDBDatabase> | null = null;

  /**
   * Initializes the IndexedDB database, creating object stores if needed.
   */
  public async getDB(): Promise<IDBDatabase> {
    if (this.db) return this.db;

    if (this.isInitializing) {
      return this.isInitializing;
    }

    this.isInitializing = new Promise((resolve, reject) => {
      if (typeof window === 'undefined' || !window.indexedDB) {
        reject(new Error('IndexedDB is not supported on this device/browser'));
        return;
      }

      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;

        // 1. Memories Object Store
        if (!db.objectStoreNames.contains('memories')) {
          const memoryStore = db.createObjectStore('memories', { keyPath: 'id' });
          memoryStore.createIndex('createdAt', 'createdAt', { unique: false });
          memoryStore.createIndex('date', 'date', { unique: false });
          memoryStore.createIndex('deletedAt', 'deletedAt', { unique: false });
        }

        // 2. Snaps Object Store
        if (!db.objectStoreNames.contains('snaps')) {
          const snapStore = db.createObjectStore('snaps', { keyPath: 'id' });
          snapStore.createIndex('createdAt', 'createdAt', { unique: false });
          snapStore.createIndex('timestamp', 'timestamp', { unique: false });
          snapStore.createIndex('deletedAt', 'deletedAt', { unique: false });
        }

        // 3. Settings & Key-Value Store
        if (!db.objectStoreNames.contains('settings')) {
          db.createObjectStore('settings', { keyPath: 'key' });
        }
      };

      request.onsuccess = async () => {
        this.db = request.result;
        await this.seedInitialDataIfEmpty();
        resolve(this.db);
      };

      request.onerror = () => {
        reject(request.error || new Error('Failed to open IndexedDB'));
      };
    });

    return this.isInitializing;
  }

  /**
   * Automatically seed initial data if database is brand new,
   * or migrate existing localStorage data smoothly.
   */
  private async seedInitialDataIfEmpty(): Promise<void> {
    if (!this.db) return;

    // Check memories count (including any soft-deleted)
    const existingMemories = await this.getAllMemories(true);
    if (existingMemories.length === 0) {
      // Check if legacy localStorage exists
      let seededMemories = INITIAL_MEMORIES;
      try {
        const stored = localStorage.getItem('romantic_memories_v1');
        if (stored) {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed) && parsed.length > 0) seededMemories = parsed;
        }
      } catch (e) {
        console.debug('No legacy memories to migrate', e);
      }

      for (const mem of seededMemories) {
        await this.saveMemory(mem);
      }
    } else {
      // Seamlessly sync any new initial memories or update initial items with new media (photos & videos)
      for (const mem of INITIAL_MEMORIES) {
        const existing = existingMemories.find(m => m.id === mem.id);
        if (!existing) {
          await this.saveMemory(mem);
        } else if (
          existing.photos.length !== mem.photos.length ||
          JSON.stringify(existing.photos) !== JSON.stringify(mem.photos)
        ) {
          // Sync sample photo/video additions
          existing.photos = mem.photos;
          await this.saveMemory(existing);
        }
      }
    }

    // Check snaps count (including any soft-deleted)
    const existingSnaps = await this.getAllSnaps(true);
    if (existingSnaps.length === 0) {
      let seededSnaps = INITIAL_SNAPS;
      try {
        const stored = localStorage.getItem('romantic_snaps_v1');
        if (stored) {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed) && parsed.length > 0) seededSnaps = parsed;
        }
      } catch (e) {
        console.debug('No legacy snaps to migrate', e);
      }

      for (const snap of seededSnaps) {
        await this.saveSnap(snap);
      }
    }
  }

  // --- MEMORIES CRUD (WITH SOFT DELETE) ---

  public async getMemoryById(id: string): Promise<Memory | null> {
    const db = await this.getDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('memories', 'readonly');
      const store = tx.objectStore('memories');
      const request = store.get(id);

      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => reject(request.error);
    });
  }

  public async getAllMemories(includeDeleted = false): Promise<Memory[]> {
    const db = await this.getDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('memories', 'readonly');
      const store = tx.objectStore('memories');
      const request = store.getAll();

      request.onsuccess = () => {
        let list = (request.result as Memory[]) || [];
        // Ensure importance is set
        list.forEach(m => {
          if (!m.importance) m.importance = 'big';
        });

        // Filter soft deleted unless explicitly requested
        if (!includeDeleted) {
          list = list.filter(m => !m.deletedAt);
        }

        // Sort descending by createdAt
        list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        resolve(list);
      };

      request.onerror = () => reject(request.error);
    });
  }

  public async getDeletedMemories(): Promise<Memory[]> {
    const all = await this.getAllMemories(true);
    return all.filter(m => Boolean(m.deletedAt));
  }

  public async saveMemory(memory: Memory): Promise<void> {
    const db = await this.getDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('memories', 'readwrite');
      const store = tx.objectStore('memories');
      const request = store.put(memory);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  /**
   * Soft delete memory by default; permanent delete if permanent = true
   */
  public async deleteMemory(id: string, permanent = false): Promise<void> {
    const db = await this.getDB();
    if (!permanent) {
      // Soft Delete: stamp deletedAt
      const mem = await this.getMemoryById(id);
      if (mem) {
        mem.deletedAt = Date.now();
        await this.saveMemory(mem);
      }
      return;
    }

    // Permanent hard delete
    return new Promise((resolve, reject) => {
      const tx = db.transaction('memories', 'readwrite');
      const store = tx.objectStore('memories');
      const request = store.delete(id);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  public async restoreMemory(id: string): Promise<void> {
    const mem = await this.getMemoryById(id);
    if (mem) {
      delete mem.deletedAt;
      await this.saveMemory(mem);
    }
  }

  // --- SNAPS CRUD (WITH SOFT DELETE) ---

  public async getSnapById(id: string): Promise<CapturedSnap | null> {
    const db = await this.getDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('snaps', 'readonly');
      const store = tx.objectStore('snaps');
      const request = store.get(id);

      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => reject(request.error);
    });
  }

  public async getAllSnaps(includeDeleted = false): Promise<CapturedSnap[]> {
    const db = await this.getDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('snaps', 'readonly');
      const store = tx.objectStore('snaps');
      const request = store.getAll();

      request.onsuccess = () => {
        let list = (request.result as CapturedSnap[]) || [];
        if (!includeDeleted) {
          list = list.filter(s => !s.deletedAt);
        }
        // Sort descending by createdAt
        list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        resolve(list);
      };

      request.onerror = () => reject(request.error);
    });
  }

  public async getDeletedSnaps(): Promise<CapturedSnap[]> {
    const all = await this.getAllSnaps(true);
    return all.filter(s => Boolean(s.deletedAt));
  }

  public async saveSnap(snap: CapturedSnap): Promise<void> {
    const db = await this.getDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('snaps', 'readwrite');
      const store = tx.objectStore('snaps');
      const request = store.put(snap);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  /**
   * Soft delete snap by default; permanent delete if permanent = true
   */
  public async deleteSnap(id: string, permanent = false): Promise<void> {
    const db = await this.getDB();
    if (!permanent) {
      // Soft Delete: stamp deletedAt
      const snap = await this.getSnapById(id);
      if (snap) {
        snap.deletedAt = Date.now();
        await this.saveSnap(snap);
      }
      return;
    }

    // Permanent hard delete
    return new Promise((resolve, reject) => {
      const tx = db.transaction('snaps', 'readwrite');
      const store = tx.objectStore('snaps');
      const request = store.delete(id);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  public async restoreSnap(id: string): Promise<void> {
    const snap = await this.getSnapById(id);
    if (snap) {
      delete snap.deletedAt;
      await this.saveSnap(snap);
    }
  }

  public async resetToDefaults(): Promise<void> {
    const db = await this.getDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(['memories', 'snaps'], 'readwrite');
      const memStore = tx.objectStore('memories');
      const snapStore = tx.objectStore('snaps');

      memStore.clear();
      snapStore.clear();

      tx.oncomplete = async () => {
        for (const mem of INITIAL_MEMORIES) {
          await this.saveMemory(mem);
        }
        for (const snap of INITIAL_SNAPS) {
          await this.saveSnap(snap);
        }
        resolve();
      };

      tx.onerror = () => reject(tx.error);
    });
  }

  // --- SETTINGS STORE ---

  public async getSetting<T>(key: string, defaultValue: T): Promise<T> {
    try {
      const db = await this.getDB();
      return new Promise((resolve) => {
        const tx = db.transaction('settings', 'readonly');
        const store = tx.objectStore('settings');
        const request = store.get(key);

        request.onsuccess = () => {
          if (request.result && request.result.value !== undefined) {
            resolve(request.result.value as T);
          } else {
            resolve(defaultValue);
          }
        };

        request.onerror = () => resolve(defaultValue);
      });
    } catch {
      return defaultValue;
    }
  }

  public async setSetting<T>(key: string, value: T): Promise<void> {
    const db = await this.getDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('settings', 'readwrite');
      const store = tx.objectStore('settings');
      const request = store.put({ key, value });

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  // --- DATABASE BACKUP & RESTORE ---

  public async exportDatabaseJSON(): Promise<string> {
    const memories = await this.getAllMemories(true); // include all records
    const snaps = await this.getAllSnaps(true);
    const adminPin = await this.getSetting<string>('adminPin', '210226');
    const startDate = await this.getSetting<string>('relationshipStartDate', '2026-02-21');

    const backupPayload = {
      dbName: DB_NAME,
      version: DB_VERSION,
      exportedAt: new Date().toISOString(),
      data: {
        memories,
        snaps,
        settings: {
          adminPin,
          relationshipStartDate: startDate,
        },
      },
    };

    return JSON.stringify(backupPayload, null, 2);
  }

  public async importDatabaseJSON(jsonString: string): Promise<{ success: boolean; message: string }> {
    try {
      const parsed = JSON.parse(jsonString);
      if (!parsed.data || !Array.isArray(parsed.data.memories) || !Array.isArray(parsed.data.snaps)) {
        return { success: false, message: 'Invalid backup file format' };
      }

      for (const mem of parsed.data.memories) {
        await this.saveMemory(mem);
      }

      for (const snap of parsed.data.snaps) {
        await this.saveSnap(snap);
      }

      if (parsed.data.settings) {
        if (parsed.data.settings.adminPin) {
          await this.setSetting('adminPin', parsed.data.settings.adminPin);
        }
        if (parsed.data.settings.relationshipStartDate) {
          await this.setSetting('relationshipStartDate', parsed.data.settings.relationshipStartDate);
        }
      }

      return {
        success: true,
        message: `Successfully imported ${parsed.data.memories.length} memories and ${parsed.data.snaps.length} snaps!`,
      };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unknown parse error';
      return { success: false, message: `Import failed: ${msg}` };
    }
  }

  public async getStats(): Promise<DatabaseStats> {
    const memories = await this.getAllMemories(false);
    const snaps = await this.getAllSnaps(false);
    const deletedMemories = await this.getDeletedMemories();
    const deletedSnaps = await this.getDeletedSnaps();

    const totalDataStr = JSON.stringify(memories) + JSON.stringify(snaps);
    const estimatedSizeBytes = new Blob([totalDataStr]).size;

    return {
      memoriesCount: memories.length,
      snapsCount: snaps.length,
      deletedMemoriesCount: deletedMemories.length,
      deletedSnapsCount: deletedSnaps.length,
      estimatedSizeBytes,
      lastUpdated: new Date().toLocaleTimeString(),
    };
  }
}

export const dbService = new KeepsakeDB();
