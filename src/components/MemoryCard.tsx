import React, { useState } from 'react';
import { Calendar, MapPin, Tag, ChevronLeft, ChevronRight, Maximize2, Trash2, Edit3 } from 'lucide-react';
import { Memory } from '../types';
import { useKeepsake } from '../context/KeepsakeContext';

interface MemoryCardProps {
  memory: Memory;
  onEdit?: (memory: Memory) => void;
}

export const MemoryCard: React.FC<MemoryCardProps> = ({ memory, onEdit }) => {
  const { openLightbox, isAdminUnlocked, deleteMemory } = useKeepsake();
  const [activePhotoIdx, setActivePhotoIdx] = useState(0);

  const photos = memory.photos && memory.photos.length > 0
    ? memory.photos
    : ['https://images.unsplash.com/photo-1518895949257-7621c3c786d7?q=80&w=1200&auto=format&fit=crop'];

  const currentPhoto = photos[activePhotoIdx] || photos[0];

  const handleNextPhoto = (e: React.MouseEvent) => {
    e.stopPropagation();
    setActivePhotoIdx((prev) => (prev + 1) % photos.length);
  };

  const handlePrevPhoto = (e: React.MouseEvent) => {
    e.stopPropagation();
    setActivePhotoIdx((prev) => (prev - 1 + photos.length) % photos.length);
  };

  const handleOpenPhoto = () => {
    openLightbox(photos, activePhotoIdx, memory.title, memory.description);
  };

  return (
    <article className="group relative bg-white rounded-3xl p-4 sm:p-7 shadow-polaroid hover:shadow-polaroid-hover transition-all duration-300 border border-lavender-200/80 flex flex-col md:flex-row gap-6 md:gap-8 items-stretch overflow-hidden">
      {/* Decorative gradient corner aura */}
      <div className="absolute top-0 right-0 w-36 h-36 bg-gradient-to-bl from-turquoise-100/40 via-lavender-100/30 to-transparent rounded-bl-full pointer-events-none" />

      {/* Left / Top: Interactive Photo Album Frame */}
      <div className="md:w-5/12 flex-shrink-0 flex flex-col items-center">
        <div
          onClick={handleOpenPhoto}
          className="relative w-full aspect-[4/3] rounded-2xl overflow-hidden bg-deeppurple-950/5 cursor-pointer shadow-inner border border-lavender-100 group/img"
        >
          <img
            src={currentPhoto}
            alt={`${memory.title} - photo ${activePhotoIdx + 1}`}
            className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover/img:scale-105"
            loading="lazy"
          />

          {/* Photo gradient vignette overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-deeppurple-950/70 via-transparent to-transparent opacity-60 group-hover/img:opacity-40 transition-opacity" />

          {/* Expand Lightbox Button indicator */}
          <button
            onClick={handleOpenPhoto}
            title="View Fullscreen"
            className="absolute top-3 right-3 p-2 rounded-full bg-deeppurple-950/50 text-white backdrop-blur-sm opacity-0 group-hover/img:opacity-100 transition-opacity hover:bg-deeppurple-900/80"
          >
            <Maximize2 className="w-4 h-4" />
          </button>

          {/* Photo Carousel Nav Arrows if multiple photos */}
          {photos.length > 1 && (
            <>
              <button
                onClick={handlePrevPhoto}
                title="Previous photo"
                className="absolute left-2 top-1/2 -translate-y-1/2 p-1.5 rounded-full bg-white/80 hover:bg-white text-deeppurple-900 shadow-md backdrop-blur-sm transition-all"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={handleNextPhoto}
                title="Next photo"
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-full bg-white/80 hover:bg-white text-deeppurple-900 shadow-md backdrop-blur-sm transition-all"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </>
          )}

          {/* Multiple photos counter badge */}
          {photos.length > 1 && (
            <div className="absolute bottom-3 right-3 px-2 py-0.5 rounded-full bg-deeppurple-950/70 text-white text-[11px] font-medium backdrop-blur-xs flex items-center gap-1 border border-white/10">
              <span className="text-turquoise-300 font-bold">{activePhotoIdx + 1}</span>
              <span className="opacity-50">/</span>
              <span>{photos.length}</span>
            </div>
          )}

          {/* Mood emoji badge */}
          {memory.moodEmoji && (
            <div className="absolute bottom-3 left-3 w-8 h-8 rounded-full bg-white/95 backdrop-blur-sm shadow flex items-center justify-center text-sm border border-lavender-100">
              {memory.moodEmoji}
            </div>
          )}
        </div>

        {/* Thumbnail Preview strip below photo */}
        {photos.length > 1 && (
          <div className="flex items-center gap-2 mt-3 w-full overflow-x-auto pb-1 scrollbar-none">
            {photos.map((img, idx) => (
              <button
                key={idx}
                onClick={(e) => {
                  e.stopPropagation();
                  setActivePhotoIdx(idx);
                }}
                className={`relative flex-shrink-0 w-12 h-12 rounded-lg overflow-hidden border-2 transition-all ${
                  idx === activePhotoIdx
                    ? 'border-turquoise-400 scale-105 shadow-sm'
                    : 'border-transparent opacity-60 hover:opacity-100'
                }`}
              >
                <img src={img} alt="Thumb" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Right / Content: Milestone details & Sweet Note */}
      <div className="flex-1 flex flex-col justify-between">
        <div>
          {/* Metadata badges (Date & Location) */}
          <div className="flex flex-wrap items-center gap-2.5 text-xs text-lavender-600 mb-2 font-medium">
            <span className="flex items-center gap-1.5 bg-lavender-100 text-deeppurple-800 px-3 py-1 rounded-full border border-lavender-200">
              <Calendar className="w-3.5 h-3.5 text-hotpink-500" />
              {memory.date}
            </span>

            {memory.location && (
              <span className="flex items-center gap-1.5 bg-turquoise-50 text-turquoise-900 px-3 py-1 rounded-full border border-turquoise-200/70">
                <MapPin className="w-3.5 h-3.5 text-turquoise-600" />
                {memory.location}
              </span>
            )}
          </div>

          {/* Milestone Title */}
          <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-deeppurple-950 leading-snug tracking-tight mb-3">
            {memory.title}
          </h3>

          {/* Personal Note / Letter Body */}
          <div className="relative pl-4 border-l-2 border-hotpink-400/80 my-3">
            <p className="text-stone-700 font-sans leading-relaxed text-sm sm:text-base font-normal whitespace-pre-line">
              {memory.description}
            </p>
          </div>
        </div>

        {/* Tags and Admin controls */}
        <div className="mt-5 pt-4 border-t border-lavender-100 flex flex-wrap items-center justify-between gap-3">
          {/* Tags */}
          <div className="flex flex-wrap items-center gap-1.5">
            <Tag className="w-3.5 h-3.5 text-lavender-400 mr-0.5" />
            {memory.tags.map((tag, i) => (
              <span
                key={i}
                className="text-xs px-2.5 py-0.5 rounded-full bg-lavender-50 hover:bg-turquoise-50 text-deeppurple-700 border border-lavender-200/60 transition-colors"
              >
                #{tag}
              </span>
            ))}
          </div>

          {/* Admin Edit/Delete */}
          {isAdminUnlocked && (
            <div className="flex items-center space-x-2 ml-auto">
              {onEdit && (
                <button
                  onClick={() => onEdit(memory)}
                  title="Edit Memory"
                  className="p-1.5 text-lavender-400 hover:text-deeppurple-800 hover:bg-lavender-50 rounded-lg transition-colors"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
              )}
              <button
                onClick={() => {
                  if (confirm(`Are you sure you want to delete "${memory.title}"?`)) {
                    deleteMemory(memory.id);
                  }
                }}
                title="Delete Memory"
                className="p-1.5 text-lavender-400 hover:text-hotpink-600 hover:bg-blush-50 rounded-lg transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
};
