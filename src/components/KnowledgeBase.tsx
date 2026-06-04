import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BookOpen, 
  Battery, 
  Compass, 
  Train, 
  HelpCircle, 
  Flame,
  Lightbulb,
  Zap
} from 'lucide-react';

interface InfoCard {
  id: string;
  tabLabel: string;
  icon: React.ReactNode;
  title: string;
  intro: string;
  visuals: React.ReactNode; // Embedded CSS/SVG drawing showing kids the concept!
  factList: string[];
}

export function KnowledgeBase() {
  const [activeTab, setActiveTab] = useState<'effect' | 'rule' | 'train'>('effect');

  return (
    <div className="bg-white border-4 border-teal-300 rounded-3xl p-5 shadow-xl font-sans text-slate-800">
      
      {/* Cartoon Header */}
      <div className="flex items-center gap-2 border-b-2 border-teal-100 pb-3 mb-5">
        <BookOpen className="text-teal-600 font-bold" size={26} />
        <div>
          <h2 className="text-lg font-bold text-slate-900">📖 电磁铁神奇科学百科</h2>
          <p className="text-xs text-slate-500">用简单、好玩的大白话带你了解科学公式后面的奥妙！</p>
        </div>
      </div>

      {/* Tabs list inside */}
      <div className="flex flex-wrap gap-2 mb-5">
        <button
          onClick={() => setActiveTab('effect')}
          className={`px-4 py-2 text-xs font-bold rounded-xl border-2 transition duration-200 flex items-center gap-1.5 cursor-pointer ${
            activeTab === 'effect' 
              ? 'bg-teal-500 text-white border-teal-500 shadow'
              : 'border-teal-150 text-teal-700 bg-teal-50/50 hover:bg-teal-50'
          }`}
        >
          <Zap size={14} />
          ① 什么是电磁铁？
        </button>
        <button
          onClick={() => setActiveTab('rule')}
          className={`px-4 py-2 text-xs font-bold rounded-xl border-2 transition duration-200 flex items-center gap-1.5 cursor-pointer ${
            activeTab === 'rule' 
              ? 'bg-teal-500 text-white border-teal-500 shadow'
              : 'border-teal-150 text-teal-700 bg-teal-50/50 hover:bg-teal-50'
          }`}
        >
          <Compass size={14} />
          ② 安培右手定则 (判断极性)
        </button>
        <button
          onClick={() => setActiveTab('train')}
          className={`px-4 py-2 text-xs font-bold rounded-xl border-2 transition duration-200 flex items-center gap-1.5 cursor-pointer ${
            activeTab === 'train' 
              ? 'bg-teal-500 text-white border-teal-500 shadow'
              : 'border-teal-150 text-teal-700 bg-teal-50/50 hover:bg-teal-50'
          }`}
        >
          <Train size={14} />
          ③ 生活中的超级电磁力
        </button>
      </div>

      {/* Dynamic Tab Panel Content */}
      <AnimatePresence mode="wait">
        {activeTab === 'effect' && (
          <motion.div
            key="effect"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="grid grid-cols-1 md:grid-cols-12 gap-5"
          >
            {/* Left Diagram illustration */}
            <div className="md:col-span-5 bg-slate-900 rounded-2xl p-4 flex flex-col justify-between items-center text-white border-2 border-slate-700 relative overflow-hidden">
              <span className="absolute top-2 left-2 text-[10px] bg-slate-800 text-slate-300 font-bold px-2 py-0.5 rounded-md">
                原理剖析图
              </span>

              {/* Vector SVG structure showing circuit wrapping */}
              <svg viewBox="0 0 200 180" className="w-full max-w-[150px] h-auto my-3">
                {/* Iron nail */}
                <rect x="85" y="20" width="30" height="130" fill="#94a3b8" rx="3" stroke="#475569" strokeWidth="2" />
                <polygon points="80,150 115,150 100,170" fill="#475569" />
                
                {/* Wrapping Wire spiral coils with glowing gradients */}
                <g stroke="#fbbf24" strokeWidth="4" fill="none" strokeLinecap="round">
                  <path d="M 60,40 Q 110,50 120,40" />
                  <path d="M 60,60 Q 110,70 120,60" />
                  <path d="M 60,80 Q 110,90 120,80" />
                  <path d="M 60,100 Q 110,110 120,100" />
                  <path d="M 60,120 Q 110,130 120,120" />
                </g>
                {/* Connection paths */}
                <path d="M 60,40 L 40,40 L 40,130" stroke="#f59e0b" strokeWidth="2" fill="none" />
                <path d="M 120,120 L 140,120 L 140,130" stroke="#f59e0b" strokeWidth="2" fill="none" />
                
                {/* Tiny Battery */}
                <rect x="70" y="130" width="60" height="20" fill="#f59e0b" rx="2" />
                <text x="100" y="144" fill="#1e293b" fontSize="10" fontWeight="bold" textAnchor="middle">1.5V 🔋</text>
              </svg>

              <div className="text-center">
                <span className="text-amber-300 text-xs font-bold leading-relaxed">
                  电 ➕ 铁 ＝ 磁 🧲
                </span>
                <p className="text-[10px] text-slate-400 mt-1">线圈通电后，内部的铁芯像被施了魔法，拥有了吸引铁制品的巨大磁性！</p>
              </div>
            </div>

            {/* Right Information Text panel */}
            <div className="md:col-span-7 flex flex-col justify-between">
              <div>
                <h3 className="text-base font-bold text-teal-800 mb-1.5 flex items-center gap-1 bg-teal-50 px-3 py-1 rounded-xl max-w-max">
                  <Battery size={16} />
                  电磁铁到底是什么？
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed font-sans mb-3 text-justify">
                  普通磁铁（如冰箱贴）的磁力是一直存在的，所以叫<strong>永久磁铁</strong>。
                  但是，<strong>电磁铁</strong>是一个超级神奇的临时磁铁。它必须在外边通电时才会产生磁磁铁力；一旦拔掉电源、松开开关，磁铁就会立刻<strong>变回普通的铁钉子</strong>！
                </p>
                <div className="bg-slate-50 rounded-2xl p-3 border border-slate-100 flex flex-col gap-2 text-xs">
                  <div className="flex gap-2">
                    <span className="text-teal-600">🔋</span>
                    <span><strong>电流磁效应：</strong> 奥斯特（科学家）在1820年发现，电线里流过电流时，会在电线周围形成一圈无形的磁力网！</span>
                  </div>
                  <div className="flex gap-2">
                    <span className="text-teal-600">🧵</span>
                    <span><strong>叠加磁场效果：</strong> 一根线磁性太少！所以我们要把电线密密麻麻地盘成圆圈圈（这叫<strong>螺线管</strong>），这样所有圈圈的磁力朝同一个方向叠加，吸力就变得超强！</span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Tab 2: Right Hand rule */}
        {activeTab === 'rule' && (
          <motion.div
            key="rule"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="grid grid-cols-1 md:grid-cols-12 gap-5"
          >
            {/* Left Diagram Right-Hand Rule */}
            <div className="md:col-span-5 bg-teal-950 rounded-2xl p-4 flex flex-col justify-between items-center text-white border-2 border-teal-700 relative overflow-hidden">
              <span className="absolute top-2 left-2 text-[10px] bg-teal-900/60 text-teal-200 font-bold px-2 py-0.5 rounded-md">
                安培右手定则法
              </span>

              {/* Hand Vector SVG Drawing */}
              <svg viewBox="0 0 200 180" className="w-full max-w-[155px] h-auto my-2">
                {/* Hand outline representation */}
                {/* Thumb pointing up N */}
                <path d="M 85,120 Q 80,60 90,40 Q 110,40 105,70 Q 120,70 120,90 Q 120,110 110,120" fill="#fdba74" opacity="0.9" />
                <circle cx="95" cy="50" r="4" fill="#f97316" /> {/* thumb mark */}
                
                {/* 4 Fingers wrapping right-ward */}
                <rect x="105" y="70" width="30" height="8" rx="4" fill="#fb923c" />
                <rect x="105" y="82" width="28" height="8" rx="4" fill="#fb923c" />
                <rect x="104" y="94" width="26" height="8" rx="4" fill="#fb923c" />
                <rect x="102" y="106" width="22" height="8" rx="4" fill="#fb923c" />

                {/* Arrows direction */}
                <path d="M 80,30 L 100,5" stroke="#4ade80" strokeWidth="3" markerEnd="url(#arrow)" fill="none" />
                <text x="110" y="20" fill="#4ade80" fontSize="10" fontStyle="italic">N 极指向 ⬆</text>

                <path d="M 125,74 Q 145,90 125,106" stroke="#fbbf24" strokeWidth="2.5" fill="none" />
                <text x="146" y="95" fill="#fbbf24" fontSize="8">电流流向 🔄</text>
              </svg>

              <div className="text-center">
                <span className="text-yellow-400 text-xs font-bold leading-relaxed">
                  大拇指指的永远是 N 极！
                </span>
                <p className="text-[10px] text-teal-300 mt-1">将右手张开，四指微卷顺着电流走，竖起的大拇指指的就是NS极里的北极噢！</p>
              </div>
            </div>

            {/* Right Information Right Hand rule text */}
            <div className="md:col-span-7 flex flex-col justify-between">
              <div>
                <h3 className="text-base font-bold text-teal-800 mb-1.5 flex items-center gap-1 bg-teal-50 px-3 py-1 rounded-xl max-w-max">
                  <Compass size={16} />
                  怎样一秒钟找出南北极？
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed font-sans mb-3 text-justify">
                  由于电磁铁是看不见极性的，科学家安培帮我们想了一个极其神奇的办法——<strong>安培定则（右手定则）</strong>！
                  通过这只右手，小学生也能轻松判断出电磁铁顶端是Ｎ极还是极！
                </p>
                <div className="bg-orange-50 rounded-2xl p-3.5 border border-orange-100 flex flex-col gap-2.5 text-xs text-orange-950">
                  <p>
                    📌 <strong>步骤 1 (认准电流)：</strong> 
                    找到电池正极（🔌），电流就像自来水一样，从电池【正极】流出来，爬过电线圈，然后再钻回【负极】。
                  </p>
                  <p>
                    📌 <strong>步骤 2 (手指微卷)：</strong> 
                    伸出你的<strong>右手</strong>，四个并拢的手指头，顺着刚才找到的线圈电流攀爬缠绕的方向弯曲攥紧。
                  </p>
                  <p>
                    📌 <strong>步骤 3 (大拇指方向)：</strong> 
                    看好了！你竖起的那根<strong>大拇指</strong>所指的方向，就是电磁网在铁杆末端产生 <strong className="text-red-600">N 极（北极）</strong>的准确位置！另一个方向必然是 S 极。
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Tab 3: Applications Maglev Train... */}
        {activeTab === 'train' && (
          <motion.div
            key="train"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="grid grid-cols-1 md:grid-cols-12 gap-5"
          >
            {/* Left Diagram Application visual */}
            <div className="md:col-span-5 bg-amber-500/10 rounded-2xl p-4 flex flex-col justify-between items-center text-slate-800 border-2 border-amber-300 relative overflow-hidden">
              <span className="absolute top-2 left-2 text-[10px] bg-amber-400 text-amber-950 font-bold px-2 py-0.5 rounded-md">
                科技前沿磁浮列车
              </span>

              {/* Maglev Visual Drawing */}
              <svg viewBox="0 0 200 180" className="w-full max-w-[150px] h-auto my-3">
                {/* Train body */}
                <rect x="30" y="55" width="140" height="40" fill="#38bdf8" rx="8" stroke="#0284c7" strokeWidth="2" />
                <rect x="130" y="60" width="30" height="15" fill="#e0f2fe" rx="3" />
                
                {/* Rails magnet track */}
                <rect x="10" y="115" width="180" height="15" fill="#334155" rx="3" />
                
                {/* Opposing magnets repulsion repelling dots */}
                <rect x="40" y="99" width="35" height="10" fill="#f43f5e" rx="2" />
                <rect x="40" y="111" width="35" height="10" fill="#f43f5e" rx="2" />
                <text x="57" y="107" fill="#ffffff" fontSize="7" fontWeight="bold" textAnchor="middle">S 极</text>
                <text x="57" y="119" fill="#ffffff" fontSize="7" fontWeight="bold" textAnchor="middle">S 极</text>

                {/* Pulsating repulsion curves */}
                <path d="M 57,105 Q 57,109 57,110" stroke="#f43f5e" strokeWidth="2.5" fill="none" className="animate-pulse" />

                <rect x="120" y="99" width="35" height="10" fill="#3b82f6" rx="2" />
                <rect x="120" y="111" width="35" height="10" fill="#3b82f6" rx="2" />
                <text x="137" y="107" fill="#ffffff" fontSize="7" fontWeight="bold" textAnchor="middle">N 极</text>
                <text x="137" y="119" fill="#ffffff" fontSize="7" fontWeight="bold" textAnchor="middle">N 极</text>

                {/* Flying lines showing motion */}
                <line x1="10" y1="75" x2="25" y2="75" stroke="#cbd5e1" strokeWidth="2.5" />
                <line x1="15" y1="85" x2="25" y2="85" stroke="#cbd5e1" strokeWidth="1.5" />
              </svg>

              <div className="text-center">
                <span className="text-indigo-805 text-xs font-bold leading-relaxed">
                  车轨同极，悬空飞驰 🛹
                </span>
                <p className="text-[10px] text-slate-500 mt-1">底盘磁铁与铁轨磁铁产生同极相斥的浮力，让长达几百吨的列车悬浮空飘！</p>
              </div>
            </div>

            {/* Right Information applications description */}
            <div className="md:col-span-7 flex flex-col justify-between">
              <div>
                <h3 className="text-base font-bold text-teal-800 mb-1.5 flex items-center gap-1 bg-teal-50 px-3 py-1 rounded-xl max-w-max">
                  <Train size={16} />
                  无处不在的电磁魔力！
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed font-sans mb-3 text-justify">
                  不要以为科学课里的实验只是玩具！其实在繁华的现代生活大都市里，许多奇迹般的机器里都隐秘藏着<strong>超级强大的电磁铁</strong>：
                </p>
                <div className="grid grid-cols-2 gap-3.5 mt-2">
                  <div className="p-3 bg-indigo-50 border border-indigo-100 rounded-xl text-indigo-950 text-xs">
                    <span className="text-lg">🚅</span>
                    <h5 className="font-bold my-0.5">磁悬浮快车</h5>
                    <p className="text-[10px] text-indigo-800">克服轨道摩擦力，悬空行驶不颠簸，运行超级平稳安静！</p>
                  </div>
                  <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 text-xs">
                    <span className="text-lg">🏗️</span>
                    <h5 className="font-bold my-0.5">垃圾场大起重机</h5>
                    <p className="text-[10px] text-slate-600">按下按钮通电把几吨重的废钢片吸起，运到货车头，松开电源它就会自动掉下来！</p>
                  </div>
                  <div className="p-3 bg-red-50 border border-red-100 rounded-xl text-red-950 text-xs">
                    <span className="text-lg">🔔</span>
                    <h5 className="font-bold my-0.5">叮咚门铃 / 扬声器</h5>
                    <p className="text-[10px] text-red-800">电铃里的锤子是由电磁铁抽拉敲打的，喇叭振膜也是靠微电极电磁铁高频震动的喔！</p>
                  </div>
                  <div className="p-3 bg-orange-50 border border-orange-100 rounded-xl text-orange-950 text-xs">
                    <span className="text-lg">🔒</span>
                    <h5 className="font-bold my-0.5">安全电磁门锁</h5>
                    <p className="text-[10px] text-orange-850">刷一下学生卡即通过，电极断开，吸扣锁断开，门就能轻松推拉开了！</p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bonus cute interactive dynamic tip at bottom */}
      <div className="mt-5 bg-teal-50 p-3 rounded-2xl text-[11px] text-teal-900 border border-teal-150 flex items-start gap-1">
        <Lightbulb size={16} className="text-amber-500 shrink-0 mt-0.5" />
        <span>
          <strong>科学快乐总结：</strong> 电磁铁有三层神奇的参数特性——<strong>吸力可变</strong>（调整电池和线圈来决定）、<strong>极性可变</strong>（反过来装电池极性倒置）、以及最重要的<strong>开关可变</strong>（松开按钮立刻失去吸磁性能）。这些是普通磁铁绝对做不到的完美优点！
        </span>
      </div>

    </div>
  );
}
