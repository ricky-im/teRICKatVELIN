import React, { useState, useMemo } from 'react';
import { Camera, Download, Copy, Trash2, Check, Maximize2 } from 'lucide-react';
import { useKeepsake } from '../context/KeepsakeContext';
import { CapturedSnap } from '../types';

export const SnapsGallery: React.FC = () => {
  const { snaps, deleteSnap, openLightbox, setActiveTab } = useKeepsake();
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest');
  const [selectedEmojiFilter, setSelectedEmojiFilter] = useState<string>('all');

  const sortedSnaps = useMemo(() => {
    let list = [...snaps];
    if (selectedEmojiFilter !== 'all') {
      list = list.filter((s) => s.moodEmoji === selectedEmojiFilter);
    }
    return list.sort((a, b) =>
      sortOrder === 'newest' ? b.createdAt - a.createdAt : a.createdAt - b.createdAt
    );
  }, [snaps, sortOrder, selectedEmojiFilter]);

  const availableEmojis = useMemo(() => {
    const set = new Set<string>();
    snaps.forEach((s) => {
      if (s.moodEmoji) set.add(s.moodEmoji);
    });
    return Array.from(set);
  }, [snaps]);

  const handleCopyCaption = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // fallback
    }
  };

  // Export museum-grade warm cotton-paper polaroid card
  const handleDownloadPolaroid = (snap: CapturedSnap) => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = new Image();
    img.crossOrigin = 'anonymous';

    img.onload = () => {
      const cardWidth = 820;
      const padding = 44;
      const bottomArea = 190;
      const photoWidth = cardWidth - padding * 2;
      const photoHeight = Math.round((photoWidth * 4) / 3);
      const cardHeight = photoHeight + padding + bottomArea;

      canvas.width = cardWidth;
      canvas.height = cardHeight;

      // Warm archival ivory cotton stock
      ctx.fillStyle = '#F5EFE6';
      ctx.fillRect(0, 0, cardWidth, cardHeight);

      // Hairline antique border
      ctx.strokeStyle = '#DFD3C1';
      ctx.lineWidth = 3;
      ctx.strokeRect(2, 2, cardWidth - 4, cardHeight - 4);

      // Draw photograph
      ctx.drawImage(img, padding, padding, photoWidth, photoHeight);

      // Warm amber 35mm date stamp
      ctx.fillStyle = 'rgba(230, 174, 103, 0.92)';
      ctx.font = '20px monospace';
      ctx.fillText(snap.timestamp.slice(0, 12), padding + 22, padding + photoHeight - 22);

      // Handwritten espresso inscription
      ctx.fillStyle = '#1E1815';
      ctx.font = '34px "Caveat", Georgia, cursive';
      ctx.textAlign = 'center';

      const maxTextWidth = cardWidth - padding * 2 - 20;
      const words = snap.caption.split(' ');
      let line = '';
      let y = photoHeight + padding + 64;

      for (let n = 0; n < words.length; n++) {
        const testLine = line + words[n] + ' ';
        const metrics = ctx.measureText(testLine);
        if (metrics.width > maxTextWidth && n > 0) {
          ctx.fillText(line.trim(), cardWidth / 2, y);
          line = words[n] + ' ';
          y += 40;
        } else {
          line = testLine;
        }
      }
      ctx.fillText(line.trim(), cardWidth / 2, y);

      // Muted champagne-taupe timestamp
      ctx.font = '15px "Plus Jakarta Sans", sans-serif';
      ctx.fillStyle = '#8F6E44';
      ctx.fillText(`—  ${snap.timestamp.toUpperCase()}  —`, cardWidth / 2, cardHeight - 32);

      const downloadLink = document.createElement('a');
      downloadLink.download = `keepsake-polaroid-${Date.now()}.jpg`;
      downloadLink.href = canvas.toDataURL('image/jpeg', 0.95);
      downloadLink.click();
    };

    img.src = snap.imageData;
  };

  const getRotationClass = (index: number) => {
    const angles = [
      '-rotate-[0.6deg] sm:-rotate-[1.5deg]',
      'rotate-[0.6deg] sm:rotate-[1.5deg]',
      '-rotate-[0.4deg] sm:-rotate-1',
      'rotate-[0.5deg] sm:rotate-[1deg]',
      '-rotate-[0.5deg] sm:-rotate-[1deg]',
    ];
    return angles[index % angles.length];
  };

  return (
    <div className="min-h-screen max-w-6xl mx-auto px-5 sm:px-8 pt-6 sm:pt-12 pb-36 text-[#F5EFE6]">
      {/* Editorial Header */}
      <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
        <div className="flex items-center justify-center gap-3 mb-3">
          <span className="h-[1px] w-7 bg-gradient-to-r from-transparent to-[#C9A97E]/45" />
          <span className="text-[10px] sm:text-[11px] uppercase tracking-[0.28em] text-[#C9A97E]">
            Chapter III · Contact Sheet
          </span>
          <span className="h-[1px] w-7 bg-gradient-to-l from-transparent to-[#C9A97E]/45" />
        </div>
        <h2 className="font-serif text-4xl sm:text-5xl font-light text-[#F5EFE6] tracking-[-0.01em] mb-3">
          Captured Polaroids
        </h2>
        <p className="font-serif italic text-[#A69A8E] text-lg sm:text-xl">
          Intimate frames laid out by candlelight — quiet proof of our days.
        </p>
      </div>

      {/* Control Strip */}
      {snaps.length > 0 && (
        <div className="luxury-panel rounded-2xl p-3.5 sm:px-5 sm:py-3.5 mb-12 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-[11px] tracking-[0.14em] uppercase">
            <span className="text-[#CFC4B6]">
              {snaps.length} {snaps.length === 1 ? 'Print' : 'Prints'}
            </span>
            <span className="text-[#C9A97E]/35">·</span>
            <button
              onClick={() => setActiveTab('camera')}
              className="text-[#DFC5A0] hover:text-[#F5EFE6] transition-colors flex items-center gap-1.5"
            >
              <Camera className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>Capture New</span>
            </button>
          </div>

          <div className="flex items-center gap-3 ml-auto">
            {availableEmojis.length > 1 && (
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setSelectedEmojiFilter('all')}
                  className={`text-[10px] uppercase tracking-[0.14em] px-2.5 py-1 rounded-full transition-colors ${
                    selectedEmojiFilter === 'all'
                      ? 'bg-[#C9A97E]/20 text-[#DFC5A0] border border-[#C9A97E]/40'
                      : 'text-[#9E9388] hover:text-[#F5EFE6]'
                  }`}
                >
                  All
                </button>
                {availableEmojis.map((emoji) => (
                  <button
                    key={emoji}
                    onClick={() => setSelectedEmojiFilter(emoji)}
                    className={`text-xs px-2 py-1 rounded-full transition-colors ${
                      selectedEmojiFilter === emoji
                        ? 'bg-[#C9A97E]/20 border border-[#DFC5A0]/45'
                        : 'opacity-65 hover:opacity-100'
                    }`}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            )}

            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value as 'newest' | 'oldest')}
              className="text-sm sm:text-[11px] sm:uppercase sm:tracking-[0.12em] bg-[#0C0A09]/85 border border-[#C9A97E]/25 rounded-full px-3.5 py-2 sm:py-1.5 text-[#E8DFD3] focus:outline-none focus:border-[#DFC5A0]"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
            </select>
          </div>
        </div>
      )}

      {/* Tactile Warm Cotton-Paper Polaroid Wall */}
      {sortedSnaps.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10 sm:gap-12 items-start">
          {sortedSnaps.map((snap, idx) => {
            const rotation = getRotationClass(idx);
            const isCopied = copiedId === snap.id;

            return (
              <div
                key={snap.id}
                className={`polaroid-paper rounded-sm p-3.5 sm:p-4 pb-5 flex flex-col justify-between hover:scale-[1.02] hover:z-20 hover:rotate-0 ${rotation}`}
              >
                <div>
                  {/* Photographic Print Area */}
                  <div
                    onClick={() =>
                      openLightbox([snap.imageData], 0, 'Captured Polaroid', snap.caption)
                    }
                    className="relative w-full aspect-[4/3.6] overflow-hidden bg-[#161311] cursor-pointer group border border-[#1E1815]/10"
                  >
                    <img
                      src={snap.imageData}
                      alt={snap.caption}
                      className="w-full h-full object-cover cinema-photo group-hover:scale-[1.04]"
                      loading="lazy"
                    />

                    {/* Warm 35mm Amber Date Stamp */}
                    <div className="absolute bottom-2.5 right-2.5 text-[#E6AE67] font-mono text-[10px] tracking-[0.2em] drop-shadow-[0_1px_3px_rgba(0,0,0,0.85)] opacity-90 select-none">
                      {snap.timestamp.slice(0, 12)}
                    </div>

                    {/* Screening Overlay */}
                    <div className="absolute inset-0 bg-[#0C0A09]/25 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                      <span className="p-2.5 rounded-full bg-[#0C0A09]/80 text-[#DFC5A0] border border-[#C9A97E]/30 backdrop-blur-md">
                        <Maximize2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                      </span>
                    </div>

                    {snap.moodEmoji && (
                      <div className="absolute top-2.5 left-2.5 w-7 h-7 rounded-full bg-[#F5EFE6]/85 backdrop-blur-xs flex items-center justify-center text-xs shadow-sm">
                        {snap.moodEmoji}
                      </div>
                    )}
                  </div>

                  {/* Espresso Ink Handwritten Inscription */}
                  <div className="mt-4 px-1 min-h-[54px] flex items-center">
                    <p className="font-handwriting text-[22px] sm:text-2xl text-[#1E1815] leading-snug tracking-wide">
                      {snap.caption}
                    </p>
                  </div>
                </div>

                {/* Archival Print Footer */}
                <div className="mt-4 pt-3 border-t border-[#1E1815]/10 flex items-center justify-between">
                  <span className="text-[10px] uppercase tracking-[0.14em] text-[#7D7268]">
                    {snap.timestamp}
                  </span>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleCopyCaption(snap.id, snap.caption)}
                      title="Copy Inscription"
                      className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-full text-[#7D7268] hover:text-[#1E1815] hover:bg-[#1E1815]/10 transition-colors active:scale-95"
                    >
                      {isCopied ? (
                        <Check className="w-4 h-4 text-[#5C7464]" strokeWidth={1.8} />
                      ) : (
                        <Copy className="w-4 h-4" strokeWidth={1.5} />
                      )}
                    </button>

                    <button
                      onClick={() => handleDownloadPolaroid(snap)}
                      title="Download Polaroid Print"
                      className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-full text-[#7D7268] hover:text-[#1E1815] hover:bg-[#1E1815]/10 transition-colors active:scale-95"
                    >
                      <Download className="w-4 h-4" strokeWidth={1.5} />
                    </button>

                    <button
                      onClick={() => deleteSnap(snap.id)}
                      title="Move to Archive Trash"
                      className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-full text-[#7D7268] hover:text-[#8B4A52] hover:bg-[#8B4A52]/10 transition-colors active:scale-95"
                    >
                      <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-20 px-6 luxury-panel rounded-2xl max-w-md mx-auto">
          <div className="w-14 h-14 rounded-full bg-[#1A1614] text-[#C9A97E] border border-[#C9A97E]/25 flex items-center justify-center mx-auto mb-4">
            <Camera className="w-6 h-6" strokeWidth={1.4} />
          </div>
          <h3 className="font-serif text-2xl font-light text-[#F5EFE6] mb-2">
            No prints developed yet
          </h3>
          <p className="text-[#9E9388] text-xs mb-7 max-w-xs mx-auto leading-relaxed">
            Step into the 35mm booth to capture your first polaroid and inscribe a quiet memory.
          </p>
          <button
            onClick={() => setActiveTab('camera')}
            className="px-6 py-3 rounded-full bg-[#F5EFE6] hover:bg-[#DFC5A0] text-[#0C0A09] font-medium text-[11px] uppercase tracking-[0.16em] transition-colors inline-flex items-center gap-2"
          >
            <Camera className="w-3.5 h-3.5" strokeWidth={1.6} />
            <span>Open 35mm Booth</span>
          </button>
        </div>
      )}
    </div>
  );
};
