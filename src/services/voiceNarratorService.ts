export type VoiceNarratorId =
  | 'urdu_male'
  | 'urdu_female'
  | 'urdu_deep'
  | 'english_cinema'
  | 'english_female'
  | 'english_studio';

export type StoryLanguageMode = 'ur' | 'en' | 'roman_ur';

export interface VoiceOption {
  id: VoiceNarratorId;
  name: string;
  nameUrdu: string;
  accent: string;
  language: 'ur' | 'en';
  pitch: number;
  rate: number;
  langMatch: string[];
  gender: 'male' | 'female';
  icon: string;
}

export interface StoryPreset {
  id: string;
  labelEn: string;
  labelUr: string;
  textEn: string;
  textUr: string;
  textRomanUr: string;
  category: string;
}

export const DUAL_STORY_PRESETS: StoryPreset[] = [
  {
    id: 'lion_jungle',
    labelEn: '🦁 Jungle Lion Legend',
    labelUr: '🦁 شیر اور گھنا جنگل',
    textEn: 'A magnificent golden lion roams through an emerald jungle as an unexpected rainstorm illuminates the canopy.',
    textUr: 'ایک شاندار اور بہادر شیر گھنے جنگل میں گھوم رہا تھا، اچانک بارش شروع ہو گئی اور نیون روشنیاں چمکنے لگیں۔',
    textRomanUr: 'Aik shandar aur bahadur sher gehre jangal me ghum raha tha, achanak barish shuru ho gayi aur roshni chamakne lagi.',
    category: 'Adventure',
  },
  {
    id: 'cyberpunk_rain',
    labelEn: '⚡ Cyberpunk Tokyo Rain',
    labelUr: '⚡ سائبر پنک ٹوکیو رات',
    textEn: 'A futuristic cyberpunk detective navigates rain-drenched Neo-Tokyo alleys under glowing neon holographic signs.',
    textUr: 'مستقبل کے ٹوکیو کی گلیوں میں بارش کی بوندوں پر نیون روشنیاں چمک رہی ہیں اور تیز رفتار ڈرون کا تعاقب جاری ہے۔',
    textRomanUr: 'Mustaqbil ke tokyo ki galiyon me barish par neon roshniyan chamak rahi hain aur drone ka peecha jari hai.',
    category: 'Sci-Fi',
  },
  {
    id: 'cosmic_odyssey',
    labelEn: '🌌 Deep Space Odyssey',
    labelUr: '🌌 کہکشاں کا پراسرار سفر',
    textEn: 'A lone astronaut drifts through a vibrant purple cosmic nebula towards an uncharted crystalline ringed planet.',
    textUr: 'ایک تنہا خلاباز کائناتی جامنی کہکشاں کے بیچ پراسرار چمکتے ہوئے کرسٹل سیارے کی تلاش میں آگے بڑھ رہا ہے۔',
    textRomanUr: 'Aik tanha khalabaz purasarar chamakte hue crystal sayare ki talash me aage barh raha hai.',
    category: 'Sci-Fi',
  },
  {
    id: 'mughal_palace',
    labelEn: '👑 Ancient Royal Palace',
    labelUr: '👑 شاہی محل کا طلسماتی منظر',
    textEn: 'An ancient majestic palace illuminated by golden torches under a mysterious starlit desert sky.',
    textUr: 'ایک تاریخی اور پُرشکوہ شاہی محل جہاں رات کے اندھیرے میں سنہری چراغوں کی روشنی جادو جگا رہی ہے۔',
    textRomanUr: 'Aik tareekhi aur shaandar shahi mahel jahan raat ke andhere me sunheri chiragon ki roshni jadu jaga rahi hai.',
    category: 'Mystery',
  },
  {
    id: 'sunset_ocean',
    labelEn: '🌊 Sunset Ocean Voyage',
    labelUr: '🌊 شام کا دلکش سمندر',
    textEn: 'A luxury yacht glides through golden hour ocean waves as dolphins leap into the glowing twilight sunset.',
    textUr: 'شام کے وقت سمندر کی سنہری لہروں پر تیرتی ہوئی کشتی اور آسمان پر نارنجی و سرخ بادلوں کا دلکش منظر۔',
    textRomanUr: 'Shaam ke waqt samundar ki sunheri lehron par kashti aur aasmaan par surkh baadlon ka dilkash manzar.',
    category: 'Cinematic',
  },
];

