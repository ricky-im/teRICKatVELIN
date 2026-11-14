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
      {/* 1. HERO SECTION */}
      <section className="relative min-h-[92vh] flex flex-col items-center justify-center text-center px-4 overflow-hidden pt-4 sm:pt-8">
        {/* Soft radial glow backgrounds */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-rose-200/35 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-10 right-10 w-[350px] h-[350px] bg-amber-100/40 rounded-full blur-3xl pointer-events-none" />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="relative z-10 max-w-3xl mx-auto flex flex-col items-center"
        >
          {/* Subtle romance pill */}
          <div className="inline-flex items-center space-x-2 bg-white/80 backdrop-blur-md border border-rose-200/80 px-4 py-1.5 rounded-full shadow-sm mb-6">
            <Sparkles className="w-4 h-4 text-rose-500 animate-spin-slow" />
            <span className="text-xs sm:text-sm font-serif italic text-rose-800">
              A digital sanctuary for our love story
            </span>
          </div>

          {/* Delicate Hero Flower Image Container */}
          <div className="relative mb-6 sm:mb-8 group">
            <div className="absolute -inset-1.5 bg-gradient-to-tr from-rose-300 via-pink-200 to-amber-200 rounded-full blur opacity-75 group-hover:opacity-100 transition duration-700 animate-pulse-subtle" />
            <div className="relative w-44 h-44 sm:w-56 sm:h-56 rounded-full overflow-hidden border-4 border-white shadow-2xl">
              <img
                src="https://images.unsplash.com/photo-1518895949257-7621c3c786d7?q=80&w=800&auto=format&fit=crop"
                alt="Romantic Blush Peonies Bouquet"
                className="w-full h-full object-cover transform hover:scale-110 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-rose-900/30 via-transparent to-transparent pointer-events-none" />
            </div>

            {/* Floating love badge */}
            <motion.div
              animate={{ y: [0, -6, 0] }}
              transition={{ repeat: Infinity, duration: 4, ease: 'easeInOut' }}
              className="absolute -bottom-2 -right-2 bg-white px-3 py-1.5 rounded-full shadow-lg border border-rose-100 flex items-center space-x-1.5"
            >
              <Heart className="w-4 h-4 text-rose-500 fill-rose-500" />
              <span className="font-handwriting text-base font-bold text-stone-800">For You</span>
            </motion.div>
          </div>

          {/* Romantic Greeting Title */}
          <h1 className="font-serif text-4xl sm:text-6xl md:text-7xl font-bold text-stone-900 tracking-tight leading-[1.1] mb-4">
            Our Love Story
          </h1>

          <p className="font-cormorant italic text-xl sm:text-2xl text-stone-600 max-w-xl mx-auto leading-relaxed mb-6 font-normal">
            Every smile, every quiet evening, and every unforgettable adventure we've shared.
          </p>

          {/* Days Together Counter Card */}
          <div className="bg-white/70 backdrop-blur-md rounded-2xl border border-rose-200/60 p-4 sm:p-5 shadow-sm max-w-md w-full mb-8">
            <div className="flex items-center justify-around text-center">
              <div>
                <span className="font-serif text-2xl sm:text-3xl font-bold text-rose-600">
                  {daysTogether}
                </span>
                <p className="text-xs text-stone-500 uppercase tracking-wider mt-0.5">Days in Love</p>
              </div>
              <div className="h-8 w-[1px] bg-rose-200" />
              <div>
                <span className="font-serif text-2xl sm:text-3xl font-bold text-stone-800">
                  {memories.length}
                </span>
                <p className="text-xs text-stone-500 uppercase tracking-wider mt-0.5">Milestones</p>
              </div>
              <div className="h-8 w-[1px] bg-rose-200" />
              <div>
                <span className="font-serif text-2xl sm:text-3xl font-bold text-amber-600">
                  ∞
                </span>
                <p className="text-xs text-stone-500 uppercase tracking-wider mt-0.5">Memories Left</p>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4 mb-10">
            <button
              onClick={scrollToMemories}
              className="px-6 py-3 rounded-full bg-gradient-to-r from-rose-500 to-rose-400 text-white font-medium shadow-md shadow-rose-400/30 hover:shadow-lg hover:shadow-rose-500/40 hover:-translate-y-0.5 transition-all flex items-center space-x-2 text-sm sm:text-base"
            >
              <span>Explore Memory Lane</span>
              <ArrowDown className="w-4 h-4" />
            </button>

            <button
              onClick={() => setActiveTab('camera')}
              className="px-6 py-3 rounded-full bg-white/90 hover:bg-white text-stone-700 hover:text-stone-900 border border-rosegold-200 font-medium shadow-sm hover:shadow transition-all flex items-center space-x-2 text-sm sm:text-base"
            >
              <Camera className="w-4 h-4 text-rose-500" />
              <span>Snap Today's Moment</span>
            </button>
          </div>

          {/* Smooth Scroll Down Indicator Arrow */}
          <button
            onClick={scrollToMemories}
            className="group flex flex-col items-center text-xs uppercase tracking-widest text-stone-400 hover:text-stone-700 transition-colors focus:outline-none"
          >
            <span className="font-serif italic text-xs mb-1">Scroll to Memories</span>
            <motion.div
              animate={{ y: [0, 8, 0] }}
              transition={{ repeat: Infinity, duration: 1.8, ease: 'easeInOut' }}
              className="p-2 rounded-full bg-white/80 border border-stone-200 shadow-xs"
            >
              <ArrowDown className="w-4 h-4 text-stone-500 group-hover:text-rose-500 transition-colors" />
            </motion.div>
          </button>
        </motion.div>
      </section>

      {/* 2. MEMORY FRAME / LANE (ON SCROLL) */}
      <section id="memory-lane-section" className="max-w-5xl mx-auto px-4 sm:px-6 pt-12 sm:pt-16">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-10">
          <div className="inline-flex items-center space-x-1.5 text-rose-600 text-xs font-semibold uppercase tracking-wider mb-2">
            <Heart className="w-3.5 h-3.5 fill-rose-500 text-rose-500" />
            <span>Cherished Milestones</span>
          </div>
          <h2 className="font-serif text-3xl sm:text-5xl font-bold text-stone-900 tracking-tight mb-3">
            Our Memory Lane
          </h2>
          <p className="text-stone-600 font-cormorant italic text-lg sm:text-xl">
            A timeline of the moments that made us who we are together.
          </p>
        </div>

        {/* Filter & Search Bar */}
        <div className="bg-white/80 backdrop-blur-md rounded-2xl p-3 sm:p-4 border border-rosegold-100 shadow-sm mb-10 flex flex-col md:flex-row items-center justify-between gap-4">
          {/* Tag Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto pb-1 md:pb-0 scrollbar-none">
            {allTags.map(tag => (
              <button
                key={tag}
                onClick={() => setSelectedTag(tag)}
                className={`text-xs px-3.5 py-1.5 rounded-full font-medium transition-all whitespace-nowrap ${
                  selectedTag === tag
                    ? 'bg-rose-500 text-white shadow-sm'
                    : 'bg-cream-100 text-stone-600 hover:bg-rose-50 hover:text-rose-700'
                }`}
              >
                {tag}
              </button>
            ))}
          </div>

          {/* Search Input */}
          <div className="relative w-full md:w-64">
            <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search memories..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-1.5 text-xs sm:text-sm rounded-full bg-cream-50 border border-rosegold-200 focus:outline-none focus:border-rose-400 focus:ring-1 focus:ring-rose-300 transition-all text-stone-700 placeholder:text-stone-400"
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
          <div className="text-center py-16 px-4 bg-white/70 rounded-3xl border border-stone-200 max-w-md mx-auto">
            <div className="w-14 h-14 rounded-full bg-rose-50 text-rose-400 flex items-center justify-center mx-auto mb-3">
              <Calendar className="w-6 h-6" />
            </div>
            <h3 className="font-serif text-lg font-semibold text-stone-800 mb-1">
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
              className="text-xs text-rose-600 underline font-medium"
            >
              Reset filters
            </button>
          </div>
        )}

        {/* Sweet Love Letter Footer Quote */}
        <div className="mt-20 text-center max-w-xl mx-auto py-8 px-6 border-t border-b border-rosegold-200/60 bg-cream-50/50 rounded-2xl">
          <Heart className="w-5 h-5 text-rose-400 fill-rose-300 mx-auto mb-3" />
          <blockquote className="font-serif italic text-lg sm:text-xl text-stone-800 leading-relaxed mb-2">
            "In all the world, there is no heart for me like yours. In all the world, there is no love for you like mine."
          </blockquote>
          <cite className="font-cormorant text-stone-500 text-sm tracking-wide">
            — Maya Angelou
          </cite>
        </div>
      </section>
    </div>
  );
};
