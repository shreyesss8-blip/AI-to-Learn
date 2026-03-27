import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';

// ========== BIONIC READING ==========
export function BionicText({ text, fontSize, lineSpacing, opacity }: { 
  text: string; fontSize: number; lineSpacing: number; opacity: number 
}) {
  const words = text.split(/(\s+)/);
  return (
    <p
      className="transition-all"
      style={{ fontSize: `${fontSize}px`, lineHeight: lineSpacing, opacity: opacity / 100 }}
    >
      {words.map((word, i) => {
        if (/^\s+$/.test(word)) return <span key={i}>{word}</span>;
        const mid = Math.ceil(word.length / 2);
        const bold = word.slice(0, mid);
        const light = word.slice(mid);
        return (
          <span key={i}>
            <strong className="font-black text-slate-900">{bold}</strong>
            <span className="font-normal text-slate-500">{light}</span>
          </span>
        );
      })}
    </p>
  );
}

// ========== COLOR OVERLAY TINTS ==========
export const OVERLAY_TINTS = [
  { name: 'None', color: 'transparent' },
  { name: 'Rose', color: 'rgba(244, 63, 94, 0.08)' },
  { name: 'Peach', color: 'rgba(251, 146, 60, 0.08)' },
  { name: 'Lemon', color: 'rgba(250, 204, 21, 0.07)' },
  { name: 'Mint', color: 'rgba(52, 211, 153, 0.08)' },
  { name: 'Sky', color: 'rgba(56, 189, 248, 0.08)' },
  { name: 'Lavender', color: 'rgba(167, 139, 250, 0.08)' },
];

export function ColorOverlay({ tintIndex }: { tintIndex: number }) {
  if (tintIndex === 0) return null;
  const tint = OVERLAY_TINTS[tintIndex];
  return (
    <div
      className="fixed inset-0 pointer-events-none z-30 transition-colors duration-500"
      style={{ backgroundColor: tint.color }}
    />
  );
}

// ========== FOCUS SOUNDSCAPE (Web Audio API) ==========
// Generates ambient noise using oscillators + filters — no external URLs needed
const SOUND_OPTIONS: { name: string; file: string; emoji: string }[] = [
  { name: 'Off', file: '', emoji: '🔇' },
  { name: 'Rain', file: '/sounds/rain.mp3', emoji: '🌧️' },
  { name: 'Forest', file: '/sounds/forest.mp3', emoji: '🌿' },
  { name: 'Ocean', file: '/sounds/ocean.mp3', emoji: '🌊' },
  { name: 'Lo-Fi', file: '/sounds/lofi.mp3', emoji: '🎵' },
];

