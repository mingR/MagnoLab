import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Zap, 
  Gamepad2, 
  HelpCircle, 
  BookOpen, 
  Notebook, 
  Sparkles,
  Volume2,
  VolumeX,
  Code
} from 'lucide-react';
import { ExperimentRecord } from './types';
import { VirtualLab } from './components/VirtualLab';
import { CraneGame } from './components/CraneGame';
import { QuizTime } from './components/QuizTime';
import { KnowledgeBase } from './components/KnowledgeBase';
import { RecordsBook } from './components/RecordsBook';

export default function App() {
  const [activeTab, setActiveTab] = useState<'lab' | 'game' | 'quiz' | 'knowledge' | 'records'>('lab');
  
  // Audio state
  const [soundEnabled, setSoundEnabled] = useState(true);

  // Load / Save Records persistence
  const [records, setRecords] = useState<ExperimentRecord[]>(() => {
    try {
      const saved = localStorage.getItem('electromagnet_lab_records');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return [];
  });

  useEffect(() => {
    try {
      localStorage.setItem('electromagnet_lab_records', JSON.stringify(records));
    } catch (e) {}
  }, [records]);

  const handleAddRecord = (newRec: Omit<ExperimentRecord, 'id' | 'timestamp'>) => {
    const formatted: ExperimentRecord = {
      ...newRec,
      id: `rec_${Date.now()}`,
      timestamp: new Date().toLocaleString('zh-CN', {
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      })
    };
    setRecords(prev => [formatted, ...prev]);
  };

  const handleDeleteRecord = (id: string) => {
    setRecords(prev => prev.filter(r => r.id !== id));
  };

  const handleClearAllRecords = () => {
    if (window.confirm('确定要清空实验记录本里的全部记录吗？这页纸将被撕除噢！')) {
      setRecords([]);
    }
  };

  return (
    <div className="min-h-screen bg-[#f0f4f8] text-[#1e293b] select-none flex flex-col justify-between selection:bg-indigo-200">
      
      {/* Top Playful Scientific Lab Barn Header */}
      <header className="bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-700 shadow-xl border-b-4 border-yellow-300 relative text-white">
        
        {/* Floating background decorative atom bubbles */}
        <div className="absolute inset-0 opacity-10 pointer-events-none overflow-hidden">
          <div className="absolute top-4 left-6 w-12 h-12 rounded-full border-4 border-white animate-pulse" />
          <div className="absolute bottom-6 right-20 w-8 h-8 rounded-full border-2 border-white" />
          <div className="absolute top-12 right-1/4 w-16 h-16 rounded-full border border-white animate-bounce" />
        </div>

        <div className="max-w-7xl mx-auto px-4 py-5 flex flex-col md:flex-row justify-between items-center gap-4 relative z-10">
          
          {/* App Branding title */}
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-yellow-400 border-2 border-white rounded-2xl flex items-center justify-center text-indigo-950 shadow-inner animate-[spin_5s_linear_infinite]">
              <Zap size={26} className="fill-current text-indigo-950" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl md:text-2xl font-black font-sans tracking-wide">
                  电磁铁趣学实验室
                </h1>
                <span className="bg-amber-400 text-indigo-900 font-extrabold text-[10px] px-2 py-0.5 rounded-full uppercase tracking-wider">
                  小学少儿版 v1.0
                </span>
              </div>
              <p className="text-[11px] text-indigo-100 font-sans tracking-wide mt-0.5">
                ⚡ 探秘电流磁化奥秘 🏗️ 玩控磁力起重卡机 📝 撰写科学实验日记
              </p>
            </div>
          </div>

          {/* Sound Controls badge */}
          <div className="flex items-center gap-3 bg-indigo-950/40 px-3 py-1.5 rounded-2xl border border-indigo-400/30">
            <span className="text-xs text-indigo-100 font-medium">声效：</span>
            <button 
              id="top-audio-toggle"
              onClick={() => setSoundEnabled(!soundEnabled)}
              className="p-1.5 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-yellow-300 transition shrink-0"
              title={soundEnabled ? "关闭声音" : "开启声音"}
            >
              {soundEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
            </button>
          </div>

        </div>

        {/* Tab Navigation Bars (Desktop Desk Deck style) */}
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex flex-wrap -mb-1 gap-2.5">
            {[
              { id: 'lab', label: '⚡ 虚拟实验室', icon: <Zap size={15} />, color: 'amber' },
              { id: 'game', label: '🏗️ 磁力吊车游戏', icon: <Gamepad2 size={15} />, color: 'sky' },
              { id: 'quiz', label: '🎓 科学问答解密', icon: <HelpCircle size={15} />, color: 'purple' },
              { id: 'knowledge', label: '📖 百科小课堂', icon: <BookOpen size={15} />, color: 'teal' },
              { id: 'records', label: '📓 实验记录本', icon: <Notebook size={15} />, color: 'orange' },
            ].map((tab) => {
              const isSelected = activeTab === tab.id;
              
              let activeTabClass = '';
              switch(tab.id) {
                case 'lab': activeTabClass = 'bg-[#f0f4f8] text-indigo-900 border-amber-400 border-b-0 py-3'; break;
                case 'game': activeTabClass = 'bg-[#f0f4f8] text-indigo-900 border-indigo-400 border-b-0 py-3'; break;
                case 'quiz': activeTabClass = 'bg-[#f0f4f8] text-indigo-900 border-purple-400 border-b-0 py-3'; break;
                case 'knowledge': activeTabClass = 'bg-[#f0f4f8] text-indigo-900 border-teal-400 border-b-0 py-3'; break;
                case 'records': activeTabClass = 'bg-[#f0f4f8] text-indigo-900 border-amber-350 border-b-0 py-3'; break;
              }

              return (
                <button
                  key={tab.id}
                  id={`tab-btn-${tab.id}`}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`px-4 py-2.5 rounded-t-2xl font-bold text-xs md:text-sm border-t-4 border-x border-transparent text-indigo-150 hover:bg-indigo-500/20 hover:text-white transition-all cursor-pointer flex items-center gap-1.5 ${
                    isSelected ? activeTabClass : 'border-b-transparent'
                  }`}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                  {tab.id === 'records' && records.length > 0 && (
                    <span className="w-4 h-4 bg-red-400 text-white rounded-full text-[9px] flex items-center justify-center font-bold">
                      {records.length}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Main Sandbox Interactive Stage */}
      <main className="max-w-7xl w-full mx-auto px-4 py-6 flex-grow">
        
        {/* Simple Welcome Kid-Guide Banner card */}
        <div className="bg-[#eef2f7] border-l-4 border-indigo-500 py-2.5 px-4 rounded-r-2xl mb-5 flex items-center justify-between text-xs text-slate-500 font-sans shadow-sm">
          <div className="flex items-center gap-2">
            <span className="text-indigo-600 font-bold">👋 探险提示：</span>
            <span>欢迎来到物理磁力实验室。你可以在一楼改变各种电路参数，吸附神奇别针；然后再在二楼玩磁力卡车大吊车，或者答题获得勋章！</span>
          </div>
          <div className="hidden lg:flex items-center gap-1 text-[10px] text-indigo-500 font-bold bg-white px-2 py-0.5 rounded-full shadow-inner">
            <Sparkles size={11} className="text-amber-400 animate-spin" />
            <span>8-12岁科学启蒙应用</span>
          </div>
        </div>

        {/* Dynamic Tab Panel switches */}
        <div className="content-panel">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.15 }}
            >
              {activeTab === 'lab' && (
                <VirtualLab 
                  onAddRecord={handleAddRecord} 
                  soundEnabled={soundEnabled} 
                  setSoundEnabled={setSoundEnabled} 
                />
              )}
              {activeTab === 'game' && <CraneGame />}
              {activeTab === 'quiz' && <QuizTime soundEnabled={soundEnabled} />}
              {activeTab === 'knowledge' && <KnowledgeBase />}
              {activeTab === 'records' && (
                <RecordsBook 
                  records={records} 
                  onDeleteRecord={handleDeleteRecord} 
                  onClearAll={handleClearAllRecords} 
                />
              )}
            </motion.div>
          </AnimatePresence>
        </div>

      </main>

      {/* Footer Desk */}
      <footer className="bg-slate-900 border-t-4 border-slate-950 py-5 text-slate-400 text-xs font-sans mt-8 text-center select-none relative">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row justify-between items-center gap-3">
          <div className="flex items-center gap-1.5">
            <Code size={14} className="text-indigo-400" />
            <span>自主研究项目：电流的磁效应探求装置</span>
          </div>
          <p className="text-[10px] text-slate-500 leading-normal">
            电磁性原理说明：根据「奥斯特电效应」及「麦克斯韦方程组」低电压螺线管等效物理规律设计。
          </p>
          <span className="text-[10px] font-mono text-slate-500 bg-slate-950 px-2 py-0.5 rounded-md">
            时间轴: 2026/05/20 | 科学启蒙教育应用
          </span>
        </div>
      </footer>

    </div>
  );
}
