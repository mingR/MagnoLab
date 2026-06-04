import React, { useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BookText, 
  Trash2, 
  Download, 
  Compass, 
  Award, 
  CheckCircle,
  Clock,
  Notebook
} from 'lucide-react';
import { ExperimentRecord } from '../types';

interface RecordsBookProps {
  records: ExperimentRecord[];
  onDeleteRecord: (id: string) => void;
  onClearAll: () => void;
}

interface LabChallenge {
  id: string;
  title: string;
  description: string;
  check: (r: ExperimentRecord[]) => boolean;
}

const LAB_CHALLENGES: LabChallenge[] = [
  {
    id: 'ch1',
    title: "⚡ 科学入门：激活电磁铁",
    description: "让电磁铁成功吸附至少 5 个纸回形针并记录。",
    check: (records) => records.some(r => r.clipsAttracted >= 5)
  },
  {
    id: 'ch2',
    title: "🪵 非凡挑战：不用铁芯可以吗？",
    description: "在‘无芯(空气)’或‘弱导磁铜芯’状态下，成功吸附 1 个或更多的回形针并记录它！",
    check: (records) => records.some(r => (r.coreType === 'air' || r.coreType === 'copper') && r.clipsAttracted >= 1)
  },
  {
    id: 'ch3',
    title: "🔋 极限探求：满分特斯拉磁暴战车",
    description: "在4节电池 ➕ 40圈密集线圈 ➕ 铁棒芯 的黄金最强配置下吸起满额 30个别针并记录！",
    check: (records) => records.some(r => r.batteryCount === 4 && r.coilTurns === 40 && r.coreType === 'iron' && r.clipsAttracted >= 28)
  }
];

