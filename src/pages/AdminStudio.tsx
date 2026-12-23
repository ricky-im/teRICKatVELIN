import React, { useState, useEffect } from 'react';
import {
  Lock,
  Unlock,
  Plus,
  Image as ImageIcon,
  Trash2,
  MapPin,
  Check,
  Settings,
  Edit3,
  X,
  Film,
  RotateCcw,
  Calendar,
} from 'lucide-react';
import { useKeepsake } from '../context/KeepsakeContext';
import { processMediaUpload, isVideoUrl } from '../utils/mediaHelper';
import { Memory } from '../types';

const toInputDateValue = (rawDate: string): string => {
  if (!rawDate) return '';
  if (/^\d{4}-\d{2}-\d{2}$/.test(rawDate)) return rawDate;
  const parsed = new Date(rawDate);
  if (isNaN(parsed.getTime())) return '';
  const year = parsed.getFullYear();
  const month = String(parsed.getMonth() + 1).padStart(2, '0');
  const day = String(parsed.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const formatDisplayDate = (isoOrDisplay: string): string => {
  if (!isoOrDisplay) return '';
  const match = isoOrDisplay.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  const parsed = match
    ? new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
    : new Date(isoOrDisplay);
  if (isNaN(parsed.getTime())) return isoOrDisplay;
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

const HARD_DELETE_PIN = '210526';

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
  } = useKeepsake();

  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState(false);

  const [showSettings, setShowSettings] = useState(false);
  const [oldPin, setOldPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [pinChangeMsg, setPinChangeMsg] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [location, setLocation] = useState('');
  const [tagInput, setTagInput] = useState('');
  const [tags, setTags] = useState<string[]>(['Spontaneous', 'First Date', 'Quiet Hour']);
  const [description, setDescription] = useState('');
  const [moodEmoji, setMoodEmoji] = useState('🥀');
  const [importance, setImportance] = useState<'big' | 'ordinary'>('big');
  const [photos, setPhotos] = useState<string[]>([]);
  const [urlInput, setUrlInput] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formSuccess, setFormSuccess] = useState(false);

  // Password-protected permanent delete modal state
  const [hardDeleteTarget, setHardDeleteTarget] = useState<{
    type: 'memory' | 'snap';
    id: string;
    label: string;
  } | null>(null);
  const [hardDeletePin, setHardDeletePin] = useState('');
  const [hardDeleteError, setHardDeleteError] = useState('');

  useEffect(() => {
    if (!hardDeleteTarget) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setHardDeleteTarget(null);
        setHardDeletePin('');
        setHardDeleteError('');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [hardDeleteTarget]);

  const openHardDeleteModal = (type: 'memory' | 'snap', id: string, label: string) => {
    setHardDeleteTarget({ type, id, label });
    setHardDeletePin('');
    setHardDeleteError('');
  };

  const closeHardDeleteModal = () => {
    setHardDeleteTarget(null);
    setHardDeletePin('');
    setHardDeleteError('');
  };

  const handleConfirmHardDelete = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hardDeleteTarget) return;

    if (hardDeletePin.trim() !== HARD_DELETE_PIN) {
      setHardDeleteError('Incorrect password. Permanent deletion cancelled.');
      setHardDeletePin('');
      return;
    }

    if (hardDeleteTarget.type === 'memory') {
      await deleteMemory(hardDeleteTarget.id, true);
    } else {
      await deleteSnap(hardDeleteTarget.id, true);
    }
    closeHardDeleteModal();
  };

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

  const handleAddTag = () => {
    const trimmed = tagInput.trim().replace(/^#/, '');
    if (trimmed && !tags.includes(trimmed)) {
      setTags([...tags, trimmed]);
      setTagInput('');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter((t) => t !== tagToRemove));
  };

  const handleAddPhotoUrl = () => {
    if (urlInput.trim()) {
      setPhotos([...photos, urlInput.trim()]);
      setUrlInput('');
    }
  };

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
      setPhotos((prev) => [...prev, ...newMediaUrls]);
    } catch (err: unknown) {
      console.error('Failed to process uploaded media', err);
      const msg =
        err instanceof Error ? err.message : 'Could not upload one or more files.';
      alert(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRemovePhoto = (index: number) => {
    setPhotos(photos.filter((_, idx) => idx !== index));
  };

  const handleStartEdit = (mem: Memory) => {
    setEditingId(mem.id);
    setTitle(mem.title);
    setDate(toInputDateValue(mem.date));
    setLocation(mem.location);
    setTags(mem.tags);
    setDescription(mem.description);
    setMoodEmoji(mem.moodEmoji || '🥀');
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
    setTags(['Spontaneous', 'First Date', 'Quiet Hour']);
    setDescription('');
    setMoodEmoji('🥀');
    setImportance('big');
    setPhotos([]);
    setUrlInput('');
  };

  const handleSubmitMemory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) {
      alert('Please provide a title and memory letter.');
      return;
    }

    setIsSubmitting(true);
    try {
      const fallbackPhoto =
        'https://images.unsplash.com/photo-1518895949257-7621c3c786d7?q=80&w=1200&auto=format&fit=crop';
      if (editingId) {
        await updateMemory(editingId, {
          title: title.trim(),
          date: date.trim() ? formatDisplayDate(date.trim()) : 'Undated',
          location: location.trim(),
          tags: tags.length > 0 ? tags : ['Special'],
          description: description.trim(),
          moodEmoji,
          importance,
          photos: photos.length > 0 ? photos : [fallbackPhoto],
        });
        setEditingId(null);
      } else {
        await addMemory({
          title: title.trim(),
          date: date.trim()
            ? formatDisplayDate(date.trim())
            : new Date().toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
              }),
          location: location.trim() || 'A quiet place',
          tags: tags.length > 0 ? tags : ['Special'],
          description: description.trim(),
          moodEmoji,
          importance,
          photos: photos.length > 0 ? photos : [fallbackPhoto],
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

  const handleChangePin = async (e: React.FormEvent) => {
    e.preventDefault();
    const success = await updateAdminPin(oldPin, newPin);
    if (success) {
      setPinChangeMsg({ type: 'success', text: 'Passcode updated.' });
      setOldPin('');
      setNewPin('');
      setTimeout(() => {
        setPinChangeMsg(null);
        setShowSettings(false);
      }, 1500);
    } else {
      setPinChangeMsg({ type: 'error', text: 'Current passcode does not match.' });
    }
  };

  const inputBase =
    'w-full p-3.5 text-base sm:text-sm rounded-xl bg-[#0C0A09]/85 border border-[#C9A97E]/20 focus:outline-none focus:border-[#C9A97E]/55 transition-all text-[#F5EFE6] placeholder:text-[#7D7268] font-light';

  // =========================================================================
  // LOCKED STATE — PRIVATE VAULT PASSCODE SCREEN
  // =========================================================================
  if (!isAdminUnlocked) {
    return (
      <div className="min-h-[calc(100dvh-8rem)] flex items-center justify-center px-5 pt-4 pb-36 text-[#F5EFE6]">
        <div className="luxury-panel rounded-2xl p-7 sm:p-10 max-w-[360px] sm:max-w-sm w-full text-center">
          <div className="w-14 h-14 rounded-full bg-[#1A1614] text-[#DFC5A0] flex items-center justify-center mx-auto mb-5 border border-[#C9A97E]/25">
            <Lock className="w-5 h-5" strokeWidth={1.4} />
          </div>

          <span className="text-[10px] uppercase tracking-[0.28em] text-[#C9A97E] block mb-2">
            Private Access
          </span>
          <h2 className="font-serif text-3xl font-light text-[#F5EFE6] mb-2">
            The Atelier
          </h2>
          <p className="text-[#9E9388] mb-7 font-serif italic text-base leading-relaxed">
            Enter your secret passcode to curate chapters and letters.
          </p>

          <form onSubmit={handleUnlock} className="space-y-4">
            <input
              type="password"
              inputMode="numeric"
              pattern="[0-9]*"
              maxLength={6}
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value.replace(/\D/g, '').slice(0, 6))}
              placeholder="• • • • • •"
              className={`w-full text-center text-2xl tracking-[0.38em] font-mono py-3.5 px-4 rounded-xl bg-[#0C0A09]/90 text-[#F5EFE6] placeholder:text-[#7D7268]/60 border transition-all focus:outline-none ${
                pinError
                  ? 'border-[#B0747D] ring-1 ring-[#B0747D]/40'
                  : 'border-[#C9A97E]/25 focus:border-[#DFC5A0]'
              }`}
              autoFocus
            />

            {pinError && (
              <p className="text-xs text-[#C9969D] leading-relaxed">
                Not quite right. Try the date we first met in 6 digits (DDMMYY).
              </p>
            )}

            <button
              type="submit"
              className="w-full min-h-[48px] py-3.5 rounded-full bg-[#F5EFE6] hover:bg-[#DFC5A0] text-[#0C0A09] font-medium text-[11px] uppercase tracking-[0.2em] transition-colors active:scale-[0.98]"
            >
              Enter Atelier
            </button>
          </form>

          <div className="mt-7 pt-5 border-t border-[#C9A97E]/15">
            <span className="text-[9px] uppercase tracking-[0.26em] text-[#C9A97E] block mb-1.5">
              Clue
            </span>
            <p className="font-serif italic text-base text-[#D8CFC4] leading-relaxed">
              The day we first met — in 6 digits.
            </p>
            <p className="mt-1 text-[10px] uppercase tracking-[0.2em] text-[#7D7268]">
              DDMMYY
            </p>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // UNLOCKED STATE — THE PRIVATE ATELIER
  // =========================================================================
  return (
    <div className="min-h-screen max-w-4xl mx-auto px-4 sm:px-8 pt-6 sm:pt-12 pb-36 text-[#F5EFE6]">
      {/* Atelier Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between pb-7 mb-9 border-b border-[#C9A97E]/15 gap-4">
        <div>
          <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.26em] text-[#A3B5A8] mb-2">
            <Unlock className="w-3 h-3" strokeWidth={1.6} />
            <span>Atelier Unlocked</span>
          </div>
          <h2 className="font-serif text-4xl sm:text-5xl font-light text-[#F5EFE6] tracking-[-0.01em]">
            Memory Atelier
          </h2>
          <p className="font-serif italic text-[#A69A8E] text-base sm:text-lg mt-1">
            Adding new chapter in the memories
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setShowSettings(!showSettings)}
            className="px-4 py-2 rounded-full border border-[#C9A97E]/25 bg-[#141110] hover:bg-[#1E1916] text-[#E8DFD3] text-[10px] uppercase tracking-[0.16em] flex items-center gap-1.5 transition-colors"
          >
            <Settings className="w-3.5 h-3.5 text-[#C9A97E]" strokeWidth={1.5} />
            <span>Settings</span>
          </button>
          <button
            onClick={lockAdmin}
            className="px-4 py-2 rounded-full bg-[#1A1614] hover:bg-[#27221F] text-[#CFC4B6] border border-[#C9A97E]/15 text-[10px] uppercase tracking-[0.16em] flex items-center gap-1.5 transition-colors"
          >
            <Lock className="w-3.5 h-3.5 text-[#9E9388]" strokeWidth={1.5} />
            <span>Lock</span>
          </button>
        </div>
      </div>

      {/* Settings Drawer */}
      {showSettings && (
        <div className="luxury-panel rounded-2xl p-6 mb-9 animate-fade-in">
          <div className="flex items-center justify-between mb-5 pb-3 border-b border-[#C9A97E]/15">
            <h3 className="font-serif text-xl font-normal text-[#F5EFE6] flex items-center gap-2">
              <Settings className="w-4 h-4 text-[#C9A97E]" strokeWidth={1.5} />
              Archive Preferences
            </h3>
            <button
              onClick={() => setShowSettings(false)}
              className="text-[#9E9388] hover:text-[#F5EFE6] transition-colors"
            >
              <X className="w-4 h-4" strokeWidth={1.5} />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
            <form onSubmit={handleChangePin} className="space-y-3">
              <h4 className="text-[10px] uppercase tracking-[0.22em] text-[#C9A97E]">
                Update Passcode
              </h4>
              <input
                type="password"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={6}
                placeholder="Current passcode"
                value={oldPin}
                onChange={(e) => setOldPin(e.target.value)}
                className={inputBase}
              />
              <input
                type="password"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={6}
                placeholder="New 6-digit passcode"
                value={newPin}
                onChange={(e) => setNewPin(e.target.value)}
                className={inputBase}
              />
              <button
                type="submit"
                className="w-full py-2.5 rounded-full bg-[#F5EFE6] hover:bg-[#DFC5A0] text-[#0C0A09] text-[10px] uppercase tracking-[0.18em] font-medium transition-colors"
              >
                Save Passcode
              </button>
              {pinChangeMsg && (
                <p
                  className={`text-xs ${
                    pinChangeMsg.type === 'success' ? 'text-[#A3B5A8]' : 'text-[#C9969D]'
                  }`}
                >
                  {pinChangeMsg.text}
                </p>
              )}
            </form>

            <div className="space-y-3">
              <h4 className="text-[10px] uppercase tracking-[0.22em] text-[#C9A97E]">
                Beginning Date
              </h4>
              <p className="text-xs text-[#9E9388]">
                Used for the &ldquo;Days Together&rdquo; counter in the header and hero.
              </p>
              <input
                type="date"
                value={relationshipStartDate}
                onChange={(e) => setRelationshipStartDate(e.target.value)}
                className={inputBase}
              />
              <p className="text-[11px] text-[#7D7268]">
                Chronicle begins {relationshipStartDate}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* 2. CHAPTER COMPOSER FORM */}
      <div className="luxury-panel rounded-2xl p-6 sm:p-8 mb-14">
        <div className="flex items-center justify-between mb-6 pb-4 border-b border-[#C9A97E]/15">
          <h3 className="font-serif text-2xl sm:text-3xl font-light text-[#F5EFE6] flex items-center gap-2.5">
            {editingId ? (
              <>
                <Edit3 className="w-5 h-5 text-[#DFC5A0]" strokeWidth={1.4} />
                <span>Edit Chapter</span>
              </>
            ) : (
              <>
                <Plus className="w-5 h-5 text-[#DFC5A0]" strokeWidth={1.4} />
                <span>Compose New Chapter</span>
              </>
            )}
          </h3>

          {editingId && (
            <button
              onClick={handleCancelEdit}
              className="text-[10px] uppercase tracking-[0.18em] text-[#C9A97E] hover:text-[#F5EFE6] border-b border-[#C9A97E]/40 pb-0.5"
            >
              Cancel Edit
            </button>
          )}
        </div>

        <form onSubmit={handleSubmitMemory} className="space-y-6">
          {/* Format Selector */}
          <div>
            <label className="block text-[10px] uppercase tracking-[0.22em] text-[#C9A97E] mb-2.5">
              Editorial Format
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setImportance('big')}
                className={`p-4 rounded-xl border text-left transition-all ${
                  importance === 'big'
                    ? 'border-[#DFC5A0]/55 bg-[#C9A97E]/[0.08]'
                    : 'border-[#C9A97E]/15 bg-[#0C0A09]/55 hover:border-[#C9A97E]/30'
                }`}
              >
                <span className="text-xs uppercase tracking-[0.18em] text-[#F5EFE6] block mb-1 font-medium">
                  Special
                </span>
                <span className="text-xs text-[#9E9388] font-light leading-relaxed">
                  Full-width widescreen editorial layout for anniversaries, travels, and defining evenings.
                </span>
              </button>

              <button
                type="button"
                onClick={() => setImportance('ordinary')}
                className={`p-4 rounded-xl border text-left transition-all ${
                  importance === 'ordinary'
                    ? 'border-[#DFC5A0]/55 bg-[#C9A97E]/[0.08]'
                    : 'border-[#C9A97E]/15 bg-[#0C0A09]/55 hover:border-[#C9A97E]/30'
                }`}
              >
                <span className="text-xs uppercase tracking-[0.18em] text-[#F5EFE6] block mb-1 font-medium">
                  Little Joy
                </span>
                <span className="text-xs text-[#9E9388] font-light leading-relaxed">
                  Intimate vertical archival card for slow mornings, late-night walks, and unspoken warmth.
                </span>
              </button>
            </div>
          </div>

          {/* Title & Date */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] uppercase tracking-[0.22em] text-[#C9A97E] mb-2">
                Chapter Title *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Picnic Date noticed by the MC"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className={inputBase}
              />
            </div>

            <div>
              <label className="block text-[10px] uppercase tracking-[0.22em] text-[#C9A97E] mb-2">
                Date
              </label>
              <div className="relative">
                <Calendar
                  className="w-3.5 h-3.5 text-[#9E9388] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  strokeWidth={1.5}
                />
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className={`${inputBase} pl-9 min-h-[48px] sm:min-h-[46px] [color-scheme:dark]`}
                />
              </div>
              <p className="mt-1.5 text-[10px] text-[#7D7268] tracking-wide">
                {date
                  ? `Displayed as ${formatDisplayDate(date)}`
                  : 'Leave blank to use today’s date'}
              </p>
            </div>
          </div>

          {/* Location & Seal */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-[10px] uppercase tracking-[0.22em] text-[#C9A97E] mb-2">
                Location
              </label>
              <div className="relative">
                <MapPin
                  className="w-3.5 h-3.5 text-[#9E9388] absolute left-3.5 top-1/2 -translate-y-1/2"
                  strokeWidth={1.5}
                />
                <input
                  type="text"
                  placeholder="e.g. EF FX Sudirman"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className={`${inputBase} pl-9`}
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] uppercase tracking-[0.22em] text-[#C9A97E] mb-2">
                Mark
              </label>
              <input
                type="text"
                maxLength={4}
                value={moodEmoji}
                onChange={(e) => setMoodEmoji(e.target.value)}
                placeholder="🥀"
                className={`${inputBase} text-center text-base`}
              />
            </div>
          </div>

          {/* Tags */}
          <div>
            <label className="block text-[10px] uppercase tracking-[0.22em] text-[#C9A97E] mb-2">
              Archive Index Tags
            </label>
            <div className="flex flex-wrap items-center gap-2 mb-3">
              {tags.map((tag) => (
                <span
                  key={tag}
                  className="text-[10px] uppercase tracking-[0.14em] bg-[#1A1614] text-[#DFC5A0] px-3 py-1 rounded-full border border-[#C9A97E]/25 flex items-center gap-1.5"
                >
                  {tag}
                  <button
                    type="button"
                    onClick={() => handleRemoveTag(tag)}
                    className="text-[#9E9388] hover:text-[#F5EFE6]"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Add index word (e.g. Bibble Tulip, Night Ride, Fun But Sweet)..."
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddTag();
                  }
                }}
                className={`${inputBase} flex-1 py-2.5 text-xs`}
              />
              <button
                type="button"
                onClick={handleAddTag}
                className="px-4 py-2 rounded-xl bg-[#1A1614] hover:bg-[#27221F] text-[#DFC5A0] border border-[#C9A97E]/25 text-[10px] uppercase tracking-[0.16em] transition-colors"
              >
                Add
              </button>
            </div>
          </div>

          {/* Letter / Narrative */}
          <div>
            <label className="block text-[10px] uppercase tracking-[0.22em] text-[#C9A97E] mb-2">
              Letter / Memory Note *
            </label>
            <textarea
              required
              rows={4}
              placeholder="Write details or special moments, the feeling, nuance, uniqueness, etc."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className={`${inputBase} leading-relaxed`}
            />
          </div>

          {/* Photography & Motion Clips */}
          <div className="pt-1">
            <div className="flex items-center justify-between mb-2.5">
              <label className="block text-[10px] uppercase tracking-[0.22em] text-[#C9A97E]">
                Photography &amp; Motion Film
              </label>
              <span className="text-[10px] text-[#7D7268] tracking-wide">
                JPG, PNG, MP4, WebM, MOV
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
              <label className="flex flex-col items-center justify-center p-5 border border-dashed border-[#C9A97E]/30 hover:border-[#DFC5A0]/60 rounded-xl bg-[#0C0A09]/60 hover:bg-[#141110] cursor-pointer transition-all group">
                <div className="flex items-center gap-2 mb-1.5 text-[#DFC5A0]">
                  <ImageIcon className="w-4 h-4" strokeWidth={1.5} />
                  <span className="text-[#7D7268] text-xs">/</span>
                  <Film className="w-4 h-4" strokeWidth={1.5} />
                </div>
                <span className="text-[11px] uppercase tracking-[0.14em] text-[#E8DFD3]">
                  Select From Device
                </span>
                <span className="text-[10px] text-[#7D7268] mt-1">
                  Multiple stills &amp; film clips
                </span>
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
                    placeholder="Or paste image / film URL..."
                    value={urlInput}
                    onChange={(e) => setUrlInput(e.target.value)}
                    className={`${inputBase} flex-1 py-2.5 text-xs`}
                  />
                  <button
                    type="button"
                    onClick={handleAddPhotoUrl}
                    className="px-4 py-2 rounded-xl bg-[#1A1614] hover:bg-[#27221F] text-[#DFC5A0] border border-[#C9A97E]/25 text-[10px] uppercase tracking-[0.16em] transition-colors"
                  >
                    Add
                  </button>
                </div>
                <p className="text-[10px] text-[#7D7268]">
                  Every frame is saved privately in your archive.
                </p>
              </div>
            </div>

            {photos.length > 0 && (
              <div className="flex items-center gap-3 overflow-x-auto pb-2 scrollbar-none">
                {photos.map((url, idx) => {
                  const isVid = isVideoUrl(url);
                  return (
                    <div
                      key={idx}
                      className="relative flex-shrink-0 w-24 h-24 rounded-lg overflow-hidden border border-[#C9A97E]/25 bg-[#080706]"
                    >
                      {isVid ? (
                        <div className="w-full h-full relative flex items-center justify-center bg-[#080706]">
                          <video src={url} className="w-full h-full object-cover" muted />
                          <span className="absolute top-1 left-1 bg-[#0C0A09]/85 text-[#DFC5A0] text-[8px] uppercase tracking-wider px-1.5 py-0.5 rounded border border-[#C9A97E]/25">
                            Film
                          </span>
                        </div>
                      ) : (
                        <img src={url} alt="Preview" className="w-full h-full object-cover" />
                      )}

                      <button
                        type="button"
                        onClick={() => handleRemovePhoto(idx)}
                        className="absolute top-1 right-1 p-1 rounded-full bg-[#0C0A09]/85 text-[#E8DFD3] hover:bg-[#8B4A52] transition-colors z-10"
                        title="Remove frame"
                      >
                        <Trash2 className="w-3 h-3" strokeWidth={1.5} />
                      </button>

                      {idx === 0 && (
                        <span className="absolute bottom-1 left-1 bg-[#0C0A09]/85 text-[#DFC5A0] border border-[#C9A97E]/25 text-[8px] uppercase tracking-widest px-1.5 py-0.5 rounded z-10">
                          Cover
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Submit Row */}
          <div className="pt-4 flex items-center justify-end gap-3 border-t border-[#C9A97E]/15">
            {editingId && (
              <button
                type="button"
                onClick={handleCancelEdit}
                className="px-5 py-2.5 rounded-full border border-[#C9A97E]/25 text-[#CFC4B6] hover:text-[#F5EFE6] text-[10px] uppercase tracking-[0.16em] transition-colors"
              >
                Cancel
              </button>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="px-7 py-3 rounded-full bg-[#F5EFE6] hover:bg-[#DFC5A0] text-[#0C0A09] font-medium text-[11px] uppercase tracking-[0.18em] transition-colors active:scale-[0.98]"
            >
              {editingId ? 'Update Chapter' : 'Publish to Archive'}
            </button>
          </div>

          {formSuccess && (
            <div className="p-3.5 bg-[#1B2620]/90 border border-[#7E9686]/35 text-[#E8DFD3] text-xs rounded-xl flex items-center gap-2 animate-fade-in">
              <Check className="w-4 h-4 text-[#A3B5A8]" strokeWidth={1.6} />
              <span>Chapter preserved in your archive.</span>
            </div>
          )}
        </form>
      </div>

      {/* 3. CURATED CHAPTERS INDEX */}
      <div>
        <h3 className="font-serif text-2xl sm:text-3xl font-light text-[#F5EFE6] mb-5">
          Curated Chapters{' '}
          <span className="text-[#9E9388] text-xl">({memories.length})</span>
        </h3>
        <div className="space-y-3">
          {memories.map((mem) => (
            <div
              key={mem.id}
              className="luxury-panel luxury-panel-hover rounded-xl p-4 flex items-center justify-between gap-4"
            >
              <div className="flex items-center gap-4 min-w-0">
                <div className="w-14 h-14 rounded-lg overflow-hidden bg-[#080706] border border-[#C9A97E]/20 flex-shrink-0">
                  <img
                    src={
                      mem.photos[0] ||
                      'https://images.unsplash.com/photo-1518895949257-7621c3c786d7?q=80&w=200&auto=format&fit=crop'
                    }
                    alt={mem.title}
                    className="w-full h-full object-cover cinema-photo"
                  />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2.5">
                    <h4 className="font-serif font-normal text-[#F5EFE6] text-lg truncate">
                      {mem.title}
                    </h4>
                    <span className="text-[9px] uppercase tracking-[0.16em] px-2.5 py-0.5 rounded-full bg-[#1A1614] text-[#C9A97E] border border-[#C9A97E]/20 flex-shrink-0">
                      {mem.importance === 'ordinary' ? 'Little Joy' : 'Special'}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#9E9388] flex items-center gap-2 mt-0.5">
                    <span>{mem.date}</span>
                    <span className="text-[#C9A97E]/35">·</span>
                    <span>{mem.photos.length} frames</span>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 flex-shrink-0">
                <button
                  onClick={() => handleStartEdit(mem)}
                  title="Edit Chapter"
                  className="p-2 rounded-full bg-[#141110] hover:bg-[#1E1916] text-[#DFC5A0] border border-[#C9A97E]/20 transition-colors"
                >
                  <Edit3 className="w-3.5 h-3.5" strokeWidth={1.5} />
                </button>
                <button
                  onClick={() => {
                    if (confirm(`Move "${mem.title}" to trash?`)) {
                      deleteMemory(mem.id);
                    }
                  }}
                  title="Move to Trash"
                  className="p-2 rounded-full bg-[#141110] hover:bg-[#3B1B20] text-[#9E9388] hover:text-[#E2BFC4] border border-transparent hover:border-[#B0747D]/30 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 4. SOFT-DELETE RECOVERY */}
      <div className="mt-14 pt-9 border-t border-[#C9A97E]/15">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h3 className="font-serif text-2xl sm:text-3xl font-light text-[#F5EFE6] flex items-center gap-3">
              <span>Archive Recovery</span>
              <span className="text-[10px] uppercase tracking-[0.18em] px-2.5 py-1 rounded-full bg-[#1A1614] text-[#C9A97E] border border-[#C9A97E]/20 font-sans">
                {deletedMemories.length + deletedSnaps.length} held
              </span>
            </h3>
            <p className="text-xs text-[#9E9388] mt-1">
              Removed chapters and polaroids remain held here until restored, or permanently erased with the delete password.
            </p>
          </div>
        </div>

        {deletedMemories.length > 0 || deletedSnaps.length > 0 ? (
          <div className="space-y-3">
            {deletedMemories.map((mem) => (
              <div
                key={mem.id}
                className="luxury-panel rounded-xl p-4 flex items-center justify-between gap-4 opacity-85"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <div className="w-12 h-12 rounded-lg overflow-hidden bg-[#080706] flex-shrink-0 opacity-60 border border-[#C9A97E]/15">
                    <img src={mem.photos[0]} alt={mem.title} className="w-full h-full object-cover" />
                  </div>
                  <div className="min-w-0">
                    <h4 className="font-serif text-[#CFC4B6] text-base truncate line-through">
                      {mem.title}
                    </h4>
                    <p className="text-[11px] text-[#7D7268]">
                      Chapter · Removed {mem.deletedAt ? new Date(mem.deletedAt).toLocaleDateString() : ''}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-shrink-0">
                  <button
                    onClick={() => restoreMemory(mem.id)}
                    className="px-3.5 py-1.5 rounded-full bg-[#1B2620] hover:bg-[#26362D] text-[#A3B5A8] border border-[#7E9686]/30 text-[10px] uppercase tracking-[0.14em] flex items-center gap-1.5 transition-colors"
                  >
                    <RotateCcw className="w-3 h-3" strokeWidth={1.5} />
                    <span>Restore</span>
                  </button>
                  <button
                    onClick={() => openHardDeleteModal('memory', mem.id, mem.title)}
                    className="p-2 text-[#7D7268] hover:text-[#E2BFC4] hover:bg-[#3B1B20]/80 rounded-full transition-colors"
                    title="Erase Permanently (Password Required)"
                    aria-label={`Permanently delete ${mem.title}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                  </button>
                </div>
              </div>
            ))}

            {deletedSnaps.map((snap) => (
              <div
                key={snap.id}
                className="luxury-panel rounded-xl p-4 flex items-center justify-between gap-4 opacity-85"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <div className="w-12 h-12 rounded-lg overflow-hidden bg-[#080706] flex-shrink-0 opacity-60 border border-[#C9A97E]/15">
                    <img
                      src={snap.imageData}
                      alt={snap.caption}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <h4 className="font-serif italic text-[#CFC4B6] text-base truncate line-through">
                      &ldquo;{snap.caption}&rdquo;
                    </h4>
                    <p className="text-[11px] text-[#7D7268]">
                      Polaroid · Removed {snap.deletedAt ? new Date(snap.deletedAt).toLocaleDateString() : ''}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-shrink-0">
                  <button
                    onClick={() => restoreSnap(snap.id)}
                    className="px-3.5 py-1.5 rounded-full bg-[#1B2620] hover:bg-[#26362D] text-[#A3B5A8] border border-[#7E9686]/30 text-[10px] uppercase tracking-[0.14em] flex items-center gap-1.5 transition-colors"
                  >
                    <RotateCcw className="w-3 h-3" strokeWidth={1.5} />
                    <span>Restore</span>
                  </button>
                  <button
                    onClick={() => openHardDeleteModal('snap', snap.id, snap.caption)}
                    className="p-2 text-[#7D7268] hover:text-[#E2BFC4] hover:bg-[#3B1B20]/80 rounded-full transition-colors"
                    title="Erase Permanently (Password Required)"
                    aria-label="Permanently delete polaroid"
                  >
                    <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-7 luxury-panel rounded-xl text-center text-[#9E9388] font-serif italic text-base">
            Recovery vault is clear. Every chapter and print is safely kept.
          </div>
        )}
      </div>

      {/* Password Confirmation Modal for Permanent (Hard) Delete */}
      {hardDeleteTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="hard-delete-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#070605]/85 backdrop-blur-md p-4"
          onClick={closeHardDeleteModal}
        >
          <div
            className="luxury-panel rounded-2xl p-6 sm:p-7 max-w-[360px] w-full text-center animate-fade-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-12 h-12 rounded-full bg-[#3B1B20]/80 text-[#E2BFC4] border border-[#B0747D]/35 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-5 h-5" strokeWidth={1.5} />
            </div>

            <span className="text-[10px] uppercase tracking-[0.26em] text-[#C9969D] block mb-1.5">
              Permanent Action
            </span>
            <h3 id="hard-delete-title" className="font-serif text-2xl font-light text-[#F5EFE6] mb-2">
              Erase Forever?
            </h3>
            <p className="text-xs text-[#A69A8E] leading-relaxed mb-5">
              Enter the delete password to permanently remove{' '}
              <span className="text-[#F5EFE6] italic font-serif text-sm">
                &ldquo;{hardDeleteTarget.label}&rdquo;
              </span>
              . This cannot be undone.
            </p>

            <form onSubmit={handleConfirmHardDelete} className="space-y-3.5">
              <input
                type="password"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={6}
                autoFocus
                value={hardDeletePin}
                onChange={(e) => {
                  setHardDeletePin(e.target.value.replace(/\D/g, '').slice(0, 6));
                  if (hardDeleteError) setHardDeleteError('');
                }}
                placeholder="• • • • • •"
                className={`w-full text-center text-xl tracking-[0.38em] font-mono py-3 px-4 rounded-xl bg-[#0C0A09]/90 text-[#F5EFE6] placeholder:text-[#7D7268]/60 border transition-all focus:outline-none ${
                  hardDeleteError
                    ? 'border-[#B0747D] ring-1 ring-[#B0747D]/40'
                    : 'border-[#C9A97E]/25 focus:border-[#DFC5A0]'
                }`}
              />

              {hardDeleteError && (
                <p className="text-xs text-[#C9969D] leading-relaxed">{hardDeleteError}</p>
              )}

              <div className="flex items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={closeHardDeleteModal}
                  className="flex-1 min-h-[44px] py-2.5 rounded-full border border-[#C9A97E]/25 text-[#CFC4B6] hover:text-[#F5EFE6] hover:bg-[#F5EFE6]/[0.04] text-[10px] uppercase tracking-[0.16em] transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 min-h-[44px] py-2.5 rounded-full bg-[#6E373E] hover:bg-[#8B4A52] text-[#F5EFE6] border border-[#B0747D]/40 text-[10px] uppercase tracking-[0.16em] font-medium transition-colors"
                >
                  Erase Forever
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
