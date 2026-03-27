import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import Login from './views/Login';
import Dashboard from './views/Dashboard';
import ActiveReading from './views/ActiveReading';
import Settings from './views/Settings';
import Sidebar from './components/Sidebar';
import TopNav from './components/TopNav';
import ImportModal from './components/ImportModal';
import UpgradeModal from './components/UpgradeModal';
import Analysis from './views/Analysis';

export type ViewState = 'login' | 'dashboard' | 'reading' | 'settings' | 'analysis';
export type ReadingMode = 'original' | 'simplified' | 'extreme';

export type EngineGrades = {
  [key: number]: number;
};

export interface AccessibilitySettings {
  dyslexiaFont: boolean;
  readingRuler: boolean;
  highContrast: boolean;
  focusSilencer: boolean;
  lineSpacing: number;
  textContrast: number;
  engineMode: number;
  intervalMode: '25/5' | '45/10' | 'custom';
  customInterval: {work: number; rest: number} | null;
  simplifiedVersion: boolean;
  textSize: number;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  answer: number;
}

export interface HighlightWord {
  text: string;
  meaning: string;
}

export interface ReadingData {
  title: string;
  originalText: string;
  simplifiedChunks: string[];
  extremeChunks: string[];
  deepContexts: string[];
  researchTopics: string[];
  quizzes: QuizQuestion[];
  highlightWords: HighlightWord[];
}

const MAX_NEUROCINS = 100;

