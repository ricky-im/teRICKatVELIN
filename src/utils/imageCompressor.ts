/**
 * Compresses an image data URL or File to a lightweight JPEG Base64 string
 * to prevent localStorage QuotaExceeded errors while maintaining crisp visual quality.
 */
export async function compressImage(
  source: string | File | Blob,
  maxWidth = 1000,
  maxHeight = 1000,
  quality = 0.82
): Promise<string> {
  return new Promise((resolve, reject) => {
    let srcUrl = '';
    let isObjectUrl = false;

    if (typeof source === 'string') {
      srcUrl = source;
    } else {
      srcUrl = URL.createObjectURL(source);
      isObjectUrl = true;
    }

    const img = new Image();
    img.crossOrigin = 'anonymous';

    img.onload = () => {
      let { width, height } = img;

      // Calculate scaled dimensions while preserving aspect ratio
      if (width > maxWidth || height > maxHeight) {
        if (width / height > maxWidth / maxHeight) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        } else {
          width = Math.round((width * maxHeight) / height);
          height = maxHeight;
        }
      }

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        if (isObjectUrl) URL.revokeObjectURL(srcUrl);
        reject(new Error('Failed to get 2D canvas context'));
        return;
      }

      // Draw with smoothing
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, 0, 0, width, height);

      // Convert to compressed jpeg
      const compressedDataUrl = canvas.toDataURL('image/jpeg', quality);

      if (isObjectUrl) {
        URL.revokeObjectURL(srcUrl);
      }

      resolve(compressedDataUrl);
    };

    img.onerror = (err) => {
      if (isObjectUrl) URL.revokeObjectURL(srcUrl);
      reject(err);
    };

    img.src = srcUrl;
  });
}

/**
 * Capture frame from video element and compress it
 */
export function captureVideoFrame(
  video: HTMLVideoElement,
  filterEffect?: string
): string {
  const canvas = document.createElement('canvas');
  // Use natural video resolution or cap at 1080
  const width = Math.min(video.videoWidth || 1080, 1080);
  const ratio = (video.videoHeight || 720) / (video.videoWidth || 1080);
  const height = Math.round(width * ratio);

  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  // Flip horizontally if front camera selfie view
  // We can handle standard drawing
  if (filterEffect) {
    if (filterEffect === 'warm') {
      ctx.filter = 'sepia(0.25) contrast(1.05) brightness(1.02) saturate(1.15)';
    } else if (filterEffect === 'rose') {
      ctx.filter = 'contrast(1.02) brightness(1.05) saturate(1.2) hue-rotate(-10deg)';
    } else if (filterEffect === 'vintage') {
      ctx.filter = 'sepia(0.5) contrast(1.1) brightness(0.95)';
    } else if (filterEffect === 'bw') {
      ctx.filter = 'grayscale(1) contrast(1.15) brightness(1.05)';
    }
  }

  ctx.drawImage(video, 0, 0, width, height);
  return canvas.toDataURL('image/jpeg', 0.85);
}
