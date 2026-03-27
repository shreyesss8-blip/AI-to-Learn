import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';

interface DashboardProps {
  onOpenReading: () => void;
  papersRead: number;
  streak: number;
  moduleProgress: number;
  userProfile: { name: string; email: string };
}

export default function Dashboard({ onOpenReading, papersRead, streak, moduleProgress, userProfile }: DashboardProps) {
  const [showAllPapers, setShowAllPapers] = useState(false);

  const featuredPapers = [
    {
      title: "Synaptic Pruning in Adolescent Brain Development",
      desc: "An analysis of the competitive elimination of synapses during the transition from childhood to adulthood...",
      author: "Dr. Sarah Chen",
      time: "12 MIN READ",
      tag: "Peer Reviewed",
      icon: "description",
      color: "indigo"
    },
    {
      title: "Dopamine Pathways in Reward-Seeking Behavior",
      desc: "Investigating the mesolimbic pathway and its role in reinforcement learning and addictive cycles...",
      author: "Prof. James Miller",
      time: "8 MIN READ",
      tag: "New Release",
      icon: "science",
      color: "emerald"
    },
    {
      title: "Glial Cells: More Than Just Brain Glue?",
      desc: "Exploring the active participation of astrocytes and microglia in synaptic signaling and homeostasis...",
      author: "Dr. Elena Rossi",
      time: "15 MIN READ",
      tag: "Fundamental",
      icon: "menu_book",
      color: "amber"
    }
  ];

  const allPapers = [
    ...featuredPapers,
    { title: 'Sleep & Neurogenesis: Building While You Rest', desc: 'How quality sleep dramatically accelerates the formation of new neural connections and memory consolidation.', author: 'Dr. Aiko Tanaka', time: '10 MIN READ', tag: 'Research', icon: 'bedtime', color: 'blue' },
    { title: 'The Role of Gut Microbiome in Cognitive Performance', desc: 'The gut-brain axis and its surprising influence on mood, memory, and executive function.', author: 'Dr. Priya Patel', time: '9 MIN READ', tag: 'Emerging', icon: 'biotech', color: 'teal' },
    { title: 'Mirror Neurons and Empathetic Learning', desc: 'How observational learning leverages mirror neuron systems for skill acquisition and social cognition.', author: 'Prof. Luca Bianchi', time: '11 MIN READ', tag: 'Peer Reviewed', icon: 'psychology', color: 'violet' },
    { title: 'Mindfulness Meditation and Gray Matter Density', desc: 'Clinical evidence for structural brain changes following sustained mindfulness practice.', author: 'Dr. Hannah Wei', time: '13 MIN READ', tag: 'Clinical', icon: 'self_improvement', color: 'green' },
    { title: 'Dyslexia: A Neural Heterogeneity Perspective', desc: 'Reframing dyslexia as a cognitive diversity rather than a deficit, and its implications for adaptive learning.', author: 'Dr. Omar Khalil', time: '14 MIN READ', tag: 'Inclusive', icon: 'menu_book', color: 'orange' },
  ];

  const colorMap: Record<string, { bg: string, text: string }> = {
    indigo: { bg: 'bg-indigo-50', text: 'text-indigo-600' },
    emerald: { bg: 'bg-emerald-50', text: 'text-emerald-600' },
    amber: { bg: 'bg-amber-50', text: 'text-amber-600' },
    blue: { bg: 'bg-blue-50', text: 'text-blue-600' },
    teal: { bg: 'bg-teal-50', text: 'text-teal-600' },
    violet: { bg: 'bg-violet-50', text: 'text-violet-600' },
    green: { bg: 'bg-green-50', text: 'text-green-600' },
    orange: { bg: 'bg-orange-50', text: 'text-orange-600' },
  };

  return (
    <>
      <div className="p-8 max-w-7xl mx-auto space-y-10">
        <div className="flex justify-between items-end">
          <div>
            <h2 className="text-4xl font-black text-slate-900 tracking-tight">Welcome back, {userProfile.name.split(' ')[0]}</h2>
            <p className="text-slate-500 mt-2 text-lg">Your research journey is evolving. {papersRead} papers read this week.</p>
          </div>
          <div className="flex gap-2">
            <div className="px-4 py-2 bg-white rounded-lg shadow-sm border border-slate-100 flex items-center gap-2">
              <span className="material-symbols-outlined text-green-500">local_fire_department</span>
              <span className="font-bold">{streak} Day Streak</span>
            </div>
          </div>
        </div>

        <section>
          <h3 className="text-xl font-bold mb-5 flex items-center gap-2">
            <span className="material-symbols-outlined text-primary">play_circle</span>
            Continue Learning
          </h3>
          <div className="three-d-card group relative bg-white rounded-2xl overflow-hidden shadow-xl border border-slate-100 flex flex-col lg:flex-row min-h-[320px]">
            <div className="lg:w-2/5 relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-primary/80 to-transparent z-10"></div>
              <img
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuCD6ttLp8RIUffUiFr8FfZnHrh8IsCLaSUG1iFWwxSYwClJel0qDKsN4J2w3oIenHORvegI3yxzbcA3579Bna9wUGKpuTFUBivrFh5qlTapdAgsLYQeWqL0HcbGP9WayLqMhnC5721DwYuV35wdowqq8xv8DUZcfqz-FD8ne_61nHvCqvNTskT2PKubRExtYHtLMiTZVRP6uz2spJ2ijBYhHuUc5eASXF9VVFXRTAEl_TFzIvj-NHok52Dp-0_ztT2Bx4U3n5iw61Y"
                alt="Neural network"
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
              />
              <div className="absolute bottom-6 left-6 z-20">
                <span className="bg-white/20 backdrop-blur-md text-white text-xs font-bold px-3 py-1 rounded-full border border-white/30">MODULE 04</span>
              </div>
            </div>
            <div className="flex-1 p-8 flex flex-col justify-between bg-white">
              <div>
                <p className="text-primary font-bold text-sm tracking-widest uppercase mb-2">Advanced Neuroscience</p>
                <h4 className="text-3xl font-black text-slate-900 mb-4">Neural Plasticity & Synaptic Growth</h4>
                <p className="text-slate-500 text-lg leading-relaxed max-w-xl">
                  Deep dive into the molecular mechanisms of long-term potentiation and dendritic spine remodeling in the hippocampus.
                </p>
              </div>
              <div className="mt-8 flex items-center justify-between">
                <div className="flex-1 max-w-md">
                  <div className="flex justify-between text-sm font-bold mb-2">
                    <span className="text-slate-400">Current Progress</span>
                    <span className="text-primary">{moduleProgress}%</span>
                  </div>
                  <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                    <div className="bg-primary h-full rounded-full transition-all duration-1000" style={{ width: `${moduleProgress}%` }}></div>
                  </div>
                </div>
                <button
                  onClick={onOpenReading}
                  className="ml-10 flex items-center gap-2 bg-primary text-white px-8 py-4 rounded-xl font-bold hover:shadow-xl hover:shadow-primary/30 transition-all"
                >
                  <span>Resume Lesson</span>
                  <span className="material-symbols-outlined">arrow_forward</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        <section>
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold flex items-center gap-2">
              <span className="material-symbols-outlined text-primary">auto_awesome</span>
              Recommended for You
            </h3>
            <button onClick={() => setShowAllPapers(true)} className="text-primary font-bold text-sm hover:underline cursor-pointer">
              View All Papers →
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredPapers.map((item, i) => (
              <div key={i} className="three-d-card bg-white p-6 rounded-2xl neo-shadow border border-slate-100 flex flex-col hover:border-primary/20 transition-all cursor-pointer" onClick={onOpenReading}>
                <div className="flex justify-between items-start mb-4">
                  <div className={`w-12 h-12 ${colorMap[item.color].bg} rounded-lg flex items-center justify-center ${colorMap[item.color].text}`}>
                    <span className="material-symbols-outlined">{item.icon}</span>
                  </div>
                  <span className={`${colorMap[item.color].bg} ${colorMap[item.color].text} text-[10px] font-black px-2 py-1 rounded uppercase`}>{item.tag}</span>
                </div>
                <h5 className="text-lg font-bold leading-tight mb-3">{item.title}</h5>
                <p className="text-slate-500 text-sm line-clamp-2 mb-6">{item.desc}</p>
                <div className="mt-auto pt-4 border-t border-slate-50 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full bg-slate-200"></div>
                    <span className="text-xs font-medium text-slate-600">{item.author}</span>
                  </div>
                  <span className="text-[10px] font-bold text-slate-400">{item.time}</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* View All Papers Modal */}
      <AnimatePresence>
        {showAllPapers && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4"
            onClick={() => setShowAllPapers(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 10 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 10 }}
              className="w-full max-w-3xl bg-white rounded-2xl shadow-2xl overflow-hidden max-h-[80vh] flex flex-col"
              onClick={e => e.stopPropagation()}
            >
              <div className="p-6 flex justify-between items-center border-b border-slate-100 sticky top-0 bg-white">
                <div className="flex items-center gap-3">
                  <span className="material-symbols-outlined text-primary">library_books</span>
                  <h2 className="text-xl font-bold text-slate-900">All Papers</h2>
                  <span className="bg-primary/10 text-primary text-xs font-bold px-2 py-1 rounded">{allPapers.length} papers</span>
                </div>
                <button onClick={() => setShowAllPapers(false)} className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-400">
                  <span className="material-symbols-outlined">close</span>
                </button>
              </div>
              <div className="overflow-y-auto">
                {allPapers.map((paper, i) => (
                  <div
                    key={i}
                    onClick={() => { setShowAllPapers(false); onOpenReading(); }}
                    className="p-5 border-b border-slate-50 hover:bg-slate-50 cursor-pointer flex items-center gap-4 transition-colors"
                  >
                    <div className={`w-12 h-12 ${colorMap[paper.color].bg} rounded-xl flex items-center justify-center flex-shrink-0 ${colorMap[paper.color].text}`}>
                      <span className="material-symbols-outlined">{paper.icon}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-slate-900 leading-tight">{paper.title}</p>
                      <p className="text-xs text-slate-500 mt-0.5">{paper.desc}</p>
                      <p className="text-xs text-slate-400 mt-1">{paper.author} &bull; {paper.time}</p>
                    </div>
                    <span className="flex-shrink-0 bg-slate-100 text-slate-500 text-[10px] font-black px-2 py-1 rounded uppercase">{paper.tag}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
