import { ViewState } from '../App';

interface SidebarProps {
  currentView: ViewState;
  setCurrentView: (view: ViewState) => void;
  onOpenUpgrade: () => void;
  isProUnlocked?: boolean;
}

export default function Sidebar({ currentView, setCurrentView, onOpenUpgrade, isProUnlocked }: SidebarProps) {
  const navItems = [
    { id: 'analysis', icon: 'insights', label: 'Insights & Progress' },
    { id: 'dashboard', icon: 'library_books', label: 'Library' },
    { id: 'reading', icon: 'auto_stories', label: 'Active Reading' },
    { id: 'settings', icon: 'account_circle', label: 'Profile & Settings' },
  ] as const;

  return (
    <aside className="w-64 flex-shrink-0 bg-white border-r border-slate-200 flex flex-col justify-between p-6 z-20">
      <div className="space-y-8">
        <div className="flex items-center gap-3 px-2 cursor-pointer" onClick={() => setCurrentView('dashboard')}>
          <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center text-white shadow-lg shadow-primary/20">
            <span className="material-symbols-outlined text-2xl">neurology</span>
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-primary">NeuroLibrary</h1>
            {isProUnlocked && (
              <span className="text-[8px] font-black bg-gradient-to-r from-violet-500 to-purple-600 text-white px-2 py-0.5 rounded-full uppercase tracking-wider">Pro</span>
            )}
          </div>
        </div>
        
        <nav className="space-y-2">
          {navItems.map((item) => {
            const isActive = currentView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setCurrentView(item.id as ViewState)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                  isActive
                    ? 'bg-primary/10 text-primary font-semibold'
                    : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <span className={`material-symbols-outlined ${isActive ? 'font-fill' : ''}`}>
                  {item.icon}
                </span>
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="mt-8">
        {isProUnlocked ? (
          <div className="w-full bg-gradient-to-r from-violet-500 to-purple-600 flex items-center justify-center gap-2 text-white py-3 rounded-xl font-bold text-sm shadow-lg shadow-purple-500/20">
            <span className="material-symbols-outlined text-[18px]">workspace_premium</span>
            Pro Active
          </div>
        ) : (
          <button 
            onClick={onOpenUpgrade}
            className="w-full bg-primary flex items-center justify-center gap-2 text-white py-3 rounded-xl font-bold text-sm shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all"
          >
            <span className="material-symbols-outlined text-[18px]">verified</span>
            Upgrade Plan
          </button>
        )}
      </div>
    </aside>
  );
}
