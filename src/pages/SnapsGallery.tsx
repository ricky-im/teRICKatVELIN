import React, { useState, useMemo } from 'react';
import { Camera, Download, Copy, Trash2, Check, Sparkles, Maximize2 } from 'lucide-react';
import { useKeepsake } from '../context/KeepsakeContext';
import { CapturedSnap } from '../types';

export const SnapsGallery: React.FC = () => {
  const { snaps, deleteSnap, openLightbox, setActiveTab } = useKeepsake();
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest');
  const [selectedEmojiFilter, setSelectedEmojiFilter] = useState<string>('all');

  // Filter & Sort snaps
  const sortedSnaps = useMemo(() => {
    let list = [...snaps];
    if (selectedEmojiFilter !== 'all') {
      list = list.filter(s => s.moodEmoji === selectedEmojiFilter);
    }
    return list.sort((a, b) => {
      return sortOrder === 'newest' ? b.createdAt - a.createdAt : a.createdAt - b.createdAt;
    });
  }, [snaps, sortOrder, selectedEmojiFilter]);

  // Extract unique emojis for filter
  const availableEmojis = useMemo(() => {
    const set = new Set<string>();
    snaps.forEach(s => {
      if (s.moodEmoji) set.add(s.moodEmoji);
    });
    return Array.from(set);
  }, [snaps]);

  // Copy caption to clipboard
  const handleCopyCaption = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // fallback
    }
  };

  // Download snap formatted as a polaroid with handwritten caption
  const handleDownloadPolaroid = (snap: CapturedSnap) => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = new Image();
    img.crossOrigin = 'anonymous';

    img.onload = () => {
      const cardWidth = 800;
      const padding = 40;
      const bottomArea = 180;
      const photoWidth = cardWidth - padding * 2;
      const photoHeight = Math.round((photoWidth * 4) / 3);
      const cardHeight = photoHeight + padding + bottomArea;

      canvas.width = cardWidth;
      canvas.height = cardHeight;

      // Draw white polaroid card body
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, cardWidth, cardHeight);

      // Subtle paper border shadow
      ctx.strokeStyle = '#F0E8E4';
      ctx.lineWidth = 4;
      ctx.strokeRect(2, 2, cardWidth - 4, cardHeight - 4);

      // Draw photo
      ctx.drawImage(img, padding, padding, photoWidth, photoHeight);

      // Draw Vintage Date Stamp on photo
      ctx.fillStyle = 'rgba(255, 175, 40, 0.9)';
      ctx.font = '22px monospace';
      ctx.fillText(snap.timestamp.slice(0, 12), padding + 20, padding + photoHeight - 20);

      // Draw Handwritten Caption
      ctx.fillStyle = '#2C2523';
      ctx.font = '36px "Caveat", "Dancing Script", cursive';
      ctx.textAlign = 'center';

      // Wrap caption lines
      const maxTextWidth = cardWidth - padding * 2;
      const words = snap.caption.split(' ');
      let line = '';
      let y = photoHeight + padding + 60;

      for (let n = 0; n < words.length; n++) {
        const testLine = line + words[n] + ' ';
        const metrics = ctx.measureText(testLine);
        if (metrics.width > maxTextWidth && n > 0) {
          ctx.fillText(line, cardWidth / 2, y);
          line = words[n] + ' ';
          y += 42;
        } else {
          line = testLine;
        }
      }
      ctx.fillText(line, cardWidth / 2, y);

      // Draw Timestamp at the bottom
      ctx.font = '18px sans-serif';
      ctx.fillStyle = '#A3928B';
      ctx.fillText(`— ${snap.timestamp} —`, cardWidth / 2, cardHeight - 30);

      // Trigger download
      const downloadLink = document.createElement('a');
      downloadLink.download = `polaroid-${Date.now()}.jpg`;
      downloadLink.href = canvas.toDataURL('image/jpeg', 0.95);
      downloadLink.click();
    };

    img.src = snap.imageData;
  };

  // Natural polaroid rotation angles for tactile physical look
  const getRotationClass = (index: number) => {
    const angles = [
      '-rotate-1 sm:-rotate-2',
      'rotate-1 sm:rotate-2',
      '-rotate-0.5 sm:-rotate-1',
      'rotate-1.5',
      '-rotate-1.5',
    ];
    return angles[index % angles.length];
  };

  return (
    <div className="min-h-screen max-w-6xl mx-auto px-4 sm:px-6 pt-6 pb-28">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto mb-8">
        <div className="inline-flex items-center space-x-1.5 text-rose-600 text-xs font-semibold uppercase tracking-wider mb-2">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Keepsake Film Archive</span>
        </div>
        <h2 className="font-serif text-3xl sm:text-5xl font-bold text-stone-900 mb-2">
          Captured Snaps
        </h2>
        <p className="font-cormorant italic text-stone-600 text-lg sm:text-xl">
          Every snapshot tells the quiet, beautiful truth of our days together.
        </p>
      </div>

      {/* Control bar: Count, Sort, and Emoji Filter */}
      {snaps.length > 0 && (
        <div className="bg-white/80 backdrop-blur-md rounded-2xl p-3 sm:p-4 border border-rosegold-100 shadow-sm mb-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center space-x-2">
            <span className="text-xs font-semibold text-stone-700">
              {snaps.length} {snaps.length === 1 ? 'Snapshot' : 'Snapshots'} saved
            </span>
            <span className="text-stone-300">•</span>
            <button
              onClick={() => setActiveTab('camera')}
              className="text-xs text-rose-600 hover:text-rose-700 font-medium flex items-center space-x-1"
            >
              <Camera className="w-3.5 h-3.5" />
              <span>Take New Snap</span>
            </button>
          </div>

          <div className="flex items-center space-x-3 ml-auto">
            {/* Filter by emoji */}
            {availableEmojis.length > 1 && (
              <div className="flex items-center space-x-1">
                <button
                  onClick={() => setSelectedEmojiFilter('all')}
                  className={`text-xs px-2.5 py-1 rounded-full ${
                    selectedEmojiFilter === 'all'
                      ? 'bg-rose-500 text-white'
                      : 'bg-stone-100 text-stone-600'
                  }`}
                >
                  All
                </button>
                {availableEmojis.map(emoji => (
                  <button
                    key={emoji}
                    onClick={() => setSelectedEmojiFilter(emoji)}
                    className={`text-xs px-2 py-1 rounded-full ${
                      selectedEmojiFilter === emoji
                        ? 'bg-rose-100 ring-1 ring-rose-400'
                        : 'bg-stone-50'
                    }`}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            )}

            {/* Sort toggle */}
            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value as 'newest' | 'oldest')}
              className="text-xs bg-cream-50 border border-rosegold-200 rounded-lg px-2.5 py-1.5 text-stone-700 focus:outline-none focus:border-rose-400"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
            </select>
          </div>
        </div>
      )}

      {/* Snaps Grid / Polaroid Wall */}
      {sortedSnaps.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 sm:gap-10 items-start">
          {sortedSnaps.map((snap, idx) => {
            const rotation = getRotationClass(idx);
            const isCopied = copiedId === snap.id;

            return (
              <div
                key={snap.id}
                className={`polaroid-frame rounded-2xl p-4 sm:p-5 flex flex-col justify-between transition-all duration-300 hover:scale-[1.02] hover:z-20 hover:rotate-0 ${rotation}`}
              >
                {/* Polaroid Photo Frame */}
                <div>
                  <div
                    onClick={() => openLightbox([snap.imageData], 0, 'Captured Snap', snap.caption)}
                    className="relative w-full aspect-[4/3] rounded-xl overflow-hidden bg-stone-900 shadow-inner cursor-pointer group"
                  >
                    <img
                      src={snap.imageData}
                      alt={snap.caption}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      loading="lazy"
                    />

                    {/* Vintage film date stamp */}
                    <div className="absolute bottom-2.5 right-2.5 text-amber-400 font-mono text-[11px] tracking-wider drop-shadow opacity-85 select-none">
                      '26 11 15
                    </div>

                    {/* View Fullscreen Overlay Button */}
                    <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <span className="p-2 rounded-full bg-white/80 text-stone-800 shadow">
                        <Maximize2 className="w-4 h-4" />
                      </span>
                    </div>

                    {/* Mood emoji pill */}
                    {snap.moodEmoji && (
                      <div className="absolute top-2.5 left-2.5 w-7 h-7 rounded-full bg-white/90 backdrop-blur-xs flex items-center justify-center text-xs shadow-sm">
                        {snap.moodEmoji}
                      </div>
                    )}
                  </div>

                  {/* Handwritten Polaroid Caption */}
                  <div className="mt-4 px-1 min-h-[50px] flex items-center">
                    <p className="font-handwriting text-2xl sm:text-2xl text-stone-800 leading-snug tracking-wide">
                      {snap.caption}
                    </p>
                  </div>
                </div>

                {/* Bottom Card Footer: Timestamp & Actions */}
                <div className="mt-4 pt-3 border-t border-stone-100 flex items-center justify-between text-xs text-stone-400">
                  <span className="font-sans text-[11px] text-rosegold-500">
                    {snap.timestamp}
                  </span>

                  <div className="flex items-center space-x-1">
                    {/* Copy Caption */}
                    <button
                      onClick={() => handleCopyCaption(snap.id, snap.caption)}
                      title="Copy Caption"
                      className="p-1.5 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-stone-50 transition-colors"
                    >
                      {isCopied ? (
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>

                    {/* Download Polaroid Canvas */}
                    <button
                      onClick={() => handleDownloadPolaroid(snap)}
                      title="Download Polaroid Keepsake Card"
                      className="p-1.5 rounded-lg text-stone-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" />
                    </button>

                    {/* Delete Snap */}
                    <button
                      onClick={() => {
                        if (confirm('Delete this snap? This cannot be undone.')) {
                          deleteSnap(snap.id);
                        }
                      }}
                      title="Delete Snap"
                      className="p-1.5 rounded-lg text-stone-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Empty State */
        <div className="text-center py-20 px-4 bg-white/80 backdrop-blur-md rounded-3xl border border-rosegold-100 max-w-md mx-auto shadow-sm">
          <div className="w-16 h-16 rounded-full bg-rose-50 text-rose-500 flex items-center justify-center mx-auto mb-4 ring-8 ring-rose-50/50">
            <Camera className="w-8 h-8" />
          </div>
          <h3 className="font-serif text-2xl font-bold text-stone-900 mb-2">
            No photos taken yet!
          </h3>
          <p className="text-stone-600 text-sm mb-6 max-w-xs mx-auto leading-relaxed">
            Go to the Camera to snap our first moment together and write a sweet memory note 📸
          </p>
          <button
            onClick={() => setActiveTab('camera')}
            className="px-6 py-3 rounded-full bg-gradient-to-r from-rose-500 to-rose-400 text-white font-semibold text-sm shadow-md shadow-rose-400/30 hover:shadow-lg hover:shadow-rose-500/40 transition-all inline-flex items-center space-x-2"
          >
            <Camera className="w-4 h-4" />
            <span>Open Camera Booth</span>
          </button>
        </div>
      )}
    </div>
  );
};
