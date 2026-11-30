import React, { useState, useRef, useCallback, useEffect } from 'react';
import { SlidersHorizontal, Volume2, VolumeX, Mic, Square, Film } from 'lucide-react';
import { voiceNarrator, type VoiceNarratorId } from '../services/voiceNarratorService';
import { isPlayableVideoUrl } from '../services/aiProcessor';

interface ComparisonSliderProps {
  originalUrl: string;
  processedUrl: string;
  aspectRatioClass?: string;
  watermarkVisible?: boolean;
  activeFilterCss?: string;
  captionText?: string;
  captionAnimation?: string;
  isHoldingCompare?: boolean;
  isVideo?: boolean;
  isStoryMode?: boolean;
  storyScript?: string;
  voiceNarratorId?: VoiceNarratorId;
}

export const ComparisonSlider: React.FC<ComparisonSliderProps> = ({
  originalUrl,
  processedUrl,
  aspectRatioClass = 'aspect-[4/5]',
  watermarkVisible = false,
  activeFilterCss,
  captionText,
  captionAnimation = 'pop',
  isHoldingCompare = false,
  isVideo = false,
  isStoryMode = false,
  storyScript,
  voiceNarratorId = 'urdu_male',
}) => {
  const [sliderPosition, setSliderPosition] = useState(50);
  const [isDragging, setIsDragging] = useState(false);
  const [containerWidth, setContainerWidth] = useState<number | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const [isMuted, setIsMuted] = useState(false);
  const [isVoiceSpeaking, setIsVoiceSpeaking] = useState(false);
  const [videoLoadFailed, setVideoLoadFailed] = useState(false);
  const [prevProcessedUrl, setPrevProcessedUrl] = useState(processedUrl);

  if (prevProcessedUrl !== processedUrl) {
    setPrevProcessedUrl(processedUrl);
    setVideoLoadFailed(false);
  }

  useEffect(() => {
    const unsub = voiceNarrator.subscribe((speaking) => {
      setIsVoiceSpeaking(speaking);
    });
    return () => {
      unsub();
      voiceNarrator.stop();
    };
  }, []);

  const handleToggleSound = () => {
    if (videoRef.current) {
      videoRef.current.muted = !videoRef.current.muted;
      setIsMuted(videoRef.current.muted);
    }
  };

  const handleToggleVoice = () => {
    if (isVoiceSpeaking) {
      voiceNarrator.stop();
    } else if (storyScript) {
      voiceNarrator.speakStory(storyScript, voiceNarratorId);
    }
  };

  const hasPlayableProcessedVideo =
    !videoLoadFailed && isPlayableVideoUrl(processedUrl, isVideo ? 'video' : undefined);
  const hasPlayableOriginalVideo = isPlayableVideoUrl(originalUrl, isVideo ? 'video' : undefined);
  const isUrduStory = Boolean(storyScript && /[\u0600-\u06FF]/.test(storyScript));
  const fallbackImgSrc =
    !processedUrl || processedUrl.startsWith('blob:')
      ? originalUrl || 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=900&auto=format&fit=crop&q=80'
      : processedUrl;

  const updateDimensions = useCallback(() => {
    if (containerRef.current) {
      setContainerWidth(containerRef.current.offsetWidth);
    }
  }, []);

  useEffect(() => {
    updateDimensions();
    window.addEventListener('resize', updateDimensions);
    return () => window.removeEventListener('resize', updateDimensions);
  }, [updateDimensions]);

  const handleMove = useCallback((clientX: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    const percentage = Math.min(Math.max((x / rect.width) * 100, 0), 100);
    setSliderPosition(percentage);
  }, []);

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    if (!isDragging) return;
    handleMove(e.touches[0].clientX);
  }, [isDragging, handleMove]);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!isDragging) return;
    handleMove(e.clientX);
  }, [isDragging, handleMove]);

  useEffect(() => {
    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', () => setIsDragging(false));
    }
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, [isDragging, handleMouseMove]);

  const renderVoiceButton = () =>
    storyScript ? (
      <button
        type="button"
        onClick={handleToggleVoice}
        className={`px-2.5 py-1 rounded-full backdrop-blur-md border text-[11px] font-bold flex items-center gap-1.5 shadow-xl transition-all active:scale-95 truncate max-w-[175px] ${
          isVoiceSpeaking
            ? 'bg-purple-600 text-white border-purple-400 ring-2 ring-purple-400/50 animate-pulse'
            : 'bg-black/85 hover:bg-black text-purple-200 hover:text-white border-purple-500/40'
        }`}
        title="AI Voiceover Narration"
      >
        {isVoiceSpeaking ? (
          <>
            <Square className="w-3 h-3 fill-current flex-shrink-0" />
            <span className="truncate">{isUrduStory ? 'آواز چل رہی ہے...' : 'Speaking...'}</span>
          </>
        ) : (
          <>
            <Mic className="w-3 h-3 text-purple-400 flex-shrink-0" />
            <span className="truncate">{isUrduStory ? '🔊 آواز سنیں' : '🔊 Play Voice'}</span>
          </>
        )}
      </button>
    ) : null;

  return (
    <div
      ref={containerRef}
      className={`relative w-full max-w-lg mx-auto ${aspectRatioClass} rounded-2xl overflow-hidden shadow-2xl bg-slate-950 border border-slate-800 select-none touch-none`}
      onTouchMove={handleTouchMove}
      onTouchEnd={() => setIsDragging(false)}
    >
      {/* If holding compare, show 100% original */}
      {isHoldingCompare ? (
        <div className="absolute inset-0 w-full h-full">
          {hasPlayableOriginalVideo ? (
            <video
              src={originalUrl}
              className="w-full h-full object-contain bg-slate-950"
              autoPlay
              loop
              playsInline
              controls
            />
          ) : (
            <img
              src={originalUrl}
              alt="Original"
              className="w-full h-full object-contain bg-slate-950"
              draggable={false}
            />
          )}
          <div className="absolute top-3 left-3 bg-black/70 backdrop-blur-md px-2.5 py-1 rounded-full text-xs font-semibold text-slate-300 border border-white/10 z-10">
            {hasPlayableOriginalVideo ? 'Original Video' : 'Original Photo'}
          </div>
        </div>
      ) : hasPlayableProcessedVideo ? (
        <div className="absolute inset-0 w-full h-full group">
          <video
            key={processedUrl}
            ref={videoRef}
            src={processedUrl}
            className="w-full h-full object-contain bg-slate-950"
            autoPlay
            loop
            playsInline
            controls
            muted={isMuted}
            onError={() => setVideoLoadFailed(true)}
            style={{ filter: activeFilterCss || 'none' }}
          />

          {/* Non-overlapping Top Bar */}
          <div className="absolute top-2.5 inset-x-2.5 z-20 flex items-center justify-between gap-2 pointer-events-none">
            <div className="flex items-center gap-1.5 pointer-events-auto min-w-0">
              {renderVoiceButton()}
              <button
                type="button"
                onClick={handleToggleSound}
                className="p-1.5 rounded-full bg-black/80 hover:bg-black text-white border border-white/20 shadow-lg transition-all active:scale-95 flex items-center justify-center flex-shrink-0"
                title={isMuted ? 'Unmute Sound' : 'Mute Sound'}
              >
                {isMuted ? <VolumeX className="w-3.5 h-3.5 text-amber-400" /> : <Volume2 className="w-3.5 h-3.5 text-emerald-400" />}
              </button>
            </div>

            <div className="bg-primary/85 backdrop-blur-md px-2.5 py-1 rounded-full text-[10px] font-semibold text-white border border-white/15 shadow-sm flex-shrink-0">
              {isStoryMode ? 'Story Video' : 'Video Preview'}
            </div>
          </div>

          {/* Optional Animated Captions Overlay on Video */}
          {captionText && (
            <div className="absolute bottom-16 inset-x-4 flex justify-center pointer-events-none z-20">
              <div
                className={`px-4 py-2 rounded-xl text-center font-extrabold text-base md:text-lg tracking-wide shadow-2xl ${
                  captionAnimation === 'glow'
                    ? 'bg-primary/90 text-white shadow-primary-glow animate-pulse'
                    : captionAnimation === 'karaoke'
                    ? 'bg-amber-400 text-slate-950'
                    : 'bg-black/85 text-emerald-400 border border-emerald-500/30'
                }`}
              >
                {captionText}
              </div>
            </div>
          )}

          {/* AI Watermark (if free tier) */}
          {watermarkVisible && (
            <div className="absolute bottom-14 right-4 pointer-events-none flex items-center space-x-1.5 bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-lg border border-white/10 shadow-lg z-10">
              <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
              <span className="text-[10px] font-bold tracking-wider uppercase text-white/90">
                SnapStudio AI
              </span>
            </div>
          )}
        </div>
      ) : isStoryMode ? (
        /* Live Cinematic Storyboard Preview (Shown before generating video or on image fallback) */
        <div className="absolute inset-0 w-full h-full bg-slate-950 overflow-hidden">
          <img
            src={fallbackImgSrc}
            alt="Story Visual Preview"
            className="w-full h-full object-cover opacity-75 scale-105 transition-transform duration-1000"
            style={{ filter: activeFilterCss || 'none' }}
            draggable={false}
          />
          <div className="absolute inset-0 bg-gradient-to-b from-slate-950/75 via-transparent to-slate-950/95 pointer-events-none" />

          {/* Non-overlapping Top Bar */}
          <div className="absolute top-2.5 inset-x-2.5 z-20 flex items-center justify-between gap-2 pointer-events-none">
            <div className="flex items-center gap-1.5 pointer-events-auto min-w-0">
              {renderVoiceButton()}
            </div>
            <div className="bg-purple-600/85 backdrop-blur-md px-2.5 py-1 rounded-full text-[10px] font-semibold text-white border border-white/15 shadow-sm flex items-center gap-1 flex-shrink-0">
              <Film className="w-3 h-3" />
              <span>Story Preview</span>
            </div>
          </div>

          {/* Live Story Subtitle & Prompt Guidance */}
          <div className="absolute bottom-5 inset-x-4 z-10 flex flex-col items-center gap-2.5 pointer-events-none">
            {storyScript && (
              <div
                dir={isUrduStory ? 'rtl' : 'ltr'}
                style={
                  isUrduStory
                    ? { fontFamily: '"Noto Nastaliq Urdu", serif', lineHeight: '2.0' }
                    : {}
                }
                className="w-full px-4 py-2.5 rounded-2xl bg-slate-900/90 border border-purple-500/60 shadow-2xl text-center text-white text-xs sm:text-sm font-bold line-clamp-3"
              >
                {storyScript}
              </div>
            )}
            <div className="px-3 py-1 rounded-full bg-black/75 border border-white/15 text-[10px] text-purple-200 font-semibold flex items-center gap-1.5">
              <span>{isUrduStory ? 'ویڈیو بنانے کے لیے نیچے Generate Video دبائیں' : 'Tap "Generate Video" below to create'}</span>
            </div>
          </div>
        </div>
      ) : (!processedUrl || processedUrl === originalUrl) ? (
        /* Clean Single Image Preview (Before any edit is applied) */
        <div className="relative w-full h-full bg-slate-950 flex items-center justify-center">
          <img
            src={originalUrl}
            alt="Original"
            className="w-full h-full object-contain bg-slate-950"
            draggable={false}
          />
        </div>
      ) : (
        <>
          {/* Base Layer: Processed (Right side / Full) */}
          <div className="absolute inset-0 w-full h-full">
            <img
              src={processedUrl || originalUrl}
              alt="Processed"
              className="w-full h-full object-contain bg-slate-950 transition-all duration-300"
              style={{ filter: activeFilterCss || 'none' }}
              draggable={false}
            />

            {/* AI Watermark (if free tier) */}
            {watermarkVisible && (
              <div className="absolute bottom-4 right-4 pointer-events-none flex items-center space-x-1.5 bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-lg border border-white/10 shadow-lg">
                <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />
                <span className="text-[10px] font-bold tracking-wider uppercase text-white/90">
                  SnapStudio AI
                </span>
              </div>
            )}
          </div>

          {/* Top Layer: Original (Clipped to sliderPosition) */}
          <div
            className="absolute inset-0 overflow-hidden"
            style={{ width: `${sliderPosition}%` }}
          >
            <div
              className="relative h-full"
              style={{ width: containerWidth ? `${containerWidth}px` : '100%' }}
            >
              <img
                src={originalUrl}
                alt="Original"
                className="w-full h-full object-contain bg-slate-950"
                draggable={false}
              />
              <div className="absolute top-3 left-3 bg-black/70 backdrop-blur-md px-2.5 py-1 rounded-lg text-xs font-medium text-slate-300 border border-white/10">
                Original
              </div>
            </div>
          </div>

          {/* Draggable Divider Handle */}
          <div
            className="absolute top-0 bottom-0 w-0.5 bg-white/90 cursor-ew-resize z-20"
            style={{ left: `${sliderPosition}%` }}
            onMouseDown={() => setIsDragging(true)}
            onTouchStart={() => setIsDragging(true)}
          >
            <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-slate-900 border-2 border-indigo-500 shadow-md flex items-center justify-center text-indigo-400 cursor-grab active:cursor-grabbing">
              <SlidersHorizontal className="w-4 h-4 rotate-90" />
            </div>
          </div>
        </>
      )}
    </div>
  );
};
