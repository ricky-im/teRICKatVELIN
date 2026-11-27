import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { ArrowDown, Heart, Camera, Search, Calendar, Star, Coffee, RotateCcw } from 'lucide-react';
import { useKeepsake } from '../context/KeepsakeContext';
import { MemoryCard } from '../components/MemoryCard';
import { BibbleTulipGarden } from '../components/BibbleTulipGarden';

export const Home: React.FC = () => {
  const { memories, setActiveTab, relationshipStartDate } = useKeepsake();
  const [selectedTag, setSelectedTag] = useState<string>('All');
  const [momentFilter, setMomentFilter] = useState<'all' | 'big' | 'ordinary'>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [replayKey, setReplayKey] = useState<number>(0);

  // Collect all unique tags
  const allTags = useMemo(() => {
    const tagsSet = new Set<string>();
    memories.forEach(m => m.tags.forEach(t => tagsSet.add(t)));
    return ['All', ...Array.from(tagsSet)];
  }, [memories]);

  // Counts
  const bigMomentsCount = useMemo(() => memories.filter(m => m.importance !== 'ordinary').length, [memories]);
  const ordinaryMomentsCount = useMemo(() => memories.filter(m => m.importance === 'ordinary').length, [memories]);

  // Filter memories
  const filteredMemories = useMemo(() => {
    return memories.filter(memory => {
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

  // Days together calculation
  const daysTogether = useMemo(() => {
    try {
      const start = new Date(relationshipStartDate).getTime();
      const now = new Date().getTime();
      return Math.max(1, Math.floor((now - start) / (1000 * 60 * 60 * 24)));
    } catch {
      return 1;
    }
  }, [relationshipStartDate]);

  return (
    <div className="min-h-screen pb-28 text-[#f3e8ff]">
      {/* 1. HERO SECTION: ANIMATED BLOOMING BIBBLE TULIP GARDEN (OPTIMIZED FOR IPHONE 12 & IPAD) */}
      <section className="relative h-[calc(100dvh-4rem)] min-h-[560px] max-h-[980px] w-full flex flex-col items-center justify-end text-center px-4 pb-20 sm:pb-24 overflow-hidden">
        {/* Full-Screen Animated Bibble Tulip Garden (Blue & Purple) */}
        <BibbleTulipGarden replayKey={replayKey} />

        {/* UNIFIED BOTTOM GARDEN DOCK: Stats + Actions anchored at the base of the stems */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.1, ease: 'easeOut' }}
          className="relative z-10 w-full max-w-[360px] sm:max-w-lg mx-auto bg-[#0b112c]/75 backdrop-blur-xl rounded-3xl border border-[#60efff]/30 p-3.5 sm:p-5 shadow-[0_16px_40px_rgba(2,3,10,0.75),0_0_28px_rgba(107,91,255,0.22)] text-white"
        >
          {/* Stats Row: Days in Love • Moments • Forever */}
          <div className="flex items-center justify-around text-center pb-3 sm:pb-4 mb-3 sm:mb-4 border-b border-[#60efff]/20">
            <div>
              <span className="font-serif text-2xl sm:text-3xl font-bold text-[#60efff] drop-shadow-[0_0_12px_rgba(96,239,255,0.5)]">
                {daysTogether}
              </span>
              <p className="text-[10px] sm:text-xs text-[#d8b4fe] uppercase tracking-widest mt-0.5 font-medium">
                Days in Love
              </p>
            </div>
            <div className="h-8 w-[1px] bg-gradient-to-b from-transparent via-[#60efff]/35 to-transparent" />
            <div>
              <span className="font-serif text-2xl sm:text-3xl font-bold text-[#f3e8ff] drop-shadow-[0_0_12px_rgba(243,232,255,0.4)]">
                {memories.length}
              </span>
              <p className="text-[10px] sm:text-xs text-[#d8b4fe] uppercase tracking-widest mt-0.5 font-medium">
                Moments
              </p>
            </div>
            <div className="h-8 w-[1px] bg-gradient-to-b from-transparent via-[#60efff]/35 to-transparent" />
            <div>
              <span className="font-serif text-2xl sm:text-3xl font-bold text-[#c084fc] drop-shadow-[0_0_12px_rgba(168,85,247,0.55)]">
                ∞
              </span>
              <p className="text-[10px] sm:text-xs text-[#d8b4fe] uppercase tracking-widest mt-0.5 font-medium">
                Forever
              </p>
            </div>
          </div>

          {/* Primary Action Buttons Row */}
          <div className="flex items-center justify-center gap-2 sm:gap-2.5 w-full">
            <button
              onClick={scrollToMemories}
              className="flex-1 px-3.5 sm:px-5 py-2.5 rounded-full bg-gradient-to-r from-[#59c3ff] via-[#6b5bff] to-[#a855f7] text-white font-semibold shadow-[0_0_20px_rgba(89,195,255,0.35)] hover:shadow-[0_0_28px_rgba(168,85,247,0.55)] active:scale-95 transition-all flex items-center justify-center gap-1.5 text-xs sm:text-sm whitespace-nowrap"
            >
              <span>Memory Lane</span>
              <ArrowDown className="w-3.5 h-3.5" />
            </button>

            <button
              onClick={() => setActiveTab('camera')}
              className="flex-1 px-3.5 sm:px-5 py-2.5 rounded-full bg-[#060919]/85 hover:bg-[#172252]/95 text-[#d8f6ff] border border-[#60efff]/40 font-semibold active:scale-95 transition-all flex items-center justify-center gap-1.5 text-xs sm:text-sm whitespace-nowrap"
            >
              <Camera className="w-3.5 h-3.5 text-[#60efff]" />
              <span>Snap</span>
            </button>

            <button
              onClick={() => setReplayKey((k) => k + 1)}
              title="Replay Blooming Animation"
              className="px-3 sm:px-4 py-2.5 rounded-full bg-[#060919]/80 hover:bg-[#341669]/80 text-[#60efff] hover:text-white border border-[#60efff]/30 font-medium active:scale-95 transition-all inline-flex items-center justify-center gap-1 text-xs sm:text-sm whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Replay</span>
            </button>
          </div>
        </motion.div>
      </section>

      {/* 2. MEMORY FRAME / LANE (ON SCROLL — SEAMLESS NIGHT GARDEN PALETTE) */}
      <section id="memory-lane-section" className="relative max-w-5xl mx-auto px-4 sm:px-6 pt-8 sm:pt-12">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-8">
          <div className="inline-flex items-center space-x-1.5 text-[#60efff] text-xs font-semibold uppercase tracking-wider mb-3 bg-[#341669]/65 px-3.5 py-1 rounded-full border border-[#60efff]/30 shadow-[0_0_18px_rgba(107,91,255,0.25)]">
            <Heart className="w-3.5 h-3.5 fill-[#a855f7] text-[#a855f7]" />
            <span>Big Milestones &amp; Sweet Ordinary Days</span>
          </div>
          <h2 className="font-serif text-3xl sm:text-5xl font-bold bg-gradient-to-r from-[#d8f6ff] via-[#f3e8ff] to-[#c084fc] bg-clip-text text-transparent tracking-tight mb-3">
            Our Memory Lane
          </h2>
          <p className="text-[#bae6fd]/80 font-cormorant italic text-lg sm:text-xl">
            Because our love is built on both the unforgettable adventures and the quiet glowing nights.
          </p>
        </div>

        {/* 🌟 MOMENT IMPORTANCE TOGGLE TABS (Big vs Ordinary) */}
        <div className="flex justify-center mb-6">
          <div className="inline-flex p-1.5 bg-[#0b112c]/85 backdrop-blur-xl rounded-full border border-[#60efff]/25 shadow-[0_8px_28px_rgba(2,3,10,0.6)]">
            <button
              onClick={() => setMomentFilter('all')}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
                momentFilter === 'all'
                  ? 'bg-gradient-to-r from-[#59c3ff] to-[#6b5bff] text-white shadow-[0_0_16px_rgba(89,195,255,0.4)]'
                  : 'text-[#d8f6ff]/75 hover:text-white'
              }`}
            >
              All Moments ({memories.length})
            </button>
            <button
              onClick={() => setMomentFilter('big')}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all flex items-center space-x-1.5 ${
                momentFilter === 'big'
                  ? 'bg-gradient-to-r from-[#59c3ff] via-[#6b5bff] to-[#a855f7] text-white shadow-[0_0_16px_rgba(107,91,255,0.45)]'
                  : 'text-[#d8f6ff]/75 hover:text-white'
              }`}
            >
              <Star className="w-3.5 h-3.5 text-[#fef08a] fill-[#fef08a]" />
              <span>Big Moments ({bigMomentsCount})</span>
            </button>
            <button
              onClick={() => setMomentFilter('ordinary')}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all flex items-center space-x-1.5 ${
                momentFilter === 'ordinary'
                  ? 'bg-gradient-to-r from-[#6b5bff] to-[#a855f7] text-white shadow-[0_0_16px_rgba(168,85,247,0.45)]'
                  : 'text-[#d8f6ff]/75 hover:text-white'
              }`}
            >
              <Coffee className="w-3.5 h-3.5 text-[#5eead4]" />
              <span>Sweet Ordinary ({ordinaryMomentsCount})</span>
            </button>
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div className="bg-[#0b112c]/80 backdrop-blur-xl rounded-3xl p-3 sm:p-4 border border-[#60efff]/20 shadow-[0_14px_36px_rgba(2,3,10,0.55)] mb-10 flex flex-col md:flex-row items-center justify-between gap-4">
          {/* Tag Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto pb-1 md:pb-0 scrollbar-none">
            {allTags.map(tag => (
              <button
                key={tag}
                onClick={() => setSelectedTag(tag)}
                className={`text-xs px-3.5 py-1.5 rounded-full font-medium transition-all whitespace-nowrap ${
                  selectedTag === tag
                    ? 'bg-gradient-to-r from-[#59c3ff] via-[#6b5bff] to-[#a855f7] text-white shadow-[0_0_14px_rgba(89,195,255,0.35)]'
                    : 'bg-[#131b3f]/80 text-[#d8f6ff]/80 border border-[#6b5bff]/25 hover:bg-[#341669]/80 hover:text-[#60efff]'
                }`}
              >
                {tag}
              </button>
            ))}
          </div>

          {/* Search Input */}
          <div className="relative w-full md:w-64">
            <Search className="w-4 h-4 text-[#60efff]/70 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search moments..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-1.5 text-xs sm:text-sm rounded-full bg-[#060919]/80 border border-[#6b5bff]/35 focus:outline-none focus:border-[#60efff] focus:ring-1 focus:ring-[#60efff]/60 transition-all text-[#f3e8ff] placeholder:text-[#818cf8]/60"
            />
          </div>
        </div>

        {/* Memory Cards Feed */}
        {filteredMemories.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 items-start">
            {filteredMemories.map((memory) => (
              <MemoryCard key={memory.id} memory={memory} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16 px-4 bg-[#0b112c]/80 backdrop-blur-xl rounded-3xl border border-[#60efff]/25 max-w-md mx-auto shadow-[0_16px_40px_rgba(2,3,10,0.6)]">
            <div className="w-14 h-14 rounded-full bg-[#341669]/70 text-[#60efff] border border-[#60efff]/30 flex items-center justify-center mx-auto mb-3">
              <Calendar className="w-6 h-6" />
            </div>
            <h3 className="font-serif text-lg font-semibold text-[#d8f6ff] mb-1">
              No moments found
            </h3>
            <p className="text-xs text-[#d8b4fe]/75 mb-4">
              Try choosing a different filter or clearing your search query.
            </p>
            <button
              onClick={() => {
                setSelectedTag('All');
                setMomentFilter('all');
                setSearchQuery('');
              }}
              className="text-xs text-[#60efff] underline font-medium hover:text-white"
            >
              Reset filters
            </button>
          </div>
        )}

        {/* Sweet Love Letter Footer Quote */}
        <div className="mt-20 text-center max-w-xl mx-auto py-8 px-6 border border-[#60efff]/25 bg-gradient-to-br from-[#0b112c]/90 via-[#2e1065]/70 to-[#060919]/90 backdrop-blur-xl rounded-3xl shadow-[0_16px_40px_rgba(2,3,10,0.65),0_0_28px_rgba(107,91,255,0.2)]">
          <Heart className="w-5 h-5 text-[#60efff] fill-[#a855f7] mx-auto mb-3 animate-pulse" />
          <blockquote className="font-serif italic text-lg sm:text-xl text-[#f3e8ff] leading-relaxed mb-2">
            "In all the world, there is no heart for me like yours. In all the world, there is no love for you like mine."
          </blockquote>
          <cite className="font-cormorant text-[#60efff] text-sm tracking-wide font-medium">
            — Maya Angelou
          </cite>
        </div>
      </section>
    </div>
  );
};
