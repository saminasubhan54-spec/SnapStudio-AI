import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Play,
  Pause,
  Scissors,
  Volume2,
  RotateCcw,
  Download,
  Wand2,
  Image as ImageIcon,
  Crop,
  Layers,
  Palette,
  Eraser,
  Type,
  Music,
  Check,
  ChevronLeft,
  Video,
  Film,
  Gauge,
  Square,
  Eye,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ObjectEraserCanvas } from './ObjectEraserCanvas';
import { ProcessingModal } from './ProcessingModal';
import { ExportModal } from './ExportModal';
import { MediaPickerModal } from './MediaPickerModal';
import { musicService, BUILT_IN_TRACKS } from '../services/musicService';
import {
  aiProcessor,
  isPlayableVideoUrl,
  PRESET_FILTERS,
  PRESET_BACKGROUNDS,
} from '../services/aiProcessor';
import type { AIToolId, AspectRatio, BgOption, MediaType } from '../types';

interface EditorWorkspaceProps {
  onBack?: () => void;
  initialToolId?: AIToolId;
}

const ASPECT_RATIOS: { label: string; value: AspectRatio; class: string }[] = [
  { label: '9:16 (TikTok / Reels)', value: '9:16', class: 'aspect-[9/16]' },
  { label: '16:9 (YouTube)', value: '16:9', class: 'aspect-video' },
  { label: '1:1 (Square)', value: '1:1', class: 'aspect-square' },
  { label: '4:5 (Portrait)', value: '4:5', class: 'aspect-[4/5]' },
];

const SPEED_PRESETS = [0.2, 0.5, 1.0, 1.5, 2.0, 5.0];

const SPEED_CURVES = [
  { id: 'standard', name: 'Standard', desc: 'Constant speed' },
  { id: 'montage', name: 'Montage', desc: 'Fast-Slow-Fast' },
  { id: 'hero', name: 'Hero Slow-Mo', desc: 'Dramatic slow drop' },
  { id: 'bullet', name: 'Bullet Time', desc: 'Ultra slow impact' },
  { id: 'flash', name: 'Flash Cut', desc: 'Rapid velocity bursts' },
];

const CAPTION_STYLES = [
  { id: 'pop', name: 'Creator Pop', desc: 'Bold punchy text with outline' },
  { id: 'glow', name: 'Neon Glow', desc: 'Glowing cyan & purple aura' },
  { id: 'karaoke', name: 'Karaoke Beat', desc: 'Active word golden highlight' },
];

