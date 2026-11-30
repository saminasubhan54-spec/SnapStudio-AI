import React, { useRef, useState } from 'react';
import { Camera, Image as ImageIcon, Upload, Video, X, Sparkles } from 'lucide-react';
import { Camera as CapCamera, CameraResultType, CameraSource } from '@capacitor/camera';
import type { MediaType, AspectRatio } from '../types';

interface SamplePresetItem {
  name: string;
  type: MediaType;
  url: string;
  aspectRatio: AspectRatio;
  category?: string;
}

export interface MediaPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onMediaSelected: (media: {
    url: string;
    originalUrl: string;
    type: MediaType;
    aspectRatio: AspectRatio;
    filename: string;
  }) => void;
  targetType?: 'photo' | 'video' | 'all';
  title?: string;
  subtitle?: string;
}

// Curated high quality presets for instant one-tap testing
const SAMPLE_PRESETS: SamplePresetItem[] = [
  {
    name: 'Studio Portrait',
    type: 'photo',
    url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=900&auto=format&fit=crop&q=85',
    aspectRatio: '4:5',
    category: 'Portrait',
  },
  {
    name: 'Cyber Street',
    type: 'photo',
    url: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=900&auto=format&fit=crop&q=85',
    aspectRatio: '16:9',
    category: 'Cinematic',
  },
  {
    name: 'Product Cutout',
    type: 'photo',
    url: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=900&auto=format&fit=crop&q=85',
    aspectRatio: '1:1',
    category: 'Product',
  },
  {
    name: 'Summer Sunset',
    type: 'photo',
    url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=900&auto=format&fit=crop&q=85',
    aspectRatio: '16:9',
    category: 'Landscape',
  },
  {
    name: 'Shorts Reel Clip',
    type: 'video',
    url: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=900&auto=format&fit=crop&q=85',
    aspectRatio: '9:16',
    category: 'Reel',
  },
];

