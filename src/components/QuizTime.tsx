import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Award, 
  HelpCircle, 
  CheckCircle2, 
  XCircle, 
  ArrowRight, 
  RotateCcw,
  Sparkles,
  Lightbulb
} from 'lucide-react';
import { QuizQuestion, Badge } from '../types';
import { playSuccessSound } from '../utils/audio';

const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 1,
    question: "🎈 小华把通电线圈绕在了一支普通的铅笔（木棒）上，合上闸刀开关后，他能用它吸起来大头针吗？",
    options: [
      "能吸起来，通电的线圈在哪儿吸力都一样大",
      "完全不能，因为木头不具备磁导性（不导磁），无法增强汇集线圈磁场",
      "能吸起来，因为铜质电线本身就有特别厉害的钢铁吸附磁性"
    ],
    correctIndex: 1,
    explanation: "木质材料无法磁化，也没有磁导能率（μ），不能帮助线圈汇集并增幅磁感线。想要电磁铁有大磁力，一定要插上一根可磁化的【铁钉】哦！"
  },
  {
    id: 2,
    question: "🏭 钢铁厂想要制造一个能够轻松吊起一辆废弃小汽车的「超高能起重电磁铁」，应该设计成什么组合？",
    options: [
      "选用极细的多圈木棒 + 2节电池",
      "选用大直径铁芯 ➕ 绕满上千圈铜线 ➕ 注入高强度工业电流(高电压)",
      "选用中等粗细的铜芯材质 ➕ 绕5圈粗麻绳电线 ➕ 并联1节小纽扣电池"
    ],
    correctIndex: 1,
    explanation: "电磁铁产生的电磁力（磁通量）与【电流强度】和【导线匝数】成正比。更多的电池电流、密密麻麻的铜线圈叠加、再加上强导磁铁芯，才能打造出力拔千钧的磁力之王！"
  },
  {
    id: 3,
    question: "🔄 在小学的科学课实验中，如果我们将通电电磁铁的「电池正负极接头」对调（反方向安装电池），电磁铁会发生什么现象？",
    options: [
      "电磁铁直接报废，不再散发任何磁力",
      "电磁铁依然能够吸起大量大头针，只是它的磁极（N极和S极）刚好上下调换了",
      "电流反方向会产生吸附力的负能量，把靠近的磁针狠狠推飞"
    ],
    correctIndex: 1,
    explanation: "根据物理学上的「安培右手定则」，电流流动的方向决定了磁场的方向。调换正负极（改变电流方向）只会改变电磁铁的南北极，但因为铁别针没有极性，所以依旧能被它稳稳地吸住！"
  },
  {
    id: 4,
    question: "🚄 在日常生活中，时速能达到 600公里的「磁悬浮高速列车 (Maglev)」，它是应用电磁铁的什么规律在轨道上“漂浮飞行”的？",
    options: [
      "依靠车顶安设的多部大动力喷气发动机喷力吹起来",
      "通过交替改变电磁铁的磁极极性，利用「同名磁极相互排斥、异名磁极相互吸引」将车身托住虚空并推动前行",
      "车体涂抹了最新的纳米反重力粉末"
    ],
    correctIndex: 1,
    explanation: "磁悬浮轨道和列車底部都内置了超导电磁铁。它们之间相互排斥产生强大的向上托力抵抗重力，再利用异极相吸的横向拉力拉着列车像炮弹一样高速悬空滑翔！"
  }
];

const INITIAL_BADGES: Badge[] = [
  {
    id: 'badge1',
    name: '小小科学实习生',
    description: '成功答对第 1 道电磁铁科学谜题！',
    icon: '🌱',
    unlocked: false
  },
  {
    id: 'badge2',
    name: '安培法则传人',
    description: '连续答对 3 道题目，对电流和磁场方向有了深刻理解。',
    icon: '⚡',
    unlocked: false
  },
  {
    id: 'badge3',
    name: '电磁学小博士',
    description: '以 100% 的完美超高正确率解开所有高深物理谜题！',
    icon: '🎓',
    unlocked: false
  }
];

interface QuizTimeProps {
  soundEnabled: boolean;
}

