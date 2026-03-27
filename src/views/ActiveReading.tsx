import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ReadingMode, AccessibilitySettings, ReadingData, EngineGrades } from '../App';
import { FaceDetection } from '@mediapipe/face_detection';
import { BionicText, ColorOverlay, ProToolsPanel, BreathingExercise, FocusSoundscapeButton } from '../components/ProFeatures';

interface ActiveReadingProps {
  mode: ReadingMode;
  setMode: (mode: ReadingMode) => void;
  onExit: () => void;
  settings: AccessibilitySettings;
  setSettings: (settings: AccessibilitySettings | ((prev: AccessibilitySettings) => AccessibilitySettings)) => void;
  readingData: ReadingData;
  onCompleteSession: () => void;
  grades?: EngineGrades;
  updateGrade?: (engineId: number, boost: number) => void;
  isProUnlocked?: boolean;
}

export default function ActiveReading({ mode, setMode, onExit, settings, setSettings, readingData, onCompleteSession, grades, updateGrade, isProUnlocked }: ActiveReadingProps) {
  const [showNudge, setShowNudge] = useState(false);
  const [focusScore, setFocusScore] = useState(100);
  const [isNudgeDismissed, setIsNudgeDismissed] = useState(false);
  const [targetLang, setTargetLang] = useState('en');
  const [showLangDropdown, setShowLangDropdown] = useState(false);
  const [liveTextCache, setLiveTextCache] = useState<{ [key: string]: string }>({});

  const [isWebcamBlurred, setIsWebcamBlurred] = useState(false);
  const [avatarIndex, setAvatarIndex] = useState(0);
  const [availableCameras, setAvailableCameras] = useState<MediaDeviceInfo[]>([]);
  const [selectedCameraIndex, setSelectedCameraIndex] = useState(0);
  const [headRotation, setHeadRotation] = useState({ x: 0, y: 0 });

  const AVATARS = [
    '', // Live Camera
    'https://api.dicebear.com/7.x/notionists/svg?seed=Sam',
    'https://api.dicebear.com/7.x/adventurer/svg?seed=Alex',
    'https://api.dicebear.com/7.x/avataaars/svg?seed=Felix',
    'https://api.dicebear.com/7.x/bottts/svg?seed=Robo',
  ];
  const videoRef = useRef<HTMLVideoElement>(null);

  const LANGUAGES = [
    { code: 'en', name: 'English' },
    { code: 'es', name: 'Español' },
    { code: 'fr', name: 'Français' },
    { code: 'de', name: 'Deutsch' },
    { code: 'zh-CN', name: '中文' },
    { code: 'ja', name: '日本語' },
    { code: 'hi', name: 'हिन्दी' },
    { code: 'ar', name: 'العربية' },
  ];
  const [mouseY, setMouseY] = useState(300);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [audioProgress, setAudioProgress] = useState(0);
  const [chunkIndex, setChunkIndex] = useState(0);
  const [showProgressReport, setShowProgressReport] = useState(false);
  const [hasCompletedSession, setHasCompletedSession] = useState(false);
  const audioIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  
  // New State for Engine Modes
  const [blitzTimer, setBlitzTimer] = useState(20);
  const [strikes, setStrikes] = useState(0);
  const [showMemoryTest, setShowMemoryTest] = useState(false);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [skippedChunks, setSkippedChunks] = useState(0);
  const [lastGradeFeedback, setLastGradeFeedback] = useState<{grade: number, msg: string} | null>(null);

  // Pro feature state
  const [bionicEnabled, setBionicEnabled] = useState(false);
  const [overlayTint, setOverlayTint] = useState(0);
  const [autoScrollSpeed, setAutoScrollSpeed] = useState(0);
  const [showBreathing, setShowBreathing] = useState(false);
  const mainScrollRef = useRef<HTMLDivElement>(null);

  const DEEP_CONTEXTS = readingData.deepContexts || [];
  const RESEARCH_TOPICS = readingData.researchTopics || [];
  const QUIZZES = readingData.quizzes || [];
  const HIGHS = readingData.highlightWords || [];

  // Auto-scroll effect (Pro feature)
  useEffect(() => {
    if (autoScrollSpeed <= 0 || !mainScrollRef.current || !isProUnlocked) return;
    const el = mainScrollRef.current;
    const interval = setInterval(() => {
      el.scrollTop += autoScrollSpeed;
    }, 50);
    return () => clearInterval(interval);
  }, [autoScrollSpeed, isProUnlocked]);

  const handleOpenProgressReport = () => {
    setShowProgressReport(true);
    if (!hasCompletedSession) {
      onCompleteSession();
      setHasCompletedSession(true);
    }
  };

  const adhd = settings.focusSilencer && settings.highContrast;

  const CHUNKS = readingData.extremeChunks;
  const academicText = readingData.originalText;
  const simplifiedChunks = readingData.simplifiedChunks;

  // Real-time translation fetch function
  const fetchSingleTranslation = async (text: string, lang: string) => {
    if (!text.trim() || lang === 'en') return text;
    try {
      const res = await fetch(`https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${lang}&dt=t&q=${encodeURIComponent(text)}`);
      if (!res.ok) return text;
      const json = await res.json();
      return json[0].map((i: any[]) => i[0]).join('');
    } catch {
      return text;
    }
  };

  // Convert chunks automatically based on mode and language
  useEffect(() => {
    if (targetLang === 'en') return;

    const translateBatch = async () => {
      if (mode === 'original' && !liveTextCache[`original-${targetLang}`]) {
        const paragraphs = academicText.split('\n\n');
        const translatedArr = await Promise.all(paragraphs.map(p => fetchSingleTranslation(p, targetLang)));
        setLiveTextCache(prev => ({ ...prev, [`original-${targetLang}`]: translatedArr.join('\n\n') }));
      } else if (mode === 'simplified' && !liveTextCache[`simplified-${targetLang}`]) {
        const translatedArr = await Promise.all(simplifiedChunks.map(p => fetchSingleTranslation(p, targetLang)));
        setLiveTextCache(prev => ({ ...prev, [`simplified-${targetLang}`]: JSON.stringify(translatedArr) }));
      } else if (mode === 'extreme' && !showMemoryTest && !liveTextCache[`extreme-${chunkIndex}-${targetLang}`]) {
        const t = await fetchSingleTranslation(CHUNKS[chunkIndex], targetLang);
        setLiveTextCache(prev => ({ ...prev, [`extreme-${chunkIndex}-${targetLang}`]: t }));
      }
    };

    translateBatch();
  }, [mode, targetLang, chunkIndex, showMemoryTest, academicText, simplifiedChunks, CHUNKS]);

  // Advanced Simulated Eye-Tracking & Idle Focus Drain
  useEffect(() => {
    if (mode === 'original' && !showNudge && !isNudgeDismissed) {
      const timer = setInterval(() => {
        setFocusScore(prev => {
          const newScore = prev - 2;
          if (newScore <= 0) {
            setShowNudge(true);
            return 0; // Trigger nudge
          }
          return newScore;
        });
      }, 100); // Decays over 5 seconds of inactivity
      return () => clearInterval(timer);
    }
  }, [mode, showNudge, isNudgeDismissed]);

  // Blitz timer for Speed mode — PRO gets 30s, Free gets 20s
  const blitzDuration = isProUnlocked ? 30 : 20;
  useEffect(() => {
    if (mode === 'extreme' && settings.engineMode === 1 && blitzTimer > 0 && !showMemoryTest) {
      const t = setInterval(() => setBlitzTimer(p => p - 1), 1000);
      return () => clearInterval(t);
    } else if (mode === 'extreme' && settings.engineMode === 1 && blitzTimer === 0 && !showMemoryTest) {
      // Missed chunk in time — Pro users get softer penalty
      setStrikes(s => {
        const newStrikes = s + 1;
        if (newStrikes >= 3) {
          alert(isProUnlocked ? "3 Strikes! But Pro Protection saved your grade from major loss." : "3 Strikes consumed! You failed to maintain speed. Engine grade lowered.");
          if (updateGrade) updateGrade(1, isProUnlocked ? -3 : -10);
          return 0; // reset strikes
        }
        return newStrikes;
      });
      setBlitzTimer(blitzDuration); // Reset timer
    }
  }, [mode, settings.engineMode, blitzTimer, showMemoryTest, chunkIndex, updateGrade, isProUnlocked, blitzDuration]);

  // Reset blitz timer & memory test on chunk change
  useEffect(() => {
    setBlitzTimer(blitzDuration);
    setShowMemoryTest(false);
    setSelectedAnswer(null);
  }, [chunkIndex, settings.engineMode, blitzDuration]);

  // Handle toast timeout independently
  useEffect(() => {
    if (lastGradeFeedback) {
      const timer = setTimeout(() => setLastGradeFeedback(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [lastGradeFeedback]);

  // Mouse tracking for reading ruler & focus scoring
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMouseY(e.clientY);
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  // Fetch available cameras on mount
  useEffect(() => {
    navigator.mediaDevices.enumerateDevices().then(devices => {
      setAvailableCameras(devices.filter(d => d.kind === 'videoinput'));
    }).catch(console.error);
  }, []);

  // Real webcam feed and MediaPipe Face Tracking for Neuro-Tracker
  useEffect(() => {
    let stream: MediaStream | null = null;
    let animationFrameId: number;
    let faceDetector: FaceDetection | null = null;

    if (mode === 'original' && !isNudgeDismissed) {
      // 1. Initialize Camera
      const constraints: MediaStreamConstraints = { video: { facingMode: "user" } };
      if (availableCameras.length > 0) {
        constraints.video = { deviceId: { exact: availableCameras[selectedCameraIndex].deviceId } };
      }

      navigator.mediaDevices.getUserMedia(constraints)
        .then(s => {
          stream = s;
          if (videoRef.current) {
            videoRef.current.srcObject = s;
          }

          // 2. Initialize MediaPipe Tracker once video plays
          faceDetector = new FaceDetection({
            locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/face_detection/${file}`
          });
          faceDetector.setOptions({ model: 'short', minDetectionConfidence: 0.5 });
          
          faceDetector.onResults((results) => {
            if (results.detections.length > 0) {
              // Map facial landmarks for Avatar 3D Sync & Pose Estimation
              const face = results.detections[0];
              const leftEye = face.landmarks[0];
              const rightEye = face.landmarks[1];
              const nose = face.landmarks[2];
              const cx = (leftEye.x + rightEye.x) / 2;
              const cy = (leftEye.y + rightEye.y) / 2;
              
              // Arbitrary multipliers to convert normalized points to visual degrees
              const rotY = -(nose.x - cx) * 600; 
              const rotX = (cy - nose.y) * 400;
              setHeadRotation({ x: rotX, y: rotY });

              // Strict "Looking Away" checks (Extreme Yaw or Pitch > 40-45 degrees approx)
              if (Math.abs(rotY) > 45 || Math.abs(rotX) > 40) {
                // Tracking face, but eyes/head are looking significantly away!
                // We do NOT manually subtract points here anymore. 
                // We simply do nothing and let the background 5-second idle timer safely drain the battery!
              } else {
                // User is looking roughly dead center at the screen!
                setFocusScore(prev => Math.min(100, prev + 4)); // Replenish focus actively
              }
            } else {
              setHeadRotation({ x: 0, y: 0 }); // reset gently
            }
          });

          const trackFace = async () => {
            if (videoRef.current && videoRef.current.readyState >= 2) {
              await faceDetector?.send({ image: videoRef.current });
            }
            animationFrameId = requestAnimationFrame(trackFace);
          };
          trackFace();
        })
        .catch(err => console.error("Webcam not accessible:", err));
    }
    return () => {
      if (stream) stream.getTracks().forEach(t => t.stop());
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
      if (faceDetector) faceDetector.close();
    };
  }, [mode, isNudgeDismissed, selectedCameraIndex, availableCameras]);

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;
    if (scrollHeight > clientHeight) {
      setScrollProgress(Math.round((scrollTop / (scrollHeight - clientHeight)) * 100));
    }
  };

  const getTextToRead = () => {
    if (targetLang === 'en') {
      if (mode === 'original') return academicText;
      if (mode === 'simplified') return simplifiedChunks.join('. ');
      if (mode === 'extreme') return CHUNKS[chunkIndex];
    }
    
    if (mode === 'original') return liveTextCache[`original-${targetLang}`] || 'Translating (Live)...';
    if (mode === 'simplified') {
      const cached = liveTextCache[`simplified-${targetLang}`];
      if (cached) {
        try {
           return JSON.parse(cached).join('. ');
        } catch {
           return cached;
        }
      }
      return 'Translating (Live)...';
    }
    if (mode === 'extreme') return liveTextCache[`extreme-${chunkIndex}-${targetLang}`] || 'Translating (Live)...';
    
    return '';
  };

  const getSimplifiedChunksToDisplay = () => {
    if (targetLang === 'en') return simplifiedChunks;
    const cached = liveTextCache[`simplified-${targetLang}`];
    if (cached) {
      try {
        return JSON.parse(cached);
      } catch {
        return [cached];
      }
    }
    return ['Translating (Live)...'];
  };

  // Audiobook playback using window.speechSynthesis
  // FIX: Properly select voice for target language (especially Hindi on Edge/Windows)
  const [voicesLoaded, setVoicesLoaded] = useState(false);

  // Preload voices on mount
  useEffect(() => {
    const loadVoices = () => {
      const v = window.speechSynthesis.getVoices();
      if (v.length > 0) setVoicesLoaded(true);
    };
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
    return () => { window.speechSynthesis.onvoiceschanged = null; };
  }, []);

  const getVoiceForLang = (lang: string): SpeechSynthesisVoice | null => {
    const voices = window.speechSynthesis.getVoices();
    if (voices.length === 0) return null;

    // Try exact lang match first
    let voice = voices.find(v => v.lang === lang);
    if (voice) return voice;

    // Try prefix match
    const prefix = lang.split('-')[0];
    voice = voices.find(v => v.lang.startsWith(prefix));
    if (voice) return voice;

    // For Hindi, also search by voice name (Edge uses "Microsoft Swara" / "Microsoft Hemant")
    if (prefix === 'hi') {
      voice = voices.find(v =>
        v.name.toLowerCase().includes('hindi') ||
        v.name.toLowerCase().includes('swara') ||
        v.name.toLowerCase().includes('hemant') ||
        v.lang === 'hi-IN' || v.lang === 'hi'
      );
      if (voice) return voice;
    }

    // For Arabic, search broadly
    if (prefix === 'ar') {
      voice = voices.find(v => v.lang.startsWith('ar') || v.name.toLowerCase().includes('arabic'));
      if (voice) return voice;
    }

    // For Chinese
    if (prefix === 'zh') {
      voice = voices.find(v => v.lang.startsWith('zh') || v.name.toLowerCase().includes('chinese'));
      if (voice) return voice;
    }

    // For Japanese
    if (prefix === 'ja') {
      voice = voices.find(v => v.lang.startsWith('ja') || v.name.toLowerCase().includes('japanese'));
      if (voice) return voice;
    }

    return null;
  };

  const toggleAudio = () => {
    if (isPlayingAudio) {
      setIsPlayingAudio(false);
      window.speechSynthesis.cancel();
      if (audioIntervalRef.current) clearInterval(audioIntervalRef.current);
    } else {
      let textToRead = getTextToRead();
      // If translation not ready yet, fall back to English text (still read    with target language voice)
      if (!textToRead || textToRead === 'Translating (Live)...') {
        if (targetLang !== 'en') {
          // Read English text with target language voice as fallback
          if (mode === 'original') textToRead = academicText;
          else if (mode === 'simplified') textToRead = simplifiedChunks.join('. ');
          else if (mode === 'extreme') textToRead = CHUNKS[chunkIndex];
          else return;
        } else {
          return;
        }
      }

      setIsPlayingAudio(true);
      window.speechSynthesis.cancel();
      
      const utterance = new SpeechSynthesisUtterance(textToRead);
      const langMap: Record<string, string> = {
        'en': 'en-US',
        'hi': 'hi-IN',
        'es': 'es-ES',
        'fr': 'fr-FR',
        'de': 'de-DE',
        'zh-CN': 'zh-CN',
        'ja': 'ja-JP',
        'ar': 'ar-SA',
      };
      utterance.lang = langMap[targetLang] || targetLang;

      // Try to select a proper voice for the language
      const selectedVoice = getVoiceForLang(utterance.lang);
      if (selectedVoice) {
        utterance.voice = selectedVoice;
      }
      
      // Slow down rate for non-English to improve clarity
      if (targetLang !== 'en') {
        utterance.rate = 0.85;
      }

      utterance.onend = () => {
        setIsPlayingAudio(false);
        setAudioProgress(100);
        if (audioIntervalRef.current) clearInterval(audioIntervalRef.current);
      };

      utterance.onerror = () => {
        setIsPlayingAudio(false);
        if (audioIntervalRef.current) clearInterval(audioIntervalRef.current);
      };

      const estimatedDurationMs = (textToRead.length / (targetLang !== 'en' ? 10 : 15)) * 1000;
      setAudioProgress(0);
      
      audioIntervalRef.current = setInterval(() => {
        setAudioProgress(p => {
          if (p >= 100) return 100;
          return p + (100 / (estimatedDurationMs / 150));
        });
      }, 150);

      // Ensure voices are loaded before speaking
      const speak = () => {
        // Re-check voice after voices may have loaded
        const freshVoice = getVoiceForLang(utterance.lang);
        if (freshVoice) utterance.voice = freshVoice;
        window.speechSynthesis.speak(utterance);
      };
      
      if (window.speechSynthesis.getVoices().length === 0) {
        // Voices not loaded yet — wait for them
        const handler = () => {
          const voice = getVoiceForLang(utterance.lang);
          if (voice) utterance.voice = voice;
          window.speechSynthesis.speak(utterance);
        };
        window.speechSynthesis.addEventListener('voiceschanged', handler, { once: true });
      } else {
        speak();
      }
    }
  };

  useEffect(() => {
    return () => {
      window.speechSynthesis.cancel();
      if (audioIntervalRef.current) clearInterval(audioIntervalRef.current);
    };
  }, []);

  useEffect(() => {
    if (isPlayingAudio) {
      window.speechSynthesis.cancel();
      setIsPlayingAudio(false);
      if (audioIntervalRef.current) clearInterval(audioIntervalRef.current);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, chunkIndex, targetLang]);

  const renderTextWithHighlights = (text: string) => {
    if (settings.engineMode !== 3) return text;
    let highlightedText: React.ReactNode = <>{text}</>;
    HIGHS.forEach(w => {
      if (text.includes(w.text)) {
        const parts = text.split(w.text);
        highlightedText = (
          <>
            {parts[0]}
            <span className="relative group cursor-help text-purple-600 font-extrabold border-b-2 border-purple-400">
              {w.text}
              <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1 w-max max-w-xs bg-purple-900 text-white text-xs p-2 rounded shadow-lg opacity-0 group-hover:opacity-100 pointer-events-none z-50 transition-opacity">
                {w.meaning}
              </span>
            </span>
            {parts[1]}
          </>
        );
      }
    });
    return highlightedText;
  };

  // ========== EXTREME MODE ==========
  if (mode === 'extreme') {
    return (
      <div className="relative flex h-screen w-full flex-col overflow-hidden bg-warm-paper">
        <header className="flex items-center justify-between border-b border-primary/5 px-6 py-3 z-20 bg-warm-paper">
          <div className="flex items-center gap-3">
            <div className={`flex h-8 w-8 items-center justify-center rounded-lg text-white ${settings.engineMode === 4 ? 'bg-slate-700' : 'bg-primary'}`}>
              <span className="material-symbols-outlined text-xl">psychology</span>
            </div>
            <div>
              <h2 className="text-sm font-bold tracking-tight text-slate-900">Extreme Focus Mode</h2>
              <p className="text-[10px] uppercase tracking-widest text-primary/60 font-semibold">Neuro-Adaptive Interface</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full border ${settings.engineMode === 4 ? 'bg-slate-100 border-slate-200' : 'bg-primary/5 border-primary/10'}`}>
              <span className={`material-symbols-outlined text-sm ${settings.engineMode === 4 ? 'text-slate-600' : 'text-primary'}`}>timer</span>
              <span className={`text-xs font-medium ${settings.engineMode === 4 ? 'text-slate-700' : 'text-primary'}`}>{CHUNKS.length - chunkIndex} chunks left</span>
            </div>
            {settings.engineMode !== 4 ? (
              <div className="flex items-center gap-1.5 px-2 py-1 rounded bg-green-50 border border-green-100/50">
                <span className="material-symbols-outlined text-[14px] text-green-600 font-fill">verified</span>
                <span className="text-[10px] font-bold text-green-600 uppercase tracking-tight">AI Adaptation Applied</span>
              </div>
            ) : (
              <div className="flex items-center gap-1.5 px-2 py-1 rounded bg-slate-100 border border-slate-200">
                <span className="material-symbols-outlined text-[14px] text-slate-500 font-fill">cloud_off</span>
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-tight">Engine Offline</span>
              </div>
            )}
            {isProUnlocked && (
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-gradient-to-r from-violet-100 to-purple-100 border border-violet-200">
                <span className="material-symbols-outlined text-[14px] text-violet-600 font-fill">workspace_premium</span>
                <span className="text-[10px] font-black text-violet-700 uppercase tracking-tight">Pro Active</span>
              </div>
            )}
          </div>
        </header>

        <main className="relative flex flex-1 items-center justify-center overflow-hidden">
          {/* Lightning Animation for Speed Mode */}
          {settings.engineMode === 1 && (
            <div className="absolute inset-0 pointer-events-none flex items-center justify-center z-0 opacity-10">
              <span className="material-symbols-outlined text-[400px] text-red-500 animate-pulse">bolt</span>
            </div>
          )}
          
          <div className="relative z-10 max-w-2xl w-full px-8 flex flex-col items-center">
            
            {/* Speed Timer Overlay */}
            {settings.engineMode === 1 && (
               <div className="mb-8 w-full flex flex-col items-center justify-center gap-3">
                 <div className="flex gap-2">
                   {/* Lives representation: 3 lightnings minus strikes */}
                   {[...Array(3)].map((_, i) => (
                     <span key={i} className={`material-symbols-outlined text-2xl transition-all ${i < (3 - strikes) ? 'text-red-500 font-fill opacity-100 drop-shadow-[0_0_8px_rgba(239,68,68,0.8)]' : 'text-slate-200 opacity-20'}`}>bolt</span>
                   ))}
                 </div>
                 <div className={`flex items-center gap-2 px-6 py-3 rounded-full shadow-lg border ${blitzTimer <= 5 ? 'bg-red-50 border-red-200 text-red-600 animate-pulse' : 'bg-white border-red-100 text-red-500'}`}>
                   <span className="material-symbols-outlined text-3xl">timer</span>
                   <span className="text-3xl font-black font-mono tracking-tighter">{blitzTimer}s</span>
                   <span className="text-xs font-bold uppercase tracking-widest ml-2 opacity-70">Blitz Mode</span>
                 </div>
               </div>
            )}

            <div className={`w-full h-px bg-gradient-to-r from-transparent ${settings.engineMode === 1 ? 'via-red-500/30' : 'via-primary/30'} to-transparent mb-12`}></div>

            <AnimatePresence mode="wait">
              <motion.div
                key={chunkIndex}
                initial={{ opacity: 0, scale: 0.95, x: 20 }}
                animate={{ opacity: 1, scale: 1, x: 0 }}
                exit={{ opacity: 0, scale: 0.95, x: -20 }}
                transition={{ duration: 0.3 }}
                className="relative group w-full"
              >
                <div className={`absolute -left-8 top-0 bottom-0 w-1 ${settings.engineMode === 1 ? 'bg-red-500 shadow-[0_0_10px_rgba(220,38,38,0.2)]' : settings.engineMode === 4 ? 'bg-slate-300' : 'bg-primary shadow-[0_0_10px_rgba(22,49,156,0.2)]'} rounded-full`}></div>
                
                {showMemoryTest ? (
                  <div className="bg-purple-50 p-6 rounded-xl border border-purple-200 shadow-sm w-full">
                    <h4 className="font-bold text-purple-900 mb-4 flex items-center gap-2">
                      <span className="material-symbols-outlined">quiz</span>
                      Memory Check
                      {isProUnlocked && (
                        <span className="ml-auto text-[9px] bg-violet-100 text-violet-700 font-black px-2 py-0.5 rounded-full uppercase tracking-wider border border-violet-200">Pro Hints Available</span>
                      )}
                    </h4>
                    <p className="text-purple-800 font-medium mb-6 text-lg">{QUIZZES[chunkIndex]?.question}</p>
                    <div className="space-y-3">
                      {QUIZZES[chunkIndex]?.options.map((opt, i) => (
                        <button 
                          key={i} 
                          onClick={() => setSelectedAnswer(i)}
                          className={`w-full text-left p-4 rounded-xl text-sm font-bold transition-all border ${
                            selectedAnswer === i 
                              ? (i === QUIZZES[chunkIndex].answer ? 'bg-green-100 text-green-800 border-green-300 shadow-md' : 'bg-red-100 text-red-800 border-red-300 shadow-md')
                              : 'bg-white text-purple-900 border-purple-100 hover:bg-purple-100/50 hover:border-purple-300'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span>{opt}</span>
                            {selectedAnswer === i && (
                              <span className="material-symbols-outlined">
                                {i === QUIZZES[chunkIndex].answer ? 'check_circle' : 'cancel'}
                              </span>
                            )}
                          </div>
                        </button>
                      ))}
                    </div>
                    {/* Pro Hint: highlight the correct answer area subtly */}
                    {isProUnlocked && selectedAnswer === null && (
                      <div className="mt-4 pt-3 border-t border-purple-200 flex items-center gap-2 text-violet-600">
                        <span className="material-symbols-outlined text-sm">lightbulb</span>
                        <span className="text-xs font-bold">Pro Hint: The answer relates to chunk #{chunkIndex + 1}'s key concept</span>
                      </div>
                    )}
                  </div>
                ) : (
                  <article 
                    className="text-slate-900 transition-all font-medium relative"
                    style={{ 
                      lineHeight: settings.lineSpacing, 
                      opacity: settings.textContrast / 100,
                      fontSize: `${settings.textSize}px`
                    }}
                  >
                    {renderTextWithHighlights(CHUNKS[chunkIndex])}
                  </article>
                )}

                {!showMemoryTest && (
                  <div className="mt-8 flex items-center justify-between border-t border-primary/10 pt-4">
                    <div className="flex items-center gap-4">
                      <button
                        onClick={toggleAudio}
                        className={`flex items-center gap-1 text-xs font-semibold uppercase tracking-wider px-2 py-1 rounded transition-colors ${isPlayingAudio ? 'text-accent bg-accent/5' : 'text-primary hover:bg-primary/5'}`}
                      >
                        <span className="material-symbols-outlined text-sm">{isPlayingAudio ? 'stop_circle' : 'volume_up'}</span> {isPlayingAudio ? 'Stop' : 'Listen'}
                      </button>
                    </div>
                    <div className="text-[10px] text-slate-400 font-medium uppercase tracking-widest">
                      Chunk {chunkIndex + 1} of {CHUNKS.length}
                    </div>
                  </div>
                )}
                
                {/* Mode Specific Dynamic Prompts */}
                {!showMemoryTest && settings.engineMode === 0 && (
                  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-6 bg-blue-50/90 backdrop-blur-sm border-l-4 border-blue-600 p-5 rounded-r-xl shadow-md">
                    <div className="flex items-center gap-2 text-blue-900 font-bold mb-3 border-b border-blue-200/50 pb-3">
                      <span className="material-symbols-outlined text-[20px]">psychology_alt</span>
                      Concept Analysis & Inquiry
                    </div>
                    <div className="text-sm text-blue-900 font-medium leading-relaxed space-y-1.5">
                      {DEEP_CONTEXTS[chunkIndex]?.split('\n').map((line: string, i: number) => (
                        <p key={i} className={line.startsWith('•') ? 'ml-3 flex items-start' : 'font-bold uppercase tracking-wider text-[11px] text-blue-700/80 mt-1 mb-2'}>
                          {line.startsWith('•') && <span className="text-blue-500 mr-2 font-black">•</span>}
                          <span>{line.replace('•', '').trim()}</span>
                        </p>
                      ))}
                    </div>
                  </motion.div>
                )}

                {!showMemoryTest && settings.engineMode === 2 && (
                  <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="mt-6 bg-green-50/80 backdrop-blur-sm border border-green-200 p-4 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2 text-green-800 font-bold mb-1">
                        <span className="material-symbols-outlined text-[18px]">travel_explore</span>
                        Explore Deeper
                      </div>
                      <p className="text-xs text-green-700/80 font-medium">Want to explore <span className="font-bold underline italic">"{RESEARCH_TOPICS[chunkIndex]}"</span>?</p>
                    </div>
                    <button className="px-4 py-2 flex-shrink-0 bg-green-600 shadow-md shadow-green-600/20 text-white text-xs font-bold rounded-lg hover:bg-green-700 hover:scale-105 transition-all w-full sm:w-auto text-center"
                      onClick={() => {
                        window.open(`https://www.google.com/search?q=${encodeURIComponent(RESEARCH_TOPICS[chunkIndex] || '')}`, '_blank');
                        if (updateGrade) updateGrade(2, 3); // Extra grade for engaging
                      }}>
                      Explore on Web
                    </button>
                  </motion.div>
                )}
                
                {/* Grade Feedback Toast */}
                <AnimatePresence>
                  {lastGradeFeedback && (
                    <motion.div
                      initial={{ opacity: 0, y: -20, scale: 0.9 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -20, scale: 0.9 }}
                      className={`absolute top-0 right-0 -translate-y-full -mt-4 px-4 py-2 rounded-xl shadow-lg border flex items-center gap-2 z-50 ${lastGradeFeedback.grade > 0 ? 'bg-green-100 border-green-200 text-green-800' : 'bg-red-100 border-red-200 text-red-800'}`}
                    >
                      <span className="material-symbols-outlined text-lg">{lastGradeFeedback.grade > 0 ? 'stars' : 'warning'}</span>
                      <span className="font-bold text-sm">{lastGradeFeedback.msg}: {lastGradeFeedback.grade > 0 ? '+' : ''}{lastGradeFeedback.grade}</span>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            </AnimatePresence>

            <div className={`w-full h-px bg-gradient-to-r from-transparent ${settings.engineMode === 1 ? 'via-red-500/30' : settings.engineMode === 4 ? 'via-slate-300' : 'via-primary/30'} to-transparent mt-12`}></div>

            {/* Progress bar */}
            <div className="mt-10 w-full space-y-1">
              <div className="flex justify-between items-end">
                <span className="text-[10px] font-bold text-primary uppercase tracking-tighter">Retention Stability</span>
                <span className="text-xs font-bold text-primary">{Math.round(((chunkIndex) / CHUNKS.length) * 100)}%</span>
              </div>
              <div className="h-1.5 w-full bg-primary/10 rounded-full overflow-hidden">
                <motion.div className="h-full bg-primary rounded-full" animate={{ width: `${(chunkIndex / CHUNKS.length) * 100}%` }} transition={{ duration: 0.4 }} />
              </div>
            </div>
          </div>
        </main>

        <footer className="flex items-center justify-between bg-warm-paper/80 backdrop-blur-sm border-t border-primary/5 px-8 py-4 z-20">
          <button
            onClick={() => setMode('simplified')}
            className="h-10 px-4 flex items-center gap-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors"
          >
            <span className="material-symbols-outlined text-lg">arrow_back</span>
            <span className="text-sm font-medium">Exit Focus</span>
          </button>
          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                setSkippedChunks(s => s + 1);
                if (updateGrade) updateGrade(settings.engineMode, -5);
                setLastGradeFeedback({ grade: -5, msg: 'Chunk Skipped' });
                if (chunkIndex + 1 >= CHUNKS.length) {
                  handleOpenProgressReport();
                  setMode('simplified');
                } else {
                  setChunkIndex(i => i + 1);
                }
              }}
              className="h-10 px-5 flex items-center gap-2 rounded-lg font-bold text-sm bg-slate-100 text-slate-500 hover:bg-slate-200 transition-colors uppercase border border-slate-200 shadow-sm"
            >
              Skip
              <span className="material-symbols-outlined text-[16px]">skip_next</span>
            </button>
            <button
              onClick={() => {
                if (settings.engineMode === 0 && updateGrade) { updateGrade(0, 2); setLastGradeFeedback({ grade: +2, msg: 'Deep Context Explored' }); }
                if (settings.engineMode === 1 && updateGrade) { updateGrade(1, 2); setLastGradeFeedback({ grade: +2, msg: 'Speed Maintained' }); }
                if (settings.engineMode === 2 && updateGrade) { updateGrade(2, 1); setLastGradeFeedback({ grade: +1, msg: 'Curiosity Complete' }); }
                
                if (settings.engineMode === 3 && updateGrade && showMemoryTest) {
                  if (selectedAnswer === null) {
                    alert("Please select an answer.");
                    return;
                  }
                  if (selectedAnswer === QUIZZES[chunkIndex]?.answer) {
                    updateGrade(3, 4); setLastGradeFeedback({ grade: +4, msg: 'Correct Answer - Perfect Recall' });
                  } else {
                    updateGrade(3, -5); setLastGradeFeedback({ grade: -5, msg: 'Incorrect Answer - Recall Failed' });
                  }
                }

                if (settings.engineMode === 3 && !showMemoryTest) {
                  setShowMemoryTest(true);
                  return;
                }
                setTimeout(() => {
                  if (chunkIndex + 1 >= CHUNKS.length) {
                    handleOpenProgressReport();
                    setMode('simplified');
                  } else {
                    setChunkIndex(i => i + 1);
                  }
                }, 800);
              }}
              className={`h-10 px-6 flex items-center gap-2 rounded-lg font-bold text-sm shadow-lg transition-transform uppercase ${
                settings.engineMode === 1 ? 'bg-red-600 shadow-red-600/20 hover:scale-[1.02] text-white' : 
                settings.engineMode === 3 && !showMemoryTest ? 'bg-purple-600 shadow-purple-600/20 hover:scale-[1.02] text-white' :
                settings.engineMode === 4 ? 'bg-slate-800 shadow-slate-800/20 hover:scale-[1.02] text-white' :
                'bg-primary shadow-primary/20 hover:scale-[1.02] text-white'
              }`}
            >
              <span className="text-sm tracking-wide">
                {settings.engineMode === 3 && !showMemoryTest ? 'Take Memory Test' : chunkIndex + 1 >= CHUNKS.length ? 'Complete Session' : 'Complete Chunk'}
              </span>
              <span className="material-symbols-outlined text-lg">
                {settings.engineMode === 3 && !showMemoryTest ? 'quiz' : chunkIndex + 1 >= CHUNKS.length ? 'emoji_events' : 'arrow_forward'}
              </span>
            </button>
          </div>
        </footer>
      </div>
    );
  }

  // ========== MAIN READING VIEW ==========
  return (
    <div className="flex h-full relative">
      {/* Color Overlay Tint for dyslexia (Pro) */}
      {isProUnlocked && <ColorOverlay tintIndex={overlayTint} />}

      {/* Breathing Exercise Modal (Pro) */}
      <AnimatePresence>
        {showBreathing && (
          <BreathingExercise onClose={() => setShowBreathing(false)} />
        )}
      </AnimatePresence>

      {/* ADHD Focus Ruler — blurs everything except the line you're reading */}
      {settings.readingRuler && (
        <>
          {/* Top blur overlay */}
          <div
            className="fixed left-0 right-0 top-0 pointer-events-none z-40 transition-all duration-100 ease-out"
            style={{ height: `${Math.max(0, mouseY - 28)}px` }}
          >
            <div className="w-full h-full adhd-blur-overlay" />
          </div>
          {/* Clear reading strip — just a subtle highlight */}
          <div
            className="fixed left-0 right-0 pointer-events-none z-40 transition-all duration-100 ease-out"
            style={{ top: `${Math.max(0, mouseY - 28)}px`, height: '56px' }}
          >
            <div className="w-full h-full adhd-focus-strip" />
          </div>
          {/* Bottom blur overlay */}
          <div
            className="fixed left-0 right-0 bottom-0 pointer-events-none z-40 transition-all duration-100 ease-out"
            style={{ top: `${mouseY + 28}px` }}
          >
            <div className="w-full h-full adhd-blur-overlay" />
          </div>
        </>
      )}

      {/* Progress Report Modal */}
      <AnimatePresence>
        {showProgressReport && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="w-full max-w-md bg-white rounded-2xl shadow-2xl p-8"
            >
              <div className="text-center mb-6">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="material-symbols-outlined text-3xl text-green-600">emoji_events</span>
                </div>
                <h2 className="text-2xl font-black text-slate-900">Extreme Session Data</h2>
                <p className="text-slate-500 mt-1 font-bold text-xs uppercase tracking-widest text-primary">Real-Time Strict Monitoring</p>
              </div>
              <div className="space-y-3 mb-6">
                {[
                  { label: 'Chunks Completed', value: `${CHUNKS.length - skippedChunks}/${CHUNKS.length}`, icon: 'check_circle', color: 'text-green-600' },
                  { label: 'Chunks Skipped', value: `${skippedChunks}`, icon: 'skip_next', color: 'text-red-500' },
                  { label: 'Current Engine Grade', value: `${grades ? grades[settings.engineMode] : 0}%`, icon: 'speed', color: 'text-primary' }
                ].map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
                    <div className="flex items-center gap-3">
                      <span className={`material-symbols-outlined ${item.color}`}>{item.icon}</span>
                      <span className="text-sm font-medium text-slate-700">{item.label}</span>
                    </div>
                    <span className={`font-bold text-sm ${item.color}`}>{item.value}</span>
                  </div>
                ))}
              </div>
              <button onClick={() => setShowProgressReport(false)} className="w-full bg-primary text-white py-3 rounded-xl font-bold hover:bg-primary/90 transition-colors">
                Close Report
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Simulated Eye-Tracking HUD overlay */}
      {mode === 'original' && !isNudgeDismissed && (
        <div className="fixed bottom-6 lg:left-72 left-6 z-40 bg-slate-900 border border-slate-700/50 p-4 rounded-2xl shadow-2xl flex items-center gap-5 w-80 overflow-hidden group">
          <div className="absolute inset-0 bg-blue-500/10 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"></div>
          
          {/* Simulated Webcam box (Video Call style) */}
          <div className="relative w-24 h-24 bg-slate-800 rounded-xl border-2 border-slate-600 overflow-hidden flex-shrink-0 group/cam transition-all shadow-inner">
             {/* Video is always alive behind scenes for tracking, but we hide visually if avatar mode is active */}
             <video 
               ref={videoRef} 
               autoPlay 
               playsInline 
               muted 
               className={`absolute inset-0 w-full h-full object-cover transition-all duration-300 ${avatarIndex !== 0 ? 'opacity-0' : isWebcamBlurred ? 'blur-md scale-110 opacity-60 grayscale filter' : 'opacity-100'}`}
             />
             
             {avatarIndex !== 0 && (
               <div className="absolute inset-0 w-full h-full perspective-[800px] flex items-center justify-center bg-indigo-100/10">
                 <img 
                   src={AVATARS[avatarIndex]} 
                   alt="Avatar" 
                   className="w-[120%] h-[120%] object-cover transition-transform duration-75 ease-out" 
                   style={{ transform: `scale(1.1) rotateY(${headRotation.y}deg) rotateX(${headRotation.x}deg)` }}
                 />
               </div>
             )}

             {/* UI Hover overlays for Camera Box */}
             <div className="absolute inset-0 bg-black/50 opacity-0 group-hover/cam:opacity-100 transition-opacity z-20 flex flex-col items-center justify-center gap-2">
               {avatarIndex === 0 && (
                 <div className="flex gap-2">
                   <button onClick={() => setIsWebcamBlurred(!isWebcamBlurred)} className="px-2 py-1 bg-white/20 hover:bg-white/40 rounded flex items-center gap-1 backdrop-blur text-white transition-colors">
                     <span className="material-symbols-outlined text-sm">{isWebcamBlurred ? 'visibility' : 'visibility_off'}</span>
                     <span className="text-[10px] font-bold">Blur</span>
                   </button>
                   {availableCameras.length > 1 && (
                     <button onClick={() => setSelectedCameraIndex(p => (p + 1) % availableCameras.length)} className="px-2 py-1 bg-white/20 hover:bg-white/40 rounded flex items-center gap-1 backdrop-blur text-white transition-colors">
                       <span className="material-symbols-outlined text-sm">switch_camera</span>
                     </button>
                   )}
                 </div>
               )}
               <button onClick={() => setAvatarIndex((prev) => (prev + 1) % AVATARS.length)} className="px-2 py-1 bg-white/20 hover:bg-white/40 rounded flex items-center gap-1 backdrop-blur text-white transition-colors">
                 <span className="material-symbols-outlined text-sm">casino</span>
                 <span className="text-[10px] font-bold">Avatar</span>
               </button>
             </div>
             
             {/* HUD Scanning Layer - Always on top */}
             <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex gap-1.5 z-10 pointer-events-none">
                <motion.div className="w-1.5 h-1.5 bg-green-500 rounded-full shadow-[0_0_5px_rgba(74,222,128,1)]" animate={{ y: [0, -3, 0] }} transition={{ repeat: Infinity, duration: 1, delay: 0 }} />
                <motion.div className="w-1.5 h-1.5 bg-green-500 rounded-full shadow-[0_0_5px_rgba(74,222,128,1)]" animate={{ y: [0, -3, 0] }} transition={{ repeat: Infinity, duration: 1, delay: 0.2 }} />
             </div>
             <motion.div className="absolute inset-x-0 h-[2px] bg-green-400/50 shadow-[0_0_8px_rgba(74,222,128,0.9)] z-0 pointer-events-none" animate={{ top: ['0%', '100%', '0%'] }} transition={{ repeat: Infinity, duration: 2.5, ease: "linear" }} />
          </div>

          <div className="flex-1 relative z-10">
             <div className="flex items-center justify-between pointer-events-none mb-1">
                <span className="text-[10px] font-bold uppercase text-slate-400 tracking-wider">Neuro-Tracker</span>
                <span className={`text-[10px] font-black ${focusScore > 50 ? 'text-green-400' : focusScore > 20 ? 'text-amber-400' : 'text-red-500 animate-pulse'}`}>{focusScore}%</span>
             </div>
             <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                <motion.div 
                  className={`h-full rounded-full ${focusScore > 50 ? 'bg-green-500' : focusScore > 20 ? 'bg-amber-400' : 'bg-red-500'}`} 
                  animate={{ width: `${focusScore}%` }} 
                  transition={{ type: "tween", ease: "linear", duration: 0.1 }} 
                />
             </div>
          </div>
        </div>
      )}

      {/* Precision Cognitive Nudge Modal */}
      <AnimatePresence>
        {showNudge && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 backdrop-blur-md px-4"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden border border-slate-200"
            >
              <div className="bg-amber-500 p-6 flex flex-col items-center justify-center relative overflow-hidden text-white">
                <motion.span 
                   className="material-symbols-outlined absolute opacity-20 text-[150px] -right-10 -bottom-10 rotate-12"
                >warning</motion.span>
                <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mb-4 backdrop-blur-sm border border-white/30">
                  <span className="material-symbols-outlined text-4xl text-white">visibility_off</span>
                </div>
                <h3 className="text-2xl font-black text-center relative z-10">Attention Drift Detected</h3>
                <p className="text-amber-100 text-sm font-bold tracking-wide mt-1 relative z-10 uppercase">
                   Simulated Eye-Tracking Alert
                </p>
              </div>

              <div className="p-8">
                <p className="text-slate-600 font-medium text-center mb-8">
                  Your biometric focus tracking indicates severe visual drift and fatigue. Would you like to shift cognitive load to reduce friction?
                </p>

                <div className="space-y-3">
                  <button 
                    onClick={() => { setMode('simplified'); setShowNudge(false); setIsNudgeDismissed(true); }}
                    className="w-full bg-slate-50 border border-slate-200 hover:border-primary hover:bg-primary/5 p-4 rounded-xl flex items-center justify-between group transition-all"
                  >
                    <div className="flex items-center gap-3">
                      <div className="bg-blue-100 text-blue-600 w-10 h-10 rounded-lg flex items-center justify-center"><span className="material-symbols-outlined">auto_awesome</span></div>
                      <div className="text-left">
                        <p className="font-bold text-slate-800 group-hover:text-primary transition-colors">Simplify Text via AI</p>
                        <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wide">Reduce visual density</p>
                      </div>
                    </div>
                    <span className="material-symbols-outlined text-slate-300 group-hover:text-primary">arrow_forward_ios</span>
                  </button>

                  <button 
                    onClick={() => { toggleAudio(); setShowNudge(false); setIsNudgeDismissed(true); }}
                    className="w-full bg-slate-50 border border-slate-200 hover:border-primary hover:bg-primary/5 p-4 rounded-xl flex items-center justify-between group transition-all"
                  >
                    <div className="flex items-center gap-3">
                      <div className="bg-purple-100 text-purple-600 w-10 h-10 rounded-lg flex items-center justify-center"><span className="material-symbols-outlined">record_voice_over</span></div>
                      <div className="text-left">
                        <p className="font-bold text-slate-800 group-hover:text-primary transition-colors">Read Aloud (Audiobook)</p>
                        <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wide">Engage auditory processing</p>
                      </div>
                    </div>
                    <span className="material-symbols-outlined text-slate-300 group-hover:text-primary">arrow_forward_ios</span>
                  </button>
                  
                  <button 
                    onClick={() => { setShowNudge(false); setFocusScore(100); }}
                    className="w-full bg-slate-100/50 hover:bg-slate-100 text-slate-500 p-4 rounded-xl font-bold text-sm transition-colors mt-2"
                  >
                    I'm still focused. Resume tracking.
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main scrollable content */}
      <div ref={mainScrollRef} className="flex-1 overflow-y-auto px-8 lg:px-12 py-10 scroll-smooth" onScroll={handleScroll}>
        <div className="max-w-4xl mx-auto space-y-8 pb-32">

          {/* Breadcrumb + Mode Switcher */}
          <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500 uppercase tracking-widest">
              <button onClick={onExit} className="hover:text-primary transition-colors">Neuroscience</button>
              <span className="material-symbols-outlined text-sm">chevron_right</span>
              <span className="text-primary">Executive Functioning</span>
            </div>

            <div className="flex bg-slate-200 p-1 rounded-lg">
              <button
                onClick={() => setMode('original')}
                className={`px-4 py-1.5 rounded-md text-sm font-bold transition-all ${mode === 'original' ? 'bg-white text-primary shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
              >
                Original
              </button>
              <button
                onClick={() => setMode('simplified')}
                className={`px-4 py-1.5 rounded-md text-sm font-bold transition-all ${mode === 'simplified' ? 'bg-white text-primary shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
              >
                Simplified
              </button>
            </div>
          </div>

          {/* Title */}
          <div className="mb-10">
            <h1 className="text-4xl font-bold text-slate-900 leading-tight mb-4">{readingData.title}</h1>
            <p className="text-lg text-slate-600">Active Reading Session</p>
          </div>

          {/* Audio Player Bar (when playing) */}
          <AnimatePresence>
            {isPlayingAudio && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="bg-slate-900 text-white rounded-xl p-4 flex items-center gap-4 sticky top-4 z-20 shadow-xl border border-primary/20"
              >
                <button onClick={toggleAudio} className="w-10 h-10 flex items-center justify-center bg-primary rounded-full flex-shrink-0 hover:bg-primary/80 transition-colors">
                  <span className="material-symbols-outlined text-white">pause</span>
                </button>
                <div className="flex-1">
                  <p className="text-xs font-bold text-slate-400 mb-1">NOW PLAYING — AI Audiobook</p>
                  <div className="w-full h-1.5 bg-slate-700 rounded-full overflow-hidden">
                    <motion.div className="h-full bg-primary rounded-full" style={{ width: `${audioProgress}%` }} />
                  </div>
                </div>
                <span className="text-xs text-slate-400 font-mono">{audioProgress}%</span>
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence mode="wait">
            {/* ===== ORIGINAL MODE ===== */}
            {mode === 'original' && (
              <motion.div
                key="original"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="space-y-8"
              >
                {getTextToRead().split('\n\n').map((paragraph, idx) => (
                  <div key={idx} className="text-card bg-white p-8 rounded-xl shadow-sm border border-slate-100 relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-1 h-full bg-primary/30"></div>
                    {targetLang !== 'en' && <span className="absolute top-3 right-4 text-[10px] bg-blue-50 text-blue-600 px-2 py-0.5 rounded font-bold uppercase">{targetLang}</span>}
                    {bionicEnabled && isProUnlocked ? (
                      <BionicText
                        text={paragraph}
                        fontSize={settings.textSize}
                        lineSpacing={settings.lineSpacing}
                        opacity={settings.textContrast}
                      />
                    ) : (
                      <p 
                        className="text-slate-900 transition-all font-medium" 
                        style={{ 
                          lineHeight: settings.lineSpacing, 
                          opacity: settings.textContrast / 100,
                          fontSize: `${settings.textSize}px`
                        }}
                      >
                        {paragraph}
                      </p>
                    )}
                  </div>
                ))}
              </motion.div>
            )}

            {/* ===== SIMPLIFIED MODE ===== */}
            {mode === 'simplified' && (
              <motion.div
                key="simplified"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="pro-3d-white rounded-xl p-8 border-2 border-primary/20 bg-white relative overflow-hidden"
              >
                <div className="absolute top-0 right-0 p-4 opacity-10">
                  <span className="material-symbols-outlined text-8xl text-primary">auto_awesome</span>
                </div>

                {/* AI Adaptation Applied badge */}
                <div className="flex items-center gap-2 mb-4">
                  <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-green-50 border border-green-200">
                    <span className="material-symbols-outlined text-[14px] text-green-600">verified</span>
                    <span className="text-[11px] font-bold text-green-700 uppercase tracking-wide">AI Adaptation Applied</span>
                  </div>
                </div>

                <div className="flex items-center gap-3 mb-8">
                  <span className="material-symbols-outlined text-accent">magic_button</span>
                  <h3 className="text-slate-900 text-xl font-bold">AI Simplified Version</h3>
                </div>

                <div className="space-y-6 max-w-3xl relative z-10">
                  {getSimplifiedChunksToDisplay().filter((c: string) => c.trim().length > 0).map((chunk: string, idx: number) => (
                    <div key={idx} className="flex gap-5 items-start">
                      <div className="flex-none flex items-center justify-center size-8 rounded-full bg-accent/10 text-accent font-bold mt-1">{idx + 1}</div>
                      <p 
                        className="text-slate-900 font-bold transition-all"
                        style={{ 
                          lineHeight: settings.lineSpacing, 
                          opacity: settings.textContrast / 100,
                          fontSize: `${settings.textSize}px`
                        }}
                      >
                        {chunk}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="mt-10 pt-8 border-t border-slate-100 flex flex-wrap gap-4">
                  <button
                    onClick={() => { setChunkIndex(0); setMode('extreme'); }}
                    className="bg-primary text-white px-6 py-3 rounded-lg font-bold flex items-center gap-2 hover:bg-primary/90 transition-all shadow-lg shadow-primary/20"
                  >
                    <span className="material-symbols-outlined">center_focus_strong</span>
                    Enter Extreme Focus
                  </button>
                  <button
                    onClick={toggleAudio}
                    className={`px-6 py-3 rounded-lg font-bold flex items-center gap-2 transition-all ${isPlayingAudio ? 'bg-slate-800 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}
                  >
                    <span className="material-symbols-outlined">{isPlayingAudio ? 'stop' : 'volume_up'}</span>
                    {isPlayingAudio ? 'Stop Audio' : 'Listen to Audio'}
                  </button>
                  <button
                    onClick={handleOpenProgressReport}
                    className="bg-amber-50 text-amber-700 border border-amber-200 px-6 py-3 rounded-lg font-bold flex items-center gap-2 hover:bg-amber-100 transition-all"
                  >
                    <span className="material-symbols-outlined">bar_chart</span>
                    Progress Report
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {adhd && (
            <div className="mt-8 bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-center gap-3">
              <span className="material-symbols-outlined text-amber-600">tips_and_updates</span>
              <p className="text-sm text-amber-800 font-medium">ADHD Focus Mode is active. Notifications are muted & contrast is boosted.</p>
            </div>
          )}
        </div>
      </div>

      {/* ===== RIGHT SIDEBAR ===== */}
      <aside className="w-80 border-l border-slate-200 bg-white flex flex-col z-30 flex-shrink-0 overflow-y-auto">
        {/* Cognitive Profile */}
        <div className="p-5 border-b border-slate-100">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4">Cognitive Profile</h3>
          <div
            onClick={() => {
              const newAdhd = !adhd;
              setSettings(prev => ({
                ...prev,
                focusSilencer: newAdhd,
                highContrast: newAdhd
              }));
            }}
            className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer transition-all select-none ${adhd ? 'bg-primary/5 border-primary/30 shadow-sm' : 'bg-slate-50 border-slate-200 hover:border-primary/40'}`}
          >
            <div className="flex items-center gap-3">
              <span className={`material-symbols-outlined ${adhd ? 'text-primary' : 'text-slate-400'}`}>psychology</span>
              <div>
                <p className={`text-sm font-bold ${adhd ? 'text-primary' : 'text-slate-700'}`}>ADHD Mode</p>
                <p className="text-[10px] text-slate-400">{adhd ? 'Active — Focus & contrast on' : 'Click to activate'}</p>
              </div>
            </div>
            <div className={`w-11 h-6 rounded-full relative transition-colors flex-shrink-0 ${adhd ? 'bg-primary' : 'bg-slate-200'}`}>
              <div className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-all ${adhd ? 'right-1' : 'left-1'}`}></div>
            </div>
          </div>

          <div
            onClick={() => setSettings(prev => ({ ...prev, dyslexiaFont: !prev.dyslexiaFont }))}
            className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer mt-3 transition-all select-none ${settings.dyslexiaFont ? 'bg-primary/5 border-primary/30' : 'bg-slate-50 border-slate-200 hover:border-primary/40'}`}
          >
            <div className="flex items-center gap-3">
              <span className={`material-symbols-outlined ${settings.dyslexiaFont ? 'text-primary' : 'text-slate-400'}`}>font_download</span>
              <div>
                <p className={`text-sm font-bold ${settings.dyslexiaFont ? 'text-primary' : 'text-slate-700'}`}>Dyslexia Font</p>
                <p className="text-[10px] text-slate-400">{settings.dyslexiaFont ? 'Active — OpenDyslexic on' : 'Click to activate'}</p>
              </div>
            </div>
            <div className={`w-11 h-6 rounded-full relative transition-colors flex-shrink-0 ${settings.dyslexiaFont ? 'bg-primary' : 'bg-slate-200'}`}>
              <div className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-all ${settings.dyslexiaFont ? 'right-1' : 'left-1'}`}></div>
            </div>
          </div>

          <div
            onClick={() => setSettings(prev => ({ ...prev, readingRuler: !prev.readingRuler }))}
            className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer mt-3 transition-all select-none ${settings.readingRuler ? 'bg-primary/5 border-primary/30' : 'bg-slate-50 border-slate-200 hover:border-primary/40'}`}
          >
            <div className="flex items-center gap-3">
              <span className={`material-symbols-outlined ${settings.readingRuler ? 'text-primary' : 'text-slate-400'}`}>horizontal_rule</span>
              <div>
                <p className={`text-sm font-bold ${settings.readingRuler ? 'text-primary' : 'text-slate-700'}`}>Reading Ruler</p>
                <p className="text-[10px] text-slate-400">{settings.readingRuler ? 'Active — Focus blur on' : 'Click to activate'}</p>
              </div>
            </div>
            <div className={`w-11 h-6 rounded-full relative transition-colors flex-shrink-0 ${settings.readingRuler ? 'bg-primary' : 'bg-slate-200'}`}>
              <div className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-all ${settings.readingRuler ? 'right-1' : 'left-1'}`}></div>
            </div>
          </div>
        </div>

        {/* Pro Tools Section */}
        <div className="p-5 border-b border-slate-100">
          <ProToolsPanel
            isProUnlocked={!!isProUnlocked}
            bionicEnabled={bionicEnabled}
            setBionicEnabled={setBionicEnabled}
            overlayTint={overlayTint}
            setOverlayTint={setOverlayTint}
            autoScrollSpeed={autoScrollSpeed}
            setAutoScrollSpeed={setAutoScrollSpeed}
            onBreathingExercise={() => setShowBreathing(true)}
          />
        </div>

        {/* Reading Tools */}
        <div className="p-5 flex-1 flex flex-col overflow-y-auto">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4">Reading Tools</h3>
          <div className="grid grid-cols-2 gap-2 mb-4">
            <button
              onClick={toggleAudio}
              className={`flex flex-col items-center justify-center p-4 rounded-xl border transition-all gap-2 ${isPlayingAudio ? 'border-primary text-primary bg-primary/5' : 'border-slate-200 hover:border-primary hover:text-primary bg-slate-50'}`}
            >
              <span className="material-symbols-outlined">{isPlayingAudio ? 'stop_circle' : 'record_voice_over'}</span>
              <span className="text-[10px] font-bold uppercase">{isPlayingAudio ? 'Stop' : 'Audiobook'}</span>
            </button>
            <div className="relative flex flex-col w-full h-full">
              <button
                onClick={() => setShowLangDropdown(!showLangDropdown)}
                className={`flex-1 flex flex-col items-center justify-center p-4 rounded-xl border transition-all gap-2 ${targetLang !== 'en' ? 'border-blue-400 text-blue-600 bg-blue-50' : 'border-slate-200 hover:border-primary hover:text-primary bg-slate-50'}`}
              >
                <span className="material-symbols-outlined">translate</span>
                <span className="text-[10px] font-bold uppercase text-center">{LANGUAGES.find(l => l.code === targetLang)?.name.split(' ')[0] || 'Language'}</span>
              </button>
              
              <AnimatePresence>
                {showLangDropdown && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="absolute top-full right-0 mt-2 w-48 bg-white rounded-xl shadow-xl overflow-hidden z-[60] border border-slate-100"
                  >
                    <div className="max-h-60 overflow-y-auto">
                      {LANGUAGES.map((l) => (
                        <button
                          key={l.code}
                          onClick={() => { setTargetLang(l.code); setShowLangDropdown(false); }}
                          className={`w-full text-left px-4 py-3 text-[11px] font-bold transition-colors ${
                            l.code === targetLang ? 'bg-primary/10 text-primary' : 'text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          {l.name}
                        </button>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            <div className="relative">
              <FocusSoundscapeButton isProUnlocked={!!isProUnlocked} />
            </div>
            <button
              onClick={handleOpenProgressReport}
              className="flex flex-col items-center justify-center p-4 rounded-xl border border-slate-200 hover:border-amber-400 hover:text-amber-600 transition-all gap-2 bg-slate-50"
            >
              <span className="material-symbols-outlined">bar_chart</span>
              <span className="text-[10px] font-bold uppercase">Progress</span>
            </button>
          </div>

          {/* Audio progress bar */}
          {isPlayingAudio && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-4 p-3 bg-slate-900 rounded-xl text-white">
              <div className="flex items-center gap-2 mb-2">
                <span className="material-symbols-outlined text-primary text-sm">volume_up</span>
                <span className="text-xs font-bold text-slate-300">AI Audiobook</span>
                <span className="text-xs text-slate-400 ml-auto">{audioProgress}%</span>
              </div>
              <div className="w-full h-1 bg-slate-700 rounded-full overflow-hidden">
                <div className="h-full bg-primary transition-all" style={{ width: `${audioProgress}%` }} />
              </div>
            </motion.div>
          )}

          {/* Session Progress */}
          <div className="mt-auto">
            <div className="p-4 rounded-xl bg-slate-900 text-white space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-400">SESSION PROGRESS</span>
                <span className="text-xs font-bold">{scrollProgress}%</span>
              </div>
              <div className="w-full h-1.5 bg-slate-700 rounded-full overflow-hidden">
                <motion.div className="h-full bg-primary rounded-full" animate={{ width: `${scrollProgress}%` }} transition={{ duration: 0.3 }} />
              </div>
              <p className="text-[10px] text-slate-400">Scroll through the article to track your progress.</p>
              <button
                onClick={handleOpenProgressReport}
                className="w-full mt-1 py-2 rounded-lg border border-slate-600 text-slate-300 text-xs font-bold hover:border-primary hover:text-primary transition-colors"
              >
                View Progress Report
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* Nudge Modal */}
      <AnimatePresence>
        {showNudge && (
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 50 }}
            className="fixed bottom-8 right-8 z-50 w-[400px] bg-white rounded-2xl shadow-[0_20px_50px_rgba(22,49,156,0.2)] border border-primary/10 p-6"
          >
            <div className="flex items-center gap-4 mb-4">
              <div className="size-12 rounded-xl bg-primary flex items-center justify-center shadow-lg shadow-primary/30">
                <span className="material-symbols-outlined text-white text-2xl">psychology</span>
              </div>
              <div>
                <h2 className="text-xl font-bold text-slate-900">Time for a shift?</h2>
                <p className="text-slate-500 text-xs">You've been reading for a while</p>
              </div>
            </div>
            <p className="text-slate-700 text-sm leading-relaxed mb-4">Your cognitive load is increasing. Try the simplified mode to lighten the load and retain more.</p>
            <div className="flex flex-col gap-2">
              <button onClick={() => { setMode('simplified'); setShowNudge(false); }} className="w-full p-3 bg-primary text-white rounded-xl font-semibold flex items-center gap-2 justify-center hover:bg-primary/90 transition-colors">
                <span className="material-symbols-outlined text-lg">auto_fix_high</span>
                Simplify Workspace
              </button>
              <button onClick={() => setShowNudge(false)} className="w-full p-3 bg-slate-100 text-slate-700 rounded-xl font-semibold flex items-center gap-2 justify-center hover:bg-slate-200 transition-colors">
                <span className="material-symbols-outlined text-lg">coffee</span>
                Dismiss
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
