import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { ArrowDown, Heart, Sparkles, Camera, Search, Calendar, Star, Coffee } from 'lucide-react';
import { useKeepsake } from '../context/KeepsakeContext';
import { MemoryCard } from '../components/MemoryCard';

// Curated high-res Bibble flower wallpapers (viral dyed double bubble tulips: Turquoise/Blue, Purple, Pink, White)
const BIBBLE_FLOWER_WALLPAPERS = [
  {
    id: 'bibble-tulip',
    name: 'Bibble Double Tulip',
    url: 'https://images.unsplash.com/photo-1520763185298-1b434c919102?q=85&w=2560&auto=format&fit=crop',
    description: 'Vibrant turquoise, purple, hot pink & white ruffled petals',
  },
  {
    id: 'fairytopia-fluff',
    name: 'Fairytopia Double Bloom',
    url: 'https://images.unsplash.com/photo-1582794543139-8ac9cb0f7b11?q=85&w=2560&auto=format&fit=crop',
    description: 'Fluffy multi-layered petals in fairy blue, lilac and blush pink',
  },
  {
    id: 'pastel-peony',
    name: 'Cyan & Violet Petals',
    url: 'https://images.unsplash.com/photo-1518895949257-7621c3c786d7?q=85&w=2560&auto=format&fit=crop',
    description: 'Soft sky blue, magenta and white romantic blossoms',
  },
];

