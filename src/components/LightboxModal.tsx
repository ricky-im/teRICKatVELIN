import React, { useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ChevronLeft, ChevronRight, Download, Film } from 'lucide-react';
import { useKeepsake } from '../context/KeepsakeContext';
import { isVideoUrl } from '../utils/mediaHelper';

export const LightboxModal: React.FC = () => {
  const { lightboxState, closeLightbox, openLightbox } = useKeepsake();
  const { isOpen, images, currentIndex, title, caption } = lightboxState;
  const touchStartX = useRef<number | null>(null);

  const handlePrev = useCallback(() => {
    if (images.length <= 1) return;
    const nextIdx = (currentIndex - 1 + images.length) % images.length;
    openLightbox(images, nextIdx, title, caption);
  }, [currentIndex, images, openLightbox, title, caption]);

  const handleNext = useCallback(() => {
    if (images.length <= 1) return;
    const nextIdx = (currentIndex + 1) % images.length;
    openLightbox(images, nextIdx, title, caption);
  }, [currentIndex, images, openLightbox, title, caption]);

  // Keyboard navigation
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') handlePrev();
      if (e.key === 'ArrowRight') handleNext();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, closeLightbox, handlePrev, handleNext]);

  if (!isOpen || images.length === 0) return null;

  const currentMedia = images[currentIndex] || images[0];
  const isVideo = isVideoUrl(currentMedia);

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = currentMedia;
    link.download = isVideo
      ? `keepsake-film-${Date.now()}.mp4`
      : `keepsake-frame-${Date.now()}.jpg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    if (images.length <= 1) return;
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (images.length <= 1 || touchStartX.current === null) return;
    const deltaX = e.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(deltaX) > 45) {
      if (deltaX < 0) handleNext();
      else handlePrev();
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.35 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-[#070605]/95 backdrop-blur-2xl p-4 sm:p-8 pt-safe pb-safe"
        onClick={closeLightbox}
      >
        {/* Top Screening Bar (iOS Safe-Area Offset) */}
        <div
          className="absolute top-[max(1rem,env(safe-area-inset-top))] sm:top-6 left-4 sm:left-8 right-4 sm:right-8 flex items-center justify-between text-[#F5EFE6] z-20 pointer-events-auto gap-3"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-1.5 h-1.5 rounded-full bg-[#C9A97E] flex-shrink-0" />
            <span className="font-serif italic text-base sm:text-lg tracking-wide text-[#E8DFD3] truncate">
              {title || (isVideo ? 'Motion Film' : 'Archived Frame')}
            </span>
            {images.length > 1 && (
              <span className="font-mono text-[10px] tracking-[0.2em] bg-[#141110] border border-[#C9A97E]/25 px-2.5 py-1 rounded-full text-[#DFC5A0] flex-shrink-0">
                {String(currentIndex + 1).padStart(2, '0')} / {String(images.length).padStart(2, '0')}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            <button
              onClick={handleDownload}
              title={isVideo ? 'Save film clip' : 'Save frame'}
              className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full bg-[#141110]/85 hover:bg-[#1E1916] border border-[#C9A97E]/20 transition-colors text-[#DFC5A0] active:scale-95"
            >
              <Download className="w-4 h-4" strokeWidth={1.5} />
            </button>
            <button
              onClick={closeLightbox}
              title="Close (Esc)"
              className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full bg-[#141110]/85 hover:bg-[#F5EFE6] hover:text-[#0C0A09] border border-[#C9A97E]/20 transition-colors text-[#F5EFE6] active:scale-95"
            >
              <X className="w-4 h-4" strokeWidth={1.5} />
            </button>
          </div>
        </div>

        {/* Previous Frame */}
        {images.length > 1 && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              handlePrev();
            }}
            className="absolute left-3 sm:left-7 top-1/2 -translate-y-1/2 p-3 rounded-full bg-[#120F0D]/80 hover:bg-[#1E1916] text-[#F5EFE6] border border-[#C9A97E]/25 transition-all backdrop-blur-md z-20"
            aria-label="Previous frame"
          >
            <ChevronLeft className="w-5 h-5" strokeWidth={1.5} />
          </button>
        )}

        {/* Next Frame */}
        {images.length > 1 && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleNext();
            }}
            className="absolute right-3 sm:right-7 top-1/2 -translate-y-1/2 p-3 rounded-full bg-[#120F0D]/80 hover:bg-[#1E1916] text-[#F5EFE6] border border-[#C9A97E]/25 transition-all backdrop-blur-md z-20"
            aria-label="Next frame"
          >
            <ChevronRight className="w-5 h-5" strokeWidth={1.5} />
          </button>
        )}

        {/* Center Screening Stage (Swipeable on iPhone & iPad) */}
        <motion.div
          initial={{ scale: 0.96, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.96, opacity: 0 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="relative max-w-4xl max-h-[82vh] flex flex-col items-center pointer-events-auto w-full mt-10 sm:mt-4"
          onClick={(e) => e.stopPropagation()}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <div className="relative overflow-hidden rounded-xl shadow-[0_30px_90px_rgba(0,0,0,0.9)] bg-[#080706] border border-[#C9A97E]/20 max-h-[70vh] flex items-center justify-center max-w-full">
            {isVideo ? (
              <video
                key={currentMedia}
                src={currentMedia}
                controls
                autoPlay
                playsInline
                className="max-h-[70vh] w-auto max-w-full rounded-xl"
              />
            ) : (
              <img
                src={currentMedia}
                alt={title || 'Archived frame'}
                className="max-h-[70vh] w-auto max-w-full object-contain rounded-xl select-none"
              />
            )}
          </div>

          {/* Whispered Caption */}
          {caption && (
            <div className="mt-4 text-center max-w-xl px-4">
              <p className="font-serif italic text-base sm:text-lg text-[#D8CFC4] leading-relaxed line-clamp-3">
                &ldquo;{caption}&rdquo;
              </p>
            </div>
          )}

          {/* Contact Sheet Strip */}
          {images.length > 1 && (
            <div className="flex items-center gap-2 mt-4 overflow-x-auto max-w-full px-2 py-1 scrollbar-none">
              {images.map((item, idx) => {
                const itemIsVideo = isVideoUrl(item);
                return (
                  <button
                    key={idx}
                    onClick={() => openLightbox(images, idx, title, caption)}
                    className={`relative flex-shrink-0 w-12 h-12 rounded-lg overflow-hidden border transition-all bg-[#080706] ${
                      idx === currentIndex
                        ? 'border-[#DFC5A0] opacity-100 scale-105'
                        : 'border-[#C9A97E]/15 opacity-45 hover:opacity-90'
                    }`}
                  >
                    {itemIsVideo ? (
                      <div className="w-full h-full flex items-center justify-center bg-[#141110] text-[#DFC5A0]">
                        <Film className="w-4 h-4" strokeWidth={1.5} />
                      </div>
                    ) : (
                      <img src={item} alt="Filmstrip thumbnail" className="w-full h-full object-cover" />
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};
