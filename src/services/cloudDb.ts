import { Memory, CapturedSnap } from '../types';
import { INITIAL_MEMORIES, INITIAL_SNAPS } from '../data/mockData';
import { DatabaseStats } from './db';
import { supabase } from './supabase';

const MEDIA_BUCKET = 'media';

interface MemoryRow {
  id: string;
  title: string;
  date: string;
  location: string;
  tags: string[];
  description: string;
  photos: string[];
  mood_emoji: string | null;
  importance: 'big' | 'ordinary' | null;
  created_at: number;
  deleted_at: number | null;
}

interface SnapRow {
  id: string;
  image_data: string;
  caption: string;
  timestamp: string;
  created_at: number;
  mood_emoji: string | null;
  filter: CapturedSnap['filter'] | null;
  frame_style: CapturedSnap['frameStyle'] | null;
  deleted_at: number | null;
}

const rowToMemory = (row: MemoryRow): Memory => ({
  id: row.id,
  title: row.title,
  date: row.date,
  location: row.location || '',
  tags: Array.isArray(row.tags) ? row.tags : [],
  description: row.description,
  photos: Array.isArray(row.photos) ? row.photos : [],
  moodEmoji: row.mood_emoji || undefined,
  importance: row.importance || 'big',
  createdAt: Number(row.created_at),
  deletedAt: row.deleted_at ? Number(row.deleted_at) : null,
});

const memoryToRow = (memory: Memory): MemoryRow => ({
  id: memory.id,
  title: memory.title,
  date: memory.date,
  location: memory.location || '',
  tags: memory.tags || [],
  description: memory.description,
  photos: memory.photos || [],
  mood_emoji: memory.moodEmoji || null,
  importance: memory.importance || 'big',
  created_at: memory.createdAt,
  deleted_at: memory.deletedAt ?? null,
});

const rowToSnap = (row: SnapRow): CapturedSnap => ({
  id: row.id,
  imageData: row.image_data,
  caption: row.caption || '',
  timestamp: row.timestamp,
  createdAt: Number(row.created_at),
  moodEmoji: row.mood_emoji || undefined,
  filter: row.filter || undefined,
  frameStyle: row.frame_style || undefined,
  deletedAt: row.deleted_at ? Number(row.deleted_at) : null,
});

const snapToRow = (snap: CapturedSnap): SnapRow => ({
  id: snap.id,
  image_data: snap.imageData,
  caption: snap.caption || '',
  timestamp: snap.timestamp,
  created_at: snap.createdAt,
  mood_emoji: snap.moodEmoji || null,
  filter: snap.filter || null,
  frame_style: snap.frameStyle || null,
  deleted_at: snap.deletedAt ?? null,
});

function requireClient() {
  if (!supabase) {
    throw new Error('Supabase client is not configured');
  }
  return supabase;
}

function getFileExtension(mimeOrName: string): string {
  const lower = mimeOrName.toLowerCase();
  if (lower.includes('png')) return 'png';
  if (lower.includes('webp')) return 'webp';
  if (lower.includes('gif')) return 'gif';
  if (lower.includes('mp4')) return 'mp4';
  if (lower.includes('webm')) return 'webm';
  if (lower.includes('quicktime') || lower.includes('.mov')) return 'mov';
  if (lower.includes('m4v')) return 'm4v';
  if (lower.includes('ogg')) return 'ogg';
  return 'jpg';
}

function dataUrlToBlob(dataUrl: string): Blob {
  const [header, base64] = dataUrl.split(',');
  const mimeMatch = header.match(/data:([^;]+);/);
  const mime = mimeMatch ? mimeMatch[1] : 'application/octet-stream';
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type: mime });
}

/**
 * Uploads a Blob, File, or Base64 Data URL to the public Supabase `media` bucket
 * and returns its permanent HTTPS URL.
 */
