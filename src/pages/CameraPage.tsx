import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Camera,
  RefreshCw,
  Upload,
  Check,
  ArrowRight,
  AlertCircle,
  Sliders,
  Aperture,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useKeepsake } from '../context/KeepsakeContext';
import { compressImage, captureVideoFrame } from '../utils/imageCompressor';
import { playShutterSound, playChimeSound } from '../utils/sound';

type FilterType = 'normal' | 'warm' | 'rose' | 'vintage' | 'bw';
type FrameStyle = 'polaroid' | 'classic' | 'blush' | 'film';

const FILTER_LABELS: Record<FilterType, string> = {
  rose: 'Velvet Rose',
  warm: 'Candlelight',
  normal: 'Natural',
  vintage: '35mm Warm',
  bw: 'Cinema Noir',
};

const MOOD_MARKS = ['🤍', '🥀', '🕯️', '🥂', '✉️', '🌙', '☕️', '✨'];

export const CameraPage: React.FC = () => {
  const { addSnap, setActiveTab } = useKeepsake();

  const videoRef = useRef<HTMLVideoElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [stream, setStream] = useState<MediaStream | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user');
  const [isFlashActive, setIsFlashActive] = useState<boolean>(false);

  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [selectedFilter, setSelectedFilter] = useState<FilterType>('warm');
  const [selectedFrame, setSelectedFrame] = useState<FrameStyle>('polaroid');
  const [caption, setCaption] = useState<string>('');
  const [selectedEmoji, setSelectedEmoji] = useState<string>('🤍');
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false);

  const now = new Date();
  const nowFormatted = now.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });

  const filmStamp = `'${String(now.getFullYear()).slice(-2)} ${String(
    now.getMonth() + 1
  ).padStart(2, '0')} ${String(now.getDate()).padStart(2, '0')}`;

  // Start webcam stream
  const startCamera = useCallback(async () => {
    setCameraError(null);

    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
    }

    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Camera is not supported on this device or browser.');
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
      const message =
        err instanceof Error
          ? err.message
          : 'Camera permission was denied or is unavailable.';
      setCameraError(message);
    }
  }, [facingMode]);

  useEffect(() => {
    if (!capturedImage) {
      startCamera();
    }

    return () => {
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
    };
  }, [startCamera, capturedImage]);

  const handleToggleCamera = () => {
    setFacingMode((prev) => (prev === 'user' ? 'environment' : 'user'));
  };

  const handleSnap = () => {
    if (!videoRef.current) return;

    playShutterSound();
    setIsFlashActive(true);
    setTimeout(() => setIsFlashActive(false), 300);

    const frameData = captureVideoFrame(videoRef.current, selectedFilter);
    if (frameData) {
      setCapturedImage(frameData);
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
        setStream(null);
      }
    }
  };

  const handleRetake = () => {
    setCapturedImage(null);
    setSaveSuccess(false);
    setCaption('');
  };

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

  const handleSaveSnap = async () => {
    if (!capturedImage) return;

    try {
      setIsSaving(true);

      const success = await addSnap({
        imageData: capturedImage,
        caption: caption.trim() || 'A quiet moment kept in candlelight.',
        timestamp: nowFormatted,
        moodEmoji: selectedEmoji,
        filter: selectedFilter,
        frameStyle: selectedFrame,
      });

      if (success) {
        playChimeSound();
        setSaveSuccess(true);

        // Restrained champagne & velvet-rose confetti
        try {
          confetti({
            particleCount: 48,
            spread: 62,
            startVelocity: 28,
            gravity: 0.75,
            origin: { y: 0.62 },
            colors: ['#DFC5A0', '#C9A97E', '#F5EFE6', '#C9969D', '#8B4A52'],
          });
        } catch {
          // ignore
        }
      }
    } catch (err) {
      console.error('Failed to save snap:', err);
      alert('Failed to preserve this frame in the archive.');
    } finally {
      setIsSaving(false);
    }
  };

  const getFilterClass = (filter: FilterType) => {
    switch (filter) {
      case 'warm':
        return 'sepia-[0.22] contrast-[1.06] saturate-[1.08]';
      case 'rose':
        return 'contrast-[1.05] saturate-[1.06] sepia-[0.14] hue-rotate-[-8deg]';
      case 'vintage':
        return 'sepia-[0.42] contrast-[1.12] brightness-[0.94]';
      case 'bw':
        return 'grayscale contrast-[1.22] brightness-[0.98]';
      default:
        return '';
    }
  };

  return (
    <div className="min-h-screen max-w-4xl mx-auto px-4 sm:px-6 pt-6 sm:pt-12 pb-36 text-[#F5EFE6]">
      {/* Editorial Header */}
      <div className="text-center mb-8 sm:mb-10">
        <div className="flex items-center justify-center gap-3 mb-3">
          <span className="h-[1px] w-7 bg-gradient-to-r from-transparent to-[#C9A97E]/45" />
          <span className="text-[10px] sm:text-[11px] uppercase tracking-[0.28em] text-[#C9A97E]">
            Chapter II · 35mm Film Booth
          </span>
          <span className="h-[1px] w-7 bg-gradient-to-l from-transparent to-[#C9A97E]/45" />
        </div>
        <h2 className="font-serif text-4xl sm:text-5xl font-light text-[#F5EFE6] tracking-[-0.01em] mb-2">
          Capture a Frame
        </h2>
        <p className="font-serif italic text-[#A69A8E] text-lg">
          Freeze the quiet light of this hour, inscribe a note, and keep it forever.
        </p>
      </div>

      {/* Analog Viewfinder & Review Console */}
      <div className="luxury-panel rounded-2xl p-4 sm:p-7 max-w-xl mx-auto flex flex-col items-center">
        {isFlashActive && (
          <div className="fixed inset-0 bg-[#F5EFE6] z-50 pointer-events-none animate-shutter" />
        )}

        {/* 1. Viewfinder / Freeze Frame (Portrait-friendly on iPhone, Square on iPad) */}
        <div className="relative w-full aspect-[3/4] sm:aspect-square bg-[#070605] rounded-xl overflow-hidden border border-[#C9A97E]/20 flex items-center justify-center group">
          {capturedImage ? (
            <div className="relative w-full h-full flex items-center justify-center bg-[#070605]">
              <img
                src={capturedImage}
                alt="Captured Frame"
                className={`w-full h-full object-cover transition-all duration-500 ${getFilterClass(
                  selectedFilter
                )}`}
              />

              {/* Warm Amber Analog Date Stamp */}
              <div className="absolute bottom-3.5 right-4 text-[#E6AE67] font-mono text-xs tracking-[0.22em] drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)] opacity-90 select-none">
                {filmStamp}
              </div>

              {/* Subtle Inscription Seal */}
              <div className="absolute bottom-3.5 left-3.5 bg-[#0C0A09]/75 backdrop-blur-md border border-[#C9A97E]/25 px-3 py-1 rounded-full text-[11px] text-[#E8DFD3] flex items-center gap-1.5">
                <span className="text-xs">{selectedEmoji}</span>
                <span className="font-serif italic text-xs text-[#DFC5A0]">Private Print</span>
              </div>
            </div>
          ) : cameraError ? (
            <div className="p-8 text-center max-w-sm flex flex-col items-center">
              <div className="w-12 h-12 rounded-full bg-[#1A1614] text-[#C9A97E] border border-[#C9A97E]/25 flex items-center justify-center mb-4">
                <AlertCircle className="w-5 h-5" strokeWidth={1.5} />
              </div>
              <h4 className="font-serif text-xl font-light text-[#F5EFE6] mb-1.5">
                Camera Lens Unavailable
              </h4>
              <p className="text-xs text-[#9E9388] mb-6 leading-relaxed">
                Grant camera permission in your browser, or select a photograph directly from your device library.
              </p>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="px-6 py-2.5 rounded-full bg-[#F5EFE6] hover:bg-[#DFC5A0] text-[#0C0A09] text-[11px] uppercase tracking-[0.16em] font-medium transition-colors flex items-center gap-2"
              >
                <Upload className="w-3.5 h-3.5" strokeWidth={1.6} />
                <span>Import From Library</span>
              </button>
            </div>
          ) : (
            <div className="relative w-full h-full">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className={`w-full h-full object-cover ${
                  facingMode === 'user' ? 'scale-x-[-1]' : ''
                } ${getFilterClass(selectedFilter)}`}
              />

              {/* Leica / 35mm Hairline Viewfinder Reticle */}
              <div className="absolute inset-4 pointer-events-none flex flex-col justify-between p-3">
                {/* Corner Brackets */}
                <span className="absolute top-0 left-0 w-4 h-4 border-t border-l border-[#DFC5A0]/55" />
                <span className="absolute top-0 right-0 w-4 h-4 border-t border-r border-[#DFC5A0]/55" />
                <span className="absolute bottom-0 left-0 w-4 h-4 border-b border-l border-[#DFC5A0]/55" />
                <span className="absolute bottom-0 right-0 w-4 h-4 border-b border-r border-[#DFC5A0]/55" />

                <div className="flex justify-between items-center text-[#F5EFE6]/85 text-[10px] font-mono tracking-[0.22em]">
                  <span className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#C9A97E] animate-pulse" />
                    35MM · LIVE
                  </span>
                  <span className="text-[#E6AE67]">{filmStamp}</span>
                </div>

                <div className="text-center">
                  <p className="font-serif italic text-sm text-[#F5EFE6]/80 drop-shadow">
                    Breathe in, stay close
                  </p>
                </div>
              </div>

              <button
                onClick={handleToggleCamera}
                title="Switch camera lens"
                className="absolute top-3.5 right-3.5 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full bg-[#0C0A09]/70 hover:bg-[#1A1614] text-[#DFC5A0] border border-[#C9A97E]/25 backdrop-blur-md transition-all active:scale-95"
              >
                <RefreshCw className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>
          )}
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleFileUpload}
        />

        {/* 2. Controls Under Viewfinder */}
        {!capturedImage ? (
          <div className="w-full mt-6 flex flex-col items-center">
            {/* Film Stock Selector */}
            <div className="flex items-center gap-1.5 mb-6 overflow-x-auto max-w-full pb-1 scrollbar-none">
              {(['warm', 'rose', 'normal', 'vintage', 'bw'] as FilterType[]).map((filter) => (
                <button
                  key={filter}
                  onClick={() => setSelectedFilter(filter)}
                  className={`min-h-[38px] text-[10px] tracking-[0.14em] uppercase px-3.5 py-2 rounded-full transition-all whitespace-nowrap ${
                    selectedFilter === filter
                      ? 'bg-[#C9A97E]/20 text-[#DFC5A0] border border-[#C9A97E]/45'
                      : 'bg-transparent text-[#9E9388] border border-[#C9A97E]/15 hover:text-[#F5EFE6]'
                  }`}
                >
                  {FILTER_LABELS[filter]}
                </button>
              ))}
            </div>

            {/* Tactile Mechanical Shutter Row */}
            <div className="flex items-center justify-center gap-7 w-full">
              <button
                onClick={() => fileInputRef.current?.click()}
                title="Import photograph from library"
                className="min-w-[48px] min-h-[48px] flex items-center justify-center rounded-full bg-[#141110] hover:bg-[#1F1A17] text-[#DFC5A0] border border-[#C9A97E]/25 transition-all active:scale-95"
              >
                <Upload className="w-4 h-4" strokeWidth={1.5} />
              </button>

              {/* Brushed Ivory Shutter Release */}
              <button
                onClick={handleSnap}
                disabled={!!cameraError}
                title="Release Shutter"
                className={`relative w-[78px] h-[78px] rounded-full p-1.5 border border-[#DFC5A0]/50 flex items-center justify-center transition-all duration-300 active:scale-95 ${
                  cameraError
                    ? 'opacity-35 cursor-not-allowed bg-[#1A1614]'
                    : 'bg-[#141110] hover:border-[#DFC5A0] shadow-candle'
                }`}
              >
                <span className="w-full h-full rounded-full bg-[#F5EFE6] hover:bg-[#DFC5A0] flex items-center justify-center text-[#0C0A09] transition-colors">
                  <Camera className="w-6 h-6" strokeWidth={1.5} />
                </span>
              </button>

              <button
                onClick={startCamera}
                title="Reset Viewfinder"
                className="min-w-[48px] min-h-[48px] flex items-center justify-center rounded-full bg-[#141110] hover:bg-[#1F1A17] text-[#DFC5A0] border border-[#C9A97E]/25 transition-all active:scale-95"
              >
                <RefreshCw className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>
            <p className="text-[10px] uppercase tracking-[0.2em] text-[#7D7268] mt-4">
              Press shutter to develop this frame
            </p>
          </div>
        ) : (
          /* Post-Capture Inscription & Styling */
          <div className="w-full mt-6 space-y-5">
            {/* Frame Stock */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] uppercase tracking-[0.2em] text-[#C9A97E] flex items-center gap-1.5">
                  <Aperture className="w-3.5 h-3.5" strokeWidth={1.5} />
                  Print Finish
                </span>
                <span className="text-[11px] font-serif italic text-[#9E9388] capitalize">
                  {selectedFrame}
                </span>
              </div>
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
                {(['polaroid', 'blush', 'film', 'classic'] as FrameStyle[]).map((frame) => (
                  <button
                    key={frame}
                    onClick={() => setSelectedFrame(frame)}
                    className={`text-[10px] tracking-[0.14em] uppercase px-3.5 py-1.5 rounded-full transition-all ${
                      selectedFrame === frame
                        ? 'bg-[#F5EFE6] text-[#0C0A09] font-medium'
                        : 'bg-[#141110] text-[#9E9388] border border-[#C9A97E]/15 hover:text-[#F5EFE6]'
                    }`}
                  >
                    {frame}
                  </button>
                ))}
              </div>
            </div>

            {/* Film Tone */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] uppercase tracking-[0.2em] text-[#C9A97E] flex items-center gap-1.5">
                  <Sliders className="w-3.5 h-3.5" strokeWidth={1.5} />
                  Film Grade
                </span>
                <span className="text-[11px] font-serif italic text-[#9E9388]">
                  {FILTER_LABELS[selectedFilter]}
                </span>
              </div>
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
                {(['warm', 'rose', 'normal', 'vintage', 'bw'] as FilterType[]).map((filter) => (
                  <button
                    key={filter}
                    onClick={() => setSelectedFilter(filter)}
                    className={`text-[10px] tracking-[0.14em] uppercase px-3.5 py-1.5 rounded-full transition-all whitespace-nowrap ${
                      selectedFilter === filter
                        ? 'bg-[#C9A97E]/20 text-[#DFC5A0] border border-[#C9A97E]/45'
                        : 'bg-[#141110] text-[#9E9388] border border-[#C9A97E]/15 hover:text-[#F5EFE6]'
                    }`}
                  >
                    {FILTER_LABELS[filter]}
                  </button>
                ))}
              </div>
            </div>

            {/* Discreet Seal Mark */}
            <div>
              <label className="text-[10px] uppercase tracking-[0.2em] text-[#C9A97E] mb-2 block">
                Marginalia Mark
              </label>
              <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
                {MOOD_MARKS.map((mark) => (
                  <button
                    key={mark}
                    onClick={() => setSelectedEmoji(mark)}
                    className={`text-base w-9 h-9 rounded-full flex items-center justify-center transition-all ${
                      selectedEmoji === mark
                        ? 'bg-[#C9A97E]/20 border border-[#DFC5A0]/60 scale-105'
                        : 'bg-[#141110] border border-[#C9A97E]/15 opacity-70 hover:opacity-100'
                    }`}
                  >
                    {mark}
                  </button>
                ))}
              </div>
            </div>

            {/* Handwritten Note Input */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-[10px] uppercase tracking-[0.2em] text-[#C9A97E]">
                  Inscription
                </label>
                <span className="text-[10px] text-[#7D7268] font-mono">{nowFormatted}</span>
              </div>
              <textarea
                rows={3}
                placeholder="Write a quiet note for the back of this print..."
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                className="w-full p-3.5 text-base sm:text-sm rounded-xl bg-[#0C0A09]/85 border border-[#C9A97E]/20 focus:outline-none focus:border-[#C9A97E]/55 transition-all font-light text-[#F5EFE6] placeholder:text-[#7D7268]"
              />
            </div>

            {/* Action Row */}
            <div className="pt-1 flex flex-col sm:flex-row items-center gap-3">
              <button
                onClick={handleRetake}
                disabled={isSaving}
                className="w-full sm:w-1/3 min-h-[48px] py-3 rounded-full border border-[#C9A97E]/25 bg-transparent text-[#CFC4B6] hover:text-[#F5EFE6] hover:bg-[#F5EFE6]/[0.04] text-[11px] uppercase tracking-[0.16em] transition-all"
              >
                Retake
              </button>

              <button
                onClick={handleSaveSnap}
                disabled={isSaving}
                className="w-full sm:w-2/3 min-h-[48px] py-3 rounded-full bg-[#F5EFE6] hover:bg-[#DFC5A0] text-[#0C0A09] font-medium text-[11px] uppercase tracking-[0.16em] transition-all flex items-center justify-center gap-2 active:scale-[0.98]"
              >
                <span>{isSaving ? 'Developing...' : 'Preserve in Polaroids'}</span>
              </button>
            </div>

            {/* Success Confirmation */}
            {saveSuccess && (
              <div className="mt-4 p-5 rounded-xl bg-[#161B18]/90 border border-[#7E9686]/35 text-center animate-fade-in">
                <div className="flex items-center justify-center gap-2 text-[#E8DFD3] text-xs uppercase tracking-[0.18em] mb-1.5">
                  <Check className="w-4 h-4 text-[#A3B5A8]" strokeWidth={1.6} />
                  <span>Print Preserved</span>
                </div>
                <p className="text-xs font-serif italic text-[#A69A8E] mb-4">
                  Kept privately in your local archive.
                </p>
                <div className="flex items-center justify-center gap-3">
                  <button
                    onClick={() => setActiveTab('snaps')}
                    className="px-4 py-2 rounded-full bg-[#F5EFE6] hover:bg-[#DFC5A0] text-[#0C0A09] text-[10px] uppercase tracking-[0.16em] font-medium transition-colors flex items-center gap-1.5"
                  >
                    <span>View Polaroids</span>
                    <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.6} />
                  </button>
                  <button
                    onClick={handleRetake}
                    className="px-4 py-2 rounded-full border border-[#C9A97E]/25 text-[#E8DFD3] text-[10px] uppercase tracking-[0.16em] hover:bg-[#F5EFE6]/[0.05] transition-colors"
                  >
                    Capture Another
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
