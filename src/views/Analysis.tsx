import { motion } from 'motion/react';
import { EngineGrades } from '../App';

interface AnalysisProps {
  grades: EngineGrades;
  gradesHistory?: { [key: number]: number[] };
}

export default function Analysis({ grades, gradesHistory }: AnalysisProps) {
  // Map grades history directly strictly to a smooth chart line
  const generatePath = (engineIdx: number) => {
    let points = gradesHistory ? gradesHistory[engineIdx] : [];
    if (!points || points.length === 0) {
      points = [grades[engineIdx as keyof EngineGrades]];
    }
    
    // Pad to 7 points if needed to maintain chart structure
    while (points.length < 7) {
      points = [points[0], ...points];
    }
    points = points.slice(-7);

    // Map 0-100 to y 190-10 (height margin: p=100 is y=10. p=0 is y=190)
    const getPointY = (p: number) => 190 - (p / 100) * 180;

    const p0 = getPointY(points[0]);
    const p1 = getPointY(points[1]);
    const p2 = getPointY(points[2]);
    const p3 = getPointY(points[3]);
    const p4 = getPointY(points[4]);
    const p5 = getPointY(points[5]);
    const p6 = getPointY(points[6]);

    return `M 0,${p0} C 100,${p0} 100,${p1} 133,${p1} S 200,${p2} 266,${p2} S 333,${p3} 400,${p3} S 466,${p4} 533,${p4} S 600,${p5} 666,${p5} S 733,${p6} 800,${p6}`;
  };

  const colors = {
    0: 'stroke-blue-600',
    1: 'stroke-red-600',
    2: 'stroke-green-600',
    3: 'stroke-purple-600',
  };

  const bgColors = {
    0: 'bg-blue-50',
    1: 'bg-red-50',
    2: 'bg-green-50',
    3: 'bg-purple-50',
  };

  // Exact total average based on array data - strict real-time requirement
  const calculateTotalAccuracy = () => {
    let sum = 0;
    let count = 0;
    [0, 1, 2, 3].forEach(idx => {
       if (gradesHistory && gradesHistory[idx]) {
           const history = gradesHistory[idx];
           sum += history[history.length - 1]; 
       } else {
           sum += grades[idx as keyof EngineGrades];
       }
       count++;
    });
    return Math.round(sum / count);
  };
  const avgComprehension = calculateTotalAccuracy();

  return (
    <div className="max-w-7xl mx-auto w-full px-6 py-8 pb-32">
      <div className="mb-8 flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-black text-slate-900 mb-1">Insights & Progress</h1>
          <p className="text-slate-500 font-medium">Real-time neuro-performance tracking and cognitive analytics</p>
        </div>
        <div className="flex gap-3">
          <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm font-bold text-slate-700 hover:bg-slate-50 transition-colors shadow-sm">
            <span className="material-symbols-outlined text-sm">calendar_today</span>
            Last 7 Days
          </button>
          <button className="flex items-center gap-2 px-4 py-2 bg-slate-800 text-white rounded-lg text-sm font-bold hover:bg-slate-900 transition-colors shadow-md">
            <span className="material-symbols-outlined text-sm">download</span>
            Export Report
          </button>
        </div>
      </div>

      {/* Top 4 Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm flex flex-col justify-between h-32">
          <div className="flex justify-between items-start">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wide">Focus Consistency</span>
            <div className="w-8 h-8 rounded bg-blue-50 flex items-center justify-center text-blue-600">
              <span className="material-symbols-outlined text-sm">center_focus_strong</span>
            </div>
          </div>
          <div>
            <h3 className="text-3xl font-black text-slate-900">{grades[0]}%</h3>
            <p className="text-xs font-bold text-green-500 flex items-center gap-1 mt-1">
              <span className="material-symbols-outlined text-[10px]">trending_up</span> +12% vs last week
            </p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm flex flex-col justify-between h-32">
          <div className="flex justify-between items-start">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wide">Overall Accuracy</span>
            <div className="w-8 h-8 rounded bg-indigo-50 flex items-center justify-center text-indigo-600">
              <span className="material-symbols-outlined text-sm">verified</span>
            </div>
          </div>
          <div>
            <h3 className="text-3xl font-black text-green-600">{avgComprehension}%</h3>
            <p className="text-xs font-bold text-green-500 flex items-center gap-1 mt-1">
              <span className="material-symbols-outlined text-[10px]">trending_up</span> Consistent perfect accuracy
            </p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm flex flex-col justify-between h-32">
          <div className="flex justify-between items-start">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wide">Cognitive Load</span>
            <div className="w-8 h-8 rounded bg-slate-50 flex items-center justify-center text-slate-600">
              <span className="material-symbols-outlined text-sm">speed</span>
            </div>
          </div>
          <div>
            <h3 className="text-3xl font-black text-slate-900">{grades[1] > 80 ? 'Optimal' : grades[1] > 60 ? 'Moderate' : 'High'}</h3>
            <p className="text-xs font-bold text-blue-600 flex items-center gap-1 mt-1">
              <span className="material-symbols-outlined text-[10px]">check_circle</span> Within ideal range
            </p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm flex flex-col justify-between h-32">
          <div className="flex justify-between items-start">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wide">Total Learning Sessions</span>
            <div className="w-8 h-8 rounded bg-purple-50 flex items-center justify-center text-purple-600">
              <span className="material-symbols-outlined text-sm">history</span>
            </div>
          </div>
          <div>
            <h3 className="text-3xl font-black text-slate-900">128</h3>
            <p className="text-xs font-bold text-slate-400 mt-1">Total lifetime count</p>
          </div>
        </div>
      </div>

      {/* Middle Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-6">
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6 lg:col-span-4 flex flex-col">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h3 className="font-bold text-slate-900 text-lg">Comprehension Level</h3>
              <p className="text-xs text-slate-500">Retention rate per subject area</p>
            </div>
            <button className="text-slate-400 hover:text-slate-600">
              <span className="material-symbols-outlined">more_vert</span>
            </button>
          </div>

          <div className="flex-1 flex flex-col justify-end relative h-48 mt-4">
            <div className="flex justify-between items-end h-full gap-4 relative z-10 px-2">
              <div className="w-12 bg-blue-500 rounded-t-sm" style={{ height: `${grades[0]}%` }}></div>
              <div className="w-12 bg-red-500 rounded-t-sm" style={{ height: `${grades[1]}%` }}></div>
              <div className="w-12 bg-green-500 rounded-t-sm" style={{ height: `${grades[2]}%` }}></div>
              <div className="w-12 bg-purple-500 rounded-t-sm" style={{ height: `${grades[3]}%` }}></div>
            </div>
            <div className="flex justify-between text-[10px] font-bold text-slate-400 mt-2 px-2 uppercase tracking-wide">
              <span>Deep</span>
              <span>Speed</span>
              <span>Explore</span>
              <span>Memo</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6 lg:col-span-8 overflow-hidden relative">
          <div className="flex justify-between items-start mb-6 relative z-10">
            <div>
              <h3 className="font-bold text-slate-900 text-lg">Focus & Engine Diagnostics</h3>
              <p className="text-xs text-slate-500">Real-time grades across engine modes (same x-axis, different modes)</p>
            </div>
            <div className="bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full text-xs font-bold border border-indigo-100">
              Total: 32.4h
            </div>
          </div>

          <div className="relative h-64 mt-4 w-full">
            {/* Y axis Grid lines */}
            <div className="absolute inset-0 flex flex-col justify-between pointer-events-none opacity-20 z-0">
              <div className="border-b border-dashed border-slate-300 w-full h-0"></div>
              <div className="border-b border-dashed border-slate-300 w-full h-0"></div>
              <div className="border-b border-dashed border-slate-300 w-full h-0"></div>
              <div className="border-b border-dashed border-slate-300 w-full h-0"></div>
            </div>

            <svg viewBox="0 0 800 200" preserveAspectRatio="none" className="w-full h-full overflow-visible relative z-10 drop-shadow-sm">
              {[0, 1, 2, 3].map(engineIdx => (
                <motion.path
                  key={engineIdx}
                  d={generatePath(engineIdx)}
                  fill="none"
                  className={`${colors[engineIdx as keyof typeof colors]} opacity-80`}
                  strokeWidth="3"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 1.5, ease: "easeInOut", delay: engineIdx * 0.2 }}
                />
              ))}
              
              {/* Highlight End Nodes */}
              {[0, 1, 2, 3].map(engineIdx => {
                let currentGrade = grades[engineIdx as keyof EngineGrades];
                if (gradesHistory && gradesHistory[engineIdx] && gradesHistory[engineIdx].length > 0) {
                   currentGrade = gradesHistory[engineIdx][gradesHistory[engineIdx].length - 1];
                }
                const cy = 190 - (currentGrade / 100) * 180;
                return (
                  <motion.circle
                    key={`circle-${engineIdx}`}
                    cx="800" 
                    cy={cy}
                    r="5"
                    className={`${colors[engineIdx as keyof typeof colors]} fill-white stroke-[3px]`}
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: 1.5 + engineIdx * 0.2 }}
                  />
                );
              })}
            </svg>

            <div className="absolute bottom-0 left-0 right-0 flex justify-between text-[10px] font-bold text-slate-400 px-2 uppercase tracking-wide translate-y-4">
              <span>Mon</span>
              <span>Tue</span>
              <span>Wed</span>
              <span>Thu</span>
              <span>Fri</span>
              <span>Sat</span>
              <span>Sun</span>
            </div>
          </div>
          
          <div className="mt-8 flex justify-center gap-6 z-10 relative">
            <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-blue-600"></div><span className="text-xs font-bold text-slate-600">Deep</span></div>
            <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-red-600"></div><span className="text-xs font-bold text-slate-600">Speed</span></div>
            <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-green-600"></div><span className="text-xs font-bold text-slate-600">Explore</span></div>
            <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-purple-600"></div><span className="text-xs font-bold text-slate-600">Memo</span></div>
          </div>
        </div>
      </div>

      {/* Weekly Reading Volume */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6 mb-6">
        <div className="flex justify-between items-start mb-6">
          <div>
            <h3 className="font-bold text-slate-900 text-lg">Weekly Reading Volume</h3>
            <p className="text-xs text-slate-500">Pages processed per neuro-session</p>
          </div>
          <div className="flex items-center gap-4 text-xs font-bold text-slate-600">
            <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded-full bg-blue-900"></div> Personal Avg</div>
            <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded-full bg-slate-300"></div> Peer Group</div>
          </div>
        </div>
        
        <div className="h-32 w-full relative mb-8 flex items-end justify-between px-2">
           {/* Mock line chart representation via SVG */}
           <svg viewBox="0 0 1000 100" preserveAspectRatio="none" className="absolute inset-0 w-full h-full overflow-visible">
              <path d="M 0,80 L 100,75 L 200,50 L 300,40 L 400,25 L 500,10 L 600,20 L 700,15 L 800,25 L 900,10 L 1000,5" fill="none" stroke="#16319c" strokeWidth="2.5" />
              <path d="M 0,90 L 100,85 L 200,88 L 300,85 L 400,87 L 500,89 L 600,86 L 700,88 L 800,85 L 900,87 L 1000,83" fill="none" stroke="#cbd5e1" strokeWidth="2" strokeDasharray="4 4" />
           </svg>
        </div>
        
        <div className="flex justify-between text-[10px] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-100 pb-6 mb-6">
          <span>Week 01</span>
          <span>Week 02</span>
          <span>Week 03</span>
          <span>Week 04</span>
          <span>Week 05</span>
          <span>Week 06</span>
          <span>Week 07</span>
          <span>Week 08</span>
        </div>

        <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 flex items-center gap-4">
          <div className="w-10 h-10 bg-indigo-900 text-indigo-100 rounded-full flex items-center justify-center flex-shrink-0 shadow-inner">
            <span className="material-symbols-outlined text-lg">auto_awesome</span>
          </div>
          <p className="text-sm text-slate-700 font-medium">
            <span className="font-bold text-indigo-900">Neuro-Insight:</span> Your reading speed has increased by <span className="font-bold text-slate-900">24%</span> in Speed Mode without sacrificing deep conceptual breakdown. The <span className="font-bold text-slate-900">20-second Speed Blitz</span> limits are optimizing your visual processing rate effectively!
          </p>
        </div>
      </div>

      {/* Recent Learning Blocks */}
      <div>
        <h3 className="font-bold text-slate-900 text-lg mb-4">Recent Learning Blocks</h3>
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100 text-[10px] font-black uppercase tracking-widest text-slate-400">
                <th className="p-4 rounded-tl-xl w-1/3">Subject</th>
                <th className="p-4">Duration</th>
                <th className="p-4">Score</th>
                <th className="p-4">Insight Mode</th>
                <th className="p-4 text-right rounded-tr-xl">Action</th>
              </tr>
            </thead>
            <tbody className="text-sm font-medium text-slate-700 divide-y divide-slate-100">
              <tr className="hover:bg-slate-50 transition-colors">
                <td className="p-4 flex items-center gap-3">
                  <span className="text-xs font-bold text-blue-700 bg-blue-100 px-2 py-1 rounded">CS</span>
                  Quantum Computing Intro
                </td>
                <td className="p-4">45 mins</td>
                <td className="p-4 flex items-center gap-1 font-bold text-green-600"><span className="material-symbols-outlined text-green-400 text-sm font-fill">verified</span> 100%</td>
                <td className="p-4"><span className="text-[10px] font-bold text-green-700 bg-green-100 px-2 py-1 rounded uppercase tracking-wider">Explorer</span></td>
                <td className="p-4 text-right"><button className="text-indigo-600 font-bold hover:underline">Details</button></td>
              </tr>
              <tr className="hover:bg-slate-50 transition-colors">
                <td className="p-4 flex items-center gap-3">
                  <span className="text-xs font-bold text-purple-700 bg-purple-100 px-2 py-1 rounded">BI</span>
                  Molecular Neuroscience
                </td>
                <td className="p-4">1h 12m</td>
                <td className="p-4 flex items-center gap-1 font-bold text-green-600"><span className="material-symbols-outlined text-green-400 text-sm font-fill">verified</span> 100%</td>
                <td className="p-4"><span className="text-[10px] font-bold text-blue-700 bg-blue-100 px-2 py-1 rounded uppercase tracking-wider">Deep Edu</span></td>
                <td className="p-4 text-right"><button className="text-indigo-600 font-bold hover:underline">Details</button></td>
              </tr>
              <tr className="hover:bg-slate-50 transition-colors">
                <td className="p-4 flex items-center gap-3">
                  <span className="text-xs font-bold text-red-700 bg-red-100 px-2 py-1 rounded">LN</span>
                  French Revolutionary Context
                </td>
                <td className="p-4">22 mins</td>
                <td className="p-4 flex items-center gap-1 font-bold text-slate-900"><span className="material-symbols-outlined text-amber-400 text-sm font-fill">star</span> 86%</td>
                <td className="p-4"><span className="text-[10px] font-bold text-red-700 bg-red-100 px-2 py-1 rounded uppercase tracking-wider">Speed Read</span></td>
                <td className="p-4 text-right"><button className="text-indigo-600 font-bold hover:underline">Details</button></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
