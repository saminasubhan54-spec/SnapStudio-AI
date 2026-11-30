// Music & Audio Service for SnapStudio AI
export interface MusicTrack {
  id: string;
  name: string;
  genre: string;
  description: string;
  mood: 'piano' | 'upbeat' | 'lofi' | 'cinematic';
}

export const BUILT_IN_TRACKS: MusicTrack[] = [
  {
    id: 'track_piano',
    name: 'Emotional Piano',
    genre: 'Acoustic & Soft',
    description: 'Heartfelt piano melody for emotional stories & memories',
    mood: 'piano',
  },
  {
    id: 'track_upbeat',
    name: 'Upbeat Reel',
    genre: 'Pop & Energy',
    description: 'Fast-paced rhythmic beat ideal for TikTok and Instagram reels',
    mood: 'upbeat',
  },
  {
    id: 'track_lofi',
    name: 'Lo-Fi Chill',
    genre: 'Lo-Fi & Ambient',
    description: 'Warm, relaxed background chords for aesthetic clips',
    mood: 'lofi',
  },
  {
    id: 'track_cinematic',
    name: 'Cinematic Score',
    genre: 'Orchestral & Dramatic',
    description: 'Epic cinematic progression for trailers and adventure videos',
    mood: 'cinematic',
  },
];

class MusicService {
  private audioCtx: AudioContext | null = null;
  private previewOscillators: OscillatorNode[] = [];
  private previewGain: GainNode | null = null;
  private isPreviewPlaying = false;
  private currentTrackId: string | null = null;
  private customAudio: HTMLAudioElement | null = null;
  private volume = 0.8;

  private getAudioContext(): AudioContext {
    if (!this.audioCtx) {
      const AudioContextClass =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.audioCtx = new AudioContextClass();
    }
    if (this.audioCtx.state === 'suspended') {
      this.audioCtx.resume();
    }
    return this.audioCtx;
  }

  // Set music volume (0.0 to 1.0)
  setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.previewGain && this.audioCtx) {
      this.previewGain.gain.setValueAtTime(this.volume * 0.25, this.audioCtx.currentTime);
    }
    if (this.customAudio) {
      this.customAudio.volume = this.volume;
    }
  }

  getVolume(): number {
    return this.volume;
  }

  // Play preview of built-in synthesized music or custom audio
  playTrackPreview(trackId: string, customAudioUrl?: string) {
    this.stopPreview();

    if (customAudioUrl) {
      try {
        this.customAudio = new Audio(customAudioUrl);
        this.customAudio.volume = this.volume;
        this.customAudio.loop = true;
        this.customAudio.play();
        this.isPreviewPlaying = true;
        this.currentTrackId = trackId;
      } catch (err) {
        console.error('Error playing custom audio preview', err);
      }
      return;
    }

    try {
      const ctx = this.getAudioContext();
      const track = BUILT_IN_TRACKS.find((t) => t.id === trackId) || BUILT_IN_TRACKS[0];

      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(this.volume * 0.25, ctx.currentTime);
      masterGain.connect(ctx.destination);
      this.previewGain = masterGain;

      // Define musical chords based on track mood
      const chords: number[][] =
        track.mood === 'piano'
          ? [
              [261.63, 329.63, 392.0], // C major
              [220.0, 261.63, 329.63], // A minor
              [174.61, 220.0, 261.63], // F major
              [196.0, 246.94, 293.66], // G major
            ]
          : track.mood === 'upbeat'
          ? [
              [130.81, 196.0, 261.63],
              [146.83, 220.0, 293.66],
              [164.81, 246.94, 329.63],
            ]
          : track.mood === 'lofi'
          ? [
              [220.0, 261.63, 329.63, 392.0],
              [174.61, 220.0, 261.63, 329.63],
            ]
          : [
              [110.0, 164.81, 220.0, 277.18],
              [98.0, 146.83, 196.0, 246.94],
            ];

      // Oscillators setup
      this.previewOscillators = [];
      const currentChord = chords[0];

      currentChord.forEach((freq) => {
        const osc = ctx.createOscillator();
        const oscGain = ctx.createGain();
        osc.type = track.mood === 'piano' ? 'sine' : track.mood === 'lofi' ? 'triangle' : 'sawtooth';
        osc.frequency.setValueAtTime(freq, ctx.currentTime);

        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(track.mood === 'lofi' ? 600 : 1200, ctx.currentTime);

        oscGain.gain.setValueAtTime(0.08, ctx.currentTime);
        osc.connect(filter);
        filter.connect(oscGain);
        oscGain.connect(masterGain);

        osc.start();
        this.previewOscillators.push(osc);
      });

      this.isPreviewPlaying = true;
      this.currentTrackId = trackId;
    } catch (err) {
      console.error('Error generating audio preview', err);
    }
  }

  // Stop currently playing preview
  stopPreview() {
    if (this.customAudio) {
      this.customAudio.pause();
      this.customAudio = null;
    }

    if (this.previewOscillators.length > 0) {
      this.previewOscillators.forEach((osc) => {
        try {
          osc.stop();
          osc.disconnect();
        } catch {
          // already stopped
        }
      });
      this.previewOscillators = [];
    }

    if (this.previewGain) {
      try {
        this.previewGain.disconnect();
      } catch {
        // already disconnected
      }
      this.previewGain = null;
    }

    this.isPreviewPlaying = false;
    this.currentTrackId = null;
  }

  getPlayingState(): { isPlaying: boolean; trackId: string | null } {
    return {
      isPlaying: this.isPreviewPlaying,
      trackId: this.currentTrackId,
    };
  }
}

export const musicService = new MusicService();
