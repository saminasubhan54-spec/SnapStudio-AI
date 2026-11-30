import React, { useState } from 'react';
import {
  Download,
  Crown,
  X,
  MessageCircle,
  Video,
  CheckCircle2,
} from 'lucide-react';
import { Share } from '@capacitor/share';
import { useApp } from '../context/AppContext';
import { isPlayableVideoUrl } from '../services/aiProcessor';
import { monetizationService } from '../services/monetizationService';
import type { AspectRatio, ResolutionOption, SavedProject } from '../types';
import confetti from 'canvas-confetti';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  mediaUrl: string;
  originalUrl: string;
  mediaType: 'photo' | 'video';
  aspectRatio?: AspectRatio;
  toolName?: string;
}

export const ExportModal: React.FC<ExportModalProps> = ({
  isOpen,
  onClose,
  mediaUrl,
  originalUrl,
  mediaType,
  aspectRatio = '4:5',
  toolName = 'AI Studio',
}) => {
  const {
    userCredits,
    deductCredits,
    saveProjectToHistory,
    showToast,
    setIsProModalOpen,
    triggerRewardedAd,
    preferences,
  } = useApp();

  const [resolution, setResolution] = useState<ResolutionOption>(preferences.defaultExportQuality);
  const [unlockedHdViaAd, setUnlockedHdViaAd] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [isExportComplete, setIsExportComplete] = useState(false);

  if (!isOpen) return null;

  // Watermark status based on tier and resolution
  const hasWatermark = !userCredits.isPro && resolution === '720p';

  const handleSelectResolution = (res: ResolutionOption) => {
    if (res === '4k' && !userCredits.isPro && userCredits.balance < 2) {
      setIsProModalOpen(true);
      return;
    }
    setResolution(res);
  };

  const handleUnlock1080pAd = () => {
    triggerRewardedAd('export_unlock', () => {
      setUnlockedHdViaAd(true);
      setResolution('1080p');
    });
  };

  const handleExportAndSave = async () => {
    setIsExporting(true);

    try {
      // Deduct credits if 4K for non-pro
      if (resolution === '4k' && !userCredits.isPro) {
        const deducted = await deductCredits(2);
        if (!deducted) {
          setIsExporting(false);
          return;
        }
      }

      await new Promise((r) => setTimeout(r, 800)); // Simulate render encoding

      // Create saved project record
      const newProject: SavedProject = {
        id: `proj_${Date.now()}`,
        title: `${toolName} Export`,
        type: mediaType,
        originalMediaUrl: originalUrl,
        processedMediaUrl: mediaUrl,
        thumbnailUrl: mediaUrl,
        appliedTool: 'custom',
        toolName: toolName,
        createdAt: Date.now(),
        resolution: resolution,
        aspectRatio: aspectRatio,
        hasWatermark: hasWatermark,
      };

      await saveProjectToHistory(newProject);
      setIsExportComplete(true);

      try {
        confetti({
          particleCount: 120,
          spread: 80,
          origin: { y: 0.6 },
        });
      } catch {
        // ignore
      }

      // Smart interstitial ad trigger *after* export completion for non-pro
      if (!userCredits.isPro) {
        setTimeout(() => {
          monetizationService.showPostExportInterstitial();
        }, 1000);
      }
    } finally {
      setIsExporting(false);
    }
  };

  const handleNativeShare = async (platformName?: string) => {
    try {
      const canShare = await Share.canShare();
      if (canShare.value) {
        await Share.share({
          title: 'Created with SnapStudio AI',
          text: `Check out my ${toolName} creation on SnapStudio AI! ✨`,
          url: mediaUrl,
          dialogTitle: platformName ? `Share to ${platformName}` : 'Share SnapStudio Creation',
        });
      } else {
        downloadFile();
      }
    } catch {
      downloadFile();
    }
  };

  const downloadFile = () => {
    const isVideo = isPlayableVideoUrl(mediaUrl, mediaType);
    const link = document.createElement('a');
    link.href = mediaUrl;
    link.download = `snapstudio_${Date.now()}.${isVideo ? (mediaUrl.startsWith('blob:') ? 'webm' : 'mp4') : 'jpg'}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Media downloaded to device!');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-xl animate-fade-in overflow-y-auto">
      <div className="relative w-full max-w-md my-auto bg-slate-900 border border-slate-700/80 rounded-3xl p-5 sm:p-6 shadow-2xl flex flex-col max-h-[92vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-xl font-extrabold text-white">Export &amp; Save</h3>
            <p className="text-xs text-slate-400">Choose quality and save or share</p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full bg-slate-800 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Media Preview Card */}
        <div className="relative w-full aspect-video rounded-2xl overflow-hidden bg-slate-950 border border-slate-800 mb-5 flex items-center justify-center shadow-inner">
          {isPlayableVideoUrl(mediaUrl, mediaType) ? (
            <video
              src={mediaUrl}
              className="w-full h-full object-contain"
              autoPlay
              loop
              muted
              playsInline
              controls
            />
          ) : (
            <img
              src={mediaUrl}
              alt="Export preview"
              className="w-full h-full object-contain"
            />
          )}

          {hasWatermark && (
            <div className="absolute bottom-3 right-3 bg-black/70 backdrop-blur-md px-2 py-0.5 rounded text-[9px] font-bold text-white border border-white/20">
              SnapStudio AI
            </div>
          )}

          <div className="absolute top-2 left-2 bg-slate-900/80 backdrop-blur-sm px-2 py-0.5 rounded text-[10px] font-semibold text-slate-300">
            {resolution.toUpperCase()} Preview
          </div>
        </div>

        {/* Resolution Options */}
        <div className="space-y-2.5 mb-5">
          <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
            Export Quality
          </label>

          {/* 720p */}
          <div
            onClick={() => handleSelectResolution('720p')}
            className={`p-3 rounded-2xl border cursor-pointer flex items-center justify-between transition-all ${
              resolution === '720p'
                ? 'bg-indigo-950/40 border-indigo-500 shadow-glow-primary'
                : 'bg-slate-800/40 border-slate-700/60'
            }`}
          >
            <div className="flex items-center gap-3">
              <div
                className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                  resolution === '720p' ? 'border-indigo-400 bg-indigo-500' : 'border-slate-600'
                }`}
              >
                {resolution === '720p' && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
              </div>
              <div>
                <div className="text-xs font-bold text-white">720p Standard</div>
                <div className="text-[10px] text-slate-400">Standard HD • Watermarked</div>
              </div>
            </div>
            <span className="text-[11px] font-semibold text-slate-400 bg-slate-800 px-2 py-0.5 rounded-md">
              Free
            </span>
          </div>

          {/* 1080p */}
          <div
            onClick={() => handleSelectResolution('1080p')}
            className={`p-3 rounded-2xl border cursor-pointer flex items-center justify-between transition-all ${
              resolution === '1080p'
                ? 'bg-indigo-950/40 border-indigo-500 shadow-glow-primary'
                : 'bg-slate-800/40 border-slate-700/60'
            }`}
          >
            <div className="flex items-center gap-3">
              <div
                className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                  resolution === '1080p' ? 'border-indigo-400 bg-indigo-500' : 'border-slate-600'
                }`}
              >
                {resolution === '1080p' && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
              </div>
              <div>
                <div className="text-xs font-bold text-white flex items-center gap-1.5">
                  <span>1080p Full HD</span>
                  <span className="text-[9px] bg-emerald-500/20 text-emerald-400 px-1 rounded border border-emerald-500/30">
                    No Watermark
                  </span>
                </div>
                <div className="text-[10px] text-slate-400">Crystal clear • Crisp HD</div>
              </div>
            </div>

            {userCredits.isPro || unlockedHdViaAd ? (
              <span className="text-[11px] font-semibold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-md border border-emerald-500/20">
                Unlocked ✓
              </span>
            ) : (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleUnlock1080pAd();
                }}
                className="text-[10px] font-bold text-emerald-400 bg-emerald-500/20 border border-emerald-500/40 hover:bg-emerald-500/30 px-2 py-1 rounded-lg flex items-center gap-1"
              >
                <Video className="w-3 h-3" />
                <span>Watch Ad</span>
              </button>
            )}
          </div>

          {/* 4K Ultra HD */}
          <div
            onClick={() => handleSelectResolution('4k')}
            className={`p-3 rounded-2xl border cursor-pointer flex items-center justify-between transition-all ${
              resolution === '4k'
                ? 'bg-indigo-950/40 border-indigo-500 shadow-glow-primary'
                : 'bg-slate-800/40 border-slate-700/60'
            }`}
          >
            <div className="flex items-center gap-3">
              <div
                className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                  resolution === '4k' ? 'border-indigo-400 bg-indigo-500' : 'border-slate-600'
                }`}
              >
                {resolution === '4k' && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
              </div>
              <div>
                <div className="text-xs font-bold text-white flex items-center gap-1.5">
                  <span>4K Cinema Ultra HD</span>
                  <Crown className="w-3 h-3 text-amber-400" />
                </div>
                <div className="text-[10px] text-slate-400">Maximum resolution & detail</div>
              </div>
            </div>

            {userCredits.isPro ? (
              <span className="text-[11px] font-semibold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-md border border-amber-500/20">
                PRO VIP
              </span>
            ) : (
              <span className="text-[10px] font-bold text-amber-300 bg-amber-500/20 border border-amber-500/30 px-2 py-0.5 rounded-md">
                2 Credits
              </span>
            )}
          </div>
        </div>

        {/* Action Button: Export or Success */}
        {isExportComplete ? (
          <div className="space-y-3">
            <div className="p-3 bg-emerald-500/20 border border-emerald-500/40 rounded-2xl text-emerald-300 text-xs font-semibold flex items-center justify-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>Project Saved to Studio Gallery!</span>
            </div>

            {/* Share Sheet Shortcuts */}
            <div className="grid grid-cols-4 gap-2">
              <button
                onClick={() => handleNativeShare('Instagram')}
                className="p-2.5 rounded-2xl bg-slate-800 hover:bg-slate-700 border border-slate-700 flex flex-col items-center justify-center gap-1 transition-all group"
              >
                <div className="w-4 h-4 rounded-md bg-gradient-to-tr from-amber-500 via-rose-500 to-purple-600 flex items-center justify-center text-white text-[9px] font-bold">
                  IG
                </div>
                <span className="text-[10px] text-slate-300">Instagram</span>
              </button>

              <button
                onClick={() => handleNativeShare('WhatsApp')}
                className="p-2.5 rounded-2xl bg-slate-800 hover:bg-slate-700 border border-slate-700 flex flex-col items-center justify-center gap-1 transition-all group"
              >
                <MessageCircle className="w-4 h-4 text-emerald-400 group-hover:scale-110 transition-transform" />
                <span className="text-[10px] text-slate-300">WhatsApp</span>
              </button>

              <button
                onClick={() => handleNativeShare('TikTok')}
                className="p-2.5 rounded-2xl bg-slate-800 hover:bg-slate-700 border border-slate-700 flex flex-col items-center justify-center gap-1 transition-all group"
              >
                <Video className="w-4 h-4 text-cyan-400 group-hover:scale-110 transition-transform" />
                <span className="text-[10px] text-slate-300">TikTok</span>
              </button>

              <button
                onClick={downloadFile}
                className="p-2.5 rounded-2xl bg-slate-800 hover:bg-slate-700 border border-slate-700 flex flex-col items-center justify-center gap-1 transition-all group"
              >
                <Download className="w-4 h-4 text-indigo-400 group-hover:scale-110 transition-transform" />
                <span className="text-[10px] text-slate-300">Save File</span>
              </button>
            </div>

            <button
              onClick={onClose}
              className="w-full py-3 rounded-2xl font-bold text-xs bg-slate-800 text-slate-200 hover:bg-slate-700 transition-colors"
            >
              Done
            </button>
          </div>
        ) : (
          <button
            onClick={handleExportAndSave}
            disabled={isExporting}
            className="w-full py-3.5 px-4 rounded-2xl font-bold text-sm text-white bg-gradient-to-r from-indigo-500 to-purple-600 hover:brightness-110 active:scale-[0.99] shadow-lg shadow-indigo-500/25 flex items-center justify-center gap-2 transition-all disabled:opacity-50"
          >
            <Download className="w-4 h-4" />
            {isExporting ? 'Saving...' : `Export & Save (${resolution.toUpperCase()})`}
          </button>
        )}
      </div>
    </div>
  );
};