export const EditorWorkspace: React.FC<EditorWorkspaceProps> = ({
  onBack,
  initialToolId = 'beat_sync',
}) => {
  const {
    activeMedia,
    setActiveMedia,
    updateActiveMedia,
    deductCredits,
    refundCredits,
    setIsProModalOpen,
    showToast,
  } = useApp();

  // Active Tool Tab
  const [activeTool, setActiveTool] = useState<AIToolId>(
    initialToolId === 'story_to_video' ? 'beat_sync' : initialToolId
  );

  // Playback & Timeline State (CapCut Multi-track)
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0); // in seconds
  const [totalDuration, setTotalDuration] = useState(15.0); // 15s default
  const [playbackSpeed, setPlaybackSpeed] = useState(1.0);
  const [selectedSpeedCurve, setSelectedSpeedCurve] = useState('standard');
  const [splitPoints, setSplitPoints] = useState<number[]>([]);
  const videoRef = useRef<HTMLVideoElement>(null);
  const playheadIntervalRef = useRef<number | null>(null);

  // Aspect Ratio
  const [selectedRatio, setSelectedRatio] = useState<AspectRatio>(
    activeMedia?.aspectRatio || '9:16'
  );

  // Visual Effects & Editing State
  const [selectedFilter, setSelectedFilter] = useState<string>(activeMedia?.filterId || 'none');
  const [selectedBg, setSelectedBg] = useState<BgOption>(PRESET_BACKGROUNDS[0]);
  const [captionText, setCaptionText] = useState(
    activeMedia?.captionText || 'Tap Captions to generate dynamic animated subtitles'
  );
  const [captionStyle, setCaptionStyle] = useState<'pop' | 'glow' | 'karaoke'>('pop');
  const [enhanceAmount, setEnhanceAmount] = useState(85);
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [saturation, setSaturation] = useState(100);

  // Audio / Sound state
  const [selectedMusicTrackId, setSelectedMusicTrackId] = useState<string>('track_phonk');
  const [customAudioFileUrl, setCustomAudioFileUrl] = useState<string | null>(null);
  const [customAudioFileName, setCustomAudioFileName] = useState<string>('');
  const [musicVolume, setMusicVolume] = useState<number>(85);
  const [isMusicPreviewPlaying, setIsMusicPreviewPlaying] = useState(false);
  const audioFileInputRef = useRef<HTMLInputElement>(null);

  // Modal & File Picker States
  const [isMediaPickerOpen, setIsMediaPickerOpen] = useState(false);
  const [mediaPickerType, setMediaPickerType] = useState<'photo' | 'video' | 'all'>('all');
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStage, setProcessingStage] = useState('');
  const [processingProgress, setProcessingProgress] = useState(0);
  const [isHoldingCompare, setIsHoldingCompare] = useState(false);

  const generalFileInputRef = useRef<HTMLInputElement>(null);
  const photoFileInputRef = useRef<HTMLInputElement>(null);
  const videoFileInputRef = useRef<HTMLInputElement>(null);

  // Video / Photo detection
  const isVideo = activeMedia
    ? isPlayableVideoUrl(activeMedia.url, activeMedia.type) || activeMedia.type === 'video'
    : false;

  // Cleanup music preview on unmount
  useEffect(() => {
    return () => {
      musicService.stopPreview();
      if (playheadIntervalRef.current) {
        clearInterval(playheadIntervalRef.current);
      }
    };
  }, []);

  // Sync video time or playback simulation
  const togglePlayPause = useCallback(() => {
    if (isPlaying) {
      setIsPlaying(false);
      if (videoRef.current) {
        videoRef.current.pause();
      }
      if (playheadIntervalRef.current) {
        clearInterval(playheadIntervalRef.current);
        playheadIntervalRef.current = null;
      }
    } else {
      setIsPlaying(true);
      if (videoRef.current) {
        videoRef.current.play().catch(() => {});
      }
      const tickRateMs = 50;
      playheadIntervalRef.current = window.setInterval(() => {
        setCurrentTime((prev) => {
          const next = prev + (tickRateMs / 1000) * playbackSpeed;
          if (next >= totalDuration) {
            setIsPlaying(false);
            if (videoRef.current) videoRef.current.pause();
            if (playheadIntervalRef.current) {
              clearInterval(playheadIntervalRef.current);
              playheadIntervalRef.current = null;
            }
            return 0;
          }
          return next;
        });
      }, tickRateMs);
    }
  }, [isPlaying, playbackSpeed, totalDuration]);

  // Handle Split at current playhead
  const handleSplitClip = () => {
    if (currentTime <= 0.5 || currentTime >= totalDuration - 0.5) {
      showToast('Move playhead inside the clip to split');
      return;
    }
    const rounded = Math.round(currentTime * 10) / 10;
    if (!splitPoints.includes(rounded)) {
      setSplitPoints((prev) => [...prev, rounded].sort((a, b) => a - b));
      showToast(`Clip split at ${formatTime(rounded)}`);
    }
  };

  // Format seconds to mm:ss.s
  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    const ms = Math.floor((secs % 1) * 10);
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}.${ms}`;
  };

  // Music preview toggle
  const handleToggleMusic = (trackId: string) => {
    if (isMusicPreviewPlaying && selectedMusicTrackId === trackId) {
      musicService.stopPreview();
      setIsMusicPreviewPlaying(false);
    } else {
      setSelectedMusicTrackId(trackId);
      musicService.setVolume(musicVolume / 100);
      musicService.playTrackPreview(
        trackId,
        trackId === 'custom' ? customAudioFileUrl || undefined : undefined
      );
      setIsMusicPreviewPlaying(true);
    }
  };

  const handleCustomAudio = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setCustomAudioFileUrl(url);
    setCustomAudioFileName(file.name);
    setSelectedMusicTrackId('custom');
    musicService.stopPreview();
    setIsMusicPreviewPlaying(false);
    showToast(`Loaded ${file.name}`);
  };

  // Apply Editing Tool with AI Processor
  const handleApplyTool = async (toolId: AIToolId, maskDataUrl?: string) => {
    if (!activeMedia) return;

    const cost = toolId === 'beat_sync' || toolId === 'auto_captions' ? 2 : 1;
    const canProceed = await deductCredits(cost);
    if (!canProceed) {
      setIsProModalOpen(true);
      return;
    }

    setIsProcessing(true);
    setProcessingProgress(0);

    try {
      const resultDataUrl = await aiProcessor.processMedia({
        toolId,
        imageUrl: activeMedia.originalUrl,
        filterId: selectedFilter,
        bgOption: selectedBg,
        maskDataUrl,
        captionText,
        aspectRatio: selectedRatio,
        onProgress: (stage, progress) => {
          setProcessingStage(stage);
          setProcessingProgress(progress);
        },
      });

      const isVideoResult =
        isPlayableVideoUrl(resultDataUrl, 'video') ||
        (toolId === 'beat_sync' && isPlayableVideoUrl(activeMedia.url, activeMedia.type)) ||
        (toolId === 'auto_captions' && isPlayableVideoUrl(activeMedia.url, activeMedia.type));

      updateActiveMedia({
        url: toolId === 'auto_captions' ? activeMedia.url : resultDataUrl,
        type: isVideoResult ? 'video' : 'photo',
        appliedTool: toolId,
        filterId: selectedFilter,
        captionText: toolId === 'auto_captions' ? captionText : undefined,
      });

      if (toolId === 'object_eraser') {
        showToast('Object erased successfully!');
      }

      showToast('Edits applied successfully!');
    } catch (err) {
      console.error('Processing error', err);
      await refundCredits(cost, 'Processing encountered an issue. Credits refunded.');
    } finally {
      setIsProcessing(false);
    }
  };

  // Handle direct file input
  const handleDirectFileInput = (e: React.ChangeEvent<HTMLInputElement>, type?: MediaType) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const isVid = type ? type === 'video' : file.type.startsWith('video');
    const url = URL.createObjectURL(file);
    setActiveMedia({
      url,
      originalUrl: url,
      type: isVid ? 'video' : 'photo',
      aspectRatio: isVid ? '9:16' : '4:5',
      filename: file.name,
      appliedTool: 'beat_sync',
    });
    e.target.value = '';
    showToast(`Loaded ${file.name}`);
  };

  const handleMediaSelected = (media: {
    url: string;
    originalUrl: string;
    type: MediaType;
    aspectRatio: AspectRatio;
    filename: string;
  }) => {
    setActiveMedia({
      url: media.url,
      originalUrl: media.originalUrl,
      type: media.type,
      aspectRatio: media.aspectRatio,
      filename: media.filename,
      appliedTool: activeTool,
    });
    setSelectedRatio(media.aspectRatio);
    setIsMediaPickerOpen(false);
    showToast('Media loaded into timeline');
  };

  const handleReset = () => {
    if (!activeMedia) return;
    updateActiveMedia({
      url: activeMedia.originalUrl,
      appliedTool: undefined,
      filterId: undefined,
      captionText: undefined,
    });
    setSelectedFilter('none');
    setBrightness(100);
    setContrast(100);
    setSaturation(100);
    setSplitPoints([]);
    showToast('Reset to original');
  };

  // -------------------------------------------------------------
  // EMPTY STATE: If no active media loaded yet
  // -------------------------------------------------------------
  if (!activeMedia) {
    return (
      <div className="min-h-screen bg-[#0e0f13] flex flex-col items-center justify-center p-4 select-none">
        <input
          ref={generalFileInputRef}
          type="file"
          accept="image/*,video/*"
          className="hidden"
          onChange={(e) => handleDirectFileInput(e)}
        />
        <input
          ref={photoFileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => handleDirectFileInput(e, 'photo')}
        />
        <input
          ref={videoFileInputRef}
          type="file"
          accept="video/*"
          className="hidden"
          onChange={(e) => handleDirectFileInput(e, 'video')}
        />

        <div className="w-full max-w-sm bg-[#16171f] border border-slate-800 rounded-3xl p-6 text-center space-y-5 shadow-2xl relative overflow-hidden">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-cyan-500 to-indigo-600 flex items-center justify-center text-slate-950 mx-auto shadow-lg shadow-cyan-500/20">
            <Scissors className="w-8 h-8 text-white -rotate-45" />
          </div>

          <div>
            <h2 className="text-xl font-black text-white">Open Project in Editor</h2>
            <p className="text-xs text-slate-400 mt-1">
              Select any video or photo from your device to begin CapCut-style timeline editing.
            </p>
          </div>

          <div className="flex flex-col gap-2.5">
            <button
              onClick={() => videoFileInputRef.current?.click()}
              className="w-full py-3 px-4 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-xs flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer"
            >
              <Video className="w-4 h-4 text-slate-950" />
              <span>Choose Video Clip</span>
            </button>

            <button
              onClick={() => photoFileInputRef.current?.click()}
              className="w-full py-3 px-4 rounded-xl bg-[#222430] hover:bg-slate-700 text-white font-bold text-xs flex items-center justify-center gap-2 border border-slate-700 transition-all cursor-pointer"
            >
              <ImageIcon className="w-4 h-4 text-cyan-400" />
              <span>Choose Photo</span>
            </button>

            <button
              onClick={() => {
                setMediaPickerType('all');
                setIsMediaPickerOpen(true);
              }}
              className="w-full py-2.5 px-4 rounded-xl bg-transparent hover:bg-slate-800/60 text-slate-300 font-semibold text-xs border border-slate-700/60 transition-all cursor-pointer"
            >
              <span>Browse Samples / Gallery</span>
            </button>
          </div>

          {onBack && (
            <button
              onClick={onBack}
              className="text-xs text-slate-400 hover:text-white flex items-center justify-center gap-1 mx-auto transition-colors pt-2"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Back to Home</span>
            </button>
          )}
        </div>

        <MediaPickerModal
          isOpen={isMediaPickerOpen}
          onClose={() => setIsMediaPickerOpen(false)}
          onMediaSelected={handleMediaSelected}
          targetType={mediaPickerType}
        />
      </div>
    );
  }

  // Active ratio class
  const currentRatioClass =
    ASPECT_RATIOS.find((r) => r.value === selectedRatio)?.class || 'aspect-[9/16]';

  // CSS Filter string calculation
  const getFilterStyle = () => {
    let style = '';
    if (selectedFilter !== 'none') {
      const f = PRESET_FILTERS.find((p) => p.id === selectedFilter);
      if (f?.cssFilter) style += `${f.cssFilter} `;
    }
    style += `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturation}%)`;
    return style.trim();
  };

  return (
    <div className="flex flex-col w-full max-w-lg mx-auto pb-28 pt-0 font-sans select-none bg-[#0e0f13] text-slate-100 min-h-screen">
      {/* Hidden File Inputs */}
      <input
        ref={generalFileInputRef}
        type="file"
        accept="image/*,video/*"
        className="hidden"
        onChange={(e) => handleDirectFileInput(e)}
      />
      <input
        ref={photoFileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => handleDirectFileInput(e, 'photo')}
      />
      <input
        ref={videoFileInputRef}
        type="file"
        accept="video/*"
        className="hidden"
        onChange={(e) => handleDirectFileInput(e, 'video')}
      />
      <input
        ref={audioFileInputRef}
        type="file"
        accept="audio/*"
        className="hidden"
        onChange={handleCustomAudio}
      />

      {/* ========================================================= */}
      {/* 1. CAPCUT TOP NAV BAR                                     */}
      {/* ========================================================= */}
      <div className="sticky top-0 z-30 flex items-center justify-between px-3.5 py-2.5 bg-[#121319]/95 backdrop-blur-md border-b border-slate-800/80">
        <div className="flex items-center gap-2">
          {onBack && (
            <button
              onClick={onBack}
              className="p-1.5 rounded-lg bg-[#1c1e28] text-slate-300 hover:text-white transition-colors cursor-pointer"
              title="Back"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
          )}
          <span className="text-xs font-black text-white tracking-wide truncate max-w-[140px]">
            {activeMedia.filename || 'Project Draft'}
          </span>
        </div>

        {/* Action icons & Export */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleReset}
            className="p-1.5 rounded-lg bg-[#1c1e28] text-slate-400 hover:text-white transition-colors cursor-pointer"
            title="Undo / Reset"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          <button
            onClick={() => {
              setMediaPickerType('all');
              setIsMediaPickerOpen(true);
            }}
            className="px-2.5 py-1.5 rounded-lg bg-[#1c1e28] border border-slate-700/80 text-[11px] font-bold text-slate-200 hover:text-white transition-colors cursor-pointer"
          >
            Replace
          </button>

          {/* Export Button (CapCut Signature Bright Blue/Cyan) */}
          <button
            onClick={() => setIsExportModalOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 active:scale-95 text-slate-950 font-black text-xs shadow-sm shadow-cyan-500/20 transition-all cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>Export</span>
          </button>
        </div>
      </div>

      {/* ========================================================= */}
      {/* 2. CAPCUT PLAYER VIEWPORT                                 */}
      {/* ========================================================= */}
      <div className="px-4 py-2 relative flex flex-col items-center">
        <div
          className={`relative w-full max-h-[46vh] ${currentRatioClass} bg-black rounded-2xl overflow-hidden border border-slate-800 flex items-center justify-center shadow-2xl`}
        >
          {/* Main Visual Display */}
          {isVideo && !isHoldingCompare ? (
            <video
              ref={videoRef}
              src={activeMedia.url}
              className="w-full h-full object-contain"
              playsInline
              loop
              style={{ filter: getFilterStyle() }}
              onTimeUpdate={(e) => {
                const vid = e.currentTarget;
                if (!Number.isNaN(vid.currentTime)) setCurrentTime(vid.currentTime);
                if (!Number.isNaN(vid.duration) && vid.duration > 0) setTotalDuration(vid.duration);
              }}
            />
          ) : (
            <img
              src={isHoldingCompare ? activeMedia.originalUrl : activeMedia.url}
              alt="Media Preview"
              className="w-full h-full object-contain transition-all"
              style={{ filter: isHoldingCompare ? 'none' : getFilterStyle() }}
            />
          )}

          {/* Dynamic CapCut Subtitle / Caption Overlay */}
          {activeMedia.captionText && !isHoldingCompare && (
            <div className="absolute inset-x-4 bottom-8 flex justify-center text-center pointer-events-none z-10">
              <div
                className={`px-4 py-2 rounded-xl text-center font-black transition-all ${
                  captionStyle === 'pop'
                    ? 'bg-black/75 text-amber-300 text-sm tracking-wide border-2 border-amber-400 shadow-xl drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]'
                    : captionStyle === 'glow'
                    ? 'bg-purple-950/80 text-cyan-300 text-sm tracking-wide border border-cyan-400 shadow-[0_0_15px_rgba(0,229,255,0.6)]'
                    : 'bg-black/80 text-white text-sm font-bold border border-white/20'
                }`}
              >
                <span>{activeMedia.captionText}</span>
              </div>
            </div>
          )}

          {/* Floating Compare Button */}
          <button
            onMouseDown={() => setIsHoldingCompare(true)}
            onMouseUp={() => setIsHoldingCompare(false)}
            onTouchStart={() => setIsHoldingCompare(true)}
            onTouchEnd={() => setIsHoldingCompare(false)}
            className="absolute top-2.5 right-2.5 px-2.5 py-1 rounded-full bg-black/70 backdrop-blur-md text-[10px] font-bold text-slate-300 hover:text-white border border-white/10 flex items-center gap-1 z-20 cursor-pointer"
          >
            <Eye className="w-3 h-3 text-cyan-400" />
            <span>Compare</span>
          </button>

          {/* Bottom Timecode & Ratio Pills */}
          <div className="absolute bottom-2.5 left-2.5 px-2 py-0.5 rounded-md bg-black/80 backdrop-blur-md text-[10px] font-mono font-bold text-white border border-white/10 z-20">
            {formatTime(currentTime)} / {formatTime(totalDuration)}
          </div>

          <div className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded-md bg-black/80 backdrop-blur-md text-[10px] font-bold text-cyan-300 border border-cyan-500/30 z-20">
            {selectedRatio}
          </div>

          {/* Center Play/Pause button on Tap */}
          <button
            type="button"
            onClick={togglePlayPause}
            className="absolute inset-0 flex items-center justify-center bg-black/10 hover:bg-black/25 transition-colors group cursor-pointer z-10"
          >
            <div className="w-12 h-12 rounded-full bg-cyan-500/90 group-hover:scale-110 flex items-center justify-center text-slate-950 shadow-lg shadow-cyan-500/30 transition-transform">
              {isPlaying ? (
                <Pause className="w-5 h-5 fill-slate-950" />
              ) : (
                <Play className="w-5 h-5 fill-slate-950 ml-0.5" />
              )}
            </div>
          </button>
        </div>
      </div>

      {/* ========================================================= */}
      {/* 3. CAPCUT SIGNATURE MULTI-TRACK TIMELINE                  */}
      {/* ========================================================= */}
      <div className="px-3 py-1 space-y-2">
        {/* Timeline Control Header (Play / Pause, Split, Time) */}
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-2">
            <button
              onClick={togglePlayPause}
              className="p-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold transition-all cursor-pointer shadow-sm shadow-cyan-500/20"
              title={isPlaying ? 'Pause' : 'Play'}
            >
              {isPlaying ? <Pause className="w-4 h-4 fill-slate-950" /> : <Play className="w-4 h-4 fill-slate-950 ml-0.5" />}
            </button>

            {/* Split Button (Cut at current playhead) */}
            <button
              onClick={handleSplitClip}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#1c1e28] hover:bg-[#252836] border border-slate-700/80 text-xs font-bold text-slate-200 hover:text-white transition-all cursor-pointer"
            >
              <Scissors className="w-3.5 h-3.5 text-cyan-400 -rotate-45" />
              <span>Split</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-mono font-bold text-cyan-400 bg-[#161720] px-2.5 py-1 rounded-lg border border-slate-800">
              {formatTime(currentTime)}
            </span>
          </div>
        </div>

        {/* Timeline Tracks Box */}
        <div className="relative rounded-2xl bg-[#14151c] border border-slate-800/90 p-2.5 overflow-hidden shadow-inner">
          {/* Time Ruler */}
          <div className="flex items-center justify-between text-[9px] font-mono text-slate-500 pb-1.5 border-b border-slate-800/60 px-1">
            <span>00:00</span>
            <span>00:03</span>
            <span>00:06</span>
            <span>00:09</span>
            <span>00:12</span>
            <span>{formatTime(totalDuration)}</span>
          </div>

          {/* Interactive Playhead Needle */}
          <div
            className="absolute top-2 bottom-2 w-0.5 bg-white shadow-[0_0_8px_white] z-20 pointer-events-none transition-all duration-75"
            style={{
              left: `${Math.min(96, Math.max(4, (currentTime / totalDuration) * 92 + 4))}%`,
            }}
          >
            <div className="w-3 h-3 bg-white rotate-45 -ml-1.5 -mt-1 shadow-md" />
          </div>

          {/* Track 1: Main Video / Photo Filmstrip Track */}
          <div className="mt-2 space-y-1.5">
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center justify-between px-1">
              <span className="flex items-center gap-1">
                <Film className="w-3 h-3 text-cyan-400" />
                <span>Video Track</span>
              </span>
              <span className="text-[9px] text-slate-500">{speedCurvesName(selectedSpeedCurve)} ({playbackSpeed}x)</span>
            </div>

            <div className="relative h-12 rounded-xl bg-slate-900 border-2 border-cyan-500/80 overflow-hidden flex items-center">
              {/* Thumbnail Strip Simulation */}
              <div className="absolute inset-0 flex items-center opacity-70">
                <img
                  src={activeMedia.originalUrl}
                  alt="Thumb 1"
                  className="w-1/4 h-full object-cover border-r border-slate-800"
                />
                <img
                  src={activeMedia.originalUrl}
                  alt="Thumb 2"
                  className="w-1/4 h-full object-cover border-r border-slate-800"
                />
                <img
                  src={activeMedia.originalUrl}
                  alt="Thumb 3"
                  className="w-1/4 h-full object-cover border-r border-slate-800"
                />
                <img
                  src={activeMedia.originalUrl}
                  alt="Thumb 4"
                  className="w-1/4 h-full object-cover"
                />
              </div>

              {/* Split Cut Marks */}
              {splitPoints.map((pt) => (
                <div
                  key={pt}
                  className="absolute top-0 bottom-0 w-1 bg-amber-400 z-10 shadow-sm"
                  style={{ left: `${(pt / totalDuration) * 100}%` }}
                  title={`Cut at ${formatTime(pt)}`}
                />
              ))}

              {/* Left & Right Trim Handles */}
              <div className="absolute top-0 bottom-0 left-0 w-2.5 bg-cyan-400 rounded-l flex items-center justify-center z-10 cursor-ew-resize">
                <div className="w-0.5 h-4 bg-slate-950 rounded-full" />
              </div>
              <div className="absolute top-0 bottom-0 right-0 w-2.5 bg-cyan-400 rounded-r flex items-center justify-center z-10 cursor-ew-resize">
                <div className="w-0.5 h-4 bg-slate-950 rounded-full" />
              </div>
            </div>
          </div>

          {/* Track 2: Audio Track */}
          <div className="mt-2 space-y-1">
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center justify-between px-1">
              <span className="flex items-center gap-1">
                <Music className="w-3 h-3 text-emerald-400" />
                <span>Audio Track</span>
              </span>
              <span className="text-[9px] text-emerald-400">{musicVolume}% Vol</span>
            </div>

            <div className="h-7 rounded-lg bg-emerald-950/60 border border-emerald-500/40 px-2 flex items-center justify-between overflow-hidden">
              <span className="text-[10px] font-bold text-emerald-300 truncate">
                {customAudioFileName ||
                  BUILT_IN_TRACKS.find((t) => t.id === selectedMusicTrackId)?.name ||
                  'No Audio Track'}
              </span>

              {/* Sound Wave Animation */}
              <div className="flex items-center gap-0.5 h-4 shrink-0">
                <div className={`w-0.5 h-3 bg-emerald-400 rounded-full ${isPlaying ? 'animate-pulse' : ''}`} />
                <div className={`w-0.5 h-4 bg-emerald-400 rounded-full ${isPlaying ? 'animate-bounce' : ''}`} />
                <div className={`w-0.5 h-2 bg-emerald-400 rounded-full ${isPlaying ? 'animate-pulse' : ''}`} />
                <div className={`w-0.5 h-3.5 bg-emerald-400 rounded-full ${isPlaying ? 'animate-bounce' : ''}`} />
                <div className={`w-0.5 h-1.5 bg-emerald-400 rounded-full ${isPlaying ? 'animate-pulse' : ''}`} />
              </div>
            </div>
          </div>

          {/* Track 3: Subtitles / Captions Track */}
          {activeMedia.captionText && (
            <div className="mt-2 space-y-1">
              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center justify-between px-1">
                <span className="flex items-center gap-1">
                  <Type className="w-3 h-3 text-amber-400" />
                  <span>Subtitle Track</span>
                </span>
                <span className="text-[9px] text-amber-300 capitalize">{captionStyle}</span>
              </div>

              <div className="h-6 rounded-lg bg-amber-950/60 border border-amber-500/40 px-2 flex items-center overflow-hidden">
                <span className="text-[10px] font-semibold text-amber-200 truncate">
                  {activeMedia.captionText}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ========================================================= */}
      {/* 4. CAPCUT EDITING TOOL STRIP                              */}
      {/* ========================================================= */}
      <div className="px-3 pt-2 pb-1">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          {[
            { id: 'beat_sync' as AIToolId, name: 'Audio', icon: Music },
            { id: 'stabilize' as AIToolId, name: 'Speed', icon: Gauge },
            { id: 'auto_captions' as AIToolId, name: 'Captions', icon: Type },
            { id: 'bg_remover' as AIToolId, name: 'Cutout', icon: Layers },
            { id: 'enhance' as AIToolId, name: 'Enhance', icon: Wand2 },
            { id: 'object_eraser' as AIToolId, name: 'Eraser', icon: Eraser },
            { id: 'styles' as AIToolId, name: 'Filters', icon: Palette },
            { id: 'trim_crop' as AIToolId, name: 'Ratio', icon: Crop },
          ].map((tool) => {
            const Icon = tool.icon;
            const isSelected = activeTool === tool.id;
            return (
              <button
                key={tool.id}
                type="button"
                onClick={() => {
                  setActiveTool(tool.id);
                }}
                className={`flex flex-col items-center justify-center gap-1 py-2 px-3.5 rounded-xl text-xs font-bold shrink-0 transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-cyan-500 text-slate-950 shadow-sm shadow-cyan-500/30'
                    : 'bg-[#181920] hover:bg-[#20222b] text-slate-300 hover:text-white border border-slate-800'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tool.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ========================================================= */}
      {/* 5. ACTIVE TOOL CONTROL DRAWER                             */}
      {/* ========================================================= */}
      <div className="px-3 pt-2">
        <div className="rounded-2xl bg-[#161720] border border-slate-800 p-4 shadow-lg space-y-4">
          {/* A. SPEED & VELOCITY DRAWER */}
          {activeTool === 'stabilize' && (
            <div className="space-y-3.5">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-black text-white flex items-center gap-1.5">
                    <Gauge className="w-4 h-4 text-cyan-400" />
                    <span>Speed &amp; Velocity Curves</span>
                  </h4>
                  <p className="text-[11px] text-slate-400">
                    Adjust playback rate or apply cinematic curve velocity
                  </p>
                </div>
                <span className="text-xs font-mono font-bold text-cyan-400 bg-cyan-950/80 px-2.5 py-1 rounded-lg border border-cyan-500/40">
                  {playbackSpeed}x
                </span>
              </div>

              {/* Speed Buttons */}
              <div className="grid grid-cols-6 gap-1.5">
                {SPEED_PRESETS.map((spd) => (
                  <button
                    key={spd}
                    type="button"
                    onClick={() => {
                      setPlaybackSpeed(spd);
                      showToast(`Speed set to ${spd}x`);
                    }}
                    className={`py-1.5 rounded-lg text-xs font-bold transition-colors ${
                      playbackSpeed === spd
                        ? 'bg-cyan-500 text-slate-950'
                        : 'bg-[#1e202a] text-slate-300 hover:text-white border border-slate-700/60'
                    }`}
                  >
                    {spd}x
                  </button>
                ))}
              </div>

              {/* CapCut Curve Presets */}
              <div className="space-y-1.5 pt-1">
                <span className="text-xs font-bold text-slate-300">Curve Velocity Presets:</span>
                <div className="grid grid-cols-3 gap-2">
                  {SPEED_CURVES.map((curve) => (
                    <button
                      key={curve.id}
                      type="button"
                      onClick={() => {
                        setSelectedSpeedCurve(curve.id);
                        showToast(`Applied ${curve.name} Curve`);
                      }}
                      className={`p-2 rounded-xl text-left border transition-all ${
                        selectedSpeedCurve === curve.id
                          ? 'bg-cyan-950/70 border-cyan-500 text-cyan-300'
                          : 'bg-[#1e202a] border-slate-800 text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      <div className="text-xs font-bold">{curve.name}</div>
                      <div className="text-[10px] text-slate-400 truncate">{curve.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleApplyTool('stabilize')}
                className="w-full py-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 active:scale-[0.99] text-slate-950 font-black text-xs flex items-center justify-center gap-2 transition-all shadow-sm cursor-pointer"
              >
                <Check className="w-4 h-4 stroke-[3]" />
                <span>Apply Velocity to Video</span>
              </button>
            </div>
          )}

          {/* B. AUDIO & MUSIC DRAWER */}
          {activeTool === 'beat_sync' && (
            <div className="space-y-3.5">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-black text-white flex items-center gap-1.5">
                    <Music className="w-4 h-4 text-emerald-400" />
                    <span>Soundtracks &amp; Audio</span>
                  </h4>
                  <p className="text-[11px] text-slate-400">
                    Add trending background beats, sound effects, or custom audio
                  </p>
                </div>
              </div>

              {/* Built-in Tracks Library */}
              <div className="grid grid-cols-2 gap-2">
                {BUILT_IN_TRACKS.map((track) => {
                  const isSelected = selectedMusicTrackId === track.id;
                  const isPlayingThis = isMusicPreviewPlaying && isSelected;
                  return (
                    <div
                      key={track.id}
                      onClick={() => setSelectedMusicTrackId(track.id)}
                      className={`p-2.5 rounded-xl border cursor-pointer transition-all flex items-center justify-between gap-2 ${
                        isSelected
                          ? 'border-emerald-500 bg-emerald-950/60 shadow-sm'
                          : 'border-slate-800 bg-[#1e202a] hover:border-slate-700'
                      }`}
                    >
                      <div className="min-w-0">
                        <span className="text-xs font-bold text-white block truncate">{track.name}</span>
                        <span className="text-[10px] text-emerald-400">{track.genre}</span>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleToggleMusic(track.id);
                        }}
                        className={`p-1.5 rounded-lg transition-colors shrink-0 ${
                          isPlayingThis
                            ? 'bg-emerald-500 text-slate-950'
                            : 'bg-slate-800 text-slate-300 hover:text-white'
                        }`}
                      >
                        {isPlayingThis ? <Square className="w-3 h-3 fill-current" /> : <Play className="w-3 h-3 fill-current" />}
                      </button>
                    </div>
                  );
                })}
              </div>

              {/* Custom Audio Upload */}
              <div className="p-3 rounded-xl border border-slate-800 bg-[#1e202a] flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-white block">
                    {customAudioFileName || 'Import Audio / Song'}
                  </span>
                  <span className="text-[10px] text-slate-400">MP3, WAV, AAC from device</span>
                </div>
                <button
                  type="button"
                  onClick={() => audioFileInputRef.current?.click()}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs border border-slate-700 transition-colors"
                >
                  {customAudioFileName ? 'Change' : 'Browse'}
                </button>
              </div>

              {/* Volume Slider */}
              <div className="flex items-center gap-3 bg-[#121319] p-2.5 rounded-xl border border-slate-800">
                <Volume2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span className="text-xs text-slate-400 font-medium">Volume:</span>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={musicVolume}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    setMusicVolume(v);
                    musicService.setVolume(v / 100);
                  }}
                  className="w-full accent-emerald-500 cursor-pointer"
                />
                <span className="text-xs font-mono font-bold text-slate-200 w-8 text-right">{musicVolume}%</span>
              </div>

              <button
                type="button"
                onClick={() => handleApplyTool('beat_sync')}
                className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 active:scale-[0.99] text-slate-950 font-black text-xs flex items-center justify-center gap-2 transition-all shadow-sm cursor-pointer"
              >
                <Check className="w-4 h-4 stroke-[3]" />
                <span>Apply Audio to Timeline</span>
              </button>
            </div>
          )}

          {/* C. AUTO CAPTIONS & SUBTITLES */}
          {activeTool === 'auto_captions' && (
            <div className="space-y-3.5">
              <div>
                <h4 className="text-sm font-black text-white flex items-center gap-1.5">
                  <Type className="w-4 h-4 text-amber-400" />
                  <span>Dynamic Animated Captions</span>
                </h4>
                <p className="text-[11px] text-slate-400">
                  Generate animated TikTok and Reels subtitles with kinetic styles
                </p>
              </div>

              <textarea
                rows={2}
                value={captionText}
                onChange={(e) => setCaptionText(e.target.value)}
                placeholder="Enter caption text or auto-transcribe from video..."
                className="w-full p-3 rounded-xl bg-[#121319] border border-slate-800 text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-amber-400 resize-none"
              />

              {/* Style Selector */}
              <div className="grid grid-cols-3 gap-2">
                {CAPTION_STYLES.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setCaptionStyle(c.id as any)}
                    className={`p-2.5 rounded-xl border text-left transition-all ${
                      captionStyle === c.id
                        ? 'bg-amber-950/70 border-amber-400 text-amber-300'
                        : 'bg-[#1e202a] border-slate-800 text-slate-300'
                    }`}
                  >
                    <div className="text-xs font-bold">{c.name}</div>
                    <div className="text-[10px] text-slate-400 truncate">{c.desc}</div>
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => handleApplyTool('auto_captions')}
                className="w-full py-3 rounded-xl bg-amber-400 hover:bg-amber-300 active:scale-[0.99] text-slate-950 font-black text-xs flex items-center justify-center gap-2 transition-all shadow-sm cursor-pointer"
              >
                <Check className="w-4 h-4 stroke-[3]" />
                <span>Apply Captions to Video</span>
              </button>
            </div>
          )}

          {/* D. CUTOUT & REMOVE BACKGROUND */}
          {activeTool === 'bg_remover' && (
            <div className="space-y-3.5">
              <div>
                <h4 className="text-sm font-black text-white flex items-center gap-1.5">
                  <Layers className="w-4 h-4 text-emerald-400" />
                  <span>Cutout &amp; Backdrop</span>
                </h4>
                <p className="text-[11px] text-slate-400">
                  Extract subject instantly and place over studio or aesthetic backdrops
                </p>
              </div>

              <div className="grid grid-cols-3 gap-2 max-h-48 overflow-y-auto">
                {PRESET_BACKGROUNDS.map((bg) => (
                  <div
                    key={bg.id}
                    onClick={() => setSelectedBg(bg)}
                    className={`p-2 rounded-xl border cursor-pointer text-center transition-all ${
                      selectedBg.id === bg.id
                        ? 'bg-emerald-950/70 border-emerald-400 text-emerald-300'
                        : 'bg-[#1e202a] border-slate-800 text-slate-300'
                    }`}
                  >
                    <span className="text-xs font-bold truncate block">{bg.name}</span>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={() => handleApplyTool('bg_remover')}
                className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 active:scale-[0.99] text-slate-950 font-black text-xs flex items-center justify-center gap-2 transition-all shadow-sm cursor-pointer"
              >
                <Check className="w-4 h-4 stroke-[3]" />
                <span>Apply Cutout</span>
              </button>
            </div>
          )}

          {/* E. 4K QUALITY ENHANCER */}
          {activeTool === 'enhance' && (
            <div className="space-y-3.5">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-black text-white flex items-center gap-1.5">
                    <Wand2 className="w-4 h-4 text-cyan-400" />
                    <span>4K Quality Enhancer</span>
                  </h4>
                  <p className="text-[11px] text-slate-400">
                    Fix blur, sharpen portraits, and upscale to 4K resolution
                  </p>
                </div>
                <span className="text-xs font-mono font-bold text-cyan-400 bg-cyan-950/80 px-2.5 py-1 rounded-lg border border-cyan-500/40">
                  {enhanceAmount}%
                </span>
              </div>

              <input
                type="range"
                min="30"
                max="100"
                value={enhanceAmount}
                onChange={(e) => setEnhanceAmount(Number(e.target.value))}
                className="w-full accent-cyan-400 cursor-pointer"
              />

              <button
                type="button"
                onClick={() => handleApplyTool('enhance')}
                className="w-full py-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 active:scale-[0.99] text-slate-950 font-black text-xs flex items-center justify-center gap-2 transition-all shadow-sm cursor-pointer"
              >
                <Check className="w-4 h-4 stroke-[3]" />
                <span>Enhance to 4K</span>
              </button>
            </div>
          )}

          {/* F. MAGIC OBJECT ERASER */}
          {activeTool === 'object_eraser' && (
            <div className="space-y-3.5">
              <div>
                <h4 className="text-sm font-black text-white flex items-center gap-1.5">
                  <Eraser className="w-4 h-4 text-pink-400" />
                  <span>Object Eraser Brush</span>
                </h4>
                <p className="text-[11px] text-slate-400">
                  Paint over unwanted clutter or photobombers to remove them
                </p>
              </div>

              <div className="relative rounded-xl overflow-hidden bg-black aspect-video flex items-center justify-center">
                <ObjectEraserCanvas
                  imageUrl={activeMedia.url}
                  aspectRatioClass={currentRatioClass}
                  onApplyErase={(maskDataUrl: string) => handleApplyTool('object_eraser', maskDataUrl)}
                />
              </div>
            </div>
          )}

          {/* G. FILTERS & LUTS */}
          {activeTool === 'styles' && (
            <div className="space-y-3.5">
              <div>
                <h4 className="text-sm font-black text-white flex items-center gap-1.5">
                  <Palette className="w-4 h-4 text-amber-400" />
                  <span>Cinematic Filters &amp; Color Grading</span>
                </h4>
                <p className="text-[11px] text-slate-400">
                  Professional color LUTs and tonal curves
                </p>
              </div>

              <div className="grid grid-cols-3 gap-2 max-h-48 overflow-y-auto">
                <div
                  onClick={() => setSelectedFilter('none')}
                  className={`p-2 rounded-xl border cursor-pointer text-center transition-all ${
                    selectedFilter === 'none'
                      ? 'bg-amber-950/70 border-amber-400 text-amber-300'
                      : 'bg-[#1e202a] border-slate-800 text-slate-300'
                  }`}
                >
                  <span className="text-xs font-bold">Original</span>
                </div>
                {PRESET_FILTERS.map((f) => (
                  <div
                    key={f.id}
                    onClick={() => setSelectedFilter(f.id)}
                    className={`p-2 rounded-xl border cursor-pointer text-center transition-all ${
                      selectedFilter === f.id
                        ? 'bg-amber-950/70 border-amber-400 text-amber-300'
                        : 'bg-[#1e202a] border-slate-800 text-slate-300'
                    }`}
                  >
                    <span className="text-xs font-bold truncate block">{f.name}</span>
                  </div>
                ))}
              </div>

              {/* Adjust sliders */}
              <div className="space-y-2 pt-1 border-t border-slate-800">
                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span>Brightness</span>
                  <span className="text-white font-mono">{brightness}%</span>
                </div>
                <input
                  type="range"
                  min="50"
                  max="150"
                  value={brightness}
                  onChange={(e) => setBrightness(Number(e.target.value))}
                  className="w-full accent-amber-400 cursor-pointer"
                />

                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span>Contrast</span>
                  <span className="text-white font-mono">{contrast}%</span>
                </div>
                <input
                  type="range"
                  min="50"
                  max="150"
                  value={contrast}
                  onChange={(e) => setContrast(Number(e.target.value))}
                  className="w-full accent-amber-400 cursor-pointer"
                />

                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span>Saturation</span>
                  <span className="text-white font-mono">{saturation}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="200"
                  value={saturation}
                  onChange={(e) => setSaturation(Number(e.target.value))}
                  className="w-full accent-amber-400 cursor-pointer"
                />
              </div>

              <button
                type="button"
                onClick={() => handleApplyTool('styles')}
                className="w-full py-3 rounded-xl bg-amber-400 hover:bg-amber-300 active:scale-[0.99] text-slate-950 font-black text-xs flex items-center justify-center gap-2 transition-all shadow-sm cursor-pointer"
              >
                <Check className="w-4 h-4 stroke-[3]" />
                <span>Apply Filter Grade</span>
              </button>
            </div>
          )}

          {/* H. RATIO & SOCIAL FORMAT */}
          {activeTool === 'trim_crop' && (
            <div className="space-y-3.5">
              <div>
                <h4 className="text-sm font-black text-white flex items-center gap-1.5">
                  <Crop className="w-4 h-4 text-cyan-400" />
                  <span>Canvas Aspect Ratio</span>
                </h4>
                <p className="text-[11px] text-slate-400">
                  Set canvas dimensions for TikTok, YouTube, Instagram Reels, or Feed
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {ASPECT_RATIOS.map((ratio) => {
                  const isSelected = selectedRatio === ratio.value;
                  return (
                    <div
                      key={ratio.value}
                      onClick={() => {
                        setSelectedRatio(ratio.value);
                        updateActiveMedia({ aspectRatio: ratio.value });
                        showToast(`Aspect ratio set to ${ratio.label}`);
                      }}
                      className={`p-3 rounded-xl border cursor-pointer transition-all ${
                        isSelected
                          ? 'border-cyan-500 bg-cyan-950/70 text-cyan-300 shadow-sm'
                          : 'border-slate-800 bg-[#1e202a] text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      <div className="text-xs font-bold text-white">{ratio.label}</div>
                      <div className="text-[10px] text-slate-400 mt-0.5">{ratio.value}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Processing Modal Overlay */}
      <ProcessingModal
        isOpen={isProcessing}
        stageMessage={processingStage}
        progress={processingProgress}
        toolName="Studio Engine"
      />

      {/* Export & Save Modal */}
      <ExportModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        mediaUrl={activeMedia.url}
        originalUrl={activeMedia.originalUrl}
        mediaType={activeMedia.type}
        aspectRatio={selectedRatio}
        toolName="CapCut Studio"
      />

      {/* Media Picker Modal */}
      <MediaPickerModal
        isOpen={isMediaPickerOpen}
        onClose={() => setIsMediaPickerOpen(false)}
        onMediaSelected={handleMediaSelected}
        targetType={mediaPickerType}
      />
    </div>
  );
};

function speedCurvesName(id: string): string {
  switch (id) {
    case 'montage':
      return 'Montage Curve';
    case 'hero':
      return 'Hero Slow-Mo';
    case 'bullet':
      return 'Bullet Time';
    case 'flash':
      return 'Flash Cut';
    default:
      return 'Standard';
  }
}