export async function uploadMediaToCloud(
  source: Blob | File | string,
  folder: 'memories' | 'snaps' = 'memories'
): Promise<string> {
  const client = requireClient();

  let blob: Blob;
  let ext = 'jpg';

  if (typeof source === 'string') {
    // Already a hosted URL — leave as-is
    if (!source.startsWith('data:')) {
      return source;
    }
    blob = dataUrlToBlob(source);
    ext = getFileExtension(blob.type);
  } else {
    blob = source;
    ext = getFileExtension(source instanceof File ? `${source.type} ${source.name}` : source.type);
  }

  const filePath = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

  const { error } = await client.storage.from(MEDIA_BUCKET).upload(filePath, blob, {
    contentType: blob.type || undefined,
    upsert: false,
  });

  if (error) {
    throw error;
  }

  const { data } = client.storage.from(MEDIA_BUCKET).getPublicUrl(filePath);
  return data.publicUrl;
}

class CloudKeepsakeDB {
  private seededPromise: Promise<void> | null = null;

  /**
   * Seeds sample memories and snaps ONCE on a brand-new empty Supabase database.
   * Guarded by a `seeded` flag in `settings` so deleting all memories never resurrects them.
   */
  public async ensureSeeded(): Promise<void> {
    if (this.seededPromise) return this.seededPromise;

    this.seededPromise = (async () => {
      const client = requireClient();
      const { data: seedFlag } = await client
        .from('settings')
        .select('value')
        .eq('key', 'seeded')
        .maybeSingle();

      if (seedFlag?.value === true) return;

      const [{ count: memCount }, { count: snapCount }] = await Promise.all([
        client.from('memories').select('id', { count: 'exact', head: true }),
        client.from('snaps').select('id', { count: 'exact', head: true }),
      ]);

      if ((memCount ?? 0) === 0) {
        const rows = INITIAL_MEMORIES.map(memoryToRow);
        await client.from('memories').upsert(rows);
      }

      if ((snapCount ?? 0) === 0) {
        const rows = INITIAL_SNAPS.map(snapToRow);
        await client.from('snaps').upsert(rows);
      }

      await client.from('settings').upsert({ key: 'seeded', value: true });
    })().catch((err) => {
      console.warn('Cloud seed check skipped:', err);
      this.seededPromise = null;
    });

    return this.seededPromise;
  }

  // --- MEMORIES CRUD ---

  public async getAllMemories(includeDeleted = false): Promise<Memory[]> {
    const client = requireClient();
    await this.ensureSeeded();

    let query = client.from('memories').select('*').order('created_at', { ascending: false });
    if (!includeDeleted) {
      query = query.is('deleted_at', null);
    }

    const { data, error } = await query;
    if (error) throw error;
    return ((data as MemoryRow[]) || []).map(rowToMemory);
  }

  public async getDeletedMemories(): Promise<Memory[]> {
    const client = requireClient();
    const { data, error } = await client
      .from('memories')
      .select('*')
      .not('deleted_at', 'is', null)
      .order('deleted_at', { ascending: false });

    if (error) throw error;
    return ((data as MemoryRow[]) || []).map(rowToMemory);
  }

  public async saveMemory(memory: Memory): Promise<void> {
    const client = requireClient();
    const { error } = await client.from('memories').upsert(memoryToRow(memory));
    if (error) throw error;
  }

  public async deleteMemory(id: string, permanent = false): Promise<void> {
    const client = requireClient();
    if (!permanent) {
      const { error } = await client
        .from('memories')
        .update({ deleted_at: Date.now() })
        .eq('id', id);
      if (error) throw error;
      return;
    }

    const { error } = await client.from('memories').delete().eq('id', id);
    if (error) throw error;
  }

  public async restoreMemory(id: string): Promise<void> {
    const client = requireClient();
    const { error } = await client
      .from('memories')
      .update({ deleted_at: null })
      .eq('id', id);
    if (error) throw error;
  }

  // --- SNAPS CRUD ---

  public async getAllSnaps(includeDeleted = false): Promise<CapturedSnap[]> {
    const client = requireClient();
    await this.ensureSeeded();

    let query = client.from('snaps').select('*').order('created_at', { ascending: false });
    if (!includeDeleted) {
      query = query.is('deleted_at', null);
    }

    const { data, error } = await query;
    if (error) throw error;
    return ((data as SnapRow[]) || []).map(rowToSnap);
  }

