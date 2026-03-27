import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { EngineGrades } from '../App';

interface NeuroCoinJarProps {
  grades: EngineGrades;
  gradesHistory: { [key: number]: number[] };
  neuroCins: number;
  maxNeuroCins: number;
  isProUnlocked: boolean;
  onProUnlock: () => void;
}

// Individual coin particle for the fill animation
function CoinParticle({ delay, jarFill }: { delay: number; jarFill: number }) {
  return (
    <motion.div
      className="absolute w-2 h-2 rounded-full"
      style={{
        background: 'linear-gradient(135deg, #fbbf24, #f59e0b, #d97706)',
        boxShadow: '0 0 6px rgba(251,191,36,0.6)',
        left: `${20 + Math.random() * 60}%`,
      }}
      initial={{ bottom: `${jarFill}%`, opacity: 0, scale: 0 }}
      animate={{
        bottom: [`${Math.max(5, jarFill - 10)}%`, `${jarFill}%`],
        opacity: [0, 1, 1, 0.6],
        scale: [0, 1.2, 1, 0.8],
      }}
      transition={{
        duration: 1.5,
        delay,
        repeat: Infinity,
        repeatDelay: 3 + Math.random() * 2,
      }}
    />
  );
}

export default function NeuroCoinJar({
  grades,
  gradesHistory,
  neuroCins,
  maxNeuroCins,
  isProUnlocked,
  onProUnlock,
}: NeuroCoinJarProps) {
  const [showTooltip, setShowTooltip] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);
  const [prevNeuroCins, setPrevNeuroCins] = useState(neuroCins);
  const [coinDelta, setCoinDelta] = useState(0);
  const [showDelta, setShowDelta] = useState(false);
  const jarRef = useRef<HTMLDivElement>(null);

  const fillPercent = Math.min(100, (neuroCins / maxNeuroCins) * 100);
  const isFull = neuroCins >= maxNeuroCins;

  // Detect coin changes for +/- animation
  useEffect(() => {
    if (neuroCins !== prevNeuroCins) {
      const delta = neuroCins - prevNeuroCins;
      setCoinDelta(delta);
      setShowDelta(true);
      setPrevNeuroCins(neuroCins);

      const timer = setTimeout(() => setShowDelta(false), 1500);
      return () => clearTimeout(timer);
    }
  }, [neuroCins, prevNeuroCins]);

  // Celebration when jar fills — show for 2 seconds then auto-dismiss
  useEffect(() => {
    if (isFull && !isProUnlocked) {
      setShowCelebration(true);
      onProUnlock();
      const timer = setTimeout(() => {
        setShowCelebration(false);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [isFull, isProUnlocked, onProUnlock]);

  // Grade quality color
  const getGradeColor = (grade: number) => {
    if (grade >= 90) return 'text-emerald-500';
    if (grade >= 75) return 'text-blue-500';
    if (grade >= 60) return 'text-amber-500';
    return 'text-red-500';
  };

  // Compute average grade from actual data
  const avgGrade = Object.values(grades).reduce((a, b) => a + b, 0) / Object.keys(grades).length;

  return (
    <>
      {/* Main Jar Container */}
      <div className="relative" ref={jarRef}>
        <button
          onClick={() => setShowTooltip(!showTooltip)}
          className="relative flex items-center gap-2 px-3 py-2 bg-gradient-to-r from-amber-50 to-yellow-50 border border-amber-200/60 rounded-xl hover:shadow-lg hover:shadow-amber-200/20 transition-all group cursor-pointer"
        >
          {/* Jar SVG */}
          <div className="relative w-8 h-10 flex-shrink-0">
            {/* Jar body */}
            <svg viewBox="0 0 32 40" className="w-full h-full">
              {/* Jar outline */}
              <path
                d="M6 10 L6 34 Q6 38 10 38 L22 38 Q26 38 26 34 L26 10"
                fill="none"
                stroke="#d97706"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
              {/* Jar lid */}
              <rect x="4" y="6" width="24" height="5" rx="2" fill="#92400e" opacity="0.8" />
              <rect x="5" y="7" width="22" height="3" rx="1.5" fill="#b45309" />
              
              {/* Fill liquid (coins) */}
              <clipPath id="jarClip">
                <path d="M7 10 L7 34 Q7 37 10 37 L22 37 Q25 37 25 34 L25 10 Z" />
              </clipPath>
              <g clipPath="url(#jarClip)">
                <motion.rect
                  x="7"
                  width="18"
                  rx="1"
                  animate={{
                    y: 37 - (fillPercent * 27) / 100,
                    height: (fillPercent * 27) / 100,
                  }}
                  transition={{ duration: 0.8, ease: 'easeOut' }}
                  fill="url(#coinGradient)"
                />
                {/* Shimmer overlay */}
                <motion.rect
                  x="7"
                  width="18"
                  animate={{
                    y: 37 - (fillPercent * 27) / 100,
                    height: (fillPercent * 27) / 100,
                  }}
                  transition={{ duration: 0.8, ease: 'easeOut' }}
                  fill="url(#shimmer)"
                  opacity="0.3"
                />
              </g>
              
              {/* Gradient definitions */}
              <defs>
                <linearGradient id="coinGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#fbbf24" />
                  <stop offset="50%" stopColor="#f59e0b" />
                  <stop offset="100%" stopColor="#d97706" />
                </linearGradient>
                <linearGradient id="shimmer" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="white" stopOpacity="0.5" />
                  <stop offset="50%" stopColor="white" stopOpacity="0" />
                  <stop offset="100%" stopColor="white" stopOpacity="0.3" />
                </linearGradient>
              </defs>
            </svg>

            {/* Sparkles when filling */}
            {showDelta && coinDelta > 0 && (
              <>
                <motion.div
                  className="absolute -top-1 -right-1 w-2 h-2 bg-yellow-400 rounded-full"
                  initial={{ scale: 0, opacity: 1 }}
                  animate={{ scale: [0, 1.5, 0], opacity: [1, 1, 0] }}
                  transition={{ duration: 0.6 }}
                />
                <motion.div
                  className="absolute -top-2 left-0 w-1.5 h-1.5 bg-amber-300 rounded-full"
                  initial={{ scale: 0, opacity: 1 }}
                  animate={{ scale: [0, 1.5, 0], opacity: [1, 1, 0] }}
                  transition={{ duration: 0.6, delay: 0.1 }}
                />
              </>
            )}
          </div>

          {/* Label */}
          <div className="flex flex-col items-start min-w-[60px]">
            <span className="text-[9px] font-black uppercase tracking-wider text-amber-700/70">NeuroCins</span>
            <div className="flex items-center gap-1">
              <span className="text-sm font-black text-amber-800">{neuroCins}</span>
              <span className="text-[10px] text-amber-600/60">/{maxNeuroCins}</span>
            </div>
          </div>

          {/* Delta float */}
          <AnimatePresence>
            {showDelta && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: -20 }}
                exit={{ opacity: 0, y: -30 }}
                className={`absolute -top-2 right-0 text-xs font-black ${coinDelta > 0 ? 'text-emerald-500' : 'text-red-500'}`}
              >
                {coinDelta > 0 ? `+${coinDelta}` : coinDelta}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Pro badge if unlocked */}
          {isProUnlocked && (
            <div className="absolute -top-1.5 -right-1.5 bg-gradient-to-r from-violet-500 to-purple-600 text-white text-[7px] font-black px-1.5 py-0.5 rounded-full shadow-lg shadow-purple-500/30 uppercase tracking-wider">
              PRO
            </div>
          )}

          {/* Glow ring for full jar */}
          {isFull && !isProUnlocked && (
            <motion.div
              className="absolute inset-0 rounded-xl border-2 border-amber-400 pointer-events-none"
              animate={{ opacity: [0.3, 1, 0.3] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            />
          )}
        </button>

        {/* Tooltip Dropdown */}
        <AnimatePresence>
          {showTooltip && (
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
              className="absolute top-full right-0 mt-3 w-80 bg-white rounded-2xl shadow-2xl border border-slate-100 z-50 overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="bg-gradient-to-br from-amber-500 via-yellow-500 to-orange-500 p-5 text-white relative overflow-hidden">
                <motion.div
                  className="absolute -right-4 -top-4 w-24 h-24 rounded-full bg-white/10"
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ duration: 3, repeat: Infinity }}
                />
                <div className="relative z-10">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="material-symbols-outlined text-xl">local_activity</span>
                    <h3 className="font-black text-lg">NeuroCin Jar</h3>
                  </div>
                  <p className="text-amber-100 text-xs font-medium">
                    Earn NeuroCins by achieving good grades. Fill the jar to unlock Pro features for free!
                  </p>
                </div>
              </div>

              {/* Progress section */}
              <div className="p-5 space-y-4">
                {/* Big progress bar */}
                <div>
                  <div className="flex justify-between text-xs font-bold mb-2">
                    <span className="text-slate-500">Progress to Pro</span>
                    <span className="text-amber-600">{Math.round(fillPercent)}%</span>
                  </div>
                  <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
                    <motion.div
                      className="h-full rounded-full"
                      style={{
                        background: 'linear-gradient(90deg, #fbbf24, #f59e0b, #d97706)',
                      }}
                      animate={{ width: `${fillPercent}%` }}
                      transition={{ duration: 0.8 }}
                    />
                  </div>
                  <p className="text-[10px] text-slate-400 mt-1">{maxNeuroCins - neuroCins} more NeuroCins to unlock Pro</p>
                </div>

                {/* Grade Contributions */}
                <div>
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
                    Grade Contributions (Live)
                  </h4>
                  <div className="space-y-2">
                    {[
                      { id: 0, name: 'Deep Edu', icon: 'neurology', color: '#16319c' },
                      { id: 1, name: 'Speed Blitz', icon: 'bolt', color: '#dc2626' },
                      { id: 2, name: 'Explorer', icon: 'travel_explore', color: '#16a34a' },
                      { id: 3, name: 'Memory', icon: 'psychology', color: '#7c3aed' },
                    ].map(engine => {
                      const grade = grades[engine.id] ?? 0;
                      const history = gradesHistory[engine.id] ?? [grade];
                      const trend = history.length >= 2 ? history[history.length - 1] - history[history.length - 2] : 0;
                      return (
                        <div key={engine.id} className="flex items-center gap-3 p-2 rounded-lg bg-slate-50">
                          <div
                            className="w-7 h-7 rounded-lg flex items-center justify-center text-white flex-shrink-0"
                            style={{ backgroundColor: engine.color }}
                          >
                            <span className="material-symbols-outlined text-sm">{engine.icon}</span>
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold text-slate-700 truncate">{engine.name}</span>
                              <div className="flex items-center gap-1">
                                <span className={`text-xs font-black ${getGradeColor(grade)}`}>{grade}%</span>
                                {trend !== 0 && (
                                  <span className={`text-[9px] font-bold ${trend > 0 ? 'text-emerald-500' : 'text-red-500'}`}>
                                    {trend > 0 ? '↑' : '↓'}{Math.abs(trend)}
                                  </span>
                                )}
                              </div>
                            </div>
                            <div className="h-1 bg-slate-200 rounded-full mt-1 overflow-hidden">
                              <div
                                className="h-full rounded-full transition-all duration-500"
                                style={{ width: `${grade}%`, backgroundColor: engine.color }}
                              />
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Average / total summary */}
                <div className="flex items-center justify-between p-3 bg-amber-50 rounded-xl border border-amber-100">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-amber-600 text-lg">stars</span>
                    <span className="text-xs font-bold text-amber-800">Avg. Grade</span>
                  </div>
                  <span className={`text-sm font-black ${getGradeColor(avgGrade)}`}>{Math.round(avgGrade)}%</span>
                </div>

                {/* How to earn */}
                <div className="text-[10px] text-slate-400 space-y-1 pt-2 border-t border-slate-100">
                  <p className="font-bold text-slate-500 uppercase tracking-wider mb-1">How to earn NeuroCins:</p>
                  <p>• Complete chunks without skipping → <span className="text-emerald-500 font-bold">+2-4 coins</span></p>
                  <p>• Ace memory tests → <span className="text-emerald-500 font-bold">+4 coins</span></p>
                  <p>• Maintain speed in Blitz → <span className="text-emerald-500 font-bold">+2 coins</span></p>
                  <p>• Explore research topics → <span className="text-emerald-500 font-bold">+3 coins</span></p>
                  <p>• Skip or fail → <span className="text-red-500 font-bold">-5 coins</span></p>
                </div>
              </div>

              {/* Action */}
              {isFull && !isProUnlocked && (
                <div className="p-4 bg-gradient-to-r from-violet-50 to-purple-50 border-t border-violet-100">
                  <button
                    onClick={onProUnlock}
                    className="w-full bg-gradient-to-r from-violet-600 to-purple-600 text-white py-3 rounded-xl font-bold text-sm shadow-lg shadow-purple-500/20 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2"
                  >
                    <span className="material-symbols-outlined text-lg">lock_open</span>
                    Claim Free Pro Access!
                  </button>
                </div>
              )}

              {isProUnlocked && (
                <div className="p-4 bg-gradient-to-r from-emerald-50 to-green-50 border-t border-emerald-100">
                  <div className="flex items-center gap-2 justify-center text-emerald-600">
                    <span className="material-symbols-outlined">check_circle</span>
                    <span className="text-sm font-bold">Pro Features Unlocked! 🎉</span>
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Full celebration overlay - Pro Feature Showcase */}
      <AnimatePresence>
        {showCelebration && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] flex items-center justify-center bg-slate-900/80 backdrop-blur-xl"
          >
            <motion.div
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.5, opacity: 0 }}
              className="bg-white rounded-3xl shadow-2xl max-w-lg w-full text-center relative overflow-hidden"
            >
              {/* Confetti particles */}
              {[...Array(30)].map((_, i) => (
                <motion.div
                  key={i}
                  className="absolute rounded-full"
                  style={{
                    backgroundColor: ['#fbbf24', '#7c3aed', '#16a34a', '#dc2626', '#3b82f6', '#ec4899'][i % 6],
                    width: `${4 + Math.random() * 6}px`,
                    height: `${4 + Math.random() * 6}px`,
                    left: `${5 + Math.random() * 90}%`,
                    top: '-5%',
                  }}
                  animate={{
                    y: [0, 500 + Math.random() * 200],
                    x: [0, (Math.random() - 0.5) * 150],
                    rotate: [0, 720 * (Math.random() > 0.5 ? 1 : -1)],
                    opacity: [1, 1, 0],
                  }}
                  transition={{
                    duration: 2.5 + Math.random(),
                    delay: Math.random() * 0.8,
                    ease: 'easeOut',
                  }}
                />
              ))}

              {/* Header gradient */}
              <div className="bg-gradient-to-br from-violet-600 via-purple-600 to-indigo-700 p-8 relative overflow-hidden">
                <motion.div
                  className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/10 to-white/0"
                  animate={{ x: ['-100%', '200%'] }}
                  transition={{ duration: 2, repeat: Infinity, repeatDelay: 1 }}
                />
                <motion.div
                  className="w-20 h-20 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center mx-auto mb-4 border border-white/30 shadow-xl"
                  animate={{ rotate: [0, 10, -10, 0], scale: [1, 1.1, 1] }}
                  transition={{ duration: 1.5, repeat: 2 }}
                >
                  <span className="material-symbols-outlined text-5xl text-white">workspace_premium</span>
                </motion.div>
                <h2 className="text-3xl font-black text-white mb-1">🎉 Pro Unlocked!</h2>
                <p className="text-violet-200 text-sm font-medium">
                  Your dedication earned you {maxNeuroCins} NeuroCins!
                </p>
              </div>

              {/* Feature showcase */}
              <div className="p-6 space-y-3 max-h-[40vh] overflow-y-auto">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Your new superpowers</p>
                
                {[
                  { icon: 'format_bold', name: 'Bionic Reading', desc: 'Bold word anchoring helps dyslexic readers track words 40% faster', color: 'from-violet-500 to-purple-500', emoji: '📖' },
                  { icon: 'palette', name: 'Color Overlay Tints', desc: 'Irlen syndrome tints reduce visual stress & eye fatigue while reading', color: 'from-amber-500 to-orange-500', emoji: '🎨' },
                  { icon: 'spatial_audio', name: 'Focus Soundscapes', desc: 'Rain, forest, ocean & lo-fi ambient sounds boost ADHD concentration', color: 'from-cyan-500 to-blue-500', emoji: '🎧' },
                  { icon: 'air', name: 'Breathing Breaks', desc: '4-7-4 guided breathing resets your focus during study fatigue', color: 'from-emerald-500 to-green-500', emoji: '🧘' },
                  { icon: 'swap_vert', name: 'Auto-Scroll', desc: 'Smooth auto-scroll so you never lose your place in text', color: 'from-blue-500 to-indigo-500', emoji: '📜' },
                  { icon: 'shield', name: 'Grade Protection', desc: 'Softer penalties in Speed Blitz + extended timer (30s vs 20s)', color: 'from-rose-500 to-pink-500', emoji: '🛡️' },
                ].map((feat, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.5 + i * 0.15 }}
                    className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100 text-left"
                  >
                    <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${feat.color} flex items-center justify-center flex-shrink-0 shadow-lg`}>
                      <span className="material-symbols-outlined text-white text-lg">{feat.icon}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                        {feat.name}
                        <span className="text-xs">{feat.emoji}</span>
                      </p>
                      <p className="text-[10px] text-slate-500 leading-relaxed">{feat.desc}</p>
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* CTA */}
              <div className="p-6 pt-0">
                <motion.button
                  onClick={() => { setShowCelebration(false); onProUnlock(); }}
                  className="w-full bg-gradient-to-r from-violet-600 to-purple-600 text-white py-4 rounded-xl font-bold text-lg shadow-xl shadow-purple-500/30 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-3"
                  animate={{ scale: [1, 1.02, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  <span className="material-symbols-outlined text-2xl">rocket_launch</span>
                  Start Using Pro Features!
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