export const VOICE_OPTIONS: VoiceOption[] = [
  // Urdu Voices
  {
    id: 'urdu_male',
    name: 'Urdu Storyteller (Male)',
    nameUrdu: 'اردو مردانہ راوی',
    accent: 'Urdu / Pakistani Accent',
    language: 'ur',
    pitch: 0.95,
    rate: 0.88,
    langMatch: ['ur-PK', 'ur', 'hi-IN', 'hi', 'en-IN'],
    gender: 'male',
    icon: '🇵🇰',
  },
  {
    id: 'urdu_female',
    name: 'Urdu Storyteller (Female)',
    nameUrdu: 'اردو نسوانی راوی',
    accent: 'Warm Urdu / Pakistani Accent',
    language: 'ur',
    pitch: 1.15,
    rate: 0.92,
    langMatch: ['ur-PK', 'ur', 'hi-IN', 'hi', 'en-IN'],
    gender: 'female',
    icon: '🌸',
  },
  {
    id: 'urdu_deep',
    name: 'Mystic Urdu Narrator',
    nameUrdu: 'صوفیانہ گہرا راوی',
    accent: 'Poetic Deep Urdu',
    language: 'ur',
    pitch: 0.82,
    rate: 0.84,
    langMatch: ['ur-PK', 'ur', 'hi-IN', 'hi', 'en-IN'],
    gender: 'male',
    icon: '🎙️',
  },
  // English Voices
  {
    id: 'english_cinema',
    name: 'Deep Hollywood Narrator',
    nameUrdu: 'ہالی ووڈ مووی ٹریلر آواز',
    accent: 'Deep Hollywood Trailer',
    language: 'en',
    pitch: 0.78,
    rate: 0.85,
    langMatch: ['en-US', 'en-GB', 'en'],
    gender: 'male',
    icon: '🎬',
  },
  {
    id: 'english_female',
    name: 'Dramatic Cinema Female',
    nameUrdu: 'انگلش ڈرامائی خاتون آواز',
    accent: 'Expressive Cinematic English',
    language: 'en',
    pitch: 1.1,
    rate: 0.9,
    langMatch: ['en-US', 'en-GB', 'en'],
    gender: 'female',
    icon: '✨',
  },
  {
    id: 'english_studio',
    name: 'English Studio Host',
    nameUrdu: 'انگلش اسٹوڈیو ہوسٹ',
    accent: 'Modern Crisp English',
    language: 'en',
    pitch: 1.0,
    rate: 0.95,
    langMatch: ['en-US', 'en'],
    gender: 'male',
    icon: '🌟',
  },
];

class VoiceNarratorService {
  private currentUtterance: SpeechSynthesisUtterance | null = null;
  private isSpeakingState = false;
  private activeListeners: Array<(speaking: boolean) => void> = [];

