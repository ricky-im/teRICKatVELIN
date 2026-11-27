import React, { useState } from 'react';
import { Calendar, MapPin, Tag, ChevronLeft, ChevronRight, Maximize2, Trash2, Edit3, Star, Sparkles, ChevronDown, ChevronUp, Play, Video } from 'lucide-react';
import { Memory } from '../types';
import { useKeepsake } from '../context/KeepsakeContext';
import { isVideoUrl } from '../utils/mediaHelper';

interface MemoryCardProps {
  memory: Memory;
  onEdit?: (memory: Memory) => void;
}

export const MemoryCard: React.FC<MemoryCardProps> = ({ memory, onEdit }) => {
  const { openLightbox, isAdminUnlocked, deleteMemory } = useKeepsake();
  const [activePhotoIdx, setActivePhotoIdx] = useState(0);
  const [isExpanded, setIsExpanded] = useState(false);

  const isBig = memory.importance !== 'ordinary';

  const photos = memory.photos && memory.photos.length > 0
    ? memory.photos
    : ['https://images.unsplash.com/photo-1520763185298-1b434c919102?q=80&w=1200&auto=format&fit=crop'];

  const currentMedia = photos[activePhotoIdx] || photos[0];
  const isCurrentVideo = isVideoUrl(currentMedia);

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

  // =========================================================================
  // 1. BIG MOMENT (CINEMATIC PHOTO & VIDEO SHOWCASE, SPANS FULL WIDTH)
  // =========================================================================
  if (isBig) {
    return (
      <article className="col-span-1 sm:col-span-2 lg:col-span-3 group relative bg-[#0b112c]/85 backdrop-blur-xl rounded-3xl p-4 sm:p-7 shadow-polaroid hover:shadow-polaroid-hover transition-all duration-300 border border-[#60efff]/25 hover:border-[#60efff]/60 overflow-hidden">
        {/* Bioluminescent Tulip Glow Corner Aura */}
        <div className="absolute top-0 right-0 w-72 h-72 bg-gradient-to-bl from-[#60efff]/20 via-[#a855f7]/15 to-transparent rounded-bl-full pointer-events-none" />

        {/* Top Header: Badge, Date, Location & Title */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4 relative z-10">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            {/* Big Moment Badge */}
            <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-[#060919]/90 text-white text-xs font-semibold shadow-[0_0_14px_rgba(96,239,255,0.25)] border border-[#60efff]/40">
              <Star className="w-3.5 h-3.5 text-[#fef08a] fill-[#fef08a]" />
              <span className="bg-gradient-to-r from-[#60efff] via-[#59c3ff] to-[#c084fc] bg-clip-text text-transparent">
                Big Moment
              </span>
            </span>

            {/* Date Pill */}
            <span className="flex items-center gap-1.5 bg-[#341669]/70 text-[#f3e8ff] px-3 py-1 rounded-full font-medium border border-[#a855f7]/35">
              <Calendar className="w-3.5 h-3.5 text-[#c084fc]" />
              {memory.date}
            </span>

            {/* Location Pill */}
            {memory.location && (
              <span className="flex items-center gap-1.5 bg-[#064e3b]/60 text-[#d8f6ff] px-3 py-1 rounded-full font-medium border border-[#5eead4]/35">
                <MapPin className="w-3.5 h-3.5 text-[#5eead4]" />
                {memory.location}
              </span>
            )}
          </div>

          {/* Mood Emoji */}
          {memory.moodEmoji && (
            <div className="w-8 h-8 rounded-full bg-[#131b3f] border border-[#60efff]/30 flex items-center justify-center text-sm shadow-xs">
              {memory.moodEmoji}
            </div>
          )}
        </div>

        {/* Title */}
        <h3 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-bold text-[#d8f6ff] leading-snug tracking-tight mb-4 relative z-10">
          {memory.title}
        </h3>

        {/* MEDIA-FIRST CENTERPIECE */}
        <div className="relative w-full z-10">
          <div
            onClick={handleOpenPhoto}
            className="relative w-full aspect-[16/10] sm:aspect-[16/9] md:aspect-[21/10] rounded-2xl overflow-hidden bg-[#02030a] cursor-pointer shadow-lg group/img border border-[#60efff]/25 flex items-center justify-center"
          >
            {isCurrentVideo ? (
              <div className="relative w-full h-full flex items-center justify-center bg-black">
                <video
                  src={currentMedia}
                  playsInline
                  muted
                  loop
                  autoPlay
                  className="w-full h-full object-cover"
                />

                {/* Big Video Indicator & Play Button Overlay */}
                <div className="absolute inset-0 flex items-center justify-center bg-black/25 group-hover/img:bg-black/15 transition-colors pointer-events-none">
                  <div className="w-16 h-16 rounded-full bg-[#0b112c]/85 border border-[#60efff]/50 backdrop-blur-md flex items-center justify-center text-white shadow-[0_0_24px_rgba(96,239,255,0.45)] group-hover/img:scale-110 transition-transform">
                    <Play className="w-7 h-7 ml-1 text-[#60efff] fill-[#60efff]" />
                  </div>
                </div>

                <div className="absolute top-3 left-3 flex items-center space-x-1.5 px-3 py-1 rounded-full bg-[#060919]/85 backdrop-blur-md text-[#d8f6ff] text-xs font-semibold shadow border border-[#60efff]/35">
                  <Video className="w-3.5 h-3.5 text-[#60efff]" />
                  <span>Video Clip</span>
                </div>
              </div>
            ) : (
              <img
                src={currentMedia}
                alt={`${memory.title} - photo ${activePhotoIdx + 1}`}
                className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover/img:scale-105"
                loading="lazy"
              />
            )}

            {/* Subtle cinematic gradient vignette */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#02030a]/75 via-transparent to-transparent opacity-45 group-hover/img:opacity-25 transition-opacity pointer-events-none" />

            {/* Expand Fullscreen Button */}
            <button
              onClick={handleOpenPhoto}
              title="View Fullscreen"
              className="absolute top-3 right-3 p-2.5 rounded-full bg-[#060919]/75 text-[#60efff] border border-[#60efff]/30 backdrop-blur-md opacity-0 group-hover/img:opacity-100 transition-opacity hover:bg-[#341669] shadow-md z-10"
            >
              <Maximize2 className="w-4 h-4" />
            </button>

            {/* Carousel navigation buttons */}
            {photos.length > 1 && (
              <>
                <button
                  onClick={handlePrevPhoto}
                  title="Previous item"
                  className="absolute left-3 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-[#060919]/80 hover:bg-[#341669] text-[#d8f6ff] border border-[#60efff]/35 shadow-lg backdrop-blur-sm transition-all z-10"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  onClick={handleNextPhoto}
                  title="Next item"
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-[#060919]/80 hover:bg-[#341669] text-[#d8f6ff] border border-[#60efff]/35 shadow-lg backdrop-blur-sm transition-all z-10"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </>
            )}

            {/* Items count pill */}
            {photos.length > 1 && (
              <div className="absolute bottom-3 right-3 px-3 py-1 rounded-full bg-[#060919]/85 text-[#f3e8ff] text-xs font-semibold backdrop-blur-xs flex items-center gap-1.5 border border-[#60efff]/30 shadow-sm z-10">
                <span className="text-[#60efff]">{activePhotoIdx + 1}</span>
                <span className="opacity-50">/</span>
                <span>{photos.length} items</span>
              </div>
            )}
          </div>

          {/* Thumbnail Strip for Multi-Media Albums */}
          {photos.length > 1 && (
            <div className="flex items-center gap-2.5 mt-3 overflow-x-auto pb-1 scrollbar-none">
              {photos.map((item, idx) => {
                const itemIsVideo = isVideoUrl(item);
                return (
                  <button
                    key={idx}
                    onClick={(e) => {
                      e.stopPropagation();
                      setActivePhotoIdx(idx);
                    }}
                    className={`relative flex-shrink-0 w-16 h-14 sm:w-20 sm:h-16 rounded-xl overflow-hidden border-2 transition-all bg-[#02030a] ${
                      idx === activePhotoIdx
                        ? 'border-[#60efff] scale-105 shadow-[0_0_12px_rgba(96,239,255,0.45)]'
                        : 'border-transparent opacity-60 hover:opacity-100'
                    }`}
                  >
                    {itemIsVideo ? (
                      <div className="w-full h-full flex items-center justify-center bg-[#060919] text-[#60efff]">
                        <Video className="w-5 h-5" />
                      </div>
                    ) : (
                      <img src={item} alt="Thumb" className="w-full h-full object-cover" />
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Story note */}
        <div className="mt-4 pt-3 border-t border-[#6b5bff]/25 relative z-10">
          <div className="relative pl-4 border-l-2 border-[#60efff]/80">
            <p className={`text-[#e9d5ff]/90 font-sans leading-relaxed text-sm sm:text-base font-normal whitespace-pre-line ${!isExpanded ? 'line-clamp-2' : ''}`}>
              {memory.description}
            </p>
          </div>

          {memory.description.length > 140 && (
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="mt-2 text-xs font-semibold text-[#60efff] hover:text-white flex items-center space-x-1"
            >
              <span>{isExpanded ? 'Show less' : 'Read full love note'}</span>
              {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
          )}
        </div>

        {/* Footer: Tags & Admin controls */}
        <div className="mt-4 pt-3 border-t border-[#6b5bff]/25 flex flex-wrap items-center justify-between gap-2 relative z-10">
          <div className="flex flex-wrap items-center gap-1.5">
            <Tag className="w-3.5 h-3.5 text-[#a855f7] mr-0.5" />
            {memory.tags.map((tag, i) => (
              <span
                key={i}
                className="text-xs px-2.5 py-0.5 rounded-full bg-[#131b3f]/90 hover:bg-[#341669] text-[#d8f6ff] border border-[#60efff]/25 transition-colors"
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
                  className="p-1.5 text-[#a5b4fc] hover:text-[#60efff] hover:bg-white/10 rounded-lg transition-colors"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
              )}
              <button
                onClick={() => {
                  deleteMemory(memory.id);
                }}
                title="Move Memory to Trash (Soft Delete)"
                className="p-1.5 text-[#a5b4fc] hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </article>
    );
  }

  // =========================================================================
  // 2. ORDINARY MOMENT (BIOLUMINESCENT NIGHT-GARDEN CARD)
  // =========================================================================
  return (
    <article className="col-span-1 group relative bg-[#0b112c]/85 backdrop-blur-xl rounded-2xl p-3.5 sm:p-4 shadow-polaroid hover:shadow-polaroid-hover transition-all duration-300 border border-[#60efff]/25 hover:border-[#60efff]/60 flex flex-col justify-between h-full">
      <div>
        {/* PHOTO OR VIDEO DOMINATES THE CARD */}
        <div
          onClick={handleOpenPhoto}
          className="relative w-full aspect-[4/3] sm:aspect-square rounded-xl overflow-hidden bg-[#02030a] cursor-pointer shadow-xs group/img border border-[#6b5bff]/30 flex items-center justify-center"
        >
          {isCurrentVideo ? (
            <div className="relative w-full h-full flex items-center justify-center bg-black">
              <video
                src={currentMedia}
                playsInline
                muted
                loop
                autoPlay
                className="w-full h-full object-cover"
              />

              {/* Play Button Icon Overlay */}
              <div className="absolute inset-0 flex items-center justify-center bg-black/20 group-hover/img:bg-black/10 transition-colors pointer-events-none">
                <div className="w-11 h-11 rounded-full bg-[#0b112c]/85 border border-[#60efff]/45 flex items-center justify-center text-[#60efff] shadow-md group-hover/img:scale-110 transition-transform">
                  <Play className="w-4 h-4 ml-0.5 text-[#60efff] fill-[#60efff]" />
                </div>
              </div>

              {/* Video Badge */}
              <div className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-full bg-[#060919]/85 backdrop-blur-xs text-[10px] font-semibold text-[#d8f6ff] shadow-xs flex items-center gap-1 border border-[#60efff]/30 z-10">
                <Video className="w-3 h-3 text-[#60efff]" />
                <span>Video</span>
              </div>
            </div>
          ) : (
            <>
              <img
                src={currentMedia}
                alt={`${memory.title} - photo ${activePhotoIdx + 1}`}
                className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover/img:scale-105"
                loading="lazy"
              />

              {/* Sweet Ordinary Badge */}
              <div className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-[#060919]/80 backdrop-blur-xs text-[10px] font-semibold text-[#d8f6ff] shadow-xs flex items-center gap-1 border border-[#60efff]/30 z-10">
                <Sparkles className="w-3 h-3 text-[#60efff]" />
                <span>Everyday Sweet</span>
              </div>
            </>
          )}

          {/* Fullscreen icon overlay */}
          <div className="absolute inset-0 bg-[#060919]/30 opacity-0 group-hover/img:opacity-100 transition-opacity flex items-center justify-center pointer-events-none">
            <span className="p-2 rounded-full bg-[#0b112c]/90 text-[#60efff] border border-[#60efff]/40 shadow">
              <Maximize2 className="w-3.5 h-3.5" />
            </span>
          </div>

          {/* Multi-Photo Carousel Controls */}
          {photos.length > 1 && (
            <>
              <button
                onClick={handlePrevPhoto}
                title="Previous photo/video"
                className="absolute left-1.5 top-1/2 -translate-y-1/2 p-1.5 rounded-full bg-[#060919]/80 hover:bg-[#341669] text-[#d8f6ff] border border-[#60efff]/30 shadow-md backdrop-blur-xs transition-all opacity-0 group-hover:opacity-100 z-20"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={handleNextPhoto}
                title="Next photo/video"
                className="absolute right-1.5 top-1/2 -translate-y-1/2 p-1.5 rounded-full bg-[#060919]/80 hover:bg-[#341669] text-[#d8f6ff] border border-[#60efff]/30 shadow-md backdrop-blur-xs transition-all opacity-0 group-hover:opacity-100 z-20"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </>
          )}

          {/* Multi-Photo Count Badge */}
          {photos.length > 1 && (
            <div className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded-full bg-[#060919]/85 text-white text-[10px] font-bold backdrop-blur-xs flex items-center gap-1 border border-[#60efff]/25 z-10">
              <span className="text-[#60efff]">{activePhotoIdx + 1}</span>
              <span className="opacity-50">/</span>
              <span>{photos.length}</span>
            </div>
          )}

          {/* Dot indicators */}
          {photos.length > 1 && (
            <div className="absolute bottom-1.5 left-1/2 -translate-x-1/2 flex items-center space-x-1 pointer-events-none z-10">
              {photos.map((_, i) => (
                <span
                  key={i}
                  className={`h-1 rounded-full transition-all ${
                    i === activePhotoIdx ? 'bg-[#60efff] w-3' : 'bg-white/50 w-1'
                  }`}
                />
              ))}
            </div>
          )}

          {/* Mood Emoji */}
          {memory.moodEmoji && photos.length <= 1 && (
            <div className="absolute bottom-2.5 right-2.5 w-7 h-7 rounded-full bg-[#060919]/90 flex items-center justify-center text-xs shadow-xs border border-[#60efff]/30 z-10">
              {memory.moodEmoji}
            </div>
          )}
        </div>

        {/* Minimal text section: handwritten caption & title */}
        <div className="mt-3 px-0.5">
          <div className="flex items-center justify-between text-[11px] text-[#c084fc] mb-1">
            <span className="font-semibold text-[#60efff]">{memory.date}</span>
            {memory.location && (
              <span className="truncate max-w-[120px] text-[#5eead4] text-[10px]">{memory.location}</span>
            )}
          </div>

          <h4 className="font-serif text-base sm:text-lg font-bold text-[#d8f6ff] leading-snug mb-1.5 line-clamp-1">
            {memory.title}
          </h4>

          {/* Handwritten Quote */}
          <p className="font-handwriting text-lg sm:text-xl text-[#e9d5ff]/90 leading-snug line-clamp-2">
            "{memory.description}"
          </p>
        </div>
      </div>

      {/* Footer: Tags & Admin controls */}
      <div className="mt-3 pt-2 border-t border-[#6b5bff]/25 flex items-center justify-between text-xs text-[#c084fc]">
        <div className="flex items-center gap-1 text-[10px]">
          {memory.tags.slice(0, 2).map((tag, i) => (
            <span key={i} className="text-[#d8f6ff] bg-[#131b3f] border border-[#60efff]/20 px-2 py-0.5 rounded-full">
              #{tag}
            </span>
          ))}
          {photos.length > 1 && (
            <span className="text-[#5eead4] bg-[#064e3b]/60 border border-[#5eead4]/30 px-1.5 py-0.5 rounded-full font-mono text-[9px]">
              {photos.length} items
            </span>
          )}
        </div>

        {isAdminUnlocked && (
          <div className="flex items-center space-x-1">
            {onEdit && (
              <button
                onClick={() => onEdit(memory)}
                title="Edit Memory"
                className="p-1 text-[#a5b4fc] hover:text-[#60efff]"
              >
                <Edit3 className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              onClick={() => {
                deleteMemory(memory.id);
              }}
              title="Move Memory to Trash (Soft Delete)"
              className="p-1 text-[#a5b4fc] hover:text-rose-400"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    </article>
  );
};
