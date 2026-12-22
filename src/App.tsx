import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Globe, 
  Volume2, 
  ChevronRight, 
  Settings, 
  LayoutGrid, 
  MessageSquare,
  Sparkles,
  Info,
  ChevronLeft,
  RotateCcw,
  Eye,
  Activity
} from 'lucide-react';
import { STANDARD_INSTRUCTIONS, PTOSIS_INSTRUCTIONS, ARABIC_AUDIO_PRESETS, PATCH_LEFT_ARABIC } from './constants';
import { Language, InstructionStep } from './types';

const safeLocalStorage = {
  getItem: (key: string): string | null => {
    try {
      return localStorage.getItem(key);
    } catch (e) {
      console.warn('localStorage access blocked:', e);
      return null;
    }
  },
  setItem: (key: string, value: string): void => {
    try {
      localStorage.setItem(key, value);
    } catch (e) {
      console.warn('localStorage set blocked:', e);
    }
  }
};

export default function App() {
  const [currentLanguage, setCurrentLanguage] = useState<Language>('spanish');
  const [activeStep, setActiveStep] = useState(0);
  const [protocol, setProtocol] = useState<'standard' | 'ptosis'>('standard');
  const [technicianName, setTechnicianName] = useState(() => safeLocalStorage.getItem('vft_tech_name') || '');
  const [activeEye, setActiveEye] = useState<'right' | 'left'>('right');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speechNotice, setSpeechNotice] = useState('');
  const arabicAudio = useRef<HTMLAudioElement | null>(null);
  const speechRequest = useRef(0);
  const [customPhrase, setCustomPhrase] = useState('');
  const [isTranslating, setIsTranslating] = useState(false);
  const [translatedCustomPhrase, setTranslatedCustomPhrase] = useState('');
  const translationRequest = useRef(0);
  const [translationError, setTranslationError] = useState<string | null>(null);
  const [sessionStartTime] = useState(new Date());
  const [elapsed, setElapsed] = useState('00:00:00');

  // Timer for session
  useEffect(() => {
    const timer = setInterval(() => {
      const diff = Math.floor((new Date().getTime() - sessionStartTime.getTime()) / 1000);
      const h = Math.floor(diff / 3600).toString().padStart(2, '0');
      const m = Math.floor((diff % 3600) / 60).toString().padStart(2, '0');
      const s = (diff % 60).toString().padStart(2, '0');
      setElapsed(`${h}:${m}:${s}`);
    }, 1000);
    return () => clearInterval(timer);
  }, [sessionStartTime]);

  // Save tech name to localStorage
  useEffect(() => {
    safeLocalStorage.setItem('vft_tech_name', technicianName);
  }, [technicianName]);

  // Cancel stale speech so changing eyes, phrases or languages never plays the old instruction.
  const stopSpeaking = useCallback(() => {
    speechRequest.current++;
    try { window.speechSynthesis?.cancel(); } catch { /* unavailable */ }
    if (arabicAudio.current) {
      arabicAudio.current.pause();
      try { arabicAudio.current.currentTime = 0; } catch { /* not loaded yet */ }
    }
    setIsSpeaking(false);
    setSpeechNotice('');
  }, []);

  useEffect(() => {
    stopSpeaking();
    return stopSpeaking;
  }, [currentLanguage, activeEye, activeStep, protocol, technicianName, stopSpeaking]);

  const speak = useCallback((text: string, lang: Language, presetId?: string) => {
    stopSpeaking();
    const request = speechRequest.current;
    const valid = () => request === speechRequest.current;
    const finished = () => { if (valid()) setIsSpeaking(false); };
    const failed = (message: string) => {
      if (valid()) {
        setSpeechNotice(message);
        setIsSpeaking(false);
      }
    };
    const langMap: Record<Language, string> = {
      english: 'en-US', spanish: 'es-ES', french: 'fr-FR', arabic: 'ar-SA'
    };
    const preset = lang === 'arabic' ? ARABIC_AUDIO_PRESETS.find(
      item => presetId ? item.id === presetId : item.text.trim() === text.trim()
    ) : undefined;

    // Preset Arabic plays bundled audio first, independent of Windows/Chrome voices.
    // A native Arabic voice can still speak custom text.
    const playArabicAudio = () => {
      const player = arabicAudio.current;
      if (!preset || !player) {
        failed('No Arabic voice is installed. Use a preset phrase or install an Arabic speech voice on this device.');
        return;
      }
      player.onplaying = () => {
        if (valid()) {
          setIsSpeaking(true);
          setSpeechNotice(text === preset.text
            ? 'Playing pre-recorded neural Arabic audio.'
            : 'Playing the standard Arabic greeting (without the technician name).');
        }
      };
      player.onended = () => {
        if (valid()) {
          setIsSpeaking(false);
          setSpeechNotice(text === preset.text
            ? 'Arabic audio complete.'
            : 'Standard Arabic greeting played (without the technician name).');
        }
      };
      player.onerror = () => failed('Arabic audio could not load. Please refresh and try again.');
      player.src = '/audio/ar/' + preset.id + '.mp3';
      player.play().catch(() => failed('Arabic playback could not start. Check your audio settings and press Play Phrase again.'));
    };

    if (preset && text === preset.text) {
      playArabicAudio();
      return;
    }

    try {
      const synthesis = window.speechSynthesis;
      const voices = synthesis?.getVoices() ?? [];
      const languagePrefix = langMap[lang].split('-')[0];
      const voice = voices.find(v => v.lang.toLowerCase() === langMap[lang].toLowerCase()) ??
        voices.find(v => v.lang.toLowerCase().split(/[-_]/)[0] === languagePrefix);
      if (!synthesis || (lang === 'arabic' && !voice)) {
        if (preset) playArabicAudio();
        else failed(lang === 'arabic'
          ? 'No Arabic voice is installed for custom phrases. All preset Arabic audio is available without an installed voice.'
          : 'Speech synthesis is unavailable in this browser.');
        return;
      }
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = voice?.lang || langMap[lang];
      if (voice) utterance.voice = voice;
      utterance.onstart = () => { if (valid()) setIsSpeaking(true); };
      utterance.onend = finished;
      utterance.onerror = event => {
        if (!valid() || event.error === 'canceled' || event.error === 'interrupted') return;
        if (preset) playArabicAudio();
        else failed('This speech voice could not play. Check the device speech settings.');
      };
      synthesis.speak(utterance);
    } catch {
      if (preset) playArabicAudio();
      else failed('Speech playback could not start on this browser.');
    }
  }, [stopSpeaking]);

  // Translate known phrases instantly; use on-device translation only if the browser supports it.
  // Do not store or send custom patient text to an external translation service.
  const resetCustomTranslation = () => {
    translationRequest.current++;
    setTranslatedCustomPhrase('');
    setTranslationError(null);
    setIsTranslating(false);
  };

  const handleTranslateCustom = async () => {
    const text = customPhrase.trim();
    if (!text) return;
    const request = ++translationRequest.current;
    setTranslationError(null);
    setTranslatedCustomPhrase('');
    const normalized = (value: string) => value.trim().toLowerCase().replace(/[.!?]+$/, '');
    const known = [...STANDARD_INSTRUCTIONS, ...PTOSIS_INSTRUCTIONS].find(
      step => normalized(step.english) === normalized(text)
    );
    if (currentLanguage === 'english') {
      setTranslatedCustomPhrase(text);
      return;
    }
    if (known) {
      setTranslatedCustomPhrase(known.translations[currentLanguage]);
      return;
    }

    const lang = { spanish: 'es', french: 'fr', arabic: 'ar' }[currentLanguage];
    const factory = (window as unknown as { Translator?: {
      availability(options: { sourceLanguage: string; targetLanguage: string }): Promise<string>;
      create(options: { sourceLanguage: string; targetLanguage: string }): Promise<{
        translate(value: string): Promise<string>; destroy?(): void
      }>;
    } }).Translator;
    setIsTranslating(true);
    let translator: Awaited<ReturnType<NonNullable<typeof factory>['create']>> | undefined;
    try {
      if (!factory) throw new Error('Custom translation needs a browser with on-device translation. All preset phrases still work. Use a qualified interpreter for other instructions.');
      const options = { sourceLanguage: 'en', targetLanguage: lang };
      const status = await factory.availability(options);
      if (status === 'unavailable') throw new Error('On-device translation is unavailable for this language. Preset phrases still work.');
      if (request !== translationRequest.current) return;
      translator = await factory.create(options);
      const translated = (await translator.translate(text)).trim();
      if (!translated) throw new Error('No translation was returned. Please use a qualified interpreter.');
      if (request === translationRequest.current) setTranslatedCustomPhrase(translated);
    } catch (error: unknown) {
      if (request === translationRequest.current) setTranslationError(error instanceof Error ? error.message : 'Custom translation unavailable. Preset phrases still work.');
    } finally {
      translator?.destroy?.();
      if (request === translationRequest.current) setIsTranslating(false);
    }
  };

  const currentInstructionsList = protocol === 'standard' ? STANDARD_INSTRUCTIONS : PTOSIS_INSTRUCTIONS;

  const nextStep = () => {
    if (activeStep < currentInstructionsList.length - 1) {
      setActiveStep(prev => prev + 1);
    }
  };

  const prevStep = () => {
    if (activeStep > 0) {
      setActiveStep(prev => prev - 1);
    }
  };

  const resetSteps = () => {
    setActiveStep(0);
    stopSpeaking();
  };

  // Dynamic Instructions with Name Injection
  const getDynamicInstruction = useCallback((index: number) => {
    const original = currentInstructionsList[index];
    if (!original) return null;
    if (original.id === 'patch_eye' && activeEye === 'left') {
      return {
        ...original,
        english: 'I am going to cover your right eye now. We will test your left eye.',
        translations: {
          spanish: 'Voy a cubrir su ojo derecho ahora. Vamos a examinar su ojo izquierdo.',
          french: 'Je vais couvrir votre œil droit maintenant. Nous allons tester votre œil gauche.',
          arabic: PATCH_LEFT_ARABIC
        }
      };
    }
    if (index === 0 && technicianName.trim()) {
      const prefixEng = `Hello, my name is ${technicianName}. `;
      const prefixSpa = `Hola, mi nombre es ${technicianName}. `;
      const prefixFra = `Bonjour, je m'appelle ${technicianName}. `;
      const prefixAra = `مرحباً، اسمي ${technicianName}. `;

      return {
        ...original,
        english: prefixEng + original.english,
        translations: {
          spanish: prefixSpa + original.translations.spanish,
          french: prefixFra + original.translations.french,
          arabic: prefixAra + original.translations.arabic,
        }
      };
    }
    return original;
  }, [currentInstructionsList, technicianName, activeEye]);

  const currentInstruction = getDynamicInstruction(activeStep);
  const currentArabicAudioId = currentInstruction?.id === 'patch_eye' && activeEye === 'left' ? 'patch_eye_left' : currentInstruction?.id;

  // Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return;
      if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        nextStep();
      } else if (e.key === 'ArrowLeft' || e.key === 'Backspace') {
        e.preventDefault();
        prevStep();
      } else if (e.key.toLowerCase() === 's') {
        e.preventDefault();
        if (currentInstruction) {
          const textToSpeak = (currentInstruction.translations && currentInstruction.translations[currentLanguage as Exclude<Language, 'english'>]) || currentInstruction.english;
          speak(textToSpeak, currentLanguage, currentArabicAudioId);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeStep, currentLanguage, speak, currentInstruction, currentArabicAudioId]);

  const langCodes: Record<Language, string> = {
    english: 'EN',
    spanish: 'ES',
    french: 'FR',
    arabic: 'AR'
  };

  const langNative: Record<Language, string> = {
    english: 'English',
    spanish: 'Español',
    french: 'Français',
    arabic: 'العربية'
  };

  return (
    <div className="w-full h-screen bg-bg-dark text-slate-200 font-sans p-6 md:p-10 flex flex-col overflow-hidden select-none relative">
      <audio ref={arabicAudio} preload="none" />
      {/* Background Glows for Depth */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-accent-cyan/10 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-500/5 rounded-full blur-[120px] pointer-events-none"></div>

      {/* App Header */}
      <header className="relative z-10 flex flex-col lg:flex-row lg:flex-wrap justify-between items-start lg:items-center mb-6 md:mb-8 border-b border-white/10 pb-6 shrink-0 backdrop-blur-sm gap-4">
        <div>
          <h1 className="text-[10px] font-mono tracking-[0.3em] text-accent-cyan uppercase opacity-80 flex items-center gap-2">
            <LayoutGrid size={12} />
            Clinical Translation System
          </h1>
          <h2 className="neon-retro-title">Gabe's Visual Field Translator</h2>
        </div>
          <div className="flex flex-wrap gap-3 w-full md:w-auto">
            <div className="flex-1 md:flex-none flex bg-white/5 backdrop-blur-md border border-white/10 rounded-xl overflow-hidden shadow-xl">
              <button 
                onClick={() => setActiveEye('right')}
                className={`px-3 py-2 text-[10px] font-bold transition-all ${activeEye === 'right' ? 'bg-accent-cyan text-slate-950' : 'text-slate-500 hover:text-slate-300'}`}
              >
                OD
              </button>
              <button 
                onClick={() => setActiveEye('left')}
                className={`px-3 py-2 text-[10px] font-bold transition-all ${activeEye === 'left' ? 'bg-accent-cyan text-slate-950' : 'text-slate-500 hover:text-slate-300'}`}
              >
                OS
              </button>
            </div>
            <div className="flex-1 md:flex-none bg-white/5 backdrop-blur-md border border-accent-cyan/10 px-4 py-2 rounded-xl shadow-xl min-w-[140px] focus-within:border-accent-cyan/40 transition-colors">
              <span className="block text-[8px] md:text-[10px] uppercase tracking-widest text-slate-500 mb-0.5 md:mb-1">Technician</span>
              <input 
                type="text" 
                value={technicianName}
                onChange={(e) => setTechnicianName(e.target.value)}
                placeholder="Your Name..."
                className="bg-transparent border-none p-0 text-xs md:text-sm text-accent-cyan focus:ring-0 placeholder:text-slate-800 w-full font-mono font-medium"
              />
            </div>
            <div className="flex-1 md:flex-none bg-white/5 backdrop-blur-md border border-white/10 px-4 py-2 rounded-xl shadow-xl min-w-[100px]">
              <span className="block text-[8px] md:text-[10px] uppercase tracking-widest text-slate-500 mb-0.5 md:mb-1">Duration</span>
              <span className="font-mono text-xs md:text-sm tracking-widest block text-slate-300">{elapsed}</span>
            </div>
          </div>
      </header>

      <div className="relative z-10 flex-1 flex flex-col md:grid md:grid-cols-12 md:items-start gap-6 md:gap-8 min-h-0 overflow-y-auto custom-scrollbar pb-20 md:pb-0">
        {/* Left Sidebar: Language Selection & Protocol Selection */}
        <nav className="shrink-0 md:col-span-3 flex flex-col gap-5 min-h-0">
          <div>
            <h3 className="text-[10px] uppercase tracking-widest text-slate-500 mb-2 px-2 font-semibold italic">Target Language</h3>
            <div className="flex md:flex-col gap-3">
              {(['spanish', 'french', 'arabic'] as const).map((lang) => (
                <button
                  key={lang}
                  onClick={() => { resetCustomTranslation(); setCurrentLanguage(lang); }}
                  className={`flex-1 md:flex-none flex items-center gap-4 p-4 rounded-2xl transition-all backdrop-blur-md ${
                    currentLanguage === lang 
                    ? 'bg-accent-cyan/20 border border-accent-cyan/50 text-accent-cyan shadow-[0_0_30px_rgba(34,211,238,0.15)] ring-1 ring-accent-cyan/30' 
                    : 'bg-white/5 border border-white/10 text-slate-400 hover:bg-white/10 hover:border-white/20'
                  }`}
                >
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-xs transition-all ${
                    currentLanguage === lang ? 'bg-accent-cyan text-slate-900 shadow-[0_0_15px_rgba(34,211,238,0.5)] scale-110' : 'bg-slate-800 text-slate-400'
                  }`}>
                    {langCodes[lang]}
                  </div>
                  <div className="text-left hidden md:block">
                    <div className="text-sm font-semibold uppercase tracking-wide">{lang}</div>
                    <div className="text-[10px] opacity-60 uppercase font-mono">{langNative[lang]}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-[10px] uppercase tracking-widest text-slate-500 mb-2 px-2 font-semibold italic">Protocol</h3>
            <div className="flex md:flex-col gap-2">
              <button
                onClick={() => {
                  setProtocol('standard');
                  setActiveStep(0);
                  try {
                    if (window.speechSynthesis) {
                      window.speechSynthesis.cancel();
                    }
                  } catch (e) {
                    console.warn('speechSynthesis cancel blocked:', e);
                  }
                }}
                className={`flex-1 md:flex-none flex items-center gap-3 p-3.5 rounded-xl transition-all text-left border ${
                  protocol === 'standard'
                    ? 'bg-accent-cyan/20 border-accent-cyan/40 text-accent-cyan shadow-[0_0_20px_rgba(34,211,238,0.1)] ring-1 ring-accent-cyan/20'
                    : 'bg-white/5 border-white/10 text-slate-400 hover:bg-white/10'
                }`}
              >
                <Activity size={14} className={protocol === 'standard' ? 'text-accent-cyan' : 'text-slate-500'} />
                <div className="text-left">
                  <div className="text-xs font-bold uppercase tracking-wide">Standard SITA</div>
                  <div className="text-[8px] opacity-50 uppercase font-mono hidden md:block">Full Visual Field</div>
                </div>
              </button>
              <button
                onClick={() => {
                  setProtocol('ptosis');
                  setActiveStep(0);
                  try {
                    if (window.speechSynthesis) {
                      window.speechSynthesis.cancel();
                    }
                  } catch (e) {
                    console.warn('speechSynthesis cancel blocked:', e);
                  }
                }}
                className={`flex-1 md:flex-none flex items-center gap-3 p-3.5 rounded-xl transition-all text-left border ${
                  protocol === 'ptosis'
                    ? 'bg-accent-cyan/20 border-accent-cyan/40 text-accent-cyan shadow-[0_0_20px_rgba(34,211,238,0.1)] ring-1 ring-accent-cyan/20'
                    : 'bg-white/5 border-white/10 text-slate-400 hover:bg-white/10'
                }`}
              >
                <Eye size={14} className={protocol === 'ptosis' ? 'text-accent-cyan' : 'text-slate-500'} />
                <div className="text-left">
                  <div className="text-xs font-bold uppercase tracking-wide">Ptosis Field</div>
                  <div className="text-[8px] opacity-50 uppercase font-mono hidden md:block">Eyelid Protocol</div>
                </div>
              </button>
            </div>
          </div>

          <div className="mt-auto p-5 rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-xl hidden md:block shadow-inner">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.4)]"></div>
              <span className="text-[10px] uppercase font-bold text-slate-400">Ready for Stream</span>
            </div>
            <p className="text-[11px] leading-relaxed text-slate-500 italic mb-4">
              Select an instruction to play for the patient.
            </p>
            <button 
              onClick={resetSteps}
              className="w-full p-2.5 rounded-lg border border-white/10 text-[10px] uppercase tracking-[0.2em] text-slate-500 hover:bg-white/5 hover:text-slate-300 transition-all flex items-center justify-center gap-2"
            >
              <RotateCcw size={12} />
              Reset Console
            </button>
          </div>
        </nav>

        {/* Center: Main Instruction Console */}
        <main className="md:col-span-9 flex flex-col gap-6 min-h-0">
          {/* Active Display - The Primary Communicator */}
          <div className="relative rounded-[32px] bg-white/[0.02] backdrop-blur-2xl border border-white/10 p-6 md:p-8 flex flex-col justify-center items-center text-center shrink-0 shadow-2xl min-h-[300px]">
            {/* Inner Glow */}
            <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent"></div>
            
            <AnimatePresence mode="wait">
              {currentInstruction && (
                <motion.div
                  key={`${activeStep}-${currentLanguage}-${technicianName}`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
                  className="relative z-10 space-y-4 md:space-y-6"
                >
                  <div>
                    <div className="flex items-center justify-center gap-3 mb-4 md:mb-6">
                      <div className="h-px w-6 md:w-8 bg-accent-cyan/30"></div>
                      <span className="inline-block text-accent-cyan text-[8px] md:text-[10px] font-mono uppercase tracking-[0.4em]">Patient Instruction</span>
                      <div className="h-px w-6 md:w-8 bg-accent-cyan/30"></div>
                    </div>
                    <p 
                      className={`leading-tight text-white italic max-w-3xl mx-auto drop-shadow-2xl transition-all duration-300 ${
                        currentLanguage === 'arabic' 
                          ? 'font-sans text-3xl md:text-5xl text-right' 
                          : 'font-serif text-2xl md:text-4xl xl:text-5xl'
                      }`}
                      dir={currentLanguage === 'arabic' ? 'rtl' : 'ltr'}
                    >
                      &ldquo;{(currentInstruction.translations && currentInstruction.translations[currentLanguage as Exclude<Language, 'english'>]) || currentInstruction.english}&rdquo;
                    </p>
                  </div>
                  <div className="flex items-center justify-center gap-4 opacity-70">
                    <div className="h-px w-8 md:w-12 bg-accent-cyan/20"></div>
                    <p 
                      className="text-base md:text-2xl text-accent-cyan font-light italic"
                    >
                      {currentInstruction.english}
                    </p>
                    <div className="h-px w-8 md:w-12 bg-accent-cyan/20"></div>
                  </div>
                  
                  <div className="flex flex-col gap-4">
                    <button
                      onClick={() => {
                        const textToSpeak = (currentInstruction.translations && currentInstruction.translations[currentLanguage as Exclude<Language, 'english'>]) || currentInstruction.english;
                        speak(textToSpeak, currentLanguage, currentArabicAudioId);
                      }}
                      className="mx-auto flex items-center gap-4 bg-accent-cyan px-8 md:px-10 py-4 md:py-5 rounded-2xl text-slate-950 font-bold hover:brightness-110 active:scale-[0.95] transition-all shadow-[0_0_40px_rgba(34,211,238,0.4)] group overflow-hidden relative min-w-[200px] justify-center"
                    >
                      <div className="absolute inset-0 bg-white/20 translate-y-full hover:translate-y-0 transition-transform duration-300"></div>
                      {isSpeaking ? (
                        <div className="flex items-end gap-1 h-5 relative z-10">
                          {[0.4, 0.8, 0.6, 1, 0.5].map((h, i) => (
                            <motion.div
                              key={i}
                              animate={{ height: ['30%', '100%', '30%'] }}
                              transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.1, ease: "easeInOut" }}
                              className="w-1 bg-slate-950 rounded-full"
                            />
                          ))}
                        </div>
                      ) : (
                        <Volume2 size={24} className="relative z-10 group-hover:scale-110 transition-transform" />
                      )}
                      <span className="relative z-10 text-[10px] md:text-xs uppercase tracking-[0.3em]">
                        {isSpeaking ? 'Transmitting...' : 'Play Phrase'}
                      </span>
                    </button>
                    <p className="text-[9px] font-mono uppercase tracking-widest text-slate-500 opacity-60">Keyboard Shortcut: 'S'</p>
                    {speechNotice && <p className="text-sm text-slate-300" role="status">{speechNotice}</p>}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Progress Bar (Subtle) */}
            <div className="relative mt-5 flex gap-2 md:gap-3 px-4 flex-wrap justify-center">
              {currentInstructionsList.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveStep(idx)}
                  className={`transition-all duration-500 h-1 rounded-full ${
                    idx === activeStep 
                    ? 'w-6 md:w-10 bg-accent-cyan shadow-[0_0_15px_rgba(34,211,238,0.6)]' 
                    : 'w-1.5 md:w-2 bg-white/10 hover:bg-white/30'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Technician Control Pad - Glass Cards */}
          <section className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 auto-rows-[minmax(74px,auto)] gap-3 shrink-0 overflow-y-auto pr-2 custom-scrollbar max-h-[320px] md:max-h-[182px] min-h-[160px]">
            {currentInstructionsList.map((step, idx) => (
              <button 
                key={step.id}
                onClick={() => setActiveStep(idx)}
                className={`flex flex-col p-4 rounded-2xl border transition-all text-left backdrop-blur-md group relative overflow-hidden ${
                  activeStep === idx 
                  ? 'bg-white/10 border-accent-cyan/50 text-white shadow-[0_0_20px_rgba(255,255,255,0.05)] ring-1 ring-accent-cyan/20' 
                  : 'bg-white/[0.03] border-white/10 text-slate-400 hover:bg-white/5 hover:border-white/30'
                }`}
              >
                {activeStep === idx && (
                  <div className="absolute top-0 right-0 p-1">
                    <div className="w-1.5 h-1.5 rounded-full bg-accent-cyan shadow-[0_0_8px_rgba(34,211,238,1)]"></div>
                  </div>
                )}
                <span className={`text-[10px] uppercase tracking-[0.2em] font-bold mb-1.5 ${
                  activeStep === idx ? 'text-accent-cyan opacity-100' : 'text-slate-400 group-hover:text-slate-300'
                }`}>
                  Phrase {idx + 1}
                </span>
                <span className={`text-[11px] md:text-xs leading-relaxed line-clamp-2 ${
                  activeStep === idx ? 'text-white font-medium' : 'text-slate-300 font-normal'
                }`}>
                  {getDynamicInstruction(idx)?.english || step.english}
                </span>
              </button>
            ))}
          </section>

          {/* AI Ad-hoc Translation Section */}
          <section className="bg-white/[0.03] backdrop-blur-xl border border-white/10 rounded-2xl p-4 md:p-5 flex flex-col gap-3 shadow-xl shrink-0">
            <div className="flex flex-col md:flex-row items-center gap-4 w-full">
              <div className="flex-1 relative w-full group">
                <input
                  type="text"
                  value={customPhrase}
                  onChange={(e) => {
                    setCustomPhrase(e.target.value);
                    resetCustomTranslation();
                  }}
                  placeholder="Type custom instruction..."
                  className="w-full bg-white/5 border border-white/5 rounded-xl px-4 py-3 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:bg-white/10 focus:border-white/20 transition-all font-serif italic"
                />
                <Sparkles className="absolute right-4 top-1/2 -translate-y-1/2 text-orange-400 opacity-40 group-focus-within:opacity-100 transition-opacity" size={14} />
              </div>
              <div className="flex gap-2 w-full md:w-auto">
                <button 
                  onClick={handleTranslateCustom}
                  disabled={isTranslating || !customPhrase}
                  className="flex-1 md:flex-none px-6 md:px-8 py-3 bg-white/5 border border-white/10 rounded-xl text-[10px] uppercase font-bold tracking-[0.2em] text-slate-300 hover:bg-white/10 transition-all disabled:opacity-30"
                >
                  {isTranslating ? 'Wait...' : 'Translate'}
                </button>
                {translatedCustomPhrase && !translationError && (
                  <button
                    onClick={() => speak(translatedCustomPhrase, currentLanguage)}
                    className="px-6 md:px-8 py-3 bg-accent-cyan text-slate-950 rounded-xl text-[10px] uppercase font-bold tracking-[0.2em] flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(34,211,238,0.3)] hover:scale-105 transition-all"
                  >
                    <Volume2 size={14} />
                    Speak
                  </button>
                )}
              </div>
            </div>
            <p className="text-[11px] text-slate-400">Custom translation uses your browser when supported. Do not enter patient-identifying details; verify translations with a qualified interpreter.</p>
            {translatedCustomPhrase && !translationError && (
              <p dir={currentLanguage === 'arabic' ? 'rtl' : 'ltr'} className="text-sm text-accent-cyan font-medium px-1" aria-live="polite">{translatedCustomPhrase}</p>
            )}
            {currentLanguage === 'arabic' && speechNotice && translatedCustomPhrase && <p className="text-xs text-slate-300" role="status">{speechNotice}</p>}
            {translationError && (
              <p className="text-[10px] md:text-xs text-red-400 font-mono italic px-1">
                ⚠ {translationError}
              </p>
            )}
          </section>
        </main>
      </div>

      {/* Footer Bar */}
      <footer className="relative z-20 mt-6 flex justify-between items-center text-[10px] text-slate-600 font-mono tracking-widest uppercase shrink-0 px-2 bg-bg-dark/80 backdrop-blur-sm py-2">
        <div className="flex gap-6 md:gap-8">
          <span className="flex items-center gap-2">
            <div className="w-1 h-1 rounded-full bg-slate-700"></div>
            Session: {sessionStartTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
          <span className="hidden sm:inline flex items-center gap-2">
             <div className="w-1 h-1 rounded-full bg-slate-700"></div>
            System: Browser translation
          </span>
        </div>
        <div className="flex gap-8 items-center">
          <span className="text-accent-cyan/40 italic capitalize tracking-normal animate-pulse hidden md:inline">Ready</span>
          <span className="text-[8px] md:text-[10px]">Gabe's Visual Field Translator</span>
        </div>
      </footer>

      {/* Custom Styles */}
      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(255, 255, 255, 0.02);
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.1);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(34, 211, 238, 0.3);
        }
      `}</style>
    </div>
  );
}