  public async getDeletedSnaps(): Promise<CapturedSnap[]> {
    const client = requireClient();
    const { data, error } = await client
      .from('snaps')
      .select('*')
      .not('deleted_at', 'is', null)
      .order('deleted_at', { ascending: false });

    if (error) throw error;
    return ((data as SnapRow[]) || []).map(rowToSnap);
  }

  public async saveSnap(snap: CapturedSnap): Promise<void> {
    const client = requireClient();
    const { error } = await client.from('snaps').upsert(snapToRow(snap));
    if (error) throw error;
  }

  public async deleteSnap(id: string, permanent = false): Promise<void> {
    const client = requireClient();
    if (!permanent) {
      const { error } = await client
        .from('snaps')
        .update({ deleted_at: Date.now() })
        .eq('id', id);
      if (error) throw error;
      return;
    }

    const { error } = await client.from('snaps').delete().eq('id', id);
    if (error) throw error;
  }

  public async restoreSnap(id: string): Promise<void> {
    const client = requireClient();
    const { error } = await client
      .from('snaps')
      .update({ deleted_at: null })
      .eq('id', id);
    if (error) throw error;
  }

  // --- SETTINGS ---

  public async getSetting<T>(key: string, defaultValue: T): Promise<T> {
    try {
      const client = requireClient();
      const { data, error } = await client
        .from('settings')
        .select('value')
        .eq('key', key)
        .maybeSingle();

      if (error || !data || data.value === undefined || data.value === null) {
        return defaultValue;
      }
      return data.value as T;
    } catch {
      return defaultValue;
    }
  }

  public async setSetting<T>(key: string, value: T): Promise<void> {
    const client = requireClient();
    const { error } = await client.from('settings').upsert({ key, value });
    if (error) throw error;
  }

  // --- STATS & BACKUP COMPATIBILITY ---

  public async getStats(): Promise<DatabaseStats> {
    const [memories, snaps, deletedMemories, deletedSnaps] = await Promise.all([
      this.getAllMemories(false),
      this.getAllSnaps(false),
      this.getDeletedMemories(),
      this.getDeletedSnaps(),
    ]);

    const totalDataStr = JSON.stringify(memories) + JSON.stringify(snaps);
    return {
      memoriesCount: memories.length,
      snapsCount: snaps.length,
      deletedMemoriesCount: deletedMemories.length,
      deletedSnapsCount: deletedSnaps.length,
      estimatedSizeBytes: new Blob([totalDataStr]).size,
      lastUpdated: new Date().toLocaleTimeString(),
    };
  }

  public async exportDatabaseJSON(): Promise<string> {
    const [memories, snaps, adminPin, startDate] = await Promise.all([
      this.getAllMemories(true),
      this.getAllSnaps(true),
      this.getSetting<string>('adminPin', '210226'),
      this.getSetting<string>('relationshipStartDate', '2026-02-21'),
    ]);

    return JSON.stringify(
      {
        dbName: 'supabase_cloud',
        version: 1,
        exportedAt: new Date().toISOString(),
        data: {
          memories,
          snaps,
          settings: {
            adminPin,
            relationshipStartDate: startDate,
          },
        },
      },
      null,
      2
    );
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
      if (parsed.data.settings?.adminPin) {
        await this.setSetting('adminPin', parsed.data.settings.adminPin);
      }
      if (parsed.data.settings?.relationshipStartDate) {
        await this.setSetting('relationshipStartDate', parsed.data.settings.relationshipStartDate);
      }

      return {
        success: true,
        message: `Imported ${parsed.data.memories.length} memories and ${parsed.data.snaps.length} snaps to cloud database.`,
      };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unknown error';
      return { success: false, message: `Import failed: ${msg}` };
    }
  }

  public async resetToDefaults(): Promise<void> {
    const client = requireClient();
    await client.from('memories').delete().neq('id', '');
    await client.from('snaps').delete().neq('id', '');
    await client.from('memories').upsert(INITIAL_MEMORIES.map(memoryToRow));
    await client.from('snaps').upsert(INITIAL_SNAPS.map(snapToRow));
    await this.setSetting('seeded', true);
  }
}

export const cloudDbService = new CloudKeepsakeDB();
