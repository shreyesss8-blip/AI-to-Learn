import { useState } from 'react';
import { ViewState, ReadingData, EngineGrades } from '../App';
import { motion, AnimatePresence } from 'motion/react';
import NeuroCoinJar from './NeuroCoinJar';

interface TopNavProps {
  currentView: ViewState;
  onOpenImport: () => void;
  setCurrentView: (view: ViewState) => void;
  readingData: ReadingData;
  userProfile: { name: string; email: string };
  grades: EngineGrades;
  gradesHistory: { [key: number]: number[] };
  neuroCins: number;
  maxNeuroCins: number;
  isProUnlocked: boolean;
  onProUnlock: () => void;
}

export default function TopNav({ currentView, onOpenImport, setCurrentView, readingData, userProfile, grades, gradesHistory, neuroCins, maxNeuroCins, isProUnlocked, onProUnlock }: TopNavProps) {
  const [showNotifications, setShowNotifications] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearchResults, setShowSearchResults] = useState(false);
  const getTitle = () => {
    switch (currentView) {
      case 'dashboard': return 'Dashboard';
      case 'reading': return 'Reading Mode';
      case 'settings': return 'Account Hub';
      default: return '';
    }
  };

  return (
    <header className="sticky top-0 z-10 bg-white/80 backdrop-blur-md px-8 py-4 flex items-center justify-between border-b border-slate-200">
      <div className="flex items-center gap-2 text-slate-500">
        <span className="material-symbols-outlined">dashboard</span>
        <span className="font-medium">{getTitle()}</span>
      </div>
      
      <div className="flex items-center gap-6">
        <div className="relative group hidden md:block">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 material-symbols-outlined text-slate-400">search</span>
          <input 
            type="text" 
            placeholder="Search papers, courses..." 
            className="pl-10 pr-4 py-2 bg-slate-100 border-none rounded-lg focus:ring-2 focus:ring-primary w-64 transition-all text-sm outline-none"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onFocus={() => setShowSearchResults(true)}
            onBlur={() => setTimeout(() => setShowSearchResults(false), 200)}
          />
          <AnimatePresence>
            {showSearchResults && searchQuery && (
               <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="absolute top-full left-0 mt-2 w-full bg-white rounded-xl shadow-xl border border-slate-100 py-2 z-50 text-sm"
              >
                <div className="px-4 py-2 text-slate-500 border-b border-slate-100">
                  Searching for "<span className="font-bold text-slate-900">{searchQuery}</span>"...
                </div>
                {readingData && (readingData.title.toLowerCase().includes(searchQuery.toLowerCase()) || readingData.originalText.toLowerCase().includes(searchQuery.toLowerCase())) ? (
                  <div 
                    className="p-4 border-b border-slate-50 hover:bg-slate-50 cursor-pointer transition-colors"
                    onMouseDown={() => {
                        setCurrentView('reading');
                        setShowSearchResults(false);
                        setSearchQuery('');
                    }}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center text-primary flex-shrink-0">
                        <span className="material-symbols-outlined">description</span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-bold text-slate-900 truncate">{readingData.title}</div>
                        <div className="text-xs text-slate-500 mt-0.5 truncate">{readingData.originalText.substring(0, 100)}...</div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="p-4 text-center text-slate-400 italic">
                    No results found in your knowledge base.
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        
        <div className="flex items-center gap-3">
          <NeuroCoinJar
            grades={grades}
            gradesHistory={gradesHistory}
            neuroCins={neuroCins}
            maxNeuroCins={maxNeuroCins}
            isProUnlocked={isProUnlocked}
            onProUnlock={onProUnlock}
          />
          <button 
            onClick={onOpenImport}
            className="flex items-center gap-2 px-4 py-2 bg-primary/10 text-primary rounded-lg text-sm font-semibold hover:bg-primary/20 transition-colors"
          >
            <span className="material-symbols-outlined text-sm">cloud_upload</span>
            Import
          </button>
          <div className="relative">
            <button 
              onClick={() => setShowNotifications(!showNotifications)}
              className="p-2 text-slate-500 hover:bg-slate-100 rounded-lg transition-all relative"
            >
              <span className="material-symbols-outlined">notifications</span>
              <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
            </button>
            <AnimatePresence>
              {showNotifications && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: 10 }}
                  className="absolute top-full right-0 mt-2 w-80 bg-white rounded-xl shadow-xl border border-slate-100 z-50 overflow-hidden"
                >
                  <div className="p-4 border-b border-slate-100 font-bold flex justify-between items-center">
                    <span>Notifications</span>
                    <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded">2 New</span>
                  </div>
                  <div className="max-h-[300px] overflow-y-auto">
                    <div className="p-4 border-b border-slate-50 hover:bg-slate-50 cursor-pointer transition-colors">
                      <div className="text-sm font-bold text-slate-900">Weekly Goal Achieved!</div>
                      <div className="text-xs text-slate-500 mt-1">You've read 12 papers this week. Keep up the great work.</div>
                    </div>
                    <div className="p-4 border-b border-slate-50 hover:bg-slate-50 cursor-pointer transition-colors">
                      <div className="text-sm font-bold text-slate-900">New Paper Recommended</div>
                      <div className="text-xs text-slate-500 mt-1">"Synaptic Pruning" was added to your queue based on your reading history.</div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <div 
            onClick={() => setCurrentView('settings')}
            className="w-10 h-10 rounded-full bg-slate-200 overflow-hidden border-2 border-primary/20 cursor-pointer hover:border-primary transition-all shadow-sm"
          >
            <img 
              src={`https://api.dicebear.com/7.x/notionists/svg?seed=${userProfile.name.split(' ')[0]}`} 
              alt="User profile" 
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </div>
    </header>
  );
}
