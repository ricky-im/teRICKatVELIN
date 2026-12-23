import React, { useState, useRef } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Trash2,
  Edit3,
  ChevronDown,
  ChevronUp,
  Play,
  Film,
} from 'lucide-react';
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
  const touchStartX = useRef<number | null>(null);
  const didSwipe = useRef<boolean>(false);

  const isBig = memory.importance !== 'ordinary';

  const photos =
    memory.photos && memory.photos.length > 0
      ? memory.photos
      : [
          'https://images.unsplash.com/photo-1520763185298-1b434c919102?q=80&w=1200&auto=format&fit=crop',
        ];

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
    if (didSwipe.current) {
      didSwipe.current = false;
      return;
    }
    openLightbox(photos, activePhotoIdx, memory.title, memory.description);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    if (photos.length <= 1) return;
    touchStartX.current = e.touches[0].clientX;
    didSwipe.current = false;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (photos.length <= 1 || touchStartX.current === null) return;
    const deltaX = e.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(deltaX) > 42) {
      didSwipe.current = true;
      if (deltaX < 0) {
        setActivePhotoIdx((prev) => (prev + 1) % photos.length);
      } else {
        setActivePhotoIdx((prev) => (prev - 1 + photos.length) % photos.length);
      }
    }
  };

  const formatFrameIndex = (num: number) => String(num).padStart(2, '0');

  // =========================================================================
  // 1. MILESTONE — FULL-WIDTH CINEMA EDITORIAL SPREAD
  // =========================================================================
  if (isBig) {
    return (
      <article className="col-span-1 sm:col-span-2 lg:col-span-3 group relative luxury-panel luxury-panel-hover rounded-2xl p-5 sm:p-8 lg:p-10 overflow-hidden">
        {/* Subtle Candlelight Top-Right Ambient Sheen */}
        <div
          className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-radial pointer-events-none opacity-40"
          style={{
            background:
              'radial-gradient(circle, rgba(201,169,126,0.12) 0%, rgba(139,74,82,0.06) 50%, transparent 72%)',
          }}
        />

        {/* Editorial Metadata Eyebrow */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4 relative z-10">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] sm:text-[11px] uppercase tracking-[0.22em]">
            <span className="text-[#DFC5A0] font-medium">Milestone</span>
            <span className="text-[#C9A97E]/35">·</span>
            <span className="text-[#CFC4B6]">{memory.date}</span>
            {memory.location && (
              <>
                <span className="text-[#C9A97E]/35 hidden sm:inline">·</span>
                <span className="text-[#9E9388] hidden sm:inline">{memory.location}</span>
              </>
            )}
          </div>

          {photos.length > 1 && (
            <span className="font-mono text-[10px] tracking-[0.2em] text-[#9E9388]">
              {formatFrameIndex(activePhotoIdx + 1)} / {formatFrameIndex(photos.length)}
            </span>
          )}
        </div>

        {/* Display Editorial Title */}
        <h3 className="font-serif text-2xl sm:text-4xl lg:text-[2.65rem] font-light text-[#F5EFE6] leading-[1.15] tracking-[-0.01em] mb-2 relative z-10">
          {memory.title}
        </h3>
        {memory.location && (
          <p className="text-[11px] uppercase tracking-[0.18em] text-[#9E9388] mb-5 sm:hidden relative z-10">
            {memory.location}
          </p>
        )}

        {/* Widescreen Cinema Media Stage (Swipeable on iPhone & iPad) */}
        <div className="relative w-full z-10 mt-4 sm:mt-5">
          <div
            onClick={handleOpenPhoto}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            className="relative w-full aspect-[4/3] sm:aspect-[16/9] md:aspect-[21/10] rounded-xl overflow-hidden bg-[#080706] cursor-pointer group/img border border-[#C9A97E]/15 flex items-center justify-center"
          >
            {isCurrentVideo ? (
              <div className="relative w-full h-full flex items-center justify-center bg-[#080706]">
                <video
                  src={currentMedia}
                  playsInline
                  muted
                  loop
                  autoPlay
                  className="w-full h-full object-cover cinema-photo"
                />

                {/* Minimal Cinema Play Overlay */}
                <div className="absolute inset-0 flex items-center justify-center bg-black/25 group-hover/img:bg-black/10 transition-colors pointer-events-none">
                  <div className="w-14 h-14 rounded-full bg-[#0C0A09]/70 border border-[#DFC5A0]/45 backdrop-blur-md flex items-center justify-center text-[#F5EFE6] group-hover/img:scale-105 transition-transform duration-500">
                    <Play className="w-5 h-5 ml-0.5 fill-[#F5EFE6]" strokeWidth={1.4} />
                  </div>
                </div>

                <div className="absolute top-3.5 left-3.5 flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#0C0A09]/75 backdrop-blur-md text-[#E8DFD3] text-[10px] tracking-[0.2em] uppercase border border-[#C9A97E]/25">
                  <Film className="w-3 h-3 text-[#DFC5A0]" strokeWidth={1.5} />
                  <span>Motion Film</span>
                </div>
              </div>
            ) : (
              <img
                src={currentMedia}
                alt={`${memory.title} — frame ${activePhotoIdx + 1}`}
                className="w-full h-full object-cover cinema-photo group-hover/img:scale-[1.03]"
                loading="lazy"
              />
            )}

            {/* Soft Film Vignette */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#080706]/65 via-transparent to-[#080706]/15 opacity-60 group-hover/img:opacity-35 transition-opacity duration-500 pointer-events-none" />

            {/* Fullscreen Screening Button (visible on touch & hover) */}
            <button
              onClick={handleOpenPhoto}
              title="Open Screening View"
              className="absolute top-3 right-3 min-w-[38px] min-h-[38px] flex items-center justify-center rounded-full bg-[#0C0A09]/65 text-[#E8DFD3] border border-[#C9A97E]/25 backdrop-blur-md opacity-90 lg:opacity-0 lg:group-hover/img:opacity-100 transition-all duration-300 hover:bg-[#1A1614] hover:border-[#DFC5A0]/50 z-10"
            >
              <Maximize2 className="w-3.5 h-3.5" strokeWidth={1.5} />
            </button>

            {/* Touch-Friendly Carousel Arrows */}
            {photos.length > 1 && (
              <>
                <button
                  onClick={handlePrevPhoto}
                  title="Previous frame"
                  className="absolute left-2.5 sm:left-3.5 top-1/2 -translate-y-1/2 min-w-[40px] min-h-[40px] flex items-center justify-center rounded-full bg-[#0C0A09]/65 hover:bg-[#1A1614] text-[#F5EFE6] border border-[#C9A97E]/25 backdrop-blur-md transition-all opacity-90 lg:opacity-0 lg:group-hover/img:opacity-100 active:scale-95 z-10"
                >
                  <ChevronLeft className="w-4 h-4" strokeWidth={1.5} />
                </button>
                <button
                  onClick={handleNextPhoto}
                  title="Next frame"
                  className="absolute right-2.5 sm:right-3.5 top-1/2 -translate-y-1/2 min-w-[40px] min-h-[40px] flex items-center justify-center rounded-full bg-[#0C0A09]/65 hover:bg-[#1A1614] text-[#F5EFE6] border border-[#C9A97E]/25 backdrop-blur-md transition-all opacity-90 lg:opacity-0 lg:group-hover/img:opacity-100 active:scale-95 z-10"
                >
                  <ChevronRight className="w-4 h-4" strokeWidth={1.5} />
                </button>
              </>
            )}
          </div>

          {/* Contact Sheet Thumbnail Strip */}
          {photos.length > 1 && (
            <div className="flex items-center gap-2.5 mt-3.5 overflow-x-auto pb-1 scrollbar-none">
              {photos.map((item, idx) => {
                const itemIsVideo = isVideoUrl(item);
                return (
                  <button
                    key={idx}
                    onClick={(e) => {
                      e.stopPropagation();
                      setActivePhotoIdx(idx);
                    }}
                    className={`relative flex-shrink-0 w-16 h-12 sm:w-20 sm:h-14 rounded-lg overflow-hidden border transition-all duration-300 bg-[#080706] ${
                      idx === activePhotoIdx
                        ? 'border-[#DFC5A0] opacity-100'
                        : 'border-[#C9A97E]/15 opacity-45 hover:opacity-85'
                    }`}
                  >
                    {itemIsVideo ? (
                      <div className="w-full h-full flex items-center justify-center bg-[#120F0D] text-[#DFC5A0]">
                        <Film className="w-4 h-4" strokeWidth={1.5} />
                      </div>
                    ) : (
                      <img
                        src={item}
                        alt="Contact sheet frame"
                        className="w-full h-full object-cover cinema-photo"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Intimate Letter Excerpt */}
        <div className="mt-6 pt-5 border-t border-[#C9A97E]/15 relative z-10">
          <div className="relative pl-5 border-l border-[#C9A97E]/45 max-w-3xl">
            <p
              className={`text-[#D8CFC4] font-light leading-[1.85] text-sm sm:text-[15px] whitespace-pre-line ${
                !isExpanded ? 'line-clamp-3' : ''
              }`}
            >
              {memory.description}
            </p>
          </div>

          {memory.description.length > 160 && (
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="mt-3 ml-5 text-[11px] uppercase tracking-[0.18em] text-[#C9A97E] hover:text-[#F5EFE6] inline-flex items-center gap-1.5 transition-colors"
            >
              <span>{isExpanded ? 'Close note' : 'Read full letter'}</span>
              {isExpanded ? (
                <ChevronUp className="w-3.5 h-3.5" strokeWidth={1.5} />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" strokeWidth={1.5} />
              )}
            </button>
          )}
        </div>

        {/* Quiet Footer: Tags & Atelier Controls */}
        <div className="mt-6 pt-4 border-t border-[#C9A97E]/15 flex flex-wrap items-center justify-between gap-3 relative z-10">
          <div className="flex flex-wrap items-center gap-2">
            {memory.tags.map((tag, i) => (
              <span
                key={i}
                className="text-[10px] tracking-[0.14em] uppercase px-2.5 py-1 rounded-full bg-[#1A1614]/80 text-[#A69A8E] border border-[#C9A97E]/15"
              >
                {tag}
              </span>
            ))}
          </div>

          {isAdminUnlocked && (
            <div className="flex items-center gap-1.5 ml-auto">
              {onEdit && (
                <button
                  onClick={() => onEdit(memory)}
                  title="Edit Chapter"
                  className="p-2 text-[#9E9388] hover:text-[#DFC5A0] hover:bg-[#F5EFE6]/[0.05] rounded-full transition-colors"
                >
                  <Edit3 className="w-4 h-4" strokeWidth={1.5} />
                </button>
              )}
              <button
                onClick={() => deleteMemory(memory.id)}
                title="Move to Archive Trash"
                className="p-2 text-[#9E9388] hover:text-[#C9969D] hover:bg-[#8B4A52]/15 rounded-full transition-colors"
              >
                <Trash2 className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>
          )}
        </div>
      </article>
    );
  }

  // =========================================================================
  // 2. QUIET DAY — INTIMATE ARCHIVAL FRAME CARD
  // =========================================================================
  return (
    <article className="col-span-1 group relative luxury-panel luxury-panel-hover rounded-2xl p-4 sm:p-5 flex flex-col justify-between h-full">
      <div>
        {/* Photographic Centerpiece (Swipeable on iPhone & iPad) */}
        <div
          onClick={handleOpenPhoto}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="relative w-full aspect-[4/3.6] sm:aspect-[4/4.2] rounded-xl overflow-hidden bg-[#080706] cursor-pointer group/img border border-[#C9A97E]/15 flex items-center justify-center"
        >
          {isCurrentVideo ? (
            <div className="relative w-full h-full flex items-center justify-center bg-[#080706]">
              <video
                src={currentMedia}
                playsInline
                muted
                loop
                autoPlay
                className="w-full h-full object-cover cinema-photo"
              />

              <div className="absolute inset-0 flex items-center justify-center bg-black/20 group-hover/img:bg-black/10 transition-colors pointer-events-none">
                <div className="w-10 h-10 rounded-full bg-[#0C0A09]/75 border border-[#DFC5A0]/45 flex items-center justify-center text-[#F5EFE6] group-hover/img:scale-105 transition-transform">
                  <Play className="w-3.5 h-3.5 ml-0.5 fill-[#F5EFE6]" strokeWidth={1.5} />
                </div>
              </div>

              <div className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-[#0C0A09]/75 backdrop-blur-md text-[9px] uppercase tracking-[0.2em] text-[#DFC5A0] border border-[#C9A97E]/25 z-10">
                Film
              </div>
            </div>
          ) : (
            <img
              src={currentMedia}
              alt={`${memory.title} — frame ${activePhotoIdx + 1}`}
              className="w-full h-full object-cover cinema-photo group-hover/img:scale-[1.04]"
              loading="lazy"
            />
          )}

          {/* Subtle Hover Screening Affordance */}
          <div className="absolute inset-0 bg-[#0C0A09]/25 opacity-0 group-hover/img:opacity-100 transition-opacity duration-300 flex items-center justify-center pointer-events-none">
            <span className="p-2.5 rounded-full bg-[#0C0A09]/80 text-[#DFC5A0] border border-[#C9A97E]/30 backdrop-blur-md">
              <Maximize2 className="w-3.5 h-3.5" strokeWidth={1.5} />
            </span>
          </div>

          {/* Multi-Frame Carousel Controls (Visible on Touch Devices) */}
          {photos.length > 1 && (
            <>
              <button
                onClick={handlePrevPhoto}
                title="Previous frame"
                className="absolute left-2 top-1/2 -translate-y-1/2 min-w-[36px] min-h-[36px] flex items-center justify-center rounded-full bg-[#0C0A09]/65 hover:bg-[#1A1614] text-[#F5EFE6] border border-[#C9A97E]/25 backdrop-blur-sm transition-all opacity-90 lg:opacity-0 lg:group-hover:opacity-100 active:scale-95 z-20"
              >
                <ChevronLeft className="w-3.5 h-3.5" strokeWidth={1.5} />
              </button>
              <button
                onClick={handleNextPhoto}
                title="Next frame"
                className="absolute right-2 top-1/2 -translate-y-1/2 min-w-[36px] min-h-[36px] flex items-center justify-center rounded-full bg-[#0C0A09]/65 hover:bg-[#1A1614] text-[#F5EFE6] border border-[#C9A97E]/25 backdrop-blur-sm transition-all opacity-90 lg:opacity-0 lg:group-hover:opacity-100 active:scale-95 z-20"
              >
                <ChevronRight className="w-3.5 h-3.5" strokeWidth={1.5} />
              </button>

              <div className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded-full bg-[#0C0A09]/75 text-[#E8DFD3] text-[9px] font-mono tracking-widest backdrop-blur-sm border border-[#C9A97E]/20 z-10">
                {formatFrameIndex(activePhotoIdx + 1)}/{formatFrameIndex(photos.length)}
              </div>

              {/* Swipe Indicator Dots */}
              <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 flex items-center gap-1 pointer-events-none z-10">
                {photos.map((_, i) => (
                  <span
                    key={i}
                    className={`h-1 rounded-full transition-all ${
                      i === activePhotoIdx ? 'bg-[#DFC5A0] w-3.5' : 'bg-[#F5EFE6]/45 w-1'
                    }`}
                  />
                ))}
              </div>
            </>
          )}
        </div>

        {/* Quiet Editorial Captioning */}
        <div className="mt-4 px-0.5">
          <div className="flex items-center justify-between gap-2 text-[10px] uppercase tracking-[0.18em] text-[#9E9388] mb-2">
            <span className="text-[#C9A97E]">{memory.date}</span>
            {memory.location && (
              <span className="truncate max-w-[130px] text-[#7D7268]">{memory.location}</span>
            )}
          </div>

          <h4 className="font-serif text-xl sm:text-[22px] font-normal text-[#F5EFE6] leading-snug mb-2 line-clamp-1">
            {memory.title}
          </h4>

          <p className="font-serif italic text-[15px] text-[#CFC4B6]/85 leading-relaxed line-clamp-2">
            &ldquo;{memory.description}&rdquo;
          </p>
        </div>
      </div>

      {/* Minimal Card Footer */}
      <div className="mt-4 pt-3 border-t border-[#C9A97E]/15 flex items-center justify-between">
        <div className="flex items-center gap-1.5 overflow-hidden">
          {memory.tags.slice(0, 2).map((tag, i) => (
            <span
              key={i}
              className="text-[9px] uppercase tracking-[0.14em] text-[#9E9388] bg-[#1A1614]/80 border border-[#C9A97E]/15 px-2 py-0.5 rounded-full truncate"
            >
              {tag}
            </span>
          ))}
        </div>

        {isAdminUnlocked && (
          <div className="flex items-center gap-1">
            {onEdit && (
              <button
                onClick={() => onEdit(memory)}
                title="Edit Chapter"
                className="p-1 text-[#9E9388] hover:text-[#DFC5A0] transition-colors"
              >
                <Edit3 className="w-3.5 h-3.5" strokeWidth={1.5} />
              </button>
            )}
            <button
              onClick={() => deleteMemory(memory.id)}
              title="Move to Archive Trash"
              className="p-1 text-[#9E9388] hover:text-[#C9969D] transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
            </button>
          </div>
        )}
      </div>
    </article>
  );
};