export const Home: React.FC = () => {
  const { memories, setActiveTab, relationshipStartDate } = useKeepsake();
  const [selectedTag, setSelectedTag] = useState<string>('All');
  const [momentFilter, setMomentFilter] = useState<'all' | 'big' | 'ordinary'>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeWallpaperIdx, setActiveWallpaperIdx] = useState<number>(0);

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

  const currentWallpaper = BIBBLE_FLOWER_WALLPAPERS[activeWallpaperIdx] || BIBBLE_FLOWER_WALLPAPERS[0];

  return (
    <div className="min-h-screen pb-28">
      {/* 1. HERO SECTION: FULL-SCREEN BIBBLE FLOWER BACKGROUND */}
      <section className="relative min-h-[96vh] sm:min-h-screen w-full flex flex-col items-center justify-center text-center px-4 overflow-hidden">
        {/* Full-Screen Bibble Flower Image */}
        <div className="absolute inset-0 w-full h-full z-0 select-none overflow-hidden">
          <img
            src={currentWallpaper.url}
            alt={currentWallpaper.name}
            className="w-full h-full object-cover object-center scale-105 transform animate-pulse-subtle transition-all duration-1000"
            loading="eager"
          />

          {/* Signature Bibble Flower Absorption Dye Shader (Turquoise/Blue, Purple, Hot Pink & White) */}
          <div className="absolute inset-0 bg-gradient-to-b from-deeppurple-950/85 via-deeppurple-900/60 to-deeppurple-950/90" />
          <div
            className="absolute inset-0 opacity-55 mix-blend-screen pointer-events-none"
            style={{
              backgroundImage: `
                radial-gradient(circle at 18% 28%, rgba(45, 212, 191, 0.5) 0%, transparent 55%),
                radial-gradient(circle at 82% 28%, rgba(168, 85, 247, 0.5) 0%, transparent 60%),
                radial-gradient(circle at 50% 75%, rgba(244, 63, 94, 0.55) 0%, transparent 60%),
                radial-gradient(circle at 50% 45%, rgba(255, 255, 255, 0.3) 0%, transparent 45%)
              `,
            }}
          />
        </div>

        {/* Wallpaper Switcher Pill (Top Right on Hero) */}
        <div className="absolute top-20 right-4 sm:right-6 z-20 flex items-center space-x-1.5 bg-deeppurple-950/60 backdrop-blur-md border border-white/20 p-1.5 rounded-full shadow-lg">
          {BIBBLE_FLOWER_WALLPAPERS.map((wp, idx) => (
            <button
              key={wp.id}
              onClick={() => setActiveWallpaperIdx(idx)}
              title={wp.description}
              className={`text-[10px] sm:text-xs px-2.5 py-1 rounded-full font-medium transition-all ${
                activeWallpaperIdx === idx
                  ? 'bg-gradient-to-r from-turquoise-400 to-sky-400 text-deeppurple-950 font-bold shadow'
                  : 'text-white/80 hover:text-white'
              }`}
            >
              🌸 {wp.name.split(' ')[0]}
            </button>
          ))}
        </div>

        {/* Centered Hero Content */}
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: 'easeOut' }}
          className="relative z-10 max-w-3xl mx-auto flex flex-col items-center text-white pt-10 sm:pt-0"
        >
          {/* Bibble Flower Palette Tag */}
          <div className="inline-flex items-center space-x-2 bg-white/15 backdrop-blur-md border border-white/25 px-4 py-1.5 rounded-full shadow-lg mb-4 text-turquoise-300">
            <Sparkles className="w-4 h-4 text-turquoise-400 animate-spin-slow" />
            <span className="text-xs sm:text-sm font-serif italic text-white tracking-wide">
              Bibble Flower Sanctuary • For You
            </span>
            <Heart className="w-3.5 h-3.5 text-hotpink-400 fill-hotpink-400 animate-pulse" />
          </div>

          {/* Color swatch indicator confirming Turquoise / Blue, Purple, Pink, White */}
          <div className="flex items-center space-x-2 mb-6 px-3 py-1 rounded-full bg-deeppurple-950/60 backdrop-blur-md border border-white/10 text-[11px] text-lavender-200">
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-turquoise-400 shadow-glow-turquoise" /> Turquoise</span>
            <span>•</span>
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-lavender-400" /> Purple</span>
            <span>•</span>
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-hotpink-400 shadow-glow-hotpink" /> Pink</span>
            <span>•</span>
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-white shadow-xs" /> White</span>
          </div>

          {/* Grand Romantic Greeting Title */}
          <h1 className="font-serif text-5xl sm:text-7xl md:text-8xl font-bold tracking-tight leading-[1.08] mb-4 drop-shadow-[0_4px_16px_rgba(0,0,0,0.5)]">
            Our Love Story
          </h1>

          <p className="font-cormorant italic text-xl sm:text-3xl text-lavender-100 max-w-xl mx-auto leading-relaxed mb-8 drop-shadow font-normal">
            From our grandest milestones to our sweetest ordinary moments, every second with you is magic.
          </p>

          {/* Glassmorphic White Counter Card (Turquoise, Hot Pink, Lavender accents) */}
          <div className="bg-white/20 backdrop-blur-xl rounded-3xl border border-white/30 p-5 sm:p-6 shadow-2xl max-w-md w-full mb-8 text-white">
            <div className="flex items-center justify-around text-center">
              <div>
                <span className="font-serif text-3xl sm:text-4xl font-bold text-turquoise-300 drop-shadow-sm">
                  {daysTogether}
                </span>
                <p className="text-xs text-lavender-200 uppercase tracking-widest mt-1 font-medium">
                  Days in Love
                </p>
              </div>
              <div className="h-10 w-[1px] bg-white/25" />
              <div>
                <span className="font-serif text-3xl sm:text-4xl font-bold text-white drop-shadow-sm">
                  {memories.length}
                </span>
                <p className="text-xs text-lavender-200 uppercase tracking-widest mt-1 font-medium">
                  Moments
                </p>
              </div>
              <div className="h-10 w-[1px] bg-white/25" />
              <div>
                <span className="font-serif text-3xl sm:text-4xl font-bold text-hotpink-300 drop-shadow-sm">
                  ∞
                </span>
                <p className="text-xs text-lavender-200 uppercase tracking-widest mt-1 font-medium">
                  Forever
                </p>
              </div>
            </div>
          </div>

          {/* Call-to-Action Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4 mb-12">
            <button
              onClick={scrollToMemories}
              className="px-7 py-3.5 rounded-full bg-gradient-to-r from-turquoise-400 via-sky-500 to-hotpink-500 text-white font-semibold shadow-lg shadow-turquoise-500/25 hover:shadow-xl hover:shadow-hotpink-500/35 hover:-translate-y-0.5 transition-all flex items-center space-x-2 text-sm sm:text-base"
            >
              <span>Explore Memory Lane</span>
              <ArrowDown className="w-4 h-4" />
            </button>

            <button
              onClick={() => setActiveTab('camera')}
              className="px-7 py-3.5 rounded-full bg-white/95 hover:bg-white text-deeppurple-900 border border-white font-semibold shadow-md hover:shadow-lg transition-all flex items-center space-x-2 text-sm sm:text-base hover:-translate-y-0.5"
            >
              <Camera className="w-4 h-4 text-hotpink-500" />
              <span>Snap Today's Moment</span>
            </button>
          </div>

          {/* Smooth Scroll Down Indicator */}
          <button
            onClick={scrollToMemories}
            className="group flex flex-col items-center text-xs uppercase tracking-widest text-lavender-200 hover:text-white transition-colors focus:outline-none"
          >
            <span className="font-serif italic text-xs mb-1.5 opacity-80">
              Scroll to our moments
            </span>
            <motion.div
              animate={{ y: [0, 8, 0] }}
              transition={{ repeat: Infinity, duration: 1.8, ease: 'easeInOut' }}
              className="p-2 rounded-full bg-white/20 border border-white/30 backdrop-blur-md shadow-xs"
            >
              <ArrowDown className="w-4 h-4 text-white group-hover:text-turquoise-300 transition-colors" />
            </motion.div>
          </button>
        </motion.div>
      </section>

      {/* 2. MEMORY FRAME / LANE (ON SCROLL) */}
      <section id="memory-lane-section" className="max-w-5xl mx-auto px-4 sm:px-6 pt-16 sm:pt-20">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-8">
          <div className="inline-flex items-center space-x-1.5 text-hotpink-500 text-xs font-semibold uppercase tracking-wider mb-2 bg-hotpink-50 px-3 py-1 rounded-full border border-hotpink-100">
            <Heart className="w-3.5 h-3.5 fill-hotpink-500 text-hotpink-500" />
            <span>Big Milestones & Sweet Ordinary Days</span>
          </div>
          <h2 className="font-serif text-3xl sm:text-5xl font-bold text-deeppurple-950 tracking-tight mb-3">
            Our Memory Lane
          </h2>
          <p className="text-stone-600 font-cormorant italic text-lg sm:text-xl">
            Because our love is built on both the unforgettable adventures and the quiet ordinary days.
          </p>
        </div>

        {/* 🌟 MOMENT IMPORTANCE TOGGLE TABS (Big vs Ordinary) */}
        <div className="flex justify-center mb-6">
          <div className="inline-flex p-1.5 bg-lavender-100/80 rounded-full border border-lavender-200 shadow-inner">
            <button
              onClick={() => setMomentFilter('all')}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
                momentFilter === 'all'
                  ? 'bg-white text-deeppurple-950 shadow-xs'
                  : 'text-deeppurple-700 hover:text-deeppurple-950'
              }`}
            >
              All Moments ({memories.length})
            </button>
            <button
              onClick={() => setMomentFilter('big')}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all flex items-center space-x-1.5 ${
                momentFilter === 'big'
                  ? 'bg-gradient-to-r from-turquoise-500 to-sky-500 text-white shadow-xs'
                  : 'text-deeppurple-700 hover:text-deeppurple-950'
              }`}
            >
              <Star className="w-3.5 h-3.5 text-yellow-300 fill-yellow-300" />
              <span>Big Moments ({bigMomentsCount})</span>
            </button>
            <button
              onClick={() => setMomentFilter('ordinary')}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all flex items-center space-x-1.5 ${
                momentFilter === 'ordinary'
                  ? 'bg-gradient-to-r from-hotpink-500 to-pink-500 text-white shadow-xs'
                  : 'text-deeppurple-700 hover:text-deeppurple-950'
              }`}
            >
              <Coffee className="w-3.5 h-3.5" />
              <span>Sweet Ordinary ({ordinaryMomentsCount})</span>
            </button>
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div className="bg-white rounded-3xl p-3 sm:p-4 border border-lavender-200/90 shadow-sm mb-10 flex flex-col md:flex-row items-center justify-between gap-4">
          {/* Tag Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto pb-1 md:pb-0 scrollbar-none">
            {allTags.map(tag => (
              <button
                key={tag}
                onClick={() => setSelectedTag(tag)}
                className={`text-xs px-3.5 py-1.5 rounded-full font-medium transition-all whitespace-nowrap ${
                  selectedTag === tag
                    ? 'bg-gradient-to-r from-turquoise-500 to-sky-500 text-white shadow-sm'
                    : 'bg-lavender-50 text-deeppurple-700 hover:bg-turquoise-50 hover:text-turquoise-800'
                }`}
              >
                {tag}
              </button>
            ))}
          </div>

          {/* Search Input */}
          <div className="relative w-full md:w-64">
            <Search className="w-4 h-4 text-lavender-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search moments..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-1.5 text-xs sm:text-sm rounded-full bg-lavender-50/50 border border-lavender-200 focus:outline-none focus:border-turquoise-400 focus:ring-1 focus:ring-turquoise-300 transition-all text-deeppurple-900 placeholder:text-lavender-400"
            />
          </div>
        </div>

        {/* Memory Cards Feed: Big Moments span full width, Ordinary moments form 2 or more cards in a row on wide devices */}
        {filteredMemories.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 items-start">
            {filteredMemories.map((memory) => (
              <MemoryCard key={memory.id} memory={memory} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16 px-4 bg-white rounded-3xl border border-lavender-200 max-w-md mx-auto shadow-xs">
            <div className="w-14 h-14 rounded-full bg-lavender-50 text-lavender-500 flex items-center justify-center mx-auto mb-3">
              <Calendar className="w-6 h-6" />
            </div>
            <h3 className="font-serif text-lg font-semibold text-deeppurple-900 mb-1">
              No moments found
            </h3>
            <p className="text-xs text-stone-500 mb-4">
              Try choosing a different filter or clearing your search query.
            </p>
            <button
              onClick={() => {
                setSelectedTag('All');
                setMomentFilter('all');
                setSearchQuery('');
              }}
              className="text-xs text-turquoise-600 underline font-medium"
            >
              Reset filters
            </button>
          </div>
        )}

        {/* Sweet Love Letter Footer Quote */}
        <div className="mt-20 text-center max-w-xl mx-auto py-8 px-6 border border-lavender-200 bg-white/80 rounded-3xl shadow-xs">
          <Heart className="w-5 h-5 text-hotpink-500 fill-hotpink-400 mx-auto mb-3" />
          <blockquote className="font-serif italic text-lg sm:text-xl text-deeppurple-950 leading-relaxed mb-2">
            "In all the world, there is no heart for me like yours. In all the world, there is no love for you like mine."
          </blockquote>
          <cite className="font-cormorant text-lavender-600 text-sm tracking-wide font-medium">
            — Maya Angelou
          </cite>
        </div>
      </section>
    </div>
  );
};