export const MediaPickerModal: React.FC<MediaPickerModalProps> = ({
  isOpen,
  onClose,
  onMediaSelected,
  targetType = 'all',
  title,
  subtitle,
}) => {
  const [activeTab, setActiveTab] = useState<'all' | 'photo' | 'video'>(targetType);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const photoInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const currentTab = targetType !== 'all' ? targetType : activeTab;

  // Use Capacitor Camera plugin with camera
  const handleTakeCamera = async () => {
    try {
      const image = await CapCamera.getPhoto({
        quality: 90,
        allowEditing: false,
        resultType: CameraResultType.Uri,
        source: CameraSource.Camera,
      });

      if (image.webPath) {
        onMediaSelected({
          url: image.webPath,
          originalUrl: image.webPath,
          type: 'photo',
          aspectRatio: '4:5',
          filename: `camera_${Date.now()}.jpg`,
        });
        onClose();
      }
    } catch (err) {
      console.warn('Camera dismissed or fallback needed', err);
      photoInputRef.current?.click();
    }
  };

  // Use Capacitor Camera plugin for Gallery
  const handlePickGallery = async () => {
    try {
      const image = await CapCamera.getPhoto({
        quality: 90,
        allowEditing: false,
        resultType: CameraResultType.Uri,
        source: CameraSource.Photos,
      });

      if (image.webPath) {
        onMediaSelected({
          url: image.webPath,
          originalUrl: image.webPath,
          type: 'photo',
          aspectRatio: '4:5',
          filename: `gallery_${Date.now()}.jpg`,
        });
        onClose();
      }
    } catch (err) {
      console.warn('Gallery picker dismissed or browser fallback', err);
      photoInputRef.current?.click();
    }
  };

  const handlePickVideo = () => {
    videoInputRef.current?.click();
  };

  const handleFileInputChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    forcedType?: MediaType
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const isVideo = forcedType ? forcedType === 'video' : file.type.startsWith('video');
    const objectUrl = URL.createObjectURL(file);

    onMediaSelected({
      url: objectUrl,
      originalUrl: objectUrl,
      type: isVideo ? 'video' : 'photo',
      aspectRatio: isVideo ? '9:16' : '4:5',
      filename: file.name,
    });
    e.target.value = '';
    onClose();
  };

  const handleSelectSample = (sample: SamplePresetItem) => {
    onMediaSelected({
      url: sample.url,
      originalUrl: sample.url,
      type: sample.type,
      aspectRatio: sample.aspectRatio,
      filename: `${sample.name.toLowerCase().replace(/\s+/g, '_')}.${sample.type === 'video' ? 'mp4' : 'jpg'}`,
    });
    onClose();
  };

  const displayedPresets = SAMPLE_PRESETS.filter((p) => {
    if (currentTab === 'photo') return p.type === 'photo';
    if (currentTab === 'video') return p.type === 'video';
    return true;
  });

  const modalTitle =
    title ||
    (currentTab === 'photo'
      ? 'Upload Photo'
      : currentTab === 'video'
        ? 'Upload Video'
        : 'Import Media');

  const modalSubtitle =
    subtitle ||
    (currentTab === 'photo'
      ? 'Pick a photo from your gallery or camera to edit and enhance'
      : currentTab === 'video'
        ? 'Pick a video clip to add captions, smooth motion, or resize'
        : 'Select a photo or video from your device to begin editing');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-xl animate-fade-in">
      <div className="relative w-full max-w-md bg-slate-900 border border-slate-700/80 rounded-3xl p-5 shadow-2xl flex flex-col">
        {/* Hidden file inputs supporting all standard formats */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*,video/*"
          className="hidden"
          onChange={(e) => handleFileInputChange(e)}
        />
        <input
          ref={photoInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => handleFileInputChange(e, 'photo')}
        />
        <input
          ref={videoInputRef}
          type="file"
          accept="video/*"
          className="hidden"
          onChange={(e) => handleFileInputChange(e, 'video')}
        />

        {/* Header */}
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              {currentTab === 'photo' ? (
                <ImageIcon className="w-5 h-5 text-indigo-400" />
              ) : currentTab === 'video' ? (
                <Video className="w-5 h-5 text-purple-400" />
              ) : (
                <Sparkles className="w-5 h-5 text-amber-400" />
              )}
              <span>{modalTitle}</span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">{modalSubtitle}</p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full bg-slate-800 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Optional Tab Selector when targetType is 'all' */}
        {targetType === 'all' && (
          <div className="flex bg-slate-950 p-1 rounded-xl mb-4 border border-slate-800">
            <button
              onClick={() => setActiveTab('all')}
              className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all ${
                activeTab === 'all'
                  ? 'bg-indigo-600 text-white shadow'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              All Media
            </button>
            <button
              onClick={() => setActiveTab('photo')}
              className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all ${
                activeTab === 'photo'
                  ? 'bg-indigo-600 text-white shadow'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Photos
            </button>
            <button
              onClick={() => setActiveTab('video')}
              className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all ${
                activeTab === 'video'
                  ? 'bg-purple-600 text-white shadow'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Videos
            </button>
          </div>
        )}

        {/* Primary Action Buttons */}
        <div className="grid grid-cols-2 gap-3 mb-3">
          {currentTab !== 'video' && (
            <button
              onClick={handleTakeCamera}
              className="p-4 rounded-2xl bg-slate-800/80 border border-slate-700/80 hover:border-indigo-500/80 hover:bg-slate-800 flex flex-col items-center justify-center gap-2 group transition-all active:scale-95"
            >
              <div className="w-11 h-11 rounded-xl bg-indigo-500/15 text-indigo-400 group-hover:bg-indigo-500 group-hover:text-white flex items-center justify-center transition-colors shadow-glow-primary">
                <Camera className="w-5 h-5" />
              </div>
              <span className="text-xs font-bold text-slate-200">Take Photo</span>
              <span className="text-[10px] text-slate-400">Camera</span>
            </button>
          )}

          {currentTab !== 'video' && (
            <button
              onClick={handlePickGallery}
              className="p-4 rounded-2xl bg-slate-800/80 border border-slate-700/80 hover:border-indigo-500/80 hover:bg-slate-800 flex flex-col items-center justify-center gap-2 group transition-all active:scale-95"
            >
              <div className="w-11 h-11 rounded-xl bg-indigo-500/15 text-indigo-400 group-hover:bg-indigo-500 group-hover:text-white flex items-center justify-center transition-colors shadow-glow-primary">
                <ImageIcon className="w-5 h-5" />
              </div>
              <span className="text-xs font-bold text-slate-200">Photo Gallery</span>
              <span className="text-[10px] text-slate-400">JPG, PNG, WebP</span>
            </button>
          )}

          {currentTab !== 'photo' && (
            <button
              onClick={handlePickVideo}
              className={`p-4 rounded-2xl bg-slate-800/80 border border-slate-700/80 hover:border-purple-500/80 hover:bg-slate-800 flex flex-col items-center justify-center gap-2 group transition-all active:scale-95 ${
                currentTab === 'video' ? 'col-span-2' : ''
              }`}
            >
              <div className="w-11 h-11 rounded-xl bg-purple-500/15 text-purple-400 group-hover:bg-purple-500 group-hover:text-white flex items-center justify-center transition-colors shadow-glow-primary">
                <Video className="w-5 h-5" />
              </div>
              <span className="text-xs font-bold text-slate-200">Choose Video from Gallery</span>
              <span className="text-[10px] text-slate-400">MP4, MOV, WebM</span>
            </button>
          )}
        </div>

        {/* Direct File Picker Prompt */}
        <button
          onClick={() => {
            if (currentTab === 'photo') {
              photoInputRef.current?.click();
            } else if (currentTab === 'video') {
              videoInputRef.current?.click();
            } else {
              fileInputRef.current?.click();
            }
          }}
          className="w-full py-2.5 px-4 rounded-xl bg-slate-800/50 border border-dashed border-slate-600 hover:border-indigo-400 text-slate-300 text-xs font-medium flex items-center justify-center gap-2 mb-4 transition-colors hover:text-white"
        >
          <Upload className="w-4 h-4 text-indigo-400" />
          <span>
            {currentTab === 'photo'
              ? 'Browse Image Files (JPG, PNG, WebP)'
              : currentTab === 'video'
                ? 'Browse Video Files (MP4, MOV, WebM)'
                : 'Browse Files or Videos from Device Storage'}
          </span>
        </button>

        {/* Sample Presets */}
        <div>
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>
              {currentTab === 'video'
                ? 'Try Sample Video Reel'
                : currentTab === 'photo'
                  ? 'Try Sample Photos'
                  : 'Try with High-Res Presets'}
            </span>
          </div>

          <div
            className={`grid gap-2 ${
              displayedPresets.length === 1 ? 'grid-cols-1' : 'grid-cols-4 sm:grid-cols-5'
            }`}
          >
            {displayedPresets.map((sample, idx) => (
              <div
                key={idx}
                onClick={() => handleSelectSample(sample)}
                className="group cursor-pointer flex flex-col items-center text-center"
              >
                <div className="relative w-full aspect-square rounded-xl overflow-hidden border border-slate-700 group-hover:border-indigo-500 group-hover:scale-105 transition-all shadow-md">
                  <img
                    src={sample.url}
                    alt={sample.name}
                    className="w-full h-full object-cover"
                  />
                  {sample.type === 'video' && (
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                      <Video className="w-4 h-4 text-white" />
                    </div>
                  )}
                  <div className="absolute bottom-1 right-1 bg-black/70 px-1 py-0.2 rounded text-[8px] font-bold text-slate-200">
                    {sample.aspectRatio}
                  </div>
                </div>
                <span className="text-[10px] text-slate-300 truncate max-w-full mt-1 group-hover:text-indigo-300 font-medium">
                  {sample.name}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
