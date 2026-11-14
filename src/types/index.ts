export type MediaType = 'image' | 'video';

export interface MediaItem {
  url: string;
  type: MediaType;
}

export interface Memory {
  id: string;
  title: string;
  date: string;
  location: string;
  tags: string[];
  description: string;
  photos: string[]; // List of media URLs (images and videos)
  media?: MediaItem[];
  moodEmoji?: string;
  importance?: 'big' | 'ordinary'; // Big Milestone vs Sweet Everyday Moment
  createdAt: number;
  deletedAt?: number | null; // Soft delete timestamp (null/undefined if active)
}

export interface CapturedSnap {
  id: string;
  imageData: string; // Base64 Data URL
  caption: string;
  timestamp: string; // Formatted date & time
  createdAt: number;
  moodEmoji?: string;
  filter?: 'normal' | 'warm' | 'rose' | 'vintage' | 'bw';
  frameStyle?: 'polaroid' | 'classic' | 'blush' | 'film';
  deletedAt?: number | null; // Soft delete timestamp (null/undefined if active)
}

export type ActiveTab = 'home' | 'camera' | 'snaps' | 'admin';