export default function App() {
  const [currentView, setCurrentView] = useState<ViewState>('login');
  const [readingMode, setReadingMode] = useState<ReadingMode>('original');
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [isUpgradeModalOpen, setIsUpgradeModalOpen] = useState(false);
  
  const [userProfile, setUserProfile] = useState({ name: 'Alex Johnson', email: 'scholar@neuro.edu' });

  const [papersRead, setPapersRead] = useState(12);
  const [streak, setStreak] = useState(14);
  const [moduleProgress, setModuleProgress] = useState(75);

  // NeuroCins system - starts at 0, fully earned through performance
  const [neuroCins, setNeuroCins] = useState(0);
  const [isProUnlocked, setIsProUnlocked] = useState(false);

  const [grades, setGrades] = useState<EngineGrades>({
    0: 82, // Deep Edu
    1: 91, // Speed Reading
    2: 76, // Explorer
    3: 88, // Memorization
    4: 100 // Off Mode
  });

  const [gradesHistory, setGradesHistory] = useState<{[key: number]: number[]}>({
    0: [70, 72, 75, 78, 80, 81, 82],
    1: [80, 82, 85, 88, 89, 90, 91],
    2: [60, 65, 68, 70, 72, 75, 76],
    3: [75, 78, 80, 82, 85, 87, 88],
    4: [100, 100, 100, 100, 100, 100, 100]
  });

  // Compute initial NeuroCins from existing grade averages on mount
  useEffect(() => {
    const avgGrade = Object.entries(grades)
      .filter(([key]) => Number(key) !== 4) // exclude Off Mode
      .reduce((sum, [, val]) => sum + (val as number), 0) / 4;
    // Seed: map avg grade 0-100 to 0-40 NeuroCins (so user starts with some progress)
    const seed = Math.round((avgGrade / 100) * 40);
    setNeuroCins(seed);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const updateGrade = (engineId: number, boost: number) => {
    setGrades(prev => {
      const newGrade = Math.max(0, Math.min(100, prev[engineId] + boost));
      
      setGradesHistory(gh => {
        const history = gh[engineId] || [prev[engineId]];
        return {
          ...gh,
          [engineId]: [...history.slice(Math.max(history.length - 6, 0)), newGrade]
        };
      });

      // NeuroCins: earn coins for positive grade changes, lose for negative
      if (boost > 0) {
        setNeuroCins(prev => Math.min(MAX_NEUROCINS, prev + Math.abs(boost)));
      } else if (boost < 0) {
        setNeuroCins(prev => Math.max(0, prev - Math.ceil(Math.abs(boost) / 2)));
      }

      return {
        ...prev,
        [engineId]: newGrade
      };
    });
  };

  const handleProUnlock = () => {
    setIsProUnlocked(true);
  };

  const handleSessionComplete = () => {
    setPapersRead(prev => prev + 1);
    setStreak(prev => prev + 1);
    setModuleProgress(prev => Math.min(100, prev + 25));
  };

  const defaultReadingData: ReadingData = {
    title: "The Neuroplasticity of Attentional Control",
    originalText: `Neuroplasticity, also known as neural plasticity, or brain plasticity, is the fundamental biological process through which neural networks in the human encephalon undergo structural and functional modifications in response to extrinsic stimuli or intrinsic cognitive shifts. These manifestations of adaptivity range from the potentiation of individual neuron pathways through modulation of synaptic strength, to systematic large-scale adjustments such as cortical remapping. The cellular mechanisms involved often necessitate the upregulation of specific neurotrophic factors, facilitating the dynamic reorganization of the central nervous system's architecture across the lifespan.\n\nThe human prefrontal cortex (PFC) serves as the primary hub for executive function. When processing complex academic texts, the brain must balance intrinsic cognitive load with extraneous stimuli. Research indicates that individuals with variations in the DRD4 gene exhibit distinct patterns of dopaminergic regulation during sustained focus tasks.\n\nActive reading strategies, such as the SQ3R method, leverage the neuroplastic nature of the hippocampus to encode information into long-term memory. However, the efficiency of this process is heavily dependent on the reader's metacognitive awareness—the ability to monitor one's own level of comprehension in real-time.\n\nBy utilizing sensory-specific anchors, like the Frosted Ruler technique, readers can mitigate the effects of visual stress and "skipping" often associated with hyper-dynamic attention profiles. This creates a physiological grounding effect, allowing for deeper semantic integration.`,
    simplifiedChunks: [
      "Your brain isn't fixed; it changes and grows based on what you do and learn. This is called neuroplasticity.",
      "Brain cells build new paths or strengthen existing ones when you practice something repeatedly.",
      "If one area of the brain is damaged, other parts can take over its jobs through Reorganization.",
      "This process happens throughout your whole life, not just when you are a child.",
      "The prefrontal cortex helps you focus, plan, and manage complex tasks like reading.",
      "Active reading with strategies like SQ3R helps move information into your long-term memory.",
    ],
    extremeChunks: [
      "In the context of neuro-adaptive learning, the cognitive load is minimized by isolating single information chunks. This \"Extreme Focus\" state allows the prefrontal cortex to dedicate maximum resources to the current synthesis task.",
      "Neuroplasticity describes the brain's remarkable ability to reorganize itself by forming new neural connections throughout life, adapting to new experiences, learning, and changes in the environment.",
      "The hippocampus, critical for memory formation, undergoes neurogenesis even in adulthood. Active recall and spaced repetition dramatically accelerate the encoding of new information into long-term memory.",
      "Synaptic pruning, the process of eliminating less-used neural connections, peaks during adolescence. This refinement makes the remaining pathways more efficient and is essential for mature cognitive function.",
      "The prefrontal cortex governs executive function: planning, decision-making, and moderating social behavior. Its development continues into the mid-twenties, explaining why impulsivity is common in adolescence.",
    ],
    deepContexts: [
      "Concept Breakdown:\n• Primary Entity: Cognitive load\n• Key Variable: Information chunks\n• Historical Figure: Albert Einstein\n• Socratic Prompt: \"If my own brain were overloaded entirely by complex equations at once, I would never have visualized relativity. Does isolating chunks effectively protect your working memory from similar collapse?\"",
      "Concept Breakdown:\n• Primary Entity: Neuroplasticity\n• Key Variable: Neural connections\n• Historical Figure: Marie Curie\n• Socratic Prompt: \"My mind was constantly rewiring itself against established physics to understand radiation. What specific rigorous environments force your own neural architecture into its most profound reorganizations?\"",
      "Concept Breakdown:\n• Primary Entity: Hippocampus\n• Key Variable: Long-term memory\n• Historical Figure: Leonardo da Vinci\n• Socratic Prompt: \"My detailed anatomical sketches came from forceful, active observation, not passive staring. How is the active struggle to recall information physiologically locking it into your hippocampus?\"",
      "Concept Breakdown:\n• Primary Entity: Synaptic pruning\n• Key Variable: Cognitive function\n• Historical Figure: Socrates\n• Socratic Prompt: \"Wisdom forms by discarding falsehoods. Could the physical destruction of your unused neural pathways literally be your brain's biological method of achieving philosophical focus?\"",
      "Concept Breakdown:\n• Primary Entity: Prefrontal cortex\n• Key Variable: Executive function\n• Historical Figure: Marcus Aurelius\n• Socratic Prompt: \"I governed a volatile empire by first governing my own impulses. If your prefrontal cortex is the physical seat of this executive control, how does its late maturation explain the inherent recklessness of human youth?\""
    ],
    researchTopics: [
      "Cognitive Load Theory in UI Design",
      "Real-life examples of Neuroplasticity",
      "Spaced Repetition Algorithms",
      "Synaptic Pruning in Teenagers",
      "Prefrontal Cortex Development"
    ],
    quizzes: [
      { question: "What does isolating chunks minimize?", options: ["Cognitive load", "Visual stress", "Neuroplasticity"], answer: 0 },
      { question: "What is neuroplasticity?", options: ["Brain's inability to change", "Ability to reorganize itself", "Memory loss"], answer: 1 },
      { question: "What accelerates encoding into long-term memory?", options: ["Passive reading", "Active recall", "Listening to music"], answer: 1 },
      { question: "When does synaptic pruning peak?", options: ["Childhood", "Adolescence", "Old age"], answer: 1 },
      { question: "Which brain part governs executive function?", options: ["Hippocampus", "Prefrontal cortex", "Amygdala"], answer: 1 },
    ],
    highlightWords: [
      { text: "cognitive load", meaning: "Used measure of working memory" },
      { text: "Neuroplasticity", meaning: "Brain's ability to adapt" },
      { text: "hippocampus", meaning: "Memory center of the brain" },
      { text: "Synaptic pruning", meaning: "Removing unused neural paths" },
      { text: "executive function", meaning: "Mental skills like planning" }
    ]
  };

  const [readingData, setReadingData] = useState<ReadingData>(defaultReadingData);

  const [settings, setSettings] = useState<AccessibilitySettings>({
    dyslexiaFont: false,
    readingRuler: false,
    highContrast: false,
    focusSilencer: false,
    lineSpacing: 1.8,
    textContrast: 85,
    engineMode: 0,
    intervalMode: '45/10',
    customInterval: null,
    simplifiedVersion: false,
    textSize: 24,
  });

  useEffect(() => {
    const themeColors = ['#16319c', '#dc2626', '#16a34a', '#7c3aed', '#475569'];
    document.documentElement.style.setProperty('--color-primary', themeColors[settings.engineMode] || '#475569');
  }, [settings.engineMode]);

  const handleLogin = (name?: string, email?: string, dyslexiaOn?: boolean, adhdOn?: boolean, isNewAccount?: boolean) => {
    if (name && email) setUserProfile({ name, email });
    if (dyslexiaOn) setSettings(s => ({ ...s, dyslexiaFont: true }));
    if (adhdOn) setSettings(s => ({ ...s, highContrast: true, focusSilencer: true }));
    
    if (isNewAccount) {
      setPapersRead(0);
      setStreak(0);
      setModuleProgress(0);
      setNeuroCins(0);
      setGrades({ 0: 0, 1: 0, 2: 0, 3: 0, 4: 100 });
      setGradesHistory({ 0: [], 1: [], 2: [], 3: [], 4: [] });
    }
    
    setCurrentView('dashboard');
  };

  const isExtreme = currentView === 'reading' && readingMode === 'extreme';

  if (currentView === 'login') {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <div className={`flex h-screen overflow-hidden ${settings.dyslexiaFont ? 'font-sans' : 'font-display'} ${settings.highContrast ? 'contrast-125' : ''}`}>
      {!isExtreme && <Sidebar currentView={currentView} setCurrentView={setCurrentView} onOpenUpgrade={() => setIsUpgradeModalOpen(true)} isProUnlocked={isProUnlocked} />}
      
      <div className="flex-1 flex flex-col overflow-hidden relative">
        {!isExtreme && (
          <TopNav 
            currentView={currentView} 
            onOpenImport={() => setIsImportModalOpen(true)} 
            setCurrentView={setCurrentView}
            readingData={readingData}
            userProfile={userProfile}
            grades={grades}
            gradesHistory={gradesHistory}
            neuroCins={neuroCins}
            maxNeuroCins={MAX_NEUROCINS}
            isProUnlocked={isProUnlocked}
            onProUnlock={handleProUnlock}
          />
        )}
        
        <main className={`flex-1 ${isExtreme ? 'bg-warm-paper' : 'overflow-y-auto bg-slate-50/50'}`}>
          <AnimatePresence mode="wait">
            <motion.div
              key={currentView}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.15 }}
              className="h-full"
            >
              {currentView === 'dashboard' && (
                <Dashboard 
                  onOpenReading={() => setCurrentView('reading')} 
                  papersRead={papersRead}
                  streak={streak}
                  moduleProgress={moduleProgress}
                  userProfile={userProfile}
                />
              )}
              {currentView === 'reading' && (
                <ActiveReading 
                  mode={readingMode} 
                  setMode={setReadingMode} 
                  onExit={() => setCurrentView('dashboard')}
                  settings={settings}
                  setSettings={setSettings}
                  readingData={readingData}
                  onCompleteSession={handleSessionComplete}
                  grades={grades}
                  updateGrade={updateGrade}
                  isProUnlocked={isProUnlocked}
                />
              )}
              {currentView === 'analysis' && (
                <Analysis grades={grades} gradesHistory={gradesHistory} />
              )}
              {currentView === 'settings' && (
                <Settings settings={settings} setSettings={setSettings} grades={grades} userProfile={userProfile} />
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      <AnimatePresence>
        {isImportModalOpen && (
          <ImportModal 
            onClose={() => setIsImportModalOpen(false)} 
            onImport={(data) => {
              setReadingData(data);
              setCurrentView('reading');
              setReadingMode('original');
              setIsImportModalOpen(false);
            }}
          />
        )}
      </AnimatePresence>
      
      <AnimatePresence>
        {isUpgradeModalOpen && (
          <UpgradeModal onClose={() => setIsUpgradeModalOpen(false)} />
        )}
      </AnimatePresence>
    </div>
  );
}