export function QuizTime({ soundEnabled }: QuizTimeProps) {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);

  // Badge list managed in local storage
  const [badges, setBadges] = useState<Badge[]>(() => {
    try {
      const saved = localStorage.getItem('electromagnet_badges');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return INITIAL_BADGES;
  });

  const question = QUIZ_QUESTIONS[currentIdx];

  const handleSelect = (idx: number) => {
    if (checked) return;
    setSelectedOpt(idx);
  };

  const handleCheck = () => {
    if (selectedOpt === null) return;
    setChecked(true);
    
    const isCorrect = selectedOpt === question.correctIndex;
    let newCorrectCount = correctCount;
    if (isCorrect) {
      newCorrectCount += 1;
      setCorrectCount(newCorrectCount);
    }

    // Badge unlocking triggers logic
    const updatedBadges = [...badges];
    
    // 1st badge: answered 1 correctly
    if (isCorrect && !updatedBadges[0].unlocked) {
      updatedBadges[0].unlocked = true;
      if (soundEnabled) playSuccessSound();
    }
    // 2nd badge: answered 3 correctly
    if (newCorrectCount >= 3 && !updatedBadges[1].unlocked) {
      updatedBadges[1].unlocked = true;
      if (soundEnabled) playSuccessSound();
    }
    // 3rd badge: correct count is 4
    if (newCorrectCount === 4 && currentIdx === QUIZ_QUESTIONS.length - 1 && !updatedBadges[2].unlocked) {
      updatedBadges[2].unlocked = true;
      if (soundEnabled) playSuccessSound();
    }

    setBadges(updatedBadges);
    try {
      localStorage.setItem('electromagnet_badges', JSON.stringify(updatedBadges));
    } catch (e) {}
  };

  const handleNext = () => {
    setSelectedOpt(null);
    setChecked(false);
    if (currentIdx < QUIZ_QUESTIONS.length - 1) {
      setCurrentIdx(prev => prev + 1);
    } else {
      setQuizFinished(true);
    }
  };

  const restartQuiz = () => {
    setCurrentIdx(0);
    setSelectedOpt(null);
    setChecked(false);
    setCorrectCount(0);
    setQuizFinished(false);
  };

  const clearAchievements = () => {
    setBadges(INITIAL_BADGES);
    try {
      localStorage.setItem('electromagnet_badges', JSON.stringify(INITIAL_BADGES));
    } catch (e) {}
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start font-sans">
      
      {/* Quiz Card Section */}
      <div className="lg:col-span-8 bg-white border-4 border-purple-350 rounded-3xl p-5 shadow-lg flex flex-col gap-5 min-h-[440px]">
        
        <div className="flex justify-between items-center bg-purple-50 px-4 py-2 rounded-2xl border border-purple-100">
          <span className="text-xs font-bold text-purple-700 flex items-center gap-1.5">
            <HelpCircle size={16} />
            电磁问答挑战书
          </span>
          <span className="text-xs font-bold font-mono text-purple-600 bg-white shadow-sm px-2.5 py-1 rounded-full border border-purple-100">
            进度: {quizFinished ? QUIZ_QUESTIONS.length : currentIdx + 1} / {QUIZ_QUESTIONS.length}
          </span>
        </div>

        <AnimatePresence mode="wait">
          {!quizFinished ? (
            <motion.div
              key={currentIdx}
              initial={{ x: 15, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -15, opacity: 0 }}
              className="flex flex-col gap-4 flex-grow"
            >
              <h3 id="quiz-question-text" className="text-sm font-bold text-slate-800 leading-relaxed bg-slate-50 p-4 rounded-2xl border border-slate-100">
                {question.question}
              </h3>

              {/* Options Listing */}
              <div className="flex flex-col gap-3">
                {question.options.map((opt, oIdx) => {
                  const isSelected = selectedOpt === oIdx;
                  const isCorrectAnswer = oIdx === question.correctIndex;
                  
                  let optionStyle = "border-slate-200 bg-white hover:bg-slate-50 text-slate-700";
                  if (isSelected) {
                    optionStyle = "border-purple-600 bg-purple-50 text-purple-900 font-semibold ring-2 ring-purple-100";
                  }
                  if (checked) {
                    if (isCorrectAnswer) {
                      optionStyle = "border-green-500 bg-green-50 text-green-900 font-extrabold ring-4 ring-green-100";
                    } else if (isSelected) {
                      optionStyle = "border-red-500 bg-red-50 text-red-900 ring-4 ring-red-100";
                    } else {
                      optionStyle = "border-slate-100 bg-white opacity-45 text-slate-400 pointer-events-none";
                    }
                  }

                  return (
                    <button
                      key={oIdx}
                      id={`quiz-option-${oIdx}`}
                      onClick={() => handleSelect(oIdx)}
                      disabled={checked}
                      className={`text-left text-xs p-3.5 rounded-2xl border-2 transition transition-all duration-200 flex items-center gap-3 w-full cursor-pointer ${optionStyle}`}
                    >
                      <span className="w-6 h-6 rounded-full bg-slate-100 font-bold border flex items-center justify-center shrink-0">
                        {String.fromCharCode(65 + oIdx)}
                      </span>
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>

              {/* Progress interaction buttons */}
              <div className="mt-4 pt-3 border-t border-slate-100 flex justify-end gap-3">
                {!checked ? (
                  <button
                    id="submit-quiz-btn"
                    onClick={handleCheck}
                    disabled={selectedOpt === null}
                    className={`px-6 py-2.5 rounded-2xl font-bold text-xs shadow transition duration-200 ${
                      selectedOpt !== null 
                        ? 'bg-purple-600 hover:bg-purple-700 text-white hover:scale-105 active:scale-100' 
                        : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                    }`}
                  >
                    确认提交答案
                  </button>
                ) : (
                  <button
                    id="next-quiz-btn"
                    onClick={handleNext}
                    className="px-6 py-2.5 bg-green-600 hover:bg-green-700 text-white font-bold text-xs rounded-2xl shadow hover:scale-105 active:scale-100 transition duration-200 flex items-center gap-1"
                  >
                    <span>{currentIdx < QUIZ_QUESTIONS.length - 1 ? '下一道科学谜题' : '查看最终成绩'}</span>
                    <ArrowRight size={14} />
                  </button>
                )}
              </div>

              {/* Detailed scientific dynamic explanations */}
              <AnimatePresence>
                {checked && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    className="bg-amber-50/70 border border-amber-200 rounded-2xl p-4 text-xs select-none overflow-hidden"
                  >
                    <div className="flex items-center gap-2 mb-1.5 font-bold">
                      {selectedOpt === question.correctIndex ? (
                        <span className="text-green-600 flex items-center gap-1"><CheckCircle2 size={16} /> 答对了！太优秀了！</span>
                      ) : (
                        <span className="text-red-600 flex items-center gap-1"><XCircle size={16} /> 答错了，不用灰心！</span>
                      )}
                    </div>
                    <p className="text-amber-950 leading-relaxed font-sans mt-1 bg-white p-2.5 rounded-xl">
                      🔍 <strong>科学大揭秘：</strong> {question.explanation}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>

            </motion.div>
          ) : (
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="flex flex-col items-center justify-center py-6 text-center"
            >
              <div className="w-16 h-16 bg-purple-100 text-purple-600 rounded-full flex items-center justify-center text-3xl mb-4">
                🎉
              </div>
              <h3 className="text-base font-bold text-slate-800 mb-1">恭喜你解锁了全部谜题！</h3>
              <p className="text-xs text-slate-500 mb-4 px-12">
                你一共答对了 <strong className="text-purple-600 font-extrabold text-sm">{correctCount}</strong> / {QUIZ_QUESTIONS.length} 道问题。
                快在下方的奖牌纪念册里查看解锁的新成就吧！
              </p>

              <div className="flex gap-4">
                <button
                  id="restart-quiz-btn"
                  onClick={restartQuiz}
                  className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl border border-slate-300 flex items-center gap-1 transition"
                >
                  <RotateCcw size={14} />
                  重新刷题挑战
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

      </div>

      {/* Rewards / Badges Book Row */}
      <div className="lg:col-span-4 flex flex-col gap-4">
        
        <div id="badge-board-card" className="bg-white border-4 border-amber-300 rounded-3xl p-4 shadow-lg">
          <div className="flex items-center justify-between border-b pb-2 mb-3">
            <h3 className="font-bold text-sm text-slate-800 flex items-center gap-1.5">
              <Award className="text-amber-500" size={20} />
              成就勋章纪念册
            </h3>
            <button 
              onClick={clearAchievements}
              className="text-[10px] text-slate-400 hover:text-red-500 transition cursor-pointer"
              title="重置勋章进度"
            >
              清空进度
            </button>
          </div>

          <div className="flex flex-col gap-3">
            {badges.map((b) => (
              <div 
                key={b.id}
                id={`badge-item-${b.id}`}
                className={`p-3 rounded-2xl border-2 transition duration-300 flex items-center gap-3.5 ${
                  b.unlocked 
                    ? 'bg-amber-50 border-amber-300 text-amber-950 font-sans shadow-sm ring-4 ring-amber-500/10' 
                    : 'bg-slate-50 border-slate-200 text-slate-400 opacity-60'
                }`}
              >
                {/* Badge Icon circle */}
                <div className={`w-11 h-11 rounded-full text-xl flex items-center justify-center shrink-0 border-2 ${
                  b.unlocked 
                    ? 'bg-yellow-400 border-amber-400 animate-pulse' 
                    : 'bg-slate-100 border-slate-200'
                }`}>
                  {b.unlocked ? b.icon : '🔒'}
                </div>

                <div className="flex flex-col">
                  <span className={`text-xs font-bold flex items-center gap-1 ${b.unlocked ? 'text-amber-900' : 'text-slate-500'}`}>
                    {b.name}
                    {b.unlocked && <Sparkles size={11} className="text-amber-500" />}
                  </span>
                  <span className="text-[10px] leading-relaxed mt-0.5">{b.description}</span>
                  <span className="text-[9px] font-bold mt-1 max-w-max px-1.5 py-0.5 rounded-md bg-opacity-70 font-sans" style={{
                    backgroundColor: b.unlocked ? '#fcd34d' : '#e2e8f0',
                    color: b.unlocked ? '#78350f' : '#64748b'
                  }}>
                    {b.unlocked ? '🔓 已解锁' : '🔒 待解锁'}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 bg-slate-50 p-2.5 rounded-xl border border-dashed border-slate-300 text-[10px] text-slate-400 flex items-start gap-1">
            <Lightbulb size={12} className="text-amber-500 shrink-0 mt-0.5" />
            <span>
              <strong>解锁提示：</strong> 只要在这个APP中多答题、改变各种参数、并记录科学报告，勋章本里的铁块锁就会自动熔化，开出金灿灿的亮勋章哦！
            </span>
          </div>
        </div>

      </div>

    </div>
  );
}
