import React, { useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ChevronLeft, ChevronRight, Download, Heart, Video } from 'lucide-react';
import { useKeepsake } from '../context/KeepsakeContext';
import { isVideoUrl } from '../utils/mediaHelper';

export const LightboxModal: React.FC = () => {
  const { lightboxState, closeLightbox, openLightbox } = useKeepsake();
  const { isOpen, images, currentIndex, title, caption } = lightboxState;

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
    link.download = isVideo ? `romantic-keepsake-video-${Date.now()}.mp4` : `romantic-keepsake-${Date.now()}.jpg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-deeppurple-950/92 backdrop-blur-md p-4 sm:p-6"
        onClick={closeLightbox}
      >
        {/* Top Control Bar */}
        <div
          className="absolute top-4 left-4 right-4 flex items-center justify-between text-white/90 z-20 pointer-events-auto"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center space-x-2">
            {isVideo ? (
              <Video className="w-5 h-5 text-turquoise-400" />
            ) : (
              <Heart className="w-5 h-5 text-hotpink-400 fill-hotpink-400" />
            )}
            <span className="font-serif italic text-sm tracking-wide text-lavender-200">
              {title || (isVideo ? 'Video Moment' : 'Cherished Moment')}
            </span>
            {images.length > 1 && (
              <span className="text-xs bg-white/10 px-2.5 py-1 rounded-full text-turquoise-300 font-medium">
                {currentIndex + 1} / {images.length}
              </span>
            )}
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={handleDownload}
              title={isVideo ? 'Download video clip' : 'Download photo'}
              className="p-2.5 rounded-full bg-white/10 hover:bg-white/20 transition-colors text-white"
            >
              <Download className="w-5 h-5 text-turquoise-300" />
            </button>
            <button
              onClick={closeLightbox}
              title="Close (Esc)"
              className="p-2.5 rounded-full bg-white/10 hover:bg-hotpink-600 transition-colors text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Previous Button */}
        {images.length > 1 && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              handlePrev();
            }}
            className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 p-3 rounded-full bg-black/50 hover:bg-black/80 text-white transition-all backdrop-blur-sm z-20"
            aria-label="Previous item"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
        )}

        {/* Next Button */}
        {images.length > 1 && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleNext();
            }}
            className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 p-3 rounded-full bg-black/50 hover:bg-black/80 text-white transition-all backdrop-blur-sm z-20"
            aria-label="Next item"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        )}

        {/* Center Container */}
        <motion.div
          initial={{ scale: 0.92, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.92, opacity: 0 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className="relative max-w-4xl max-h-[85vh] flex flex-col items-center pointer-events-auto w-full"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="relative group overflow-hidden rounded-2xl shadow-2xl bg-black border border-white/15 max-h-[72vh] flex items-center justify-center max-w-full">
            {isVideo ? (
              <video
                key={currentMedia}
                src={currentMedia}
                controls
                autoPlay
                playsInline
                className="max-h-[72vh] w-auto max-w-full rounded-2xl"
              />
            ) : (
              <img
                src={currentMedia}
                alt={title || 'Memory photo'}
                className="max-h-[72vh] w-auto max-w-full object-contain rounded-2xl select-none"
              />
            )}
          </div>

          {/* Caption / Note if provided */}
          {caption && (
            <div className="mt-3 text-center max-w-lg px-4">
              <p className="font-handwriting text-xl sm:text-2xl text-lavender-100 drop-shadow leading-relaxed">
                "{caption}"
              </p>
            </div>
          )}

          {/* Thumbnail list when multi-photo/video */}
          {images.length > 1 && (
            <div className="flex items-center space-x-2 mt-4 overflow-x-auto max-w-full px-2 py-1 scrollbar-none">
              {images.map((item, idx) => {
                const itemIsVideo = isVideoUrl(item);
                return (
                  <button
                    key={idx}
                    onClick={() => openLightbox(images, idx, title, caption)}
                    className={`relative flex-shrink-0 w-12 h-12 rounded-lg overflow-hidden border-2 transition-all bg-black ${
                      idx === currentIndex
                        ? 'border-turquoise-400 scale-105 shadow-lg shadow-turquoise-400/30'
                        : 'border-transparent opacity-50 hover:opacity-100'
                    }`}
                  >
                    {itemIsVideo ? (
                      <div className="w-full h-full flex items-center justify-center bg-deeppurple-900 text-turquoise-300">
                        <Video className="w-5 h-5" />
                      </div>
                    ) : (
                      <img src={item} alt="Thumbnail" className="w-full h-full object-cover" />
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