export function RecordsBook({ records, onDeleteRecord, onClearAll }: RecordsBookProps) {
  
  // Calculate completed challenges dynamically
  const completedChallengeIds = useMemo(() => {
    return LAB_CHALLENGES.filter(ch => ch.check(records)).map(ch => ch.id);
  }, [records]);

  // Export report to TXT file for kids
  const exportReport = () => {
    if (records.length === 0) return;
    
    let text = `========= 🔬 我的电磁铁实验报告单 🔬 =========\n`;
    text += `测试时间：${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()}\n`;
    text += `报告总结人：小小科学探究员\n`;
    text += `实验总记录次数：${records.length} 次\n\n`;
    
    records.forEach((r, idx) => {
      text += `实验 [#{idx + 1}] ---------------\n`;
      text += `• 时间：${r.timestamp}\n`;
      text += `• 串联电池数量：${r.batteryCount} 节 (提供电压 ${r.batteryCount * 1.5}V)\n`;
      text += `• 线圈缠绕匝数：${r.coilTurns} 圈\n`;
      const coreLabel = r.coreType === 'iron' ? '强铁芯' : r.coreType === 'wood' ? '不导磁木棒' : r.coreType === 'copper' ? '弱导磁铜芯' : '空气';
      text += `• 极心介质材质：${coreLabel}\n`;
      text += `• 电磁铁磁场力：${r.magneticPower} Gs\n`;
      text += `• 成功附着个数：${r.clipsAttracted} 个别针\n`;
      text += `• 实验发现笔记："${r.notes}"\n\n`;
    });
    
    text += `==============================================\n`;
    text += `恭喜你！通过多次操控与科学对照，你已经逐步掌握了电流产生磁场、电池串联电极强度的物理学奥秘！\n`;
    
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `电磁铁探秘实验报告单-${new Date().toISOString().slice(0, 10)}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start font-sans text-slate-800">
      
      {/* Target Guided Challenges column (2/5) */}
      <div id="challenges-panel" className="xl:col-span-4 bg-white border-4 border-amber-300 rounded-3xl p-4 shadow-lg">
        <div className="flex items-center gap-1.5 border-b pb-2 mb-3">
          <Award className="text-amber-500 font-bold" size={20} />
          <h3 className="font-bold text-sm text-slate-900">🧭 科学实验任务单</h3>
        </div>

        <p className="text-[11px] text-slate-500 leading-relaxed mb-4">
          请在上方「虚拟实验室」中摸索对应的物理配方，合上开关后点击 <strong className="text-amber-600">“存入实验记录本”</strong> 把它写下来，方可解锁下面的任务小钥匙：
        </p>

        <div className="flex flex-col gap-3">
          {LAB_CHALLENGES.map((ch) => {
            const isCompleted = completedChallengeIds.includes(ch.id);
            return (
              <div 
                key={ch.id} 
                className={`p-3.5 rounded-2xl border-2 transition duration-300 flex items-start gap-2.5 ${
                  isCompleted 
                    ? 'bg-green-50 border-green-300 text-green-950 shadow-sm' 
                    : 'bg-slate-50 border-slate-200 text-slate-600'
                }`}
              >
                <div className="mt-0.5">
                  {isCompleted ? (
                    <CheckCircle className="text-green-500 shrink-0" size={18} />
                  ) : (
                    <div className="w-4.5 h-4.5 rounded-full border-2 border-slate-300 shrink-0" />
                  )}
                </div>

                <div className="flex flex-col select-none">
                  <span className={`text-xs font-bold ${isCompleted ? 'text-green-900' : 'text-slate-700'}`}>
                    {ch.title}
                  </span>
                  <span className="text-[10px] leading-relaxed mt-1">{ch.description}</span>
                  {isCompleted && (
                    <span className="text-[9px] font-black text-green-700 bg-green-200/50 max-w-max px-1.5 py-0.5 rounded mt-1">
                      🎉 科学探索成功！
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Main Historical Records page column (3/5) */}
      <div id="records-list-panel" className="xl:col-span-8 bg-amber-50/20 border-4 border-amber-200 rounded-3xl p-5 shadow-lg relative min-h-[460px] flex flex-col justify-between">
        
        {/* Lined notebook decoration elements */}
        <div className="flex items-center justify-between border-b-2 border-amber-200 pb-3 mb-4">
          <div className="flex items-center gap-2">
            <Notebook className="text-amber-600 font-bold" size={24} />
            <div>
              <h3 className="font-bold text-sm text-slate-900">📝 小考探员 ── 我的科学记录本</h3>
              <p className="text-[10px] text-slate-400">记录每一次发现、每次电生磁变量数据的快乐日记</p>
            </div>
          </div>

          <div className="flex gap-2">
            {records.length > 0 && (
              <>
                <button
                  id="export-txt-btn"
                  onClick={exportReport}
                  className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl flex items-center gap-1 shadow-sm transition"
                >
                  <Download size={12} />
                  导出全套报告
                </button>
                <button
                  id="clear-records-btn"
                  onClick={onClearAll}
                  className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition"
                  title="全页撕除记录"
                >
                  <Trash2 size={16} />
                </button>
              </>
            )}
          </div>
        </div>

        {/* Notebook Lines List content */}
        <div className="flex-grow">
          {records.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center select-none">
              <span className="text-4xl filter grayscale mb-2">📒</span>
              <p className="text-xs font-bold text-slate-400">我的记录本目前还是空空白纸呢！</p>
              <p className="text-[10px] text-slate-450 mt-1 max-w-md px-12">
                快去顶层【虚拟实验室】里连通开关、调整电池数量以及绕线圈，把产生神奇吸附的时刻通过「存入科学报告」写下来吧！
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-3.5 max-h-[380px] overflow-y-auto pr-1">
              <AnimatePresence initial={false}>
                {records.map((r, idx) => (
                  <motion.div
                    key={r.id}
                    id={`record-item-${r.id}`}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="bg-white border-2 border-amber-100 rounded-2xl p-4 shadow-sm relative hover:scale-[1.005] hover:border-amber-200 transition"
                  >
                    {/* Timestamp & index badges */}
                    <div className="flex justify-between items-center mb-2.5">
                      <span className="text-[10px] font-bold text-slate-400 font-mono flex items-center gap-1.5">
                        <Clock size={11} />
                        实录时间：{r.timestamp}
                      </span>
                      <button
                        onClick={() => onDeleteRecord(r.id)}
                        className="text-slate-300 hover:text-red-500 transition cursor-pointer p-0.5"
                        title="撕除本条记录"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>

                    {/* Numeric parameters metrics */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs font-sans mb-3 text-center">
                      <div className="bg-slate-50 border p-1 rounded-xl">
                        <span className="text-[9px] text-slate-400 block mb-0.5">🔋 电池数量</span>
                        <span className="font-bold text-slate-800">{r.batteryCount}节 ({(r.batteryCount * 1.5).toFixed(1)}V)</span>
                      </div>
                      <div className="bg-slate-50 border p-1 rounded-xl">
                        <span className="text-[9px] text-slate-400 block mb-0.5">🧵 线圈绕敷</span>
                        <span className="font-bold text-slate-800">{r.coilTurns}圈</span>
                      </div>
                      <div className="bg-slate-50 border p-1 rounded-xl">
                        <span className="text-[9px] text-slate-400 block mb-0.5">🩹 金属磁芯</span>
                        <span className="font-bold text-slate-800">
                          {r.coreType === 'iron' ? '强铁棒芯' : 
                           r.coreType === 'copper' ? '弱导铜芯' : 
                           r.coreType === 'wood' ? '不导木棒' : '无心/空气'}
                        </span>
                      </div>
                      <div className="bg-amber-50/50 border border-amber-100 p-1 rounded-xl">
                        <span className="text-[9px] text-amber-500 font-bold block mb-0.5">🧲 电吸附别针</span>
                        <span className="font-black text-rose-600 animate-pulse">{r.clipsAttracted} 个</span>
                      </div>
                    </div>

                    {/* Observational thoughts text */}
                    <div className="bg-amber-50/35 border border-dashed border-amber-100 p-2 rounded-xl text-[11px] text-slate-600 leading-relaxed font-sans">
                      <strong>💡 我的探究心得：</strong> {r.notes}
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>

        {/* Dynamic target counter */}
        {records.length > 0 && (
          <div className="mt-4 pt-3 border-t border-dashed border-amber-200 flex flex-col sm:flex-row justify-between items-center text-[10px] text-slate-400">
            <span>已经进行了 <strong className="text-amber-600">{records.length}</strong> 次对照控制变量实验探底</span>
            <span className="mt-1 sm:mt-0">
              任务卡达成数: <strong className="text-green-600">{completedChallengeIds.length}</strong> / {LAB_CHALLENGES.length}
            </span>
          </div>
        )}

      </div>

    </div>
  );
}
