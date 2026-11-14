import React, { useState } from 'react';
import { Calendar, MapPin, Tag, ChevronLeft, ChevronRight, Maximize2, Trash2, Edit3, Star, Sparkles } from 'lucide-react';
import { Memory } from '../types';
import { useKeepsake } from '../context/KeepsakeContext';

interface MemoryCardProps {
  memory: Memory;
  onEdit?: (memory: Memory) => void;
}

export const MemoryCard: React.FC<MemoryCardProps> = ({ memory, onEdit }) => {
  const { openLightbox, isAdminUnlocked, deleteMemory } = useKeepsake();
  const [activePhotoIdx, setActivePhotoIdx] = useState(0);

  const isBig = memory.importance !== 'ordinary';

  const photos = memory.photos && memory.photos.length > 0
    ? memory.photos
    : ['https://images.unsplash.com/photo-1520763185298-1b434c919102?q=80&w=1200&auto=format&fit=crop'];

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

  // 1. BIG MOMENT (EXPANSIVE & MAJESTIC SHOWCASE)
  if (isBig) {
    return (
      <article className="group relative bg-white rounded-3xl p-5 sm:p-8 shadow-polaroid hover:shadow-polaroid-hover transition-all duration-300 border-2 border-lavender-200/90 hover:border-turquoise-400/80 flex flex-col md:flex-row gap-6 md:gap-8 items-stretch overflow-hidden">
        {/* Glow corner aura */}
        <div className="absolute top-0 right-0 w-48 h-48 bg-gradient-to-bl from-turquoise-200/40 via-hotpink-100/30 to-transparent rounded-bl-full pointer-events-none" />

        {/* Left / Top: Grand Interactive Photo Album */}
        <div className="md:w-1/2 flex-shrink-0 flex flex-col items-center">
          <div
            onClick={handleOpenPhoto}
            className="relative w-full aspect-[4/3] rounded-2xl overflow-hidden bg-deeppurple-950/10 cursor-pointer shadow-md group/img border border-lavender-200/80"
          >
            <img
              src={currentPhoto}
              alt={`${memory.title} - photo ${activePhotoIdx + 1}`}
              className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover/img:scale-105"
              loading="lazy"
            />

            {/* Gradient vignette */}
            <div className="absolute inset-0 bg-gradient-to-t from-deeppurple-950/80 via-transparent to-transparent opacity-65 group-hover/img:opacity-40 transition-opacity" />

            {/* Big Moment Badge on Top Left */}
            <div className="absolute top-3 left-3 flex items-center space-x-1.5 px-3 py-1 rounded-full bg-deeppurple-950/80 backdrop-blur-md text-white text-xs font-semibold shadow-md border border-turquoise-400/30">
              <Star className="w-3.5 h-3.5 text-turquoise-400 fill-turquoise-400" />
              <span className="bg-gradient-to-r from-turquoise-300 to-hotpink-300 bg-clip-text text-transparent">
                Big Moment
              </span>
            </div>

            {/* Expand Lightbox Button */}
            <button
              onClick={handleOpenPhoto}
              title="View Fullscreen"
              className="absolute top-3 right-3 p-2 rounded-full bg-deeppurple-950/60 text-white backdrop-blur-sm opacity-0 group-hover/img:opacity-100 transition-opacity hover:bg-deeppurple-900"
            >
              <Maximize2 className="w-4 h-4" />
            </button>

            {/* Carousel navigation */}
            {photos.length > 1 && (
              <>
                <button
                  onClick={handlePrevPhoto}
                  title="Previous photo"
                  className="absolute left-2.5 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/85 hover:bg-white text-deeppurple-950 shadow-md backdrop-blur-sm transition-all"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={handleNextPhoto}
                  title="Next photo"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/85 hover:bg-white text-deeppurple-950 shadow-md backdrop-blur-sm transition-all"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </>
            )}

            {/* Counter badge */}
            {photos.length > 1 && (
              <div className="absolute bottom-3 right-3 px-2.5 py-1 rounded-full bg-deeppurple-950/75 text-white text-xs font-medium backdrop-blur-xs flex items-center gap-1 border border-white/10">
                <span className="text-turquoise-300 font-bold">{activePhotoIdx + 1}</span>
                <span className="opacity-50">/</span>
                <span>{photos.length}</span>
              </div>
            )}

            {/* Mood emoji */}
            {memory.moodEmoji && (
              <div className="absolute bottom-3 left-3 w-9 h-9 rounded-full bg-white/95 backdrop-blur-sm shadow flex items-center justify-center text-base border border-lavender-100">
                {memory.moodEmoji}
              </div>
            )}
          </div>

          {/* Thumbnail Strip */}
          {photos.length > 1 && (
            <div className="flex items-center gap-2 mt-3 w-full overflow-x-auto pb-1 scrollbar-none">
              {photos.map((img, idx) => (
                <button
                  key={idx}
                  onClick={(e) => {
                    e.stopPropagation();
                    setActivePhotoIdx(idx);
                  }}
                  className={`relative flex-shrink-0 w-14 h-14 rounded-xl overflow-hidden border-2 transition-all ${
                    idx === activePhotoIdx
                      ? 'border-turquoise-400 scale-105 shadow-md shadow-turquoise-400/30'
                      : 'border-transparent opacity-60 hover:opacity-100'
                  }`}
                >
                  <img src={img} alt="Thumb" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Milestone Story & Details */}
        <div className="flex-1 flex flex-col justify-between">
          <div>
            {/* Metadata badges */}
            <div className="flex flex-wrap items-center gap-2.5 text-xs text-lavender-600 mb-2.5 font-medium">
              <span className="flex items-center gap-1.5 bg-lavender-100 text-deeppurple-900 px-3 py-1 rounded-full border border-lavender-200">
                <Calendar className="w-3.5 h-3.5 text-hotpink-500" />
                {memory.date}
              </span>

              {memory.location && (
                <span className="flex items-center gap-1.5 bg-turquoise-50 text-turquoise-900 px-3 py-1 rounded-full border border-turquoise-200">
                  <MapPin className="w-3.5 h-3.5 text-turquoise-600" />
                  {memory.location}
                </span>
              )}
            </div>

            {/* Grand Title */}
            <h3 className="font-serif text-2xl sm:text-4xl font-bold text-deeppurple-950 leading-snug tracking-tight mb-3">
              {memory.title}
            </h3>

            {/* Story */}
            <div className="relative pl-4 border-l-2 border-hotpink-400 my-4">
              <p className="text-stone-700 font-sans leading-relaxed text-sm sm:text-base font-normal whitespace-pre-line">
                {memory.description}
              </p>
            </div>
          </div>

          {/* Tags & Controls */}
          <div className="mt-5 pt-4 border-t border-lavender-100 flex flex-wrap items-center justify-between gap-3">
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
  }

  // 2. ORDINARY MOMENT (CHARMING, COMPACT & INTIMATE)
  return (
    <article className="group relative max-w-2xl mx-auto bg-white/95 rounded-2xl p-4 sm:p-5 shadow-xs hover:shadow-md transition-all duration-300 border border-lavender-200/70 hover:border-lavender-300 flex flex-col sm:flex-row gap-4 sm:gap-5 items-center">
      {/* Compact Photo */}
      <div
        onClick={handleOpenPhoto}
        className="relative w-full sm:w-40 sm:h-36 aspect-[4/3] sm:aspect-square flex-shrink-0 rounded-xl overflow-hidden bg-deeppurple-950/5 cursor-pointer shadow-xs group/img"
      >
        <img
          src={currentPhoto}
          alt={memory.title}
          className="w-full h-full object-cover transition-transform duration-500 group-hover/img:scale-105"
          loading="lazy"
        />

        {/* Small Ordinary Badge */}
        <div className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-white/90 backdrop-blur-xs text-[10px] font-semibold text-lavender-700 shadow-xs flex items-center gap-1 border border-lavender-200">
          <Sparkles className="w-3 h-3 text-turquoise-500" />
          <span>Everyday Sweet</span>
        </div>

        {memory.moodEmoji && (
          <div className="absolute bottom-2 right-2 w-6 h-6 rounded-full bg-white/90 flex items-center justify-center text-xs shadow-xs">
            {memory.moodEmoji}
          </div>
        )}
      </div>

      {/* Compact Content */}
      <div className="flex-1 min-w-0 flex flex-col justify-between w-full">
        <div>
          <div className="flex items-center gap-2 text-[11px] text-lavender-600 mb-1">
            <span className="font-medium text-hotpink-500">{memory.date}</span>
            {memory.location && (
              <>
                <span>•</span>
                <span className="truncate">{memory.location}</span>
              </>
            )}
          </div>

          <h4 className="font-serif text-lg sm:text-xl font-bold text-deeppurple-950 leading-snug mb-1.5">
            {memory.title}
          </h4>

          <p className="font-handwriting text-xl sm:text-2xl text-stone-700 leading-snug">
            "{memory.description}"
          </p>
        </div>

        {/* Footer info */}
        <div className="mt-3 pt-2 border-t border-lavender-100/70 flex items-center justify-between text-xs text-lavender-500">
          <div className="flex items-center gap-1 text-[11px]">
            {memory.tags.slice(0, 2).map((tag, i) => (
              <span key={i} className="text-lavender-600">
                #{tag}
              </span>
            ))}
          </div>

          {isAdminUnlocked && (
            <div className="flex items-center space-x-1.5">
              {onEdit && (
                <button
                  onClick={() => onEdit(memory)}
                  title="Edit Memory"
                  className="p-1 text-lavender-400 hover:text-deeppurple-800"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
              )}
              <button
                onClick={() => {
                  if (confirm(`Delete "${memory.title}"?`)) {
                    deleteMemory(memory.id);
                  }
                }}
                title="Delete Memory"
                className="p-1 text-lavender-400 hover:text-hotpink-600"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
};
