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

  // IF LOCKED: Show PIN Pad Screen (Bioluminescent Night-Garden Theme)
  if (!isAdminUnlocked) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center px-4 pb-28 text-[#f3e8ff]">
        <div className="bg-[#0b112c]/85 backdrop-blur-xl rounded-3xl p-6 sm:p-8 shadow-[0_16px_40px_rgba(2,3,10,0.75),0_0_28px_rgba(107,91,255,0.22)] border border-[#60efff]/25 max-w-sm w-full text-center">
          <div className="w-16 h-16 rounded-full bg-[#341669]/70 text-[#60efff] flex items-center justify-center mx-auto mb-4 border border-[#60efff]/35 shadow-[0_0_18px_rgba(96,239,255,0.25)]">
            <Lock className="w-7 h-7" />
          </div>

          <h2 className="font-serif text-2xl sm:text-3xl font-bold bg-gradient-to-r from-[#d8f6ff] via-[#f3e8ff] to-[#c084fc] bg-clip-text text-transparent mb-1">
            Studio Passcode
          </h2>
          <p className="text-[#bae6fd]/80 mb-6 font-cormorant italic text-base">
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
                className={`w-full text-center text-xl tracking-[0.3em] font-mono py-3 rounded-2xl bg-[#060919]/85 text-[#d8f6ff] placeholder:text-[#818cf8]/50 border transition-all focus:outline-none ${
                  pinError
                    ? 'border-rose-500 ring-2 ring-rose-500/40'
                    : 'border-[#6b5bff]/40 focus:border-[#60efff] focus:ring-1 focus:ring-[#60efff]/60'
                }`}
                autoFocus
              />
            </div>

            {pinError && (
              <p className="text-xs text-rose-400 font-medium">
                Incorrect PIN. Hint: default is 0000
              </p>
            )}

            <button
              type="submit"
              className="w-full py-3 rounded-full bg-gradient-to-r from-[#59c3ff] via-[#6b5bff] to-[#a855f7] text-white font-semibold text-sm shadow-[0_0_20px_rgba(89,195,255,0.35)] hover:shadow-[0_0_28px_rgba(168,85,247,0.55)] transition-all hover:brightness-110 active:scale-95"
            >
              Unlock Studio
            </button>
          </form>

          <div className="mt-6 pt-4 border-t border-[#60efff]/20 text-[#d8b4fe]/80 text-xs">
            <p>Protected so only you can curate your story ✨</p>
            <p className="text-[11px] text-[#818cf8] mt-1">
              Default PIN: <span className="font-mono text-[#60efff]">0000</span>
            </p>
          </div>
        </div>
      </div>
    );
  }

  // IF UNLOCKED: Show Memory Studio Form & Persistent Database Manager
  return (
    <div className="min-h-screen max-w-4xl mx-auto px-4 sm:px-6 pt-6 pb-28 text-[#f3e8ff]">
      {/* Studio Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 mb-8 border-b border-[#60efff]/20 gap-4">
        <div>
          <div className="inline-flex items-center space-x-1.5 text-[#60efff] bg-[#341669]/65 border border-[#60efff]/30 text-xs font-semibold uppercase tracking-wider px-3.5 py-1 rounded-full mb-2 shadow-[0_0_16px_rgba(107,91,255,0.25)]">
            <Unlock className="w-3.5 h-3.5 text-[#5eead4]" />
            <span>Unlocked Studio Mode</span>
          </div>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold bg-gradient-to-r from-[#d8f6ff] via-[#f3e8ff] to-[#c084fc] bg-clip-text text-transparent">
            Memory Studio &amp; Database
          </h2>
          <p className="font-cormorant italic text-[#bae6fd]/80 text-base sm:text-lg">
            Craft new milestone memories, manage photos, and preserve your database.
          </p>
        </div>

        <div className="flex items-center space-x-2.5">
          <button
            onClick={() => setShowSettings(!showSettings)}
            className="px-4 py-2 rounded-full border border-[#60efff]/30 bg-[#0b112c]/85 hover:bg-[#131b3f] text-[#d8f6ff] text-xs font-medium flex items-center space-x-1.5 shadow-[0_0_14px_rgba(96,239,255,0.15)] transition-all"
          >
            <Settings className="w-3.5 h-3.5 text-[#60efff]" />
            <span>Settings</span>
          </button>
          <button
            onClick={lockAdmin}
            className="px-4 py-2 rounded-full bg-[#341669]/80 hover:bg-[#4c1d95] text-white border border-[#a855f7]/40 text-xs font-medium flex items-center space-x-1.5 shadow-sm transition-all"
          >
            <Lock className="w-3.5 h-3.5 text-[#c084fc]" />
            <span>Lock</span>
          </button>
        </div>
      </div>

      {/* 1. PERSISTENT DATABASE STATUS & BACKUP CARD */}
      <div className="bg-gradient-to-br from-[#0b112c]/95 via-[#1e1042]/90 to-[#060919]/95 backdrop-blur-xl rounded-3xl p-6 text-white mb-8 shadow-[0_16px_40px_rgba(2,3,10,0.7),0_0_24px_rgba(107,91,255,0.22)] border border-[#60efff]/25">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#60efff]/20">
          <div className="flex items-center space-x-3">
            <div className="p-3 rounded-2xl bg-[#341669]/70 text-[#60efff] border border-[#60efff]/30 shadow-[0_0_16px_rgba(96,239,255,0.2)]">
              <Database className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="font-serif text-xl font-bold text-[#d8f6ff]">
                  IndexedDB Persistent Engine
                </h3>
                <span className="flex items-center space-x-1 text-[10px] bg-[#064e3b]/80 text-[#5eead4] border border-[#5eead4]/40 px-2 py-0.5 rounded-full font-mono">
                  <ShieldCheck className="w-3 h-3 text-[#5eead4]" />
                  <span>ONLINE</span>
                </span>
              </div>
              <p className="text-xs text-[#d8b4fe]/85 mt-0.5">
                Survives browser restarts with unlimited high-res image capability.
              </p>
            </div>
          </div>

          {/* Quick Refresh DB Stats */}
          <button
            onClick={refreshDbStats}
            title="Refresh database statistics"
            className="self-start sm:self-auto p-2 rounded-xl bg-[#060919]/80 hover:bg-[#341669]/80 text-[#60efff] border border-[#60efff]/25 transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>

        {/* Database Metric Badges */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 py-4 text-center">
          <div className="bg-[#060919]/75 rounded-2xl p-2.5 border border-[#6b5bff]/25">
            <span className="text-xs text-[#d8b4fe]/80 block">Database</span>
            <span className="font-mono text-sm font-semibold text-[#60efff]">romantic_db</span>
          </div>
          <div className="bg-[#060919]/75 rounded-2xl p-2.5 border border-[#6b5bff]/25">
            <span className="text-xs text-[#d8b4fe]/80 block">Milestones</span>
            <span className="font-serif text-lg font-bold text-white">{dbStats?.memoriesCount ?? memories.length}</span>
          </div>
          <div className="bg-[#060919]/75 rounded-2xl p-2.5 border border-[#6b5bff]/25">
            <span className="text-xs text-[#d8b4fe]/80 block">Snaps Saved</span>
            <span className="font-serif text-lg font-bold text-[#c084fc]">{dbStats?.snapsCount ?? 0}</span>
          </div>
          <div className="bg-[#060919]/75 rounded-2xl p-2.5 border border-[#6b5bff]/25">
            <span className="text-xs text-[#d8b4fe]/80 block">Storage Used</span>
            <span className="font-mono text-sm font-semibold text-[#5eead4]">
              {dbStats?.estimatedSizeBytes ? `${Math.round(dbStats.estimatedSizeBytes / 1024)} KB` : 'Active'}
            </span>
          </div>
        </div>

        {/* Database Backup & Restore Buttons */}
        <div className="pt-2 flex flex-wrap items-center gap-3">
          <button
            onClick={handleExportBackup}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#59c3ff] to-[#6b5bff] hover:brightness-110 text-white font-semibold text-xs shadow-[0_0_16px_rgba(89,195,255,0.3)] transition-all flex items-center space-x-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Database (.json)</span>
          </button>

          <button
            onClick={() => backupFileInputRef.current?.click()}
            className="px-4 py-2 rounded-xl bg-[#060919]/85 hover:bg-[#172252] text-[#d8f6ff] font-medium text-xs border border-[#60efff]/30 transition-all flex items-center space-x-1.5"
          >
            <UploadCloud className="w-3.5 h-3.5 text-[#60efff]" />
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
                  ? 'bg-[#064e3b]/80 text-[#5eead4] border border-[#5eead4]/40'
                  : 'bg-rose-950/80 text-rose-300 border border-rose-500/40'
              }`}
            >
              {dbActionMsg.text}
            </span>
          )}
        </div>
      </div>

      {/* Settings Panel (Change PIN & Start Date) */}
      {showSettings && (
        <div className="bg-[#0b112c]/85 backdrop-blur-xl rounded-3xl p-6 shadow-[0_16px_40px_rgba(2,3,10,0.65)] border border-[#60efff]/25 mb-8 animate-fade-in">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#60efff]/15">
            <h3 className="font-serif text-lg font-bold text-[#d8f6ff] flex items-center gap-2">
              <Settings className="w-4 h-4 text-[#60efff]" />
              Keepsake Settings
            </h3>
            <button
              onClick={() => setShowSettings(false)}
              className="text-[#a5b4fc] hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Change PIN Form */}
            <form onSubmit={handleChangePin} className="space-y-3">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[#60efff]">
                Change Studio PIN
              </h4>
              <input
                type="password"
                placeholder="Current PIN"
                value={oldPin}
                onChange={(e) => setOldPin(e.target.value)}
                className="w-full text-xs p-2.5 rounded-xl bg-[#060919]/85 border border-[#6b5bff]/35 text-[#f3e8ff] placeholder:text-[#818cf8]/60 focus:outline-none focus:border-[#60efff]"
              />
              <input
                type="password"
                placeholder="New PIN (e.g. 1314 or 520)"
                value={newPin}
                onChange={(e) => setNewPin(e.target.value)}
                className="w-full text-xs p-2.5 rounded-xl bg-[#060919]/85 border border-[#6b5bff]/35 text-[#f3e8ff] placeholder:text-[#818cf8]/60 focus:outline-none focus:border-[#60efff]"
              />
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#59c3ff] via-[#6b5bff] to-[#a855f7] text-white text-xs font-semibold hover:brightness-110 transition-all shadow-[0_0_16px_rgba(89,195,255,0.3)]"
              >
                Update PIN
              </button>
              {pinChangeMsg && (
                <p className={`text-xs ${pinChangeMsg.type === 'success' ? 'text-[#5eead4]' : 'text-rose-400'}`}>
                  {pinChangeMsg.text}
                </p>
              )}
            </form>

            {/* Relationship Start Date for Counter */}
            <div className="space-y-3">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[#60efff]">
                Relationship Start Date
              </h4>
              <p className="text-xs text-[#d8b4fe]/80">
                Used to compute the &ldquo;Days with You&rdquo; counter in the hero and header.
              </p>
              <input
                type="date"
                value={relationshipStartDate}
                onChange={(e) => setRelationshipStartDate(e.target.value)}
                className="w-full text-xs p-2.5 rounded-xl bg-[#060919]/85 border border-[#6b5bff]/35 focus:outline-none focus:border-[#60efff] text-[#d8f6ff]"
              />
              <p className="text-[11px] text-[#818cf8]">
                Currently tracking since {relationshipStartDate}
              </p>

              <div className="pt-3 border-t border-[#60efff]/15">
                <button
                  type="button"
                  onClick={async () => {
                    if (confirm('Reload all default Bibble moments (both Big and Ordinary)?')) {
                      await resetToDefaults();
                      setDbActionMsg({ type: 'success', text: 'Reset to default Bibble memories!' });
                      setTimeout(() => setDbActionMsg(null), 3000);
                    }
                  }}
                  className="w-full py-2.5 rounded-xl bg-[#131b3f] hover:bg-[#341669] text-[#d8f6ff] border border-[#60efff]/30 text-xs font-semibold transition-all"
                >
                  🌷 Reload Bibble Default Memories
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Memory Creation / Editing Form */}
      <div className="bg-[#0b112c]/85 backdrop-blur-xl rounded-3xl p-6 sm:p-8 shadow-[0_16px_40px_rgba(2,3,10,0.65),0_0_28px_rgba(107,91,255,0.2)] border border-[#60efff]/25 mb-12">
        <div className="flex items-center justify-between mb-6 pb-4 border-b border-[#60efff]/15">
          <h3 className="font-serif text-2xl font-bold text-[#d8f6ff] flex items-center gap-2">
            {editingId ? (
              <>
                <Edit3 className="w-5 h-5 text-[#c084fc]" />
                Edit Milestone Memory
              </>
            ) : (
              <>
                <Plus className="w-5 h-5 text-[#60efff]" />
                Add New Milestone Memory
              </>
            )}
          </h3>

          {editingId && (
            <button
              onClick={handleCancelEdit}
              className="text-xs text-[#60efff] hover:text-white underline font-medium"
            >
              Cancel Edit
            </button>
          )}
        </div>

        <form onSubmit={handleSubmitMemory} className="space-y-5">
          {/* Moment Importance Selector (Big vs Ordinary) */}
          <div>
            <label className="block text-xs font-semibold text-[#d8f6ff] mb-2">
              Moment Scale / Display Style
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setImportance('big')}
                className={`p-3.5 rounded-2xl border text-left flex items-start space-x-3 transition-all ${
                  importance === 'big'
                    ? 'border-[#60efff] bg-gradient-to-br from-[#131b3f] to-[#341669]/80 ring-2 ring-[#60efff]/30 shadow-[0_0_20px_rgba(96,239,255,0.2)]'
                    : 'border-[#6b5bff]/30 bg-[#060919]/65 hover:bg-[#131b3f]/70'
                }`}
              >
                <div className={`p-2 rounded-xl text-xs ${importance === 'big' ? 'bg-gradient-to-br from-[#59c3ff] to-[#6b5bff] text-white shadow-[0_0_12px_rgba(89,195,255,0.5)]' : 'bg-[#131b3f] text-[#a5b4fc]'}`}>
                  ⭐️
                </div>
                <div>
                  <span className="text-xs font-bold text-[#d8f6ff] block">Big Moment (Featured)</span>
                  <span className="text-[11px] text-[#d8b4fe]/75">
                    Grand expansive card for first dates, anniversaries, proposals, and big trips.
                  </span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setImportance('ordinary')}
                className={`p-3.5 rounded-2xl border text-left flex items-start space-x-3 transition-all ${
                  importance === 'ordinary'
                    ? 'border-[#c084fc] bg-gradient-to-br from-[#2e1065]/85 to-[#131b3f] ring-2 ring-[#a855f7]/35 shadow-[0_0_20px_rgba(168,85,247,0.25)]'
                    : 'border-[#6b5bff]/30 bg-[#060919]/65 hover:bg-[#131b3f]/70'
                }`}
              >
                <div className={`p-2 rounded-xl text-xs ${importance === 'ordinary' ? 'bg-gradient-to-br from-[#6b5bff] to-[#a855f7] text-white shadow-[0_0_12px_rgba(168,85,247,0.5)]' : 'bg-[#131b3f] text-[#a5b4fc]'}`}>
                  ☕️
                </div>
                <div>
                  <span className="text-xs font-bold text-[#d8f6ff] block">Ordinary Moment (Sweet)</span>
                  <span className="text-[11px] text-[#d8b4fe]/75">
                    Compact, charming polaroid card for little sweet things, funny laughs, and cozy evenings.
                  </span>
                </div>
              </button>
            </div>
          </div>

          {/* Title & Date */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#d8f6ff] mb-1.5">
                Milestone Title *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. First Date at the Rainy Day Cafe"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full p-2.5 text-sm rounded-xl bg-[#060919]/85 border border-[#6b5bff]/35 focus:outline-none focus:border-[#60efff] focus:ring-1 focus:ring-[#60efff]/60 text-[#f3e8ff] placeholder:text-[#818cf8]/55"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#d8f6ff] mb-1.5">
                Date Displayed
              </label>
              <input
                type="text"
                placeholder="e.g. April 14, 2024 or Summer 2024"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full p-2.5 text-sm rounded-xl bg-[#060919]/85 border border-[#6b5bff]/35 focus:outline-none focus:border-[#60efff] focus:ring-1 focus:ring-[#60efff]/60 text-[#f3e8ff] placeholder:text-[#818cf8]/55"
              />
            </div>
          </div>

          {/* Location & Mood Emoji */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#d8f6ff] mb-1.5">
                Location Tag
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-[#60efff]/75 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="e.g. Kyoto Riverbank & Botanic Garden"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full pl-9 pr-3 p-2.5 text-sm rounded-xl bg-[#060919]/85 border border-[#6b5bff]/35 focus:outline-none focus:border-[#60efff] focus:ring-1 focus:ring-[#60efff]/60 text-[#f3e8ff] placeholder:text-[#818cf8]/55"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#d8f6ff] mb-1.5">
                Mood Emoji
              </label>
              <input
                type="text"
                maxLength={4}
                value={moodEmoji}
                onChange={(e) => setMoodEmoji(e.target.value)}
                placeholder="🌸"
                className="w-full p-2.5 text-center text-lg rounded-xl bg-[#060919]/85 border border-[#6b5bff]/35 focus:outline-none focus:border-[#60efff] focus:ring-1 focus:ring-[#60efff]/60 text-white"
              />
            </div>
          </div>

          {/* Tags */}
          <div>
            <label className="block text-xs font-semibold text-[#d8f6ff] mb-1.5">
              Milestone Tags
            </label>
            <div className="flex flex-wrap items-center gap-2 mb-2.5">
              {tags.map((tag) => (
                <span
                  key={tag}
                  className="text-xs bg-[#341669]/75 text-[#d8f6ff] px-3 py-1 rounded-full border border-[#60efff]/30 flex items-center gap-1.5 shadow-[0_0_10px_rgba(107,91,255,0.2)]"
                >
                  #{tag}
                  <button
                    type="button"
                    onClick={() => handleRemoveTag(tag)}
                    className="text-[#c084fc] hover:text-white font-bold"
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
                className="flex-1 p-2.5 text-xs rounded-xl bg-[#060919]/85 border border-[#6b5bff]/35 text-[#f3e8ff] placeholder:text-[#818cf8]/55 focus:outline-none focus:border-[#60efff]"
              />
              <button
                type="button"
                onClick={handleAddTag}
                className="px-4 py-2 rounded-xl bg-[#131b3f] hover:bg-[#341669] text-[#60efff] hover:text-white border border-[#60efff]/30 text-xs font-semibold transition-all"
              >
                Add Tag
              </button>
            </div>
          </div>

          {/* Personal Note / Love Letter */}
          <div>
            <label className="block text-xs font-semibold text-[#d8f6ff] mb-1.5">
              Personal Love Note / Story *
            </label>
            <textarea
              required
              rows={4}
              placeholder="Write the heartfelt story of this milestone..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full p-3 text-sm rounded-xl bg-[#060919]/85 border border-[#6b5bff]/35 focus:outline-none focus:border-[#60efff] focus:ring-1 focus:ring-[#60efff]/60 font-sans leading-relaxed text-[#f3e8ff] placeholder:text-[#818cf8]/55"
            />
          </div>

          {/* Multi-Photo & Video Album Inputs & Previews */}
          <div className="pt-2">
            <div className="flex items-center justify-between mb-2">
              <label className="block text-xs font-semibold text-[#d8f6ff]">
                Milestone Photos &amp; Videos (Upload or Paste URLs)
              </label>
              <span className="text-[11px] text-[#5eead4] font-medium">
                Supports Images &amp; Video Clips (MP4, WebM, MOV)
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
              <label className="flex flex-col items-center justify-center p-4 border-2 border-dashed border-[#6b5bff]/45 hover:border-[#60efff] rounded-2xl bg-[#060919]/65 hover:bg-[#131b3f]/50 cursor-pointer transition-all group">
                <div className="flex items-center space-x-1.5 mb-1 text-[#60efff] group-hover:scale-110 transition-transform">
                  <ImageIcon className="w-5 h-5" />
                  <span className="text-xs text-[#818cf8]">/</span>
                  <Video className="w-5 h-5 text-[#c084fc]" />
                </div>
                <span className="text-xs font-semibold text-[#d8f6ff]">
                  Upload Photos &amp; Videos from Device
                </span>
                <span className="text-[10px] text-[#d8b4fe]/70 mt-0.5">Multiple photos and video clips supported</span>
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
                    className="flex-1 p-2.5 text-xs rounded-xl bg-[#060919]/85 border border-[#6b5bff]/35 text-[#f3e8ff] placeholder:text-[#818cf8]/55 focus:outline-none focus:border-[#60efff]"
                  />
                  <button
                    type="button"
                    onClick={handleAddPhotoUrl}
                    className="px-3.5 py-2 rounded-xl bg-[#131b3f] hover:bg-[#341669] text-[#60efff] hover:text-white border border-[#60efff]/30 text-xs font-semibold transition-all"
                  >
                    Add
                  </button>
                </div>
                <p className="text-[10px] text-[#d8b4fe]/70">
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
                      className="relative flex-shrink-0 w-24 h-24 rounded-xl overflow-hidden border border-[#60efff]/35 group shadow-md bg-[#02030a]"
                    >
                      {isVid ? (
                        <div className="w-full h-full relative flex items-center justify-center bg-black">
                          <video src={url} className="w-full h-full object-cover" muted />
                          <span className="absolute top-1 left-1 bg-[#060919]/85 text-[#60efff] text-[8px] px-1 py-0.5 rounded font-mono flex items-center gap-0.5 border border-[#60efff]/35">
                            <Video className="w-2.5 h-2.5" /> Video
                          </span>
                        </div>
                      ) : (
                        <img src={url} alt="Preview" className="w-full h-full object-cover" />
                      )}

                      <button
                        type="button"
                        onClick={() => handleRemovePhoto(idx)}
                        className="absolute top-1 right-1 p-1 rounded-full bg-[#060919]/85 text-white hover:bg-rose-600 transition-colors z-10"
                        title="Remove item"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>

                      {idx === 0 && (
                        <span className="absolute bottom-1 left-1 bg-[#060919]/85 text-[#5eead4] border border-[#5eead4]/35 text-[9px] px-1.5 py-0.5 rounded font-mono z-10">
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
                className="px-5 py-2.5 rounded-full border border-[#60efff]/30 bg-[#060919]/80 text-[#d8f6ff] hover:bg-[#131b3f] text-xs font-semibold transition-all"
              >
                Cancel
              </button>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="px-7 py-3 rounded-full bg-gradient-to-r from-[#59c3ff] via-[#6b5bff] to-[#a855f7] text-white font-semibold text-xs sm:text-sm shadow-[0_0_22px_rgba(89,195,255,0.4)] hover:shadow-[0_0_30px_rgba(168,85,247,0.6)] transition-all flex items-center space-x-2 hover:brightness-110 active:scale-95"
            >
              <Heart className="w-4 h-4 fill-white" />
              <span>{editingId ? 'Update in Database' : 'Save Milestone to Database'}</span>
            </button>
          </div>

          {formSuccess && (
            <div className="p-3.5 bg-[#064e3b]/80 border border-[#5eead4]/40 text-[#d8f6ff] text-xs rounded-xl flex items-center space-x-2 animate-fade-in">
              <Check className="w-4 h-4 text-[#5eead4]" />
              <span>Milestone successfully saved to persistent database!</span>
            </div>
          )}
        </form>
      </div>

      {/* Existing Curated Memories Management List */}
      <div>
        <h3 className="font-serif text-2xl font-bold text-[#d8f6ff] mb-4">
          All Curated Milestones ({memories.length})
        </h3>
        <div className="space-y-3.5">
          {memories.map((mem) => (
            <div
              key={mem.id}
              className="bg-[#0b112c]/80 backdrop-blur-xl rounded-2xl p-4 border border-[#60efff]/20 hover:border-[#60efff]/45 flex items-center justify-between gap-4 shadow-[0_8px_24px_rgba(2,3,10,0.5)] transition-all"
            >
              <div className="flex items-center space-x-4 min-w-0">
                <div className="w-14 h-14 rounded-xl overflow-hidden bg-[#02030a] border border-[#60efff]/25 flex-shrink-0">
                  <img
                    src={mem.photos[0] || 'https://images.unsplash.com/photo-1518895949257-7621c3c786d7?q=80&w=200&auto=format&fit=crop'}
                    alt={mem.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h4 className="font-serif font-semibold text-[#f3e8ff] text-base truncate">
                      {mem.title}
                    </h4>
                    <span className={`text-[10px] px-2.5 py-0.5 rounded-full font-semibold border ${
                      mem.importance === 'ordinary'
                        ? 'bg-[#341669]/75 text-[#d8b4fe] border-[#a855f7]/35'
                        : 'bg-[#131b3f] text-[#60efff] border-[#60efff]/35'
                    }`}>
                      {mem.importance === 'ordinary' ? '☕️ Ordinary' : '⭐️ Big'}
                    </span>
                  </div>
                  <p className="text-xs text-[#a5b4fc] flex items-center gap-2 mt-0.5">
                    <span>{mem.date}</span>
                    <span className="text-[#6b5bff]">•</span>
                    <span>{mem.photos.length} media items</span>
                  </p>
                </div>
              </div>

              <div className="flex items-center space-x-2 flex-shrink-0">
                <button
                  onClick={() => handleStartEdit(mem)}
                  title="Edit Memory"
                  className="p-2 rounded-xl bg-[#131b3f] hover:bg-[#341669] text-[#60efff] hover:text-white border border-[#60efff]/25 transition-all"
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
                  className="p-2 rounded-xl bg-[#131b3f]/70 hover:bg-rose-950/80 text-[#a5b4fc] hover:text-rose-400 border border-transparent hover:border-rose-500/35 transition-all"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Trash & Soft Delete Recovery Center */}
      <div className="mt-12 pt-8 border-t border-[#60efff]/20">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-serif text-2xl font-bold text-[#d8f6ff] flex items-center gap-2.5">
              <span>Trash &amp; Recovery Center</span>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#341669]/80 text-[#60efff] border border-[#60efff]/30 font-sans font-semibold">
                {deletedMemories.length + deletedSnaps.length} in trash
              </span>
            </h3>
            <p className="text-xs text-[#d8b4fe]/75 mt-1">
              Soft-deleted moments and snaps stay protected here. Restore them anytime or permanently erase them.
            </p>
          </div>
        </div>

        {deletedMemories.length > 0 || deletedSnaps.length > 0 ? (
          <div className="space-y-3.5">
            {/* Deleted Memories */}
            {deletedMemories.map((mem) => (
              <div
                key={mem.id}
                className="bg-[#0b112c]/65 backdrop-blur-xl rounded-2xl p-4 border border-[#6b5bff]/25 flex items-center justify-between gap-4"
              >
                <div className="flex items-center space-x-4 min-w-0">
                  <div className="w-12 h-12 rounded-xl overflow-hidden bg-black flex-shrink-0 opacity-70 border border-[#60efff]/20">
                    <img src={mem.photos[0]} alt={mem.title} className="w-full h-full object-cover" />
                  </div>
                  <div className="min-w-0">
                    <h4 className="font-serif font-semibold text-[#d8b4fe]/75 text-sm truncate line-through">
                      {mem.title}
                    </h4>
                    <p className="text-[11px] text-[#818cf8]">
                      Milestone • Moved to trash {mem.deletedAt ? new Date(mem.deletedAt).toLocaleDateString() : ''}
                    </p>
                  </div>
                </div>

                <div className="flex items-center space-x-2 flex-shrink-0">
                  <button
                    onClick={() => restoreMemory(mem.id)}
                    className="px-3 py-1.5 rounded-xl bg-[#064e3b]/80 hover:bg-[#064e3b] text-[#5eead4] border border-[#5eead4]/35 text-xs font-semibold flex items-center space-x-1 transition-all"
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
                    className="p-1.5 text-[#818cf8] hover:text-rose-400 rounded-lg transition-colors"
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
                className="bg-[#0b112c]/65 backdrop-blur-xl rounded-2xl p-4 border border-[#6b5bff]/25 flex items-center justify-between gap-4"
              >
                <div className="flex items-center space-x-4 min-w-0">
                  <div className="w-12 h-12 rounded-xl overflow-hidden bg-black flex-shrink-0 opacity-70 border border-[#60efff]/20">
                    <img src={snap.imageData} alt={snap.caption} className="w-full h-full object-cover" />
                  </div>
                  <div className="min-w-0">
                    <h4 className="font-handwriting font-semibold text-[#d8b4fe]/75 text-base truncate line-through">
                      &ldquo;{snap.caption}&rdquo;
                    </h4>
                    <p className="text-[11px] text-[#818cf8]">
                      Camera Snap • Moved to trash {snap.deletedAt ? new Date(snap.deletedAt).toLocaleDateString() : ''}
                    </p>
                  </div>
                </div>

                <div className="flex items-center space-x-2 flex-shrink-0">
                  <button
                    onClick={() => restoreSnap(snap.id)}
                    className="px-3 py-1.5 rounded-xl bg-[#064e3b]/80 hover:bg-[#064e3b] text-[#5eead4] border border-[#5eead4]/35 text-xs font-semibold flex items-center space-x-1 transition-all"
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
                    className="p-1.5 text-[#818cf8] hover:text-rose-400 rounded-lg transition-colors"
                    title="Permanently Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-6 bg-[#0b112c]/70 rounded-2xl border border-[#60efff]/20 text-center text-xs text-[#a5b4fc]">
            Trash is currently empty. All precious memories and snaps are active and safe! ✨
          </div>
        )}
      </div>
    </div>
  );
};