export function FocusSoundscapeButton({ isProUnlocked }: { isProUnlocked: boolean }) {
  const [activeSound, setActiveSound] = useState(0);
  const [volume, setVolume] = useState(40);
  const [showPanel, setShowPanel] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const stopSound = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.src = '';
      audioRef.current = null;
    }
  }, []);

  const startSound = useCallback((index: number) => {
    stopSound();
    if (index === 0) return;

    const sound = SOUND_OPTIONS[index];
    const audio = new Audio(sound.file);
    audio.loop = true;
    audio.volume = volume / 100;
    
    // Play with catch to handle browser autoplay policies
    audio.play().catch(prev => {
      console.log('Audio autoplay prevented. Click the button again.');
    });
    audioRef.current = audio;
  }, [volume, stopSound]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume / 100;
    }
  }, [volume]);

  // Clean up on unmount
  useEffect(() => {
    return () => {
      stopSound();
    };
  }, [stopSound]);

  // Only show when Pro is unlocked
  if (!isProUnlocked) return null;

  const currentSound = SOUND_OPTIONS[activeSound];

  return (
    <>
      <button
        onClick={() => setShowPanel(!showPanel)}
        className={`flex flex-col items-center justify-center p-4 rounded-xl border transition-all gap-2 w-full ${
          activeSound > 0 
            ? 'border-violet-400 text-violet-600 bg-violet-50' 
            : 'border-slate-200 hover:border-violet-400 hover:text-violet-600 bg-slate-50'
        }`}
      >
        <span className="material-symbols-outlined">{activeSound > 0 ? 'graphic_eq' : 'spatial_audio'}</span>
        <span className="text-[10px] font-bold uppercase text-center">
          {activeSound > 0 ? currentSound.name : 'Sounds'}
        </span>
      </button>

      <AnimatePresence>
        {showPanel && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -10 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/40 backdrop-blur-sm px-4"
            onClick={() => setShowPanel(false)}
          >
            <div 
              className="bg-white rounded-3xl shadow-2xl p-6 w-full max-w-sm"
              onClick={e => e.stopPropagation()}
            >
              <div className="flex justify-between items-center mb-6">
                <p className="text-sm font-black text-violet-600 uppercase tracking-wider flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-violet-100 flex items-center justify-center">
                    <span className="material-symbols-outlined text-violet-600 text-lg">spatial_audio</span>
                  </div>
                  Focus Sounds
                </p>
                <div className="flex gap-2 items-center">
                  <span className="text-[10px] bg-violet-100 text-violet-600 px-2 py-1 rounded-full font-black">PRO</span>
                  <button onClick={() => setShowPanel(false)} className="text-slate-400 hover:text-slate-600 material-symbols-outlined transition-colors">close</button>
                </div>
              </div>
              
              <div className="grid grid-cols-3 gap-3 mb-6">
                {SOUND_OPTIONS.map((sound, i) => (
                  <button
                    key={i}
                    onClick={() => {
                      setActiveSound(i);
                      startSound(i);
                    }}
                    className={`flex flex-col items-center gap-2 p-3 rounded-2xl font-bold transition-all ${
                      activeSound === i
                        ? 'bg-violet-100 text-violet-700 shadow-md ring-2 ring-violet-400 scale-105'
                        : 'bg-slate-50 text-slate-500 hover:bg-slate-100 hover:scale-105'
                    }`}
                  >
                    <span className="text-3xl leading-none">{sound.emoji}</span>
                    <span className="text-xs">{sound.name}</span>
                  </button>
                ))}
              </div>
              
              {activeSound !== 0 && (
                <div className="flex flex-col gap-2">
                  <div className="flex justify-between text-xs font-bold text-slate-500 px-1">
                    <span>Volume</span>
                    <span>{volume}%</span>
                  </div>
                  <div className="flex items-center gap-3 px-4 py-4 bg-slate-50 rounded-2xl border border-slate-100">
                    <span className="material-symbols-outlined text-slate-400 flex-shrink-0">volume_down</span>
                    <input
                      type="range"
                      min={1}
                      max={100}
                      value={volume}
                      onChange={(e) => {
                        const v = Number(e.target.value);
                        setVolume(v);
                      }}
                      className="flex-1 h-2 accent-violet-500 cursor-pointer w-full"
                    />
                    <span className="material-symbols-outlined text-slate-400 flex-shrink-0">volume_up</span>
                  </div>
                </div>
              )}

              <p className="text-center text-[10px] font-medium text-slate-400 mt-6 pt-4 border-t border-slate-100 uppercase tracking-widest">
                Local Original Quality Enabled
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

// ========== BREATHING EXERCISE ==========
export function BreathingExercise({ onClose }: { onClose: () => void }) {
  const [phase, setPhase] = useState<'breathe-in' | 'hold' | 'breathe-out'>('breathe-in');
  const [count, setCount] = useState(4);
  const [cycles, setCycles] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCount(prev => {
        if (prev <= 1) {
          setPhase(p => {
            if (p === 'breathe-in') return 'hold';
            if (p === 'hold') return 'breathe-out';
            setCycles(c => c + 1);
            return 'breathe-in';
          });
          return phase === 'hold' ? 7 : 4;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [phase]);

  const phaseLabel = phase === 'breathe-in' ? 'Breathe In' : phase === 'hold' ? 'Hold' : 'Breathe Out';
  const phaseColor = phase === 'breathe-in' ? 'from-blue-400 to-cyan-400' : phase === 'hold' ? 'from-amber-400 to-yellow-400' : 'from-emerald-400 to-green-400';
  const circleScale = phase === 'breathe-in' ? 1.4 : phase === 'hold' ? 1.4 : 0.8;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/80 backdrop-blur-xl"
    >
      <div className="text-center relative">
        <motion.div
          className={`absolute inset-0 m-auto w-72 h-72 rounded-full bg-gradient-to-br ${phaseColor} opacity-10 blur-3xl`}
          animate={{ scale: [1, 1.3, 1] }}
          transition={{ duration: 4, repeat: Infinity }}
        />
        <motion.div
          className={`relative w-48 h-48 rounded-full bg-gradient-to-br ${phaseColor} mx-auto mb-8 flex items-center justify-center shadow-2xl`}
          animate={{ scale: circleScale }}
          transition={{ duration: phase === 'hold' ? 0.5 : 3.5, ease: 'easeInOut' }}
        >
          <div className="text-white text-center">
            <motion.span
              key={count}
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="text-5xl font-black block"
            >
              {count}
            </motion.span>
          </div>
          <motion.div
            className="absolute inset-0 rounded-full border-2 border-white/30"
            animate={{ scale: [1, 1.2], opacity: [0.5, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
          />
        </motion.div>

        <motion.h2
          key={phase}
          initial={{ y: 10, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="text-3xl font-black text-white mb-2"
        >
          {phaseLabel}
        </motion.h2>
        <p className="text-white/50 text-sm font-medium mb-1">4-7-4 Breathing Pattern</p>
        <p className="text-white/30 text-xs mb-8">Cycles completed: {cycles}</p>

        <button
          onClick={onClose}
          className="px-6 py-3 bg-white/10 backdrop-blur-md text-white rounded-xl font-bold text-sm hover:bg-white/20 transition-all border border-white/10"
        >
          <span className="flex items-center gap-2">
            <span className="material-symbols-outlined text-lg">check_circle</span>
            I feel focused. Resume reading.
          </span>
        </button>
      </div>
    </motion.div>
  );
}

// ========== PRO TOOLS PANEL ==========
// Compact, collapsible panel for the sidebar
export function ProToolsPanel({ 
  isProUnlocked, 
  bionicEnabled, 
  setBionicEnabled, 
  overlayTint, 
  setOverlayTint,
  autoScrollSpeed,
  setAutoScrollSpeed,
  onBreathingExercise,
}: {
  isProUnlocked: boolean;
  bionicEnabled: boolean;
  setBionicEnabled: (v: boolean) => void;
  overlayTint: number;
  setOverlayTint: (v: number) => void;
  autoScrollSpeed: number;
  setAutoScrollSpeed: (v: number) => void;
  onBreathingExercise: () => void;
}) {
  const [expanded, setExpanded] = useState(false);

  if (!isProUnlocked) {
    return null; // Don't show locked state at all — saves space
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-2"
    >
      {/* Collapsible Header */}
      <button
        onClick={() => setExpanded(!expanded)}
        className="flex items-center gap-2 w-full group"
      >
        <div className="w-5 h-5 rounded-md bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center flex-shrink-0">
          <span className="material-symbols-outlined text-white text-[10px]">workspace_premium</span>
        </div>
        <span className="text-[10px] font-black text-violet-700 uppercase tracking-wider">Pro Power Tools</span>
        <span className={`material-symbols-outlined text-violet-400 text-sm ml-auto transition-transform ${expanded ? 'rotate-180' : ''}`}>
          expand_more
        </span>
      </button>

      {/* Quick toggles always visible */}
      <div className="flex gap-1.5">
        <button
          onClick={() => setBionicEnabled(!bionicEnabled)}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-[9px] font-bold transition-all border ${
            bionicEnabled ? 'bg-violet-100 text-violet-700 border-violet-200' : 'bg-slate-50 text-slate-500 border-slate-200'
          }`}
          title="Bionic Reading"
        >
          <span className="material-symbols-outlined text-xs">format_bold</span>
          Bionic
        </button>
        <button
          onClick={onBreathingExercise}
          className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-[9px] font-bold bg-cyan-50 text-cyan-700 border border-cyan-200 transition-all hover:bg-cyan-100"
          title="Breathing Break"
        >
          <span className="material-symbols-outlined text-xs">air</span>
          Breathe
        </button>
      </div>

      {/* Expanded section */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden space-y-2"
          >
            {/* Color Overlay Tint */}
            <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
              <div className="flex items-center gap-1.5 mb-1.5">
                <span className="material-symbols-outlined text-xs text-amber-500">palette</span>
                <span className="text-[10px] font-bold text-slate-600">Reading Tint</span>
              </div>
              <div className="flex gap-1">
                {OVERLAY_TINTS.map((tint, i) => (
                  <button
                    key={i}
                    onClick={() => setOverlayTint(i)}
                    className={`flex-1 h-5 rounded transition-all ${
                      overlayTint === i ? 'ring-2 ring-violet-400 ring-offset-1 scale-110' : 'hover:scale-105'
                    }`}
                    style={{ backgroundColor: i === 0 ? '#f1f5f9' : tint.color.replace('0.08', '0.4').replace('0.07', '0.35') }}
                    title={tint.name}
                  />
                ))}
              </div>
            </div>

            {/* Auto-Scroll */}
            <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
              <div className="flex items-center gap-1.5 mb-1">
                <span className="material-symbols-outlined text-xs text-blue-500">swap_vert</span>
                <span className="text-[10px] font-bold text-slate-600">Auto-Scroll</span>
                <span className="text-[8px] bg-blue-100 text-blue-600 px-1 py-0.5 rounded-full font-bold ml-auto">
                  {autoScrollSpeed === 0 ? 'OFF' : `${autoScrollSpeed}x`}
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={5}
                step={0.5}
                value={autoScrollSpeed}
                onChange={(e) => setAutoScrollSpeed(Number(e.target.value))}
                className="w-full h-1 accent-blue-500 cursor-pointer"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