  constructor() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.onvoiceschanged = () => {
        window.speechSynthesis.getVoices();
      };
    }
  }

  // Detect whether text is in Urdu (Arabic script)
  isUrduScript(text: string): boolean {
    return /[\u0600-\u06FF]/.test(text);
  }

  // Transliterate Urdu Arabic script to Roman Urdu phonetics when device lacks native Urdu voice pack
  private transliterateUrduToRoman(urduText: string): string {
    const presetMatch = DUAL_STORY_PRESETS.find((p) => p.textUr.trim() === urduText.trim());
    if (presetMatch) return presetMatch.textRomanUr;

    const map: Record<string, string> = {
      'ا': 'a', 'آ': 'aa', 'ب': 'b', 'پ': 'p', 'ت': 't', 'ٹ': 't', 'ث': 's',
      'ج': 'j', 'چ': 'ch', 'ح': 'h', 'خ': 'kh', 'د': 'd', 'ڈ': 'd', 'ذ': 'z',
      'ر': 'r', 'ڑ': 'r', 'ز': 'z', 'ژ': 'zh', 'س': 's', 'ش': 'sh', 'ص': 's',
      'ض': 'z', 'ط': 't', 'ظ': 'z', 'ع': 'a', 'غ': 'gh', 'ف': 'f', 'ق': 'q',
      'ک': 'k', 'گ': 'g', 'ل': 'l', 'م': 'm', 'ن': 'n', 'ں': 'n', 'و': 'o',
      'ہ': 'h', 'ھ': 'h', 'ی': 'i', 'ے': 'e', 'ئ': 'i', 'ء': '', '۔': '. ',
      '،': ', ', '؟': '?',
    };
    return urduText
      .split('')
      .map((ch) => map[ch] ?? ch)
      .join('')
      .replace(/([a-z]{2})([bcdfghjklmnpqrstvwxyz])/gi, '$1a$2')
      .replace(/\s+/g, ' ')
      .trim();
  }

  // Get available browser voice matching preferred narrator
  private getBestVoice(option: VoiceOption): { voice: SpeechSynthesisVoice | null; hasNativeUrduOrHindi: boolean } {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return { voice: null, hasNativeUrduOrHindi: false };
    }

    const voices = window.speechSynthesis.getVoices();
    if (!voices || voices.length === 0) {
      return { voice: null, hasNativeUrduOrHindi: false };
    }

    const hasNativeUrduOrHindi = voices.some((v) => {
      const l = v.lang.toLowerCase();
      return l.startsWith('ur') || l.startsWith('hi');
    });

    // 1. Try language match (e.g. ur-PK, hi-IN, en-US)
    for (const lang of option.langMatch) {
      const match = voices.find((v) =>
        v.lang.toLowerCase().startsWith(lang.toLowerCase())
      );
      if (match) return { voice: match, hasNativeUrduOrHindi };
    }

    // 2. Gender matching in available fallback voices
    if (option.gender === 'female') {
      const female = voices.find(
        (v) =>
          v.name.toLowerCase().includes('female') ||
          v.name.toLowerCase().includes('zira') ||
          v.name.toLowerCase().includes('samantha') ||
          v.name.toLowerCase().includes('karen') ||
          v.name.toLowerCase().includes('victoria')
      );
      if (female) return { voice: female, hasNativeUrduOrHindi };
    } else {
      const male = voices.find(
        (v) =>
          v.name.toLowerCase().includes('male') ||
          v.name.toLowerCase().includes('david') ||
          v.name.toLowerCase().includes('mark') ||
          v.name.toLowerCase().includes('george')
      );
      if (male) return { voice: male, hasNativeUrduOrHindi };
    }

    return { voice: voices[0] || null, hasNativeUrduOrHindi };
  }

  // Clean text for speech cadence
  cleanStoryTextForSpeech(story: string): string {
    return story
      .replace(/[\n\r]+/g, '. ')
      .replace(/\p{Extended_Pictographic}/gu, '')
      .replace(/[✦★]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  // Speak the story aloud using Text-To-Speech (TTS)
  speakStory(
    text: string,
    voiceId: VoiceNarratorId = 'urdu_male',
    onComplete?: () => void
  ): Promise<boolean> {
    return new Promise((resolve) => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        console.warn('[VoiceNarrator] SpeechSynthesis is not supported in this environment');
        resolve(false);
        return;
      }

      this.stop();

      const cleanedText = this.cleanStoryTextForSpeech(text);
      if (!cleanedText) {
        resolve(false);
        return;
      }

      const isUrdu = this.isUrduScript(cleanedText);
      const effectiveVoiceId = isUrdu && !voiceId.startsWith('urdu') ? 'urdu_male' : voiceId;
      const option =
        VOICE_OPTIONS.find((v) => v.id === effectiveVoiceId) || VOICE_OPTIONS[0];

      const speakInternal = (spokenText: string, forceEnglishVoiceFallback: boolean) => {
        try {
          window.speechSynthesis.resume();
          const utterance = new SpeechSynthesisUtterance(spokenText);
          const { voice, hasNativeUrduOrHindi } = this.getBestVoice(option);

          if (!forceEnglishVoiceFallback && isUrdu && !hasNativeUrduOrHindi) {
            // Browser/OS lacks Urdu/Hindi TTS pack: use phonetic Roman Urdu so speech never goes silent
            const roman = this.transliterateUrduToRoman(cleanedText);
            if (roman) {
              speakInternal(roman, true);
              return;
            }
          }

          if (voice) {
            utterance.voice = voice;
            utterance.lang = voice.lang;
          } else if (isUrdu && !forceEnglishVoiceFallback) {
            utterance.lang = 'ur-PK';
          } else {
            utterance.lang = 'en-US';
          }

          utterance.pitch = option.pitch;
          utterance.rate = option.rate;
          utterance.volume = 1.0;

          const startTime = Date.now();

          utterance.onstart = () => {
            this.isSpeakingState = true;
            this.notifyListeners(true);
          };

          utterance.onend = () => {
            const elapsed = Date.now() - startTime;
            // If native Urdu TTS silently skipped Arabic characters in <180ms, retry phonetically
            if (!forceEnglishVoiceFallback && isUrdu && elapsed < 180 && spokenText.length > 8) {
              const roman = this.transliterateUrduToRoman(cleanedText);
              if (roman && roman !== spokenText) {
                speakInternal(roman, true);
                return;
              }
            }
            this.isSpeakingState = false;
            this.notifyListeners(false);
            if (onComplete) onComplete();
            resolve(true);
          };

          utterance.onerror = (e) => {
            console.warn('[VoiceNarrator] Speech error:', e);
            if (!forceEnglishVoiceFallback && isUrdu) {
              const roman = this.transliterateUrduToRoman(cleanedText);
              if (roman && roman !== spokenText) {
                speakInternal(roman, true);
                return;
              }
            }
            this.isSpeakingState = false;
            this.notifyListeners(false);
            resolve(false);
          };

          this.currentUtterance = utterance;
          this.isSpeakingState = true;
          this.notifyListeners(true);
          window.speechSynthesis.speak(utterance);
        } catch (err) {
          console.error('[VoiceNarrator] Failed to speak:', err);
          this.isSpeakingState = false;
          this.notifyListeners(false);
          resolve(false);
        }
      };

      // Small delay after cancel() prevents Chromium bug from dropping queued utterance
      setTimeout(() => {
        speakInternal(cleanedText, false);
      }, 50);
    });
  }

  // Stop current narration
  stop(): void {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    this.currentUtterance = null;
    this.isSpeakingState = false;
    this.notifyListeners(false);
  }

  isSpeaking(): boolean {
    return this.isSpeakingState;
  }

  getCurrentUtterance(): SpeechSynthesisUtterance | null {
    return this.currentUtterance;
  }

  subscribe(listener: (speaking: boolean) => void): () => void {
    this.activeListeners.push(listener);
    return () => {
      this.activeListeners = this.activeListeners.filter((l) => l !== listener);
    };
  }

  private notifyListeners(speaking: boolean) {
    this.activeListeners.forEach((fn) => fn(speaking));
  }

  // Translate between Urdu and English
  translateStoryLocally(text: string, targetLang: 'ur' | 'en'): string {
    const raw = text.trim();
    if (!raw) return '';

    // Check if matching preset exists
    const match = DUAL_STORY_PRESETS.find(
      (p) =>
        p.textEn.toLowerCase().includes(raw.toLowerCase()) ||
        p.textUr.includes(raw) ||
        p.textRomanUr.toLowerCase().includes(raw.toLowerCase()) ||
        raw.toLowerCase().includes(p.labelEn.toLowerCase()) ||
        raw.includes(p.labelUr)
    );

    if (match) {
      return targetLang === 'ur' ? match.textUr : match.textEn;
    }

    // Heuristic translation for common story elements
    if (targetLang === 'ur') {
      const lower = raw.toLowerCase();
      let res = '';
      if (lower.includes('lion') || lower.includes('sher')) res = 'ایک بہادر شیر ';
      else if (lower.includes('girl') || lower.includes('larki')) res = 'ایک پراسرار لڑکی ';
      else if (lower.includes('detective') || lower.includes('cyberpunk')) res = 'ایک سائبر پنک جاسوس ';
      else res = 'ایک بہادر مسافر ';

      if (lower.includes('jungle') || lower.includes('forest')) res += 'گھنے اور طلسماتی جنگل میں سفر کر رہا تھا، ';
      else if (lower.includes('tokyo') || lower.includes('city')) res += 'مستقبل کے ٹوکیو کی گلیوں میں گھوم رہا تھا، ';
      else if (lower.includes('space') || lower.includes('cosmic')) res += 'کائنات کی کہکشاں میں آگے بڑھ رہا تھا، ';
      else res += 'ایک نئے سفر پر روانہ ہوا، ';

      if (lower.includes('rain')) res += 'جہاں بارش کی بوندوں میں روشنی چمک رہی تھی۔';
      else if (lower.includes('sunset')) res += 'جہاں غروب آفتاب کا دلکش منظر ہر طرف پھیلا ہوا تھا۔';
      else res += 'اور ایک نیا سحر انگیز موڑ سامنے آیا۔';

      return res;
    } else {
      const isUrduScript = this.isUrduScript(raw);
      if (isUrduScript) {
        if (raw.includes('شیر')) return 'A magnificent golden lion roams through a misty emerald jungle under glowing lights.';
        if (raw.includes('ٹوکیو') || raw.includes('سائبر')) return 'A futuristic cyberpunk detective navigates rain-drenched neon streets.';
        if (raw.includes('کہکشاں') || raw.includes('خلاباز')) return 'A lone astronaut drifts through a vibrant purple cosmic nebula.';
        if (raw.includes('محل')) return 'An ancient royal palace glowing under the majestic moonlight.';
        return 'An epic cinematic journey through stunning landscapes and dramatic atmosphere.';
      }
      return raw;
    }
  }

  // Synthesize speech vocal audio track into Web Audio MediaStreamDestinationNode
  synthesizeVocalAudio(
    audioCtx: AudioContext,
    destination: MediaStreamAudioDestinationNode,
    text: string,
    voiceId: VoiceNarratorId,
    durationSec: number
  ): void {
    try {
      const option =
        VOICE_OPTIONS.find((v) => v.id === voiceId) || VOICE_OPTIONS[0];
      const masterVocal = audioCtx.createGain();
      masterVocal.gain.setValueAtTime(0.01, audioCtx.currentTime);
      masterVocal.gain.linearRampToValueAtTime(0.45, audioCtx.currentTime + 0.5);
      masterVocal.gain.setValueAtTime(0.45, audioCtx.currentTime + durationSec - 0.8);
      masterVocal.gain.linearRampToValueAtTime(0.001, audioCtx.currentTime + durationSec);
      masterVocal.connect(destination);

      // Fundamental pitch
      const isUrdu = option.language === 'ur';
      const baseFreq =
        option.gender === 'female'
          ? 215 * option.pitch
          : option.id === 'english_cinema' || option.id === 'urdu_deep'
          ? 85 * option.pitch
          : 130 * option.pitch;

      const formant1 = audioCtx.createBiquadFilter();
      formant1.type = 'bandpass';
      formant1.frequency.setValueAtTime(isUrdu ? 600 : 550, audioCtx.currentTime);
      formant1.Q.setValueAtTime(4.0, audioCtx.currentTime);

      const formant2 = audioCtx.createBiquadFilter();
      formant2.type = 'bandpass';
      formant2.frequency.setValueAtTime(isUrdu ? 1750 : 1600, audioCtx.currentTime);
      formant2.Q.setValueAtTime(5.0, audioCtx.currentTime);

      const glottalOsc = audioCtx.createOscillator();
      glottalOsc.type = 'sawtooth';
      glottalOsc.frequency.setValueAtTime(baseFreq, audioCtx.currentTime);

      const speechModulator = audioCtx.createGain();
      speechModulator.gain.setValueAtTime(0.3, audioCtx.currentTime);

      const syllableCount = Math.max(8, Math.min(24, text.split(/\s+/).length * 2));
      const step = durationSec / syllableCount;
      for (let i = 0; i < syllableCount; i++) {
        const t = audioCtx.currentTime + i * step;
        const volumePeak = i % 4 === 0 ? 0.45 : 0.32;
        speechModulator.gain.setValueAtTime(0.05, t);
        speechModulator.gain.linearRampToValueAtTime(volumePeak, t + step * 0.25);
        speechModulator.gain.linearRampToValueAtTime(0.08, t + step * 0.85);
      }

      glottalOsc.connect(speechModulator);
      speechModulator.connect(formant1);
      speechModulator.connect(formant2);

      formant1.connect(masterVocal);
      formant2.connect(masterVocal);

      glottalOsc.start();
      glottalOsc.stop(audioCtx.currentTime + durationSec);
    } catch (e) {
      console.warn('[VoiceNarrator] Vocal synthesis node failed:', e);
    }
  }
}

export const voiceNarrator = new VoiceNarratorService();
