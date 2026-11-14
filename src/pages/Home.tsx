import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { ArrowDown, Heart, Sparkles, Camera, Search, Calendar } from 'lucide-react';
import { useKeepsake } from '../context/KeepsakeContext';
import { MemoryCard } from '../components/MemoryCard';

export const Home: React.FC = () => {
  const { memories, setActiveTab, relationshipStartDate } = useKeepsake();
  const [selectedTag, setSelectedTag] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Collect all unique tags
  const allTags = useMemo(() => {
    const tagsSet = new Set<string>();
    memories.forEach(m => m.tags.forEach(t => tagsSet.add(t)));
    return ['All', ...Array.from(tagsSet)];
  }, [memories]);

  // Filter memories
  const filteredMemories = useMemo(() => {
    return memories.filter(memory => {
      const matchesTag = selectedTag === 'All' || memory.tags.includes(selectedTag);
      const matchesSearch =
        searchQuery.trim() === '' ||
        memory.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        memory.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        memory.location.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesTag && matchesSearch;
    });
  }, [memories, selectedTag, searchQuery]);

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
    <div className="min-h-screen pb-28">
      {/* 1. HERO SECTION: FULL-SCREEN DELICATE FLOWER BACKGROUND */}
      <section className="relative min-h-[95vh] sm:min-h-screen w-full flex flex-col items-center justify-center text-center px-4 overflow-hidden">
        {/* Full-Screen Flower Image */}
        <div className="absolute inset-0 w-full h-full z-0 select-none overflow-hidden">
          <img
            src="https://images.unsplash.com/photo-1518895949257-7621c3c786d7?q=85&w=2560&auto=format&fit=crop"
            alt="Delicate Romantic Blooms Background"
            className="w-full h-full object-cover object-center scale-105 transform animate-pulse-subtle"
            loading="eager"
          />

          {/* Dreamy Palette Vignette & Atmospheric Gradients: Deep Purple, Hot Pink, Turquoise, Lavender */}
          <div className="absolute inset-0 bg-gradient-to-b from-deeppurple-950/85 via-deeppurple-900/65 to-deeppurple-950/90" />
          <div
            className="absolute inset-0 opacity-40 mix-blend-screen pointer-events-none"
            style={{
              backgroundImage:
                'radial-gradient(circle at 20% 30%, rgba(45, 212, 191, 0.4) 0%, transparent 60%), radial-gradient(circle at 80% 70%, rgba(244, 63, 94, 0.45) 0%, transparent 60%)',
            }}
          />
        </div>

        {/* Centered Hero Content */}
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: 'easeOut' }}
          className="relative z-10 max-w-3xl mx-auto flex flex-col items-center text-white pt-10 sm:pt-0"
        >
          {/* Subtle romance pill with Turquoise & Lavender sparkles */}
          <div className="inline-flex items-center space-x-2 bg-white/15 backdrop-blur-md border border-white/25 px-4 py-1.5 rounded-full shadow-lg mb-6 text-turquoise-300">
            <Sparkles className="w-4 h-4 text-turquoise-400 animate-spin-slow" />
            <span className="text-xs sm:text-sm font-serif italic text-white tracking-wide">
              For You • Our Story in Light & Petals
            </span>
            <Heart className="w-3.5 h-3.5 text-hotpink-400 fill-hotpink-400 animate-pulse" />
          </div>

          {/* Grand Romantic Greeting Title */}
          <h1 className="font-serif text-5xl sm:text-7xl md:text-8xl font-bold tracking-tight leading-[1.08] mb-4 drop-shadow-[0_4px_16px_rgba(0,0,0,0.5)]">
            Our Love Story
          </h1>

          <p className="font-cormorant italic text-xl sm:text-3xl text-lavender-100 max-w-xl mx-auto leading-relaxed mb-8 drop-shadow font-normal">
            Every smile, every quiet evening, and every moment I fall in love with you all over again.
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
                  Milestones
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
              Scroll to our memories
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
        <div className="text-center max-w-2xl mx-auto mb-10">
          <div className="inline-flex items-center space-x-1.5 text-hotpink-500 text-xs font-semibold uppercase tracking-wider mb-2 bg-hotpink-50 px-3 py-1 rounded-full border border-hotpink-100">
            <Heart className="w-3.5 h-3.5 fill-hotpink-500 text-hotpink-500" />
            <span>Cherished Milestones</span>
          </div>
          <h2 className="font-serif text-3xl sm:text-5xl font-bold text-deeppurple-950 tracking-tight mb-3">
            Our Memory Lane
          </h2>
          <p className="text-stone-600 font-cormorant italic text-lg sm:text-xl">
            A timeline of the moments that made us who we are together.
          </p>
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
              placeholder="Search memories..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-1.5 text-xs sm:text-sm rounded-full bg-lavender-50/50 border border-lavender-200 focus:outline-none focus:border-turquoise-400 focus:ring-1 focus:ring-turquoise-300 transition-all text-deeppurple-900 placeholder:text-lavender-400"
            />
          </div>
        </div>

        {/* Memory Cards List */}
        {filteredMemories.length > 0 ? (
          <div className="space-y-8 sm:space-y-12">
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
              No memories found
            </h3>
            <p className="text-xs text-stone-500 mb-4">
              Try choosing a different tag or clearing your search query.
            </p>
            <button
              onClick={() => {
                setSelectedTag('All');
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
