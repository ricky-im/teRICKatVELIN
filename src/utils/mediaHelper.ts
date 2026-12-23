import { compressImage } from './imageCompressor';
import { isSupabaseConfigured } from '../services/supabase';
import { uploadMediaToCloud } from '../services/cloudDb';

/**
 * Checks if a URL or data URI represents a video.
 */
export function isVideoUrl(url: string): boolean {
  if (!url) return false;

  // Check Data URI
  if (url.startsWith('data:video/')) return true;

  // Strip query parameters
  const cleanUrl = url.split('?')[0].toLowerCase();
  return (
    cleanUrl.endsWith('.mp4') ||
    cleanUrl.endsWith('.webm') ||
    cleanUrl.endsWith('.mov') ||
    cleanUrl.endsWith('.m4v') ||
    cleanUrl.endsWith('.ogg')
  );
}

/**
 * Reads and processes an uploaded file (Image or Video)
 */
export async function processMediaUpload(file: File): Promise<{ url: string; type: 'image' | 'video' }> {
  const isVideo = file.type.startsWith('video/') || isVideoUrl(file.name);

  if (!isVideo) {
    // Compress image first for fast mobile loading
    const compressed = await compressImage(file, 1200, 1200, 0.85);
    if (isSupabaseConfigured) {
      const publicUrl = await uploadMediaToCloud(compressed, 'memories');
      return { url: publicUrl, type: 'image' };
    }
    return { url: compressed, type: 'image' };
  }

  // Handle Video File:
  if (file.size > 30 * 1024 * 1024) {
    throw new Error('Video file is larger than 30MB. Please choose a shorter clip.');
  }

  if (isSupabaseConfigured) {
    const publicUrl = await uploadMediaToCloud(file, 'memories');
    return { url: publicUrl, type: 'video' };
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      resolve({
        url: reader.result as string,
        type: 'video',
      });
    };
    reader.onerror = (err) => reject(err);
    reader.readAsDataURL(file);
  });
}
