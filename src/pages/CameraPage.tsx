import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Camera, RefreshCw, Upload, Sparkles, Heart, Check, ArrowRight, AlertCircle, Sliders, Smile } from 'lucide-react';
import confetti from 'canvas-confetti';
import { useKeepsake } from '../context/KeepsakeContext';
import { compressImage, captureVideoFrame } from '../utils/imageCompressor';
import { playShutterSound, playChimeSound } from '../utils/sound';

type FilterType = 'normal' | 'warm' | 'rose' | 'vintage' | 'bw';
type FrameStyle = 'polaroid' | 'classic' | 'blush' | 'film';

const MOOD_EMOJIS = ['💖', '🥰', '🌸', '✨', '🥂', '💌', '🍦', '🥺', '🌻', '☕️'];

export const CameraPage: React.FC = () => {
  const { addSnap, setActiveTab } = useKeepsake();

  // Camera stream states
  const videoRef = useRef<HTMLVideoElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [stream, setStream] = useState<MediaStream | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user');
  const [isFlashActive, setIsFlashActive] = useState<boolean>(false);

  // Photo captured state
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [selectedFilter, setSelectedFilter] = useState<FilterType>('rose');
  const [selectedFrame, setSelectedFrame] = useState<FrameStyle>('polaroid');
  const [caption, setCaption] = useState<string>('');
  const [selectedEmoji, setSelectedEmoji] = useState<string>('💖');
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false);

  // Current formatted timestamp
  const nowFormatted = new Date().toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });

  // Start webcam stream
  const startCamera = useCallback(async () => {
    setCameraError(null);

    // Stop existing stream if running
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
    }

    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Camera is not supported on this device/browser');
      }

      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: facingMode },
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false,
      });

      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err: unknown) {
      console.warn('Camera access blocked or unavailable:', err);
      const message = err instanceof Error ? err.message : 'Camera permission was denied or is unavailable.';
      setCameraError(message);
    }
  }, [facingMode]);

  // Handle stream initialization & teardown
  useEffect(() => {
    if (!capturedImage) {
      startCamera();
    }

    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [startCamera, capturedImage]);

  // Flip camera between front and back
  const handleToggleCamera = () => {
    setFacingMode(prev => (prev === 'user' ? 'environment' : 'user'));
  };

  // Trigger shutter click
  const handleSnap = () => {
    if (!videoRef.current) return;

    playShutterSound();
    setIsFlashActive(true);

    setTimeout(() => {
      setIsFlashActive(false);
    }, 280);

    const frameData = captureVideoFrame(videoRef.current, selectedFilter);
    if (frameData) {
      setCapturedImage(frameData);
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
        setStream(null);
      }
    }
  };

  // Retake photo
  const handleRetake = () => {
    setCapturedImage(null);
    setSaveSuccess(false);
    setCaption('');
  };

  // Fallback: upload from gallery
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setIsSaving(true);
      const compressed = await compressImage(file, 1080, 1080, 0.85);
      setCapturedImage(compressed);
      setCameraError(null);
    } catch (err) {
      console.error('Failed to process uploaded file', err);
      alert('Could not process this image. Please try another one.');
    } finally {
      setIsSaving(false);
    }
  };

  // Save the captured snap to persistent IndexedDB
  const handleSaveSnap = async () => {
    if (!capturedImage) return;

    try {
      setIsSaving(true);

      const success = await addSnap({
        imageData: capturedImage,
        caption: caption.trim() || 'A sweet moment saved forever in our heart.',
        timestamp: nowFormatted,
        moodEmoji: selectedEmoji,
        filter: selectedFilter,
        frameStyle: selectedFrame,
      });

      if (success) {
        playChimeSound();
        setSaveSuccess(true);

        // Confetti celebration using new palette
        try {
          confetti({
            particleCount: 75,
            spread: 75,
            origin: { y: 0.6 },
            colors: ['#2DD4BF', '#F43F5E', '#A855F7', '#38BDF8', '#FFFFFF'],
          });
        } catch {
          // ignore
        }
      }
    } catch (err) {
      console.error('Failed to save snap:', err);
      alert('Failed to save snap to database.');
    } finally {
      setIsSaving(false);
    }
  };

  const getFilterClass = (filter: FilterType) => {
    switch (filter) {
      case 'warm':
        return 'sepia-[0.25] contrast-[1.05] saturate-[1.2]';
      case 'rose':
        return 'contrast-[1.05] saturate-[1.25] hue-rotate-[-10deg]';
      case 'vintage':
        return 'sepia-[0.5] contrast-[1.1] brightness-[0.95]';
      case 'bw':
        return 'grayscale contrast-[1.2]';
      default:
        return '';
    }
  };

  return (
    <div className="min-h-screen max-w-4xl mx-auto px-4 sm:px-6 pt-4 pb-28">
      {/* Page Header */}
      <div className="text-center mb-6">
        <div className="inline-flex items-center space-x-1.5 text-hotpink-500 bg-hotpink-50 border border-hotpink-100 text-xs font-semibold uppercase tracking-wider px-3 py-1 rounded-full mb-1.5 shadow-xs">
          <Sparkles className="w-3.5 h-3.5 text-turquoise-500" />
          <span>Keepsake Photo Booth</span>
        </div>
        <h2 className="font-serif text-3xl sm:text-4xl font-bold text-deeppurple-950">
          Live Moments Camera
        </h2>
        <p className="font-cormorant italic text-stone-600 text-base sm:text-lg">
          Capture what we are feeling right now, stamp it with love, and keep it forever.
        </p>
      </div>

      {/* Main Viewfinder / Review Card */}
      <div className="bg-white rounded-3xl p-4 sm:p-7 shadow-polaroid border border-lavender-200/90 max-w-xl mx-auto flex flex-col items-center">
        {/* Shutter flash overlay effect */}
        {isFlashActive && (
          <div className="fixed inset-0 bg-white z-50 pointer-events-none animate-shutter" />
        )}

        {/* 1. Live Viewfinder OR Freeze Frame */}
        <div className="relative w-full aspect-[4/3] sm:aspect-square bg-deeppurple-950 rounded-2xl overflow-hidden shadow-inner flex items-center justify-center group">
          {capturedImage ? (
            /* Freeze Frame Review */
            <div className="relative w-full h-full flex items-center justify-center bg-deeppurple-950">
              <img
                src={capturedImage}
                alt="Captured Snap"
                className={`w-full h-full object-cover transition-all ${getFilterClass(selectedFilter)}`}
              />

              {/* Vintage Date Stamp */}
              <div className="absolute bottom-3 right-3 text-turquoise-300 font-mono text-xs sm:text-sm tracking-widest drop-shadow-[0_1px_3px_rgba(0,0,0,0.8)] opacity-95 select-none">
                '26 11 15
              </div>

              {/* Stamp overlay */}
              <div className="absolute bottom-3 left-3 bg-white/90 backdrop-blur-xs px-2.5 py-1 rounded-full text-xs font-medium text-deeppurple-900 shadow flex items-center gap-1.5">
                <span>{selectedEmoji}</span>
                <span className="font-handwriting text-sm text-deeppurple-950">Our Keepsake</span>
              </div>
            </div>
          ) : cameraError ? (
            /* Camera Permission Error / Fallback State */
            <div className="p-6 text-center text-lavender-200 max-w-sm flex flex-col items-center">
              <div className="w-14 h-14 rounded-full bg-hotpink-500/10 text-hotpink-400 flex items-center justify-center mb-3">
                <AlertCircle className="w-8 h-8" />
              </div>
              <h4 className="text-white font-medium text-base mb-1">
                Camera Access Needed
              </h4>
              <p className="text-xs text-lavender-300 mb-5 leading-relaxed">
                Allow camera permissions in your browser or simply upload a photo directly from your device gallery.
              </p>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="px-5 py-2.5 rounded-full bg-gradient-to-r from-turquoise-500 to-sky-500 hover:brightness-110 text-white text-xs font-semibold shadow-md transition-all flex items-center space-x-2"
              >
                <Upload className="w-4 h-4" />
                <span>Upload From Gallery</span>
              </button>
            </div>
          ) : (
            /* Live Camera Video Feed */
            <div className="relative w-full h-full">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className={`w-full h-full object-cover ${facingMode === 'user' ? 'scale-x-[-1]' : ''} ${getFilterClass(selectedFilter)}`}
              />

              {/* Live Viewfinder Crosshair / Framing */}
              <div className="absolute inset-4 border border-white/25 rounded-xl pointer-events-none flex flex-col justify-between p-3">
                <div className="flex justify-between items-center text-white/80 text-[11px] font-mono tracking-widest">
                  <span className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-hotpink-500 animate-ping" />
                    LIVE
                  </span>
                  <span className="text-turquoise-300">'26 11 15</span>
                </div>

                <div className="text-center">
                  <p className="font-handwriting text-lg text-white/95 drop-shadow">
                    Hold still & smile ✨
                  </p>
                </div>
              </div>

              {/* Flip camera toggle button */}
              <button
                onClick={handleToggleCamera}
                title="Switch front/back camera"
                className="absolute top-3 right-3 p-2.5 rounded-full bg-deeppurple-950/50 hover:bg-deeppurple-950/80 text-white backdrop-blur-md transition-all shadow"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {/* Hidden file input */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleFileUpload}
        />

        {/* 2. Controls Under Viewfinder */}
        {!capturedImage ? (
          /* LIVE VIEW CONTROLS */
          <div className="w-full mt-6 flex flex-col items-center">
            {/* Filter Pills */}
            <div className="flex items-center space-x-2 mb-6 overflow-x-auto max-w-full pb-1 scrollbar-none">
              {(['rose', 'warm', 'normal', 'vintage', 'bw'] as FilterType[]).map((filter) => (
                <button
                  key={filter}
                  onClick={() => setSelectedFilter(filter)}
                  className={`text-xs px-3.5 py-1 rounded-full font-medium transition-all capitalize ${
                    selectedFilter === filter
                      ? 'bg-gradient-to-r from-turquoise-500 to-sky-500 text-white shadow-xs'
                      : 'bg-lavender-50 text-deeppurple-800 hover:bg-lavender-100'
                  }`}
                >
                  {filter === 'normal' ? 'Natural' : filter}
                </button>
              ))}
            </div>

            {/* Shutter Button & Fallback Upload */}
            <div className="flex items-center justify-center space-x-6 w-full">
              {/* Gallery Upload Fallback */}
              <button
                onClick={() => fileInputRef.current?.click()}
                title="Upload photo from files"
                className="p-3.5 rounded-full bg-lavender-50 hover:bg-turquoise-50 text-deeppurple-700 hover:text-turquoise-700 border border-lavender-200 transition-all shadow-xs"
              >
                <Upload className="w-5 h-5" />
              </button>

              {/* Shutter Trigger Button */}
              <button
                onClick={handleSnap}
                disabled={!!cameraError}
                title="Snap Photo"
                className={`relative w-20 h-20 rounded-full border-4 border-white shadow-2xl flex items-center justify-center transition-transform active:scale-95 ${
                  cameraError
                    ? 'bg-stone-300 opacity-60 cursor-not-allowed'
                    : 'bg-gradient-to-tr from-turquoise-400 via-hotpink-500 to-lavender-500 ring-4 ring-hotpink-300/40 hover:scale-105 shadow-glow-hotpink'
                }`}
              >
                <Camera className="w-8 h-8 text-white drop-shadow" />
              </button>

              {/* Refresh / Re-align Camera */}
              <button
                onClick={startCamera}
                title="Refresh Camera"
                className="p-3.5 rounded-full bg-lavender-50 hover:bg-turquoise-50 text-deeppurple-700 hover:text-turquoise-700 border border-lavender-200 transition-all shadow-xs"
              >
                <RefreshCw className="w-5 h-5" />
              </button>
            </div>
            <p className="text-[11px] text-lavender-500 mt-3 font-medium">
              Tap shutter to freeze this moment in database
            </p>
          </div>
        ) : (
          /* CAPTURED REVIEW & CAPTION SAVE FORM */
          <div className="w-full mt-6 space-y-4">
            {/* Frame Style selector */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-deeppurple-900 flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-turquoise-500" />
                  Keepsake Frame
                </span>
                <span className="text-[11px] text-lavender-500 capitalize">{selectedFrame} style</span>
              </div>
              <div className="flex items-center space-x-2 overflow-x-auto pb-1 scrollbar-none">
                {(['polaroid', 'blush', 'film', 'classic'] as FrameStyle[]).map((frame) => (
                  <button
                    key={frame}
                    onClick={() => setSelectedFrame(frame)}
                    className={`text-xs px-3 py-1 rounded-full font-medium transition-all capitalize ${
                      selectedFrame === frame
                        ? 'bg-gradient-to-r from-turquoise-500 to-sky-500 text-white shadow-xs'
                        : 'bg-lavender-50 text-deeppurple-700 hover:bg-lavender-100'
                    }`}
                  >
                    {frame}
                  </button>
                ))}
              </div>
            </div>

            {/* Filter selection for captured photo */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-deeppurple-900 flex items-center gap-1">
                  <Sliders className="w-3.5 h-3.5 text-hotpink-500" />
                  Color Mood
                </span>
                <span className="text-[11px] text-lavender-500 capitalize">{selectedFilter} tone</span>
              </div>
              <div className="flex items-center space-x-2 overflow-x-auto pb-1 scrollbar-none">
                {(['rose', 'warm', 'normal', 'vintage', 'bw'] as FilterType[]).map((filter) => (
                  <button
                    key={filter}
                    onClick={() => setSelectedFilter(filter)}
                    className={`text-xs px-3 py-1 rounded-full font-medium transition-all capitalize ${
                      selectedFilter === filter
                        ? 'bg-gradient-to-r from-hotpink-500 to-pink-500 text-white shadow-xs'
                        : 'bg-lavender-50 text-deeppurple-700 hover:bg-lavender-100'
                    }`}
                  >
                    {filter === 'normal' ? 'Natural' : filter}
                  </button>
                ))}
              </div>
            </div>

            {/* Mood Emoji Picker */}
            <div>
              <label className="text-xs font-semibold text-deeppurple-900 mb-1.5 flex items-center gap-1">
                <Smile className="w-3.5 h-3.5 text-turquoise-500" />
                Mood Stamp
              </label>
              <div className="flex items-center space-x-2 overflow-x-auto pb-1 scrollbar-none">
                {MOOD_EMOJIS.map((emoji) => (
                  <button
                    key={emoji}
                    onClick={() => setSelectedEmoji(emoji)}
                    className={`text-lg p-2 rounded-xl transition-all ${
                      selectedEmoji === emoji
                        ? 'bg-lavender-100 ring-2 ring-turquoise-400 scale-110 shadow-xs'
                        : 'bg-white hover:bg-lavender-50'
                    }`}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </div>

            {/* Caption Textarea */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold text-deeppurple-900">
                  Sweet Note / Caption
                </label>
                <span className="text-[11px] text-lavender-500 font-mono">
                  {nowFormatted}
                </span>
              </div>
              <textarea
                rows={3}
                placeholder="Write a sweet thought for this moment (e.g. Can't stop smiling when I look at you...)"
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                className="w-full p-3 text-sm rounded-2xl bg-lavender-50/50 border border-lavender-200 focus:outline-none focus:border-turquoise-400 focus:ring-1 focus:ring-turquoise-300 transition-all font-sans text-deeppurple-950 placeholder:text-lavender-400"
              />
            </div>

            {/* Action Buttons: Retake & Save */}
            <div className="pt-2 flex flex-col sm:flex-row items-center gap-3">
              <button
                onClick={handleRetake}
                disabled={isSaving}
                className="w-full sm:w-1/3 py-2.5 rounded-full border border-lavender-200 text-deeppurple-700 hover:bg-lavender-50 font-medium text-xs sm:text-sm transition-all"
              >
                Retake
              </button>

              <button
                onClick={handleSaveSnap}
                disabled={isSaving}
                className="w-full sm:w-2/3 py-2.5 rounded-full bg-gradient-to-r from-turquoise-400 via-hotpink-500 to-lavender-500 text-white font-semibold text-xs sm:text-sm shadow-md shadow-hotpink-400/30 hover:shadow-lg hover:shadow-hotpink-500/40 transition-all flex items-center justify-center space-x-2 hover:brightness-105"
              >
                {isSaving ? (
                  <span>Saving to Database...</span>
                ) : (
                  <>
                    <Heart className="w-4 h-4 fill-white" />
                    <span>Save Snap to Database</span>
                  </>
                )}
              </button>
            </div>

            {/* Success Celebration & Quick Navigation */}
            {saveSuccess && (
              <div className="mt-4 p-4 rounded-2xl bg-gradient-to-r from-turquoise-50 via-white to-lavender-50 border border-turquoise-200 text-center animate-fade-in">
                <div className="flex items-center justify-center space-x-1.5 text-deeppurple-900 font-semibold text-sm mb-1">
                  <Check className="w-4 h-4 text-turquoise-600" />
                  <span>Snap Saved to Persistent Database!</span>
                </div>
                <p className="text-xs text-stone-600 mb-3">
                  This photo and note are permanently preserved in IndexedDB.
                </p>
                <div className="flex items-center justify-center gap-3">
                  <button
                    onClick={() => setActiveTab('snaps')}
                    className="px-4 py-1.5 rounded-full bg-deeppurple-900 text-white text-xs font-semibold hover:bg-deeppurple-950 transition-all flex items-center space-x-1 shadow-xs"
                  >
                    <span>View All Taken Photos</span>
                    <ArrowRight className="w-3.5 h-3.5 text-turquoise-300" />
                  </button>
                  <button
                    onClick={handleRetake}
                    className="px-4 py-1.5 rounded-full bg-white text-deeppurple-800 border border-lavender-200 text-xs font-medium hover:bg-lavender-50 transition-all"
                  >
                    Take Another
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
