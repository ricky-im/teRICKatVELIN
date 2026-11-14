import React, { useState, useRef } from 'react';
import { Lock, Unlock, Plus, Image as ImageIcon, Trash2, MapPin, Heart, Check, Settings, Edit3, X, Database, Download, UploadCloud, RefreshCw, ShieldCheck, Video, RotateCcw } from 'lucide-react';
import { useKeepsake } from '../context/KeepsakeContext';
import { processMediaUpload, isVideoUrl } from '../utils/mediaHelper';
import { Memory } from '../types';

export const AdminStudio: React.FC = () => {
  const {
    isAdminUnlocked,
    unlockAdmin,
    lockAdmin,
    updateAdminPin,
    memories,
    addMemory,
    updateMemory,
    deleteMemory,
    restoreMemory,
    deleteSnap,
    restoreSnap,
    deletedMemories,
    deletedSnaps,
    relationshipStartDate,
    setRelationshipStartDate,
    dbStats,
    refreshDbStats,
    exportBackup,
    importBackup,
    resetToDefaults,
  } = useKeepsake();

  // PIN Unlock State
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState(false);

  // Settings / Change PIN modal state
  const [showSettings, setShowSettings] = useState(false);
  const [oldPin, setOldPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [pinChangeMsg, setPinChangeMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Database Backup / Restore State
  const backupFileInputRef = useRef<HTMLInputElement>(null);
  const [dbActionMsg, setDbActionMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Form State for Adding / Editing Memory
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [location, setLocation] = useState('');
  const [tagInput, setTagInput] = useState('');
  const [tags, setTags] = useState<string[]>(['First Date', 'Special Moment']);
  const [description, setDescription] = useState('');
  const [moodEmoji, setMoodEmoji] = useState('🌸');
  const [importance, setImportance] = useState<'big' | 'ordinary'>('big');
  const [photos, setPhotos] = useState<string[]>([]);
  const [urlInput, setUrlInput] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formSuccess, setFormSuccess] = useState(false);

  // Handle PIN Unlock
  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (unlockAdmin(pinInput.trim())) {
      setPinInput('');
      setPinError(false);
    } else {
      setPinError(true);
      setTimeout(() => setPinError(false), 2000);
    }
  };

  // Add tag
  const handleAddTag = () => {
    const trimmed = tagInput.trim().replace(/^#/, '');
    if (trimmed && !tags.includes(trimmed)) {
      setTags([...tags, trimmed]);
      setTagInput('');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter(t => t !== tagToRemove));
  };

  // Add photo via direct URL
  const handleAddPhotoUrl = () => {
    if (urlInput.trim()) {
      setPhotos([...photos, urlInput.trim()]);
      setUrlInput('');
    }
  };

  // Add photos or videos via file upload
  const handleMediaUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    try {
      setIsSubmitting(true);
      const newMediaUrls: string[] = [];
      for (let i = 0; i < files.length; i++) {
        const processed = await processMediaUpload(files[i]);
        newMediaUrls.push(processed.url);
      }
      setPhotos(prev => [...prev, ...newMediaUrls]);
    } catch (err: unknown) {
      console.error('Failed to process uploaded media', err);
      const msg = err instanceof Error ? err.message : 'Could not upload one or more files.';
      alert(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRemovePhoto = (index: number) => {
    setPhotos(photos.filter((_, idx) => idx !== index));
  };

  // Start editing existing memory
  const handleStartEdit = (mem: Memory) => {
    setEditingId(mem.id);
    setTitle(mem.title);
    setDate(mem.date);
    setLocation(mem.location);
    setTags(mem.tags);
    setDescription(mem.description);
    setMoodEmoji(mem.moodEmoji || '🌸');
    setImportance(mem.importance || 'big');
    setPhotos(mem.photos);
    window.scrollTo({ top: 100, behavior: 'smooth' });
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    resetForm();
  };

  const resetForm = () => {
    setTitle('');
    setDate('');
    setLocation('');
    setTags(['Special Moment']);
    setDescription('');
    setMoodEmoji('🌸');
    setImportance('big');
    setPhotos([]);
    setUrlInput('');
  };

  // Save (Create or Update) Memory in IndexedDB
  const handleSubmitMemory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) {
      alert('Please provide a title and memory description.');
      return;
    }

    setIsSubmitting(true);
    try {
      if (editingId) {
        await updateMemory(editingId, {
          title: title.trim(),
          date: date.trim() || 'Undated Moment',
          location: location.trim(),
          tags: tags.length > 0 ? tags : ['Milestone'],
          description: description.trim(),
          moodEmoji,
          importance,
          photos: photos.length > 0 ? photos : ['https://images.unsplash.com/photo-1518895949257-7621c3c786d7?q=80&w=1200&auto=format&fit=crop'],
        });
        setEditingId(null);
      } else {
        await addMemory({
          title: title.trim(),
          date: date.trim() || new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
          location: location.trim() || 'Somewhere Special',
          tags: tags.length > 0 ? tags : ['Milestone'],
          description: description.trim(),
          moodEmoji,
          importance,
          photos: photos.length > 0 ? photos : ['https://images.unsplash.com/photo-1518895949257-7621c3c786d7?q=80&w=1200&auto=format&fit=crop'],
        });
      }

      setFormSuccess(true);
      resetForm();
      setTimeout(() => setFormSuccess(false), 3000);
    } catch (err) {
      console.error('Failed to save memory', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Change PIN handler
  const handleChangePin = async (e: React.FormEvent) => {
    e.preventDefault();
    const success = await updateAdminPin(oldPin, newPin);
    if (success) {
      setPinChangeMsg({ type: 'success', text: 'PIN successfully updated!' });
      setOldPin('');
      setNewPin('');
      setTimeout(() => {
        setPinChangeMsg(null);
        setShowSettings(false);
      }, 1500);
    } else {
      setPinChangeMsg({ type: 'error', text: 'Current PIN is incorrect.' });
    }
  };

  // Export database backup handler
  const handleExportBackup = async () => {
    try {
      const json = await exportBackup();
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `romantic-keepsake-backup-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setDbActionMsg({ type: 'success', text: 'Database exported successfully!' });
      setTimeout(() => setDbActionMsg(null), 3000);
    } catch (err) {
      setDbActionMsg({ type: 'error', text: 'Failed to export backup.' });
    }
  };

  // Import database backup handler
  const handleImportBackup = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const text = await file.text();
      const res = await importBackup(text);
      if (res.success) {
        setDbActionMsg({ type: 'success', text: res.message });
      } else {
        setDbActionMsg({ type: 'error', text: res.message });
      }
      setTimeout(() => setDbActionMsg(null), 4000);
    } catch (err) {
      setDbActionMsg({ type: 'error', text: 'Failed to parse backup file.' });
    }
  };

  // IF LOCKED: Show PIN Pad Screen
  if (!isAdminUnlocked) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center px-4 pb-28">
        <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-polaroid border border-lavender-200/90 max-w-sm w-full text-center">
          <div className="w-16 h-16 rounded-full bg-lavender-50 text-turquoise-500 flex items-center justify-center mx-auto mb-4 border border-lavender-100 shadow-xs">
            <Lock className="w-7 h-7" />
          </div>

          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-deeppurple-950 mb-1">
            Studio Passcode
          </h2>
          <p className="text-xs text-lavender-600 mb-6 font-cormorant italic text-base">
            Enter your secret passcode to curate or edit memories.
          </p>

          <form onSubmit={handleUnlock} className="space-y-4">
            <div className="relative">
              <input
                type="password"
                maxLength={6}
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                placeholder="Enter PIN (Default: 0000)"
                className={`w-full text-center text-xl tracking-[0.3em] font-mono py-3 rounded-2xl bg-lavender-50/50 border transition-all focus:outline-none ${
                  pinError
                    ? 'border-hotpink-500 ring-2 ring-hotpink-300'
                    : 'border-lavender-200 focus:border-turquoise-400 focus:ring-1 focus:ring-turquoise-300'
                }`}
                autoFocus
              />
            </div>

            {pinError && (
              <p className="text-xs text-hotpink-600 font-medium">
                Incorrect PIN. Hint: default is 0000
              </p>
            )}

            <button
              type="submit"
              className="w-full py-3 rounded-full bg-gradient-to-r from-turquoise-500 via-sky-500 to-hotpink-500 text-white font-semibold text-sm shadow-md hover:shadow-lg transition-all hover:brightness-105"
            >
              Unlock Studio
            </button>
          </form>

          <div className="mt-6 pt-4 border-t border-lavender-100 text-lavender-500 text-xs">
            <p>Protected so only you can curate your story ✨</p>
            <p className="text-[11px] text-lavender-400 mt-1">
              Default PIN: <span className="font-mono text-hotpink-500">0000</span>
            </p>
          </div>
        </div>
      </div>
    );
  }

  // IF UNLOCKED: Show Memory Studio Form & Persistent Database Manager
  return (
    <div className="min-h-screen max-w-4xl mx-auto px-4 sm:px-6 pt-6 pb-28">
      {/* Studio Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 mb-8 border-b border-lavender-200 gap-4">
        <div>
          <div className="inline-flex items-center space-x-1.5 text-hotpink-500 bg-hotpink-50 border border-hotpink-100 text-xs font-semibold uppercase tracking-wider px-3 py-1 rounded-full mb-1">
            <Unlock className="w-3.5 h-3.5 text-turquoise-500" />
            <span>Unlocked Studio Mode</span>
          </div>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-deeppurple-950">
            Memory Studio & Database
          </h2>
          <p className="font-cormorant italic text-stone-600 text-base">
            Craft new milestone memories, manage photos, and preserve your database.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => setShowSettings(!showSettings)}
            className="px-3.5 py-2 rounded-full border border-lavender-200 bg-white hover:bg-lavender-50 text-deeppurple-800 text-xs font-medium flex items-center space-x-1.5 shadow-xs transition-colors"
          >
            <Settings className="w-3.5 h-3.5 text-turquoise-500" />
            <span>Settings</span>
          </button>
          <button
            onClick={lockAdmin}
            className="px-3.5 py-2 rounded-full bg-deeppurple-950 hover:bg-deeppurple-900 text-white text-xs font-medium flex items-center space-x-1.5 shadow-sm transition-colors"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Lock</span>
          </button>
        </div>
      </div>

      {/* 1. PERSISTENT DATABASE STATUS & BACKUP CARD */}
      <div className="bg-gradient-to-r from-deeppurple-950 via-deeppurple-900 to-indigo-950 rounded-3xl p-6 text-white mb-8 shadow-xl border border-lavender-400/20">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
          <div className="flex items-center space-x-3">
            <div className="p-3 rounded-2xl bg-white/10 text-turquoise-300 border border-white/10 shadow-inner">
              <Database className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="font-serif text-xl font-bold text-white">
                  IndexedDB Persistent Engine
                </h3>
                <span className="flex items-center space-x-1 text-[10px] bg-turquoise-500/20 text-turquoise-300 border border-turquoise-400/40 px-2 py-0.5 rounded-full font-mono">
                  <ShieldCheck className="w-3 h-3 text-turquoise-400" />
                  <span>ONLINE</span>
                </span>
              </div>
              <p className="text-xs text-lavender-200 mt-0.5">
                Survives browser restarts with unlimited high-res image capability.
              </p>
            </div>
          </div>

          {/* Quick Refresh DB Stats */}
          <button
            onClick={refreshDbStats}
            title="Refresh database statistics"
            className="self-start sm:self-auto p-2 rounded-xl bg-white/10 hover:bg-white/20 text-lavender-200 transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>

        {/* Database Metric Badges */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 py-4 text-center">
          <div className="bg-white/5 rounded-2xl p-2.5 border border-white/5">
            <span className="text-xs text-lavender-300 block">Database</span>
            <span className="font-mono text-sm font-semibold text-turquoise-300">romantic_db</span>
          </div>
          <div className="bg-white/5 rounded-2xl p-2.5 border border-white/5">
            <span className="text-xs text-lavender-300 block">Milestones</span>
            <span className="font-serif text-lg font-bold text-white">{dbStats?.memoriesCount ?? memories.length}</span>
          </div>
          <div className="bg-white/5 rounded-2xl p-2.5 border border-white/5">
            <span className="text-xs text-lavender-300 block">Snaps Saved</span>
            <span className="font-serif text-lg font-bold text-hotpink-300">{dbStats?.snapsCount ?? 0}</span>
          </div>
          <div className="bg-white/5 rounded-2xl p-2.5 border border-white/5">
            <span className="text-xs text-lavender-300 block">Storage Used</span>
            <span className="font-mono text-sm font-semibold text-lavender-200">
              {dbStats?.estimatedSizeBytes ? `${Math.round(dbStats.estimatedSizeBytes / 1024)} KB` : 'Active'}
            </span>
          </div>
        </div>

        {/* Database Backup & Restore Buttons */}
        <div className="pt-2 flex flex-wrap items-center gap-3">
          <button
            onClick={handleExportBackup}
            className="px-4 py-2 rounded-xl bg-turquoise-500 hover:bg-turquoise-400 text-deeppurple-950 font-semibold text-xs shadow-md transition-all flex items-center space-x-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Database (.json)</span>
          </button>

          <button
            onClick={() => backupFileInputRef.current?.click()}
            className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-medium text-xs border border-white/15 transition-all flex items-center space-x-1.5"
          >
            <UploadCloud className="w-3.5 h-3.5" />
            <span>Restore Backup</span>
          </button>

          <input
            ref={backupFileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleImportBackup}
            className="hidden"
          />

          {dbActionMsg && (
            <span
              className={`text-xs px-3 py-1 rounded-full ${
                dbActionMsg.type === 'success'
                  ? 'bg-turquoise-500/20 text-turquoise-300 border border-turquoise-400/40'
                  : 'bg-hotpink-500/20 text-hotpink-300 border border-hotpink-400/40'
              }`}
            >
              {dbActionMsg.text}
            </span>
          )}
        </div>
      </div>

      {/* Settings Panel (Change PIN & Start Date) */}
      {showSettings && (
        <div className="bg-white rounded-3xl p-6 shadow-polaroid border border-lavender-200 mb-8 animate-fade-in">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-serif text-lg font-bold text-deeppurple-950 flex items-center gap-2">
              <Settings className="w-4 h-4 text-turquoise-500" />
              Keepsake Settings
            </h3>
            <button
              onClick={() => setShowSettings(false)}
              className="text-lavender-400 hover:text-deeppurple-800"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Change PIN Form */}
            <form onSubmit={handleChangePin} className="space-y-3">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-deeppurple-700">
                Change Studio PIN
              </h4>
              <input
                type="password"
                placeholder="Current PIN"
                value={oldPin}
                onChange={(e) => setOldPin(e.target.value)}
                className="w-full text-xs p-2.5 rounded-xl bg-lavender-50/50 border border-lavender-200 focus:outline-none focus:border-turquoise-400"
              />
              <input
                type="password"
                placeholder="New PIN (e.g. 1314 or 520)"
                value={newPin}
                onChange={(e) => setNewPin(e.target.value)}
                className="w-full text-xs p-2.5 rounded-xl bg-lavender-50/50 border border-lavender-200 focus:outline-none focus:border-turquoise-400"
              />
              <button
                type="submit"
                className="w-full py-2 rounded-xl bg-gradient-to-r from-turquoise-500 to-sky-500 text-white text-xs font-medium hover:brightness-105 transition-colors"
              >
                Update PIN
              </button>
              {pinChangeMsg && (
                <p className={`text-xs ${pinChangeMsg.type === 'success' ? 'text-turquoise-700' : 'text-hotpink-600'}`}>
                  {pinChangeMsg.text}
                </p>
              )}
            </form>

            {/* Relationship Start Date for Counter */}
            <div className="space-y-3">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-deeppurple-700">
                Relationship Start Date
              </h4>
              <p className="text-xs text-stone-500">
                Used to compute the "Days with You" counter in the hero and header.
              </p>
              <input
                type="date"
                value={relationshipStartDate}
                onChange={(e) => setRelationshipStartDate(e.target.value)}
                className="w-full text-xs p-2.5 rounded-xl bg-lavender-50/50 border border-lavender-200 focus:outline-none focus:border-turquoise-400 text-deeppurple-900"
              />
              <p className="text-[11px] text-lavender-500">
                Currently tracking since {relationshipStartDate}
              </p>

              <div className="pt-3 border-t border-lavender-100">
                <button
                  type="button"
                  onClick={async () => {
                    if (confirm('Reload all default Bibble moments (both Big and Ordinary)?')) {
                      await resetToDefaults();
                      setDbActionMsg({ type: 'success', text: 'Reset to default Bibble memories!' });
                      setTimeout(() => setDbActionMsg(null), 3000);
                    }
                  }}
                  className="w-full py-2 rounded-xl bg-lavender-100 hover:bg-lavender-200 text-deeppurple-900 text-xs font-semibold transition-colors"
                >
                  🌸 Reload Bibble Default Memories
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Memory Creation / Editing Form */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-polaroid border border-lavender-200/90 mb-12">
        <div className="flex items-center justify-between mb-6">
          <h3 className="font-serif text-2xl font-bold text-deeppurple-950 flex items-center gap-2">
            {editingId ? (
              <>
                <Edit3 className="w-5 h-5 text-hotpink-500" />
                Edit Milestone Memory
              </>
            ) : (
              <>
                <Plus className="w-5 h-5 text-turquoise-500" />
                Add New Milestone Memory
              </>
            )}
          </h3>

          {editingId && (
            <button
              onClick={handleCancelEdit}
              className="text-xs text-lavender-500 hover:text-deeppurple-900 underline"
            >
              Cancel Edit
            </button>
          )}
        </div>

        <form onSubmit={handleSubmitMemory} className="space-y-5">
          {/* Moment Importance Selector (Big vs Ordinary) */}
          <div>
            <label className="block text-xs font-semibold text-deeppurple-900 mb-1.5">
              Moment Scale / Display Style
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setImportance('big')}
                className={`p-3 rounded-2xl border text-left flex items-start space-x-3 transition-all ${
                  importance === 'big'
                    ? 'border-turquoise-400 bg-turquoise-50/50 ring-2 ring-turquoise-400/30'
                    : 'border-lavender-200 bg-lavender-50/30 hover:bg-lavender-50'
                }`}
              >
                <div className={`p-2 rounded-xl text-xs ${importance === 'big' ? 'bg-turquoise-500 text-white' : 'bg-lavender-100 text-deeppurple-700'}`}>
                  ⭐️
                </div>
                <div>
                  <span className="text-xs font-bold text-deeppurple-950 block">Big Moment (Featured)</span>
                  <span className="text-[11px] text-stone-500">
                    Grand expansive card for first dates, anniversaries, proposals, and big trips.
                  </span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setImportance('ordinary')}
                className={`p-3 rounded-2xl border text-left flex items-start space-x-3 transition-all ${
                  importance === 'ordinary'
                    ? 'border-hotpink-400 bg-blush-50/50 ring-2 ring-hotpink-400/30'
                    : 'border-lavender-200 bg-lavender-50/30 hover:bg-lavender-50'
                }`}
              >
                <div className={`p-2 rounded-xl text-xs ${importance === 'ordinary' ? 'bg-hotpink-500 text-white' : 'bg-lavender-100 text-deeppurple-700'}`}>
                  ☕️
                </div>
                <div>
                  <span className="text-xs font-bold text-deeppurple-950 block">Ordinary Moment (Sweet)</span>
                  <span className="text-[11px] text-stone-500">
                    Compact, charming polaroid card for little sweet things, funny laughs, and cozy evenings.
                  </span>
                </div>
              </button>
            </div>
          </div>

          {/* Title & Date */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-deeppurple-900 mb-1">
                Milestone Title *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. First Date at the Rainy Day Cafe"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full p-2.5 text-sm rounded-xl bg-lavender-50/40 border border-lavender-200 focus:outline-none focus:border-turquoise-400 focus:ring-1 focus:ring-turquoise-300 text-deeppurple-950"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-deeppurple-900 mb-1">
                Date Displayed
              </label>
              <input
                type="text"
                placeholder="e.g. April 14, 2024 or Summer 2024"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full p-2.5 text-sm rounded-xl bg-lavender-50/40 border border-lavender-200 focus:outline-none focus:border-turquoise-400 focus:ring-1 focus:ring-turquoise-300 text-deeppurple-950"
              />
            </div>
          </div>

          {/* Location & Mood Emoji */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-deeppurple-900 mb-1">
                Location Tag
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-lavender-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="e.g. Kyoto Riverbank & Botanic Garden"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full pl-9 pr-3 p-2.5 text-sm rounded-xl bg-lavender-50/40 border border-lavender-200 focus:outline-none focus:border-turquoise-400 focus:ring-1 focus:ring-turquoise-300 text-deeppurple-950"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-deeppurple-900 mb-1">
                Mood Emoji
              </label>
              <input
                type="text"
                maxLength={4}
                value={moodEmoji}
                onChange={(e) => setMoodEmoji(e.target.value)}
                placeholder="🌸"
                className="w-full p-2.5 text-center text-lg rounded-xl bg-lavender-50/40 border border-lavender-200 focus:outline-none focus:border-turquoise-400 focus:ring-1 focus:ring-turquoise-300"
              />
            </div>
          </div>

          {/* Tags */}
          <div>
            <label className="block text-xs font-semibold text-deeppurple-900 mb-1">
              Milestone Tags
            </label>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              {tags.map((tag) => (
                <span
                  key={tag}
                  className="text-xs bg-lavender-100 text-deeppurple-800 px-3 py-1 rounded-full border border-lavender-200 flex items-center gap-1.5"
                >
                  #{tag}
                  <button
                    type="button"
                    onClick={() => handleRemoveTag(tag)}
                    className="hover:text-hotpink-600"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Add tag (e.g. Anniversary, Stargazing)..."
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddTag();
                  }
                }}
                className="flex-1 p-2 text-xs rounded-xl bg-lavender-50/40 border border-lavender-200 focus:outline-none focus:border-turquoise-400"
              />
              <button
                type="button"
                onClick={handleAddTag}
                className="px-4 py-2 rounded-xl bg-lavender-100 hover:bg-turquoise-50 hover:text-turquoise-800 text-deeppurple-800 text-xs font-medium transition-colors"
              >
                Add Tag
              </button>
            </div>
          </div>

          {/* Personal Note / Love Letter */}
          <div>
            <label className="block text-xs font-semibold text-deeppurple-900 mb-1">
              Personal Love Note / Story *
            </label>
            <textarea
              required
              rows={4}
              placeholder="Write the heartfelt story of this milestone..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full p-3 text-sm rounded-xl bg-lavender-50/40 border border-lavender-200 focus:outline-none focus:border-turquoise-400 focus:ring-1 focus:ring-turquoise-300 font-sans leading-relaxed text-deeppurple-950"
            />
          </div>

          {/* Multi-Photo & Video Album Inputs & Previews */}
          <div className="pt-2">
            <div className="flex items-center justify-between mb-2">
              <label className="block text-xs font-semibold text-deeppurple-900">
                Milestone Photos & Videos (Upload or Paste URLs)
              </label>
              <span className="text-[11px] text-turquoise-600 font-medium">
                Supports Images & Video Clips (MP4, WebM, MOV)
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
              <label className="flex flex-col items-center justify-center p-4 border-2 border-dashed border-lavender-300 hover:border-turquoise-400 rounded-2xl bg-lavender-50/30 cursor-pointer transition-colors group">
                <div className="flex items-center space-x-1.5 mb-1 text-turquoise-500 group-hover:scale-110 transition-transform">
                  <ImageIcon className="w-5 h-5" />
                  <span className="text-xs text-lavender-400">/</span>
                  <Video className="w-5 h-5" />
                </div>
                <span className="text-xs font-semibold text-deeppurple-900">
                  Upload Photos & Videos from Device
                </span>
                <span className="text-[10px] text-lavender-500">Multiple photos and video clips supported</span>
                <input
                  type="file"
                  multiple
                  accept="image/*,video/*,video/mp4,video/webm,video/quicktime"
                  onChange={handleMediaUpload}
                  className="hidden"
                />
              </label>

              <div className="flex flex-col justify-center space-y-2">
                <div className="flex gap-2">
                  <input
                    type="url"
                    placeholder="Or paste photo or video URL (.mp4, .webm, img)..."
                    value={urlInput}
                    onChange={(e) => setUrlInput(e.target.value)}
                    className="flex-1 p-2 text-xs rounded-xl bg-lavender-50/40 border border-lavender-200 focus:outline-none focus:border-turquoise-400"
                  />
                  <button
                    type="button"
                    onClick={handleAddPhotoUrl}
                    className="px-3 py-2 rounded-xl bg-lavender-100 hover:bg-turquoise-50 hover:text-turquoise-800 text-deeppurple-800 text-xs font-medium transition-colors"
                  >
                    Add
                  </button>
                </div>
                <p className="text-[10px] text-lavender-400">
                  Photos, gifs, and short video clips all persist safely in IndexedDB.
                </p>
              </div>
            </div>

            {/* Media Previews (Photos & Videos) */}
            {photos.length > 0 && (
              <div className="flex items-center gap-3 overflow-x-auto pb-2 scrollbar-none">
                {photos.map((url, idx) => {
                  const isVid = isVideoUrl(url);
                  return (
                    <div
                      key={idx}
                      className="relative flex-shrink-0 w-24 h-24 rounded-xl overflow-hidden border border-lavender-200 group shadow-xs bg-black"
                    >
                      {isVid ? (
                        <div className="w-full h-full relative flex items-center justify-center bg-black">
                          <video src={url} className="w-full h-full object-cover" muted />
                          <span className="absolute top-1 left-1 bg-deeppurple-950/80 text-turquoise-300 text-[8px] px-1 py-0.5 rounded font-mono flex items-center gap-0.5 border border-turquoise-400/30">
                            <Video className="w-2.5 h-2.5" /> Video
                          </span>
                        </div>
                      ) : (
                        <img src={url} alt="Preview" className="w-full h-full object-cover" />
                      )}

                      <button
                        type="button"
                        onClick={() => handleRemovePhoto(idx)}
                        className="absolute top-1 right-1 p-1 rounded-full bg-deeppurple-950/70 text-white hover:bg-hotpink-600 transition-colors z-10"
                        title="Remove item"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>

                      {idx === 0 && (
                        <span className="absolute bottom-1 left-1 bg-deeppurple-950/70 text-turquoise-300 text-[9px] px-1.5 py-0.5 rounded font-mono z-10">
                          Cover
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Submit Button */}
          <div className="pt-4 flex items-center justify-end space-x-3">
            {editingId && (
              <button
                type="button"
                onClick={handleCancelEdit}
                className="px-5 py-2.5 rounded-full border border-lavender-200 text-deeppurple-700 hover:bg-lavender-50 text-xs font-semibold transition-all"
              >
                Cancel
              </button>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="px-7 py-3 rounded-full bg-gradient-to-r from-turquoise-500 via-sky-500 to-hotpink-500 text-white font-semibold text-xs sm:text-sm shadow-md hover:shadow-lg transition-all flex items-center space-x-2 hover:brightness-105"
            >
              <Heart className="w-4 h-4 fill-white" />
              <span>{editingId ? 'Update in Database' : 'Save Milestone to Database'}</span>
            </button>
          </div>

          {formSuccess && (
            <div className="p-3 bg-turquoise-50 border border-turquoise-200 text-turquoise-900 text-xs rounded-xl flex items-center space-x-2 animate-fade-in">
              <Check className="w-4 h-4 text-turquoise-600" />
              <span>Milestone successfully saved to persistent database!</span>
            </div>
          )}
        </form>
      </div>

      {/* Existing Curated Memories Management List */}
      <div>
        <h3 className="font-serif text-2xl font-bold text-deeppurple-950 mb-4">
          All Curated Milestones ({memories.length})
        </h3>
        <div className="space-y-4">
          {memories.map((mem) => (
            <div
              key={mem.id}
              className="bg-white rounded-2xl p-4 border border-lavender-200 flex items-center justify-between gap-4 shadow-xs hover:shadow-sm transition-all"
            >
              <div className="flex items-center space-x-4 min-w-0">
                <div className="w-14 h-14 rounded-xl overflow-hidden bg-deeppurple-950/5 flex-shrink-0">
                  <img
                    src={mem.photos[0] || 'https://images.unsplash.com/photo-1518895949257-7621c3c786d7?q=80&w=200&auto=format&fit=crop'}
                    alt={mem.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h4 className="font-serif font-semibold text-deeppurple-950 text-base truncate">
                      {mem.title}
                    </h4>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${
                      mem.importance === 'ordinary'
                        ? 'bg-lavender-100 text-deeppurple-700'
                        : 'bg-turquoise-100 text-turquoise-800'
                    }`}>
                      {mem.importance === 'ordinary' ? '☕️ Ordinary' : '⭐️ Big'}
                    </span>
                  </div>
                  <p className="text-xs text-lavender-500 flex items-center gap-2">
                    <span>{mem.date}</span>
                    <span>•</span>
                    <span>{mem.photos.length} media items</span>
                  </p>
                </div>
              </div>

              <div className="flex items-center space-x-2 flex-shrink-0">
                <button
                  onClick={() => handleStartEdit(mem)}
                  title="Edit Memory"
                  className="p-2 rounded-lg bg-lavender-50 hover:bg-turquoise-50 hover:text-turquoise-700 text-deeppurple-700 transition-colors"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => {
                    if (confirm(`Delete "${mem.title}" from database?`)) {
                      deleteMemory(mem.id);
                    }
                  }}
                  title="Delete Memory"
                  className="p-2 rounded-lg bg-lavender-50 hover:bg-blush-50 hover:text-hotpink-600 text-lavender-400 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Trash & Soft Delete Recovery Center */}
      <div className="mt-12 pt-8 border-t border-lavender-200">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-serif text-2xl font-bold text-deeppurple-950 flex items-center gap-2">
              <span>Trash & Recovery Center</span>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-lavender-100 text-deeppurple-800 font-sans font-semibold">
                {deletedMemories.length + deletedSnaps.length} in trash
              </span>
            </h3>
            <p className="text-xs text-lavender-500 mt-1">
              Soft-deleted moments and snaps stay protected here. Restore them anytime or permanently erase them.
            </p>
          </div>
        </div>

        {deletedMemories.length > 0 || deletedSnaps.length > 0 ? (
          <div className="space-y-4">
            {/* Deleted Memories */}
            {deletedMemories.map((mem) => (
              <div
                key={mem.id}
                className="bg-white/70 rounded-2xl p-4 border border-lavender-200/80 flex items-center justify-between gap-4 shadow-xs"
              >
                <div className="flex items-center space-x-4 min-w-0">
                  <div className="w-12 h-12 rounded-xl overflow-hidden bg-black flex-shrink-0 opacity-70">
                    <img src={mem.photos[0]} alt={mem.title} className="w-full h-full object-cover" />
                  </div>
                  <div className="min-w-0">
                    <h4 className="font-serif font-semibold text-stone-700 text-sm truncate line-through">
                      {mem.title}
                    </h4>
                    <p className="text-[11px] text-stone-400">
                      Milestone • Moved to trash {mem.deletedAt ? new Date(mem.deletedAt).toLocaleDateString() : ''}
                    </p>
                  </div>
                </div>

                <div className="flex items-center space-x-2 flex-shrink-0">
                  <button
                    onClick={() => restoreMemory(mem.id)}
                    className="px-3 py-1.5 rounded-xl bg-turquoise-50 hover:bg-turquoise-100 text-turquoise-800 text-xs font-semibold flex items-center space-x-1 transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Restore</span>
                  </button>
                  <button
                    onClick={() => {
                      if (confirm(`Permanently erase "${mem.title}" forever? This cannot be undone.`)) {
                        deleteMemory(mem.id, true);
                      }
                    }}
                    className="p-1.5 text-stone-400 hover:text-hotpink-600 rounded-lg transition-colors"
                    title="Permanently Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}

            {/* Deleted Snaps */}
            {deletedSnaps.map((snap) => (
              <div
                key={snap.id}
                className="bg-white/70 rounded-2xl p-4 border border-lavender-200/80 flex items-center justify-between gap-4 shadow-xs"
              >
                <div className="flex items-center space-x-4 min-w-0">
                  <div className="w-12 h-12 rounded-xl overflow-hidden bg-black flex-shrink-0 opacity-70">
                    <img src={snap.imageData} alt={snap.caption} className="w-full h-full object-cover" />
                  </div>
                  <div className="min-w-0">
                    <h4 className="font-handwriting font-semibold text-stone-700 text-base truncate line-through">
                      "{snap.caption}"
                    </h4>
                    <p className="text-[11px] text-stone-400">
                      Camera Snap • Moved to trash {snap.deletedAt ? new Date(snap.deletedAt).toLocaleDateString() : ''}
                    </p>
                  </div>
                </div>

                <div className="flex items-center space-x-2 flex-shrink-0">
                  <button
                    onClick={() => restoreSnap(snap.id)}
                    className="px-3 py-1.5 rounded-xl bg-turquoise-50 hover:bg-turquoise-100 text-turquoise-800 text-xs font-semibold flex items-center space-x-1 transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Restore</span>
                  </button>
                  <button
                    onClick={() => {
                      if (confirm('Permanently erase this snap photo forever? This cannot be undone.')) {
                        deleteSnap(snap.id, true);
                      }
                    }}
                    className="p-1.5 text-stone-400 hover:text-hotpink-600 rounded-lg transition-colors"
                    title="Permanently Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-6 bg-lavender-50/50 rounded-2xl border border-lavender-100 text-center text-xs text-lavender-500">
            Trash is currently empty. All precious memories and snaps are active and safe! ✨
          </div>
        )}
      </div>
    </div>
  );
};
