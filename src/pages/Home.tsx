import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { ArrowDown, Camera, Search, Calendar, RotateCcw, X } from 'lucide-react';
import { useKeepsake } from '../context/KeepsakeContext';
import { MemoryCard } from '../components/MemoryCard';
import { BibbleTulipGarden, TulipTheme } from '../components/BibbleTulipGarden';

const BOTANICAL_MOODS: { id: TulipTheme; label: string; swatch: string }[] = [
  { id: 'bibble', label: 'Bibble Blue', swatch: 'bg-gradient-to-br from-[#d8f6ff] via-[#59c3ff] to-[#6b5bff]' },
  { id: 'ivory', label: 'Alabaster', swatch: 'bg-gradient-to-br from-[#FDFBF7] via-[#DFC5A0] to-[#6E5D4F]' },
];

export const Home: React.FC = () => {
  const { memories, setActiveTab, relationshipStartDate } = useKeepsake();
  const [selectedTag, setSelectedTag] = useState<string>('All');
  const [momentFilter, setMomentFilter] = useState<'all' | 'big' | 'ordinary'>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [replayKey, setReplayKey] = useState<number>(0);
  const [tulipTheme, setTulipTheme] = useState<TulipTheme>('bibble');

  // Collect all unique tags
  const allTags = useMemo(() => {
    const tagsSet = new Set<string>();
    memories.forEach((m) => m.tags.forEach((t) => tagsSet.add(t)));
    return ['All', ...Array.from(tagsSet)];
  }, [memories]);

  // Counts
  const bigMomentsCount = useMemo(
    () => memories.filter((m) => m.importance !== 'ordinary').length,
    [memories]
  );
  const ordinaryMomentsCount = useMemo(
    () => memories.filter((m) => m.importance === 'ordinary').length,
    [memories]
  );

  // Filter memories
  const filteredMemories = useMemo(() => {
    return memories.filter((memory) => {
      const isBig = memory.importance !== 'ordinary';
      const matchesType =
        momentFilter === 'all' ||
        (momentFilter === 'big' && isBig) ||
        (momentFilter === 'ordinary' && !isBig);

      const matchesTag = selectedTag === 'All' || memory.tags.includes(selectedTag);
      const matchesSearch =
        searchQuery.trim() === '' ||
        memory.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        memory.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        memory.location.toLowerCase().includes(searchQuery.toLowerCase());

      return matchesType && matchesTag && matchesSearch;
    });
  }, [memories, momentFilter, selectedTag, searchQuery]);

  const scrollToMemories = () => {
    const el = document.getElementById('memory-lane-section');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Days together & start year calculation
  const { daysTogether, startYear } = useMemo(() => {
    try {
      const start = new Date(relationshipStartDate);
      const now = new Date();
      return {
        daysTogether: Math.max(1, Math.floor((now.getTime() - start.getTime()) / (1000 * 60 * 60 * 24))),
        startYear: isNaN(start.getFullYear()) ? '2024' : String(start.getFullYear()),
      };
    } catch {
      return { daysTogether: 1, startYear: '2024' };
    }
  }, [relationshipStartDate]);

  return (
    <div className="min-h-screen pb-36 text-[#F5EFE6]">
      {/* 1. HERO SECTION: NOCTURNAL BOTANICAL CINEMA (TUNED FOR IPHONE & IPAD) */}
      <section className="relative h-[calc(100dvh-3rem)] sm:h-[calc(100dvh-3.5rem)] min-h-[540px] max-h-[980px] w-full flex flex-col items-center justify-between text-center px-4 sm:px-6 pt-12 sm:pt-14 pb-24 sm:pb-24 overflow-hidden">
        {/* Animated Nocturnal Tulip Garden Stage */}
        <BibbleTulipGarden theme={tulipTheme} replayKey={replayKey} />

        {/* Subtle Cinema Top & Bottom Atmospheric Gradient Scrims */}
        <div
          className="absolute inset-x-0 top-0 h-44 bg-gradient-to-b from-[#090807]/85 via-[#090807]/35 to-transparent pointer-events-none z-[3]"
          aria-hidden="true"
        />
        <div
          className="absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-[#0C0A09] via-[#0C0A09]/65 to-transparent pointer-events-none z-[3]"
          aria-hidden="true"
        />

        {/* Subtle Botanical Mood Selector (Touch-Friendly Hit Targets) */}
        <div className="absolute top-3 right-3 sm:top-5 sm:right-6 z-20 flex items-center gap-1 bg-[#120F0D]/75 backdrop-blur-md border border-[#C9A97E]/20 px-2.5 py-1 rounded-full">
          <span className="text-[9px] uppercase tracking-[0.2em] text-[#9E9388] hidden sm:inline mr-1">
            Mood
          </span>
          {BOTANICAL_MOODS.map((mood) => (
            <button
              key={mood.id}
              onClick={() => setTulipTheme(mood.id)}
              title={mood.label}
              aria-label={`Switch bloom mood to ${mood.label}`}
              className="p-1.5 rounded-full flex items-center justify-center active:scale-90 transition-transform"
            >
              <span
                className={`block w-3.5 h-3.5 rounded-full transition-all duration-300 ${mood.swatch} ${
                  tulipTheme === mood.id
                    ? 'ring-1 ring-offset-2 ring-offset-[#120F0D] ring-[#DFC5A0] scale-110'
                    : 'opacity-55 hover:opacity-100'
                }`}
              />
            </button>
          ))}
        </div>

        {/* UPPER EDITORIAL DEDICATION */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 max-w-2xl mx-auto pointer-events-none px-2 mt-8 sm:mt-0"
        >
          <div className="flex items-center justify-center gap-2.5 sm:gap-3 mb-2 sm:mb-3">
            <span className="h-[1px] w-6 sm:w-10 bg-gradient-to-r from-transparent to-[#C9A97E]/50" />
            <span className="text-[9px] sm:text-[11px] uppercase tracking-[0.26em] sm:tracking-[0.3em] text-[#C9A97E] font-normal">
              Private Archive · Est. {startYear}
            </span>
            <span className="h-[1px] w-6 sm:w-10 bg-gradient-to-l from-transparent to-[#C9A97E]/50" />
          </div>
          <h1 className="font-serif text-[1.9rem] sm:text-5xl md:text-[3.5rem] font-light tracking-[-0.01em] text-[#F5EFE6] leading-[1.12] drop-shadow-[0_4px_24px_rgba(0,0,0,0.65)]">
            In every quiet hour,{' '}
            <span className="italic text-[#DFC5A0]">still you.</span>
          </h1>
        </motion.div>

        {/* LOWER ARCHITECTURAL GLASS CONSOLE */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.95, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 w-full max-w-[364px] sm:max-w-[500px] mx-auto luxury-panel rounded-2xl p-3.5 sm:p-5"
        >
          {/* Quiet Architectural Stats Row */}
          <div className="grid grid-cols-3 items-center text-center pb-3 sm:pb-4 mb-3 sm:mb-4 border-b border-[#C9A97E]/15">
            <div>
              <span className="font-display text-xl sm:text-3xl font-normal text-[#F5EFE6] tracking-tight tabular-nums">
                {daysTogether}
              </span>
              <p className="text-[8.5px] sm:text-[10px] text-[#9E9388] uppercase tracking-[0.18em] sm:tracking-[0.22em] mt-1">
                Days Together
              </p>
            </div>
            <div className="border-x border-[#C9A97E]/15">
              <span className="font-display text-xl sm:text-3xl font-normal text-[#DFC5A0] tracking-tight tabular-nums">
                {memories.length}
              </span>
              <p className="text-[8.5px] sm:text-[10px] text-[#9E9388] uppercase tracking-[0.18em] sm:tracking-[0.22em] mt-1">
                Chapters
              </p>
            </div>
            <div>
              <span className="font-serif text-xl sm:text-3xl font-light text-[#C9969D]">
                ∞
              </span>
              <p className="text-[8.5px] sm:text-[10px] text-[#9E9388] uppercase tracking-[0.18em] sm:tracking-[0.22em] mt-1">
                Always
              </p>
            </div>
          </div>

          {/* Understated Touch-Friendly Action Row */}
          <div className="flex items-center justify-center gap-2 sm:gap-2.5 w-full">
            <button
              onClick={scrollToMemories}
              className="flex-1 min-h-[44px] px-3.5 sm:px-5 py-2.5 rounded-full bg-[#F5EFE6] hover:bg-[#DFC5A0] text-[#0C0A09] font-medium active:scale-[0.97] transition-all duration-300 flex items-center justify-center gap-1.5 sm:gap-2 text-[10.5px] sm:text-xs tracking-[0.13em] uppercase whitespace-nowrap"
            >
              <span>Enter Archive</span>
              <ArrowDown className="w-3.5 h-3.5" strokeWidth={1.7} />
            </button>

            <button
              onClick={() => setActiveTab('camera')}
              className="flex-1 min-h-[44px] px-3.5 sm:px-5 py-2.5 rounded-full bg-transparent hover:bg-[#C9A97E]/10 text-[#F5EFE6] border border-[#C9A97E]/30 font-normal active:scale-[0.97] transition-all duration-300 flex items-center justify-center gap-1.5 sm:gap-2 text-[10.5px] sm:text-xs tracking-[0.13em] uppercase whitespace-nowrap"
            >
              <Camera className="w-3.5 h-3.5 text-[#DFC5A0]" strokeWidth={1.6} />
              <span>Capture</span>
            </button>

            <button
              onClick={() => setReplayKey((k) => k + 1)}
              title="Replay Bloom"
              aria-label="Replay blooming animation"
              className="min-w-[44px] min-h-[44px] rounded-full bg-transparent hover:bg-[#F5EFE6]/[0.06] text-[#9E9388] hover:text-[#DFC5A0] border border-[#C9A97E]/20 active:scale-95 transition-all duration-300 inline-flex items-center justify-center flex-shrink-0"
            >
              <RotateCcw className="w-4 h-4" strokeWidth={1.6} />
            </button>
          </div>
        </motion.div>
      </section>

      {/* 2. CHAPTER I — OUR MEMORY LANE */}
      <section
        id="memory-lane-section"
        className="relative z-10 max-w-5xl mx-auto px-4 sm:px-8 -mt-8 sm:-mt-10 pt-2 sm:pt-4 scroll-mt-12 sm:scroll-mt-14"
      >
        {/* Editorial Chapter Header */}
        <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-10">
          <div className="flex items-center justify-center gap-3 mb-2.5 sm:mb-3">
            <span className="h-[1px] w-8 bg-gradient-to-r from-transparent to-[#C9A97E]/45" />
            <span className="text-[10px] sm:text-[11px] uppercase tracking-[0.28em] text-[#C9A97E]">
              Chapter I · The Chronicle
            </span>
            <span className="h-[1px] w-8 bg-gradient-to-l from-transparent to-[#C9A97E]/45" />
          </div>
          <h2 className="font-serif text-4xl sm:text-5xl md:text-6xl font-light text-[#F5EFE6] tracking-[-0.01em] mb-2.5 sm:mb-3">
            Our Memory Lane
          </h2>
          <p className="text-[#A69A8E] font-serif italic text-lg sm:text-xl leading-relaxed">
            Because love lives equally in the unforgettable milestones and the quiet hours between them.
          </p>
        </div>

        {/* Minimalist Moment Scale Tabs (iPhone Full-Width Segmented Bar) */}
        <div className="flex justify-center mb-6 sm:mb-7">
          <div className="w-full max-w-md sm:w-auto sm:max-w-none grid grid-cols-3 sm:inline-flex p-1 bg-[#141110]/90 backdrop-blur-xl rounded-full border border-[#C9A97E]/20">
            <button
              onClick={() => setMomentFilter('all')}
              className={`min-h-[40px] px-2.5 sm:px-5 py-2 rounded-full text-[10px] sm:text-[11px] tracking-[0.1em] sm:tracking-[0.14em] uppercase transition-all duration-300 whitespace-nowrap ${
                momentFilter === 'all'
                  ? 'bg-[#F5EFE6] text-[#0C0A09] font-medium'
                  : 'text-[#9E9388] hover:text-[#F5EFE6]'
              }`}
            >
              All ({memories.length})
            </button>
            <button
              onClick={() => setMomentFilter('big')}
              className={`min-h-[40px] px-2.5 sm:px-5 py-2 rounded-full text-[10px] sm:text-[11px] tracking-[0.1em] sm:tracking-[0.14em] uppercase transition-all duration-300 whitespace-nowrap ${
                momentFilter === 'big'
                  ? 'bg-[#F5EFE6] text-[#0C0A09] font-medium'
                  : 'text-[#9E9388] hover:text-[#F5EFE6]'
              }`}
            >
              Special ({bigMomentsCount})
            </button>
            <button
              onClick={() => setMomentFilter('ordinary')}
              className={`min-h-[40px] px-2.5 sm:px-5 py-2 rounded-full text-[10px] sm:text-[11px] tracking-[0.1em] sm:tracking-[0.14em] uppercase transition-all duration-300 whitespace-nowrap ${
                momentFilter === 'ordinary'
                  ? 'bg-[#F5EFE6] text-[#0C0A09] font-medium'
                  : 'text-[#9E9388] hover:text-[#F5EFE6]'
              }`}
            >
              Little Joy ({ordinaryMomentsCount})
            </button>
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div className="luxury-panel rounded-2xl p-3 sm:p-4 mb-10 sm:mb-12 flex flex-col md:flex-row items-center justify-between gap-3.5 sm:gap-4">
          {/* Tag Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto pb-1 md:pb-0 scrollbar-none">
            {allTags.map((tag) => (
              <button
                key={tag}
                onClick={() => setSelectedTag(tag)}
                className={`min-h-[36px] text-[11px] tracking-[0.08em] px-3.5 py-1.5 rounded-full transition-all duration-300 whitespace-nowrap ${
                  selectedTag === tag
                    ? 'bg-[#C9A97E]/20 text-[#DFC5A0] border border-[#C9A97E]/45'
                    : 'bg-transparent text-[#9E9388] border border-transparent hover:border-[#C9A97E]/20 hover:text-[#F5EFE6]'
                }`}
              >
                {tag}
              </button>
            ))}
          </div>

          {/* Search Input (16px on iPhone/iPad to prevent Safari auto-zoom) */}
          <div className="relative w-full md:w-64">
            <Search
              className="w-4 h-4 sm:w-3.5 sm:h-3.5 text-[#9E9388] absolute left-3.5 top-1/2 -translate-y-1/2"
              strokeWidth={1.6}
            />
            <input
              type="text"
              placeholder="Search the archive..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 sm:pl-9 pr-9 py-2.5 sm:py-2 text-base sm:text-xs rounded-full bg-[#0C0A09]/80 border border-[#C9A97E]/20 focus:outline-none focus:border-[#C9A97E]/50 transition-all text-[#F5EFE6] placeholder:text-[#7D7268] tracking-wide"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#9E9388] hover:text-[#F5EFE6]"
              >
                <X className="w-3.5 h-3.5" strokeWidth={1.6} />
              </button>
            )}
          </div>
        </div>

        {/* Memory Cards Feed */}
        {filteredMemories.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7 sm:gap-9 items-start">
            {filteredMemories.map((memory) => (
              <MemoryCard key={memory.id} memory={memory} />
            ))}
          </div>
        ) : (
          <div className="text-center py-20 px-6 luxury-panel rounded-2xl max-w-md mx-auto">
            <div className="w-12 h-12 rounded-full bg-[#1A1614] text-[#C9A97E] border border-[#C9A97E]/25 flex items-center justify-center mx-auto mb-4">
              <Calendar className="w-5 h-5" strokeWidth={1.4} />
            </div>
            <h3 className="font-serif text-2xl font-light text-[#F5EFE6] mb-1.5">
              Nothing found here
            </h3>
            <p className="text-xs text-[#9E9388] mb-5 leading-relaxed">
              Try a different chapter filter or clear your search words.
            </p>
            <button
              onClick={() => {
                setSelectedTag('All');
                setMomentFilter('all');
                setSearchQuery('');
              }}
              className="text-[11px] uppercase tracking-[0.18em] text-[#DFC5A0] border-b border-[#DFC5A0]/40 pb-0.5 hover:border-[#DFC5A0] transition-colors"
            >
              Reset Archive View
            </button>
          </div>
        )}

        {/* Editorial Epilogue Quote */}
        <div className="mt-24 sm:mt-28 text-center max-w-xl mx-auto px-4">
          <div className="hairline-gold mb-10" />
          <span className="inline-block w-2 h-2 rotate-45 border border-[#C9A97E]/60 mb-6" />
          <blockquote className="font-serif italic text-xl sm:text-2xl text-[#E8DFD3] font-light leading-[1.65] mb-4">
            &ldquo;I never asked for the whole world &mdash; only a few quiet hours where your laugh was close enough to keep.&rdquo;
          </blockquote>
          <cite className="block not-italic text-[10px] sm:text-[11px] uppercase tracking-[0.26em] text-[#C9A97E]/85">
            &mdash; Ric
          </cite>
          <div className="hairline-gold mt-10" />
        </div>
      </section>
    </div>
  );
};
