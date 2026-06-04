import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Trophy, 
  ArrowLeft, 
  ArrowRight, 
  ArrowDown, 
  ArrowUp, 
  Zap, 
  RefreshCw, 
  CheckCircle, 
  AlertTriangle,
  Lightbulb
} from 'lucide-react';
import { playSwitchSound, playSuccessSound } from '../utils/audio';

interface GameLevel {
  id: number;
  title: string;
  subtitle: string;
  targetCargoName: string;
  weight: number; // minimum magnetic intensity required to pick it up
  cargoInitialX: number;
  cargoWidth: number;
  cargoHeight: number;
  color: string;
  description: string;
}

const GAME_LEVELS: GameLevel[] = [
  {
    id: 1,
    title: "第一关：轻巧的小铁夹",
    subtitle: "拯救落水铁夹",
    targetCargoName: "铁别针箱",
    weight: 20, // easily lifted with 1 battery + 20 turns + iron core
    cargoInitialX: 180,
    cargoWidth: 50,
    cargoHeight: 35,
    color: "#fbbf24",
    description: "我们需要把别针箱吸起来放进红色的安置箱中。这很容易，只要一点点磁力就行！"
  },
  {
    id: 2,
    title: "第二关：沉重的工厂铁砂箱",
    subtitle: "搬运工业铁砂",
    targetCargoName: "工业铁砂箱",
    weight: 65, // Needs higher batteries + turns (e.g. 2 batteries + 30 turns = 90 magnet power)
    cargoInitialX: 180,
    cargoWidth: 60,
    cargoHeight: 40,
    color: "#64748b",
    description: "这箱铁砂沉甸甸的，普通的电磁铁吸力根本吊不起来。快去调大电池数量和线圈缠绕数吧！"
  },
  {
    id: 3,
    title: "第三关：超级巨无霸合金箱",
    subtitle: "极限吊装黄金沉船箱",
    targetCargoName: "合金巨无霸箱",
    weight: 120, // Needs peak settings (e.g., 4 batteries * 4 turns * 10 iron core = 160)
    cargoInitialX: 180,
    cargoWidth: 70,
    cargoHeight: 50,
    color: "#c2410c",
    description: "终极极限挑战！这块合金块超级沉，只有满额最强的钢铁磁核和最足的电力才能拉得起它！"
  }
];

export function CraneGame() {
  const [currentLevelIdx, setCurrentLevelIdx] = useState(0);
  const activeLevel = GAME_LEVELS[currentLevelIdx];

  // User configurables inside game
  const [batteryCount, setBatteryCount] = useState(2);
  const [coilTurns, setCoilTurns] = useState(20);
  const [coreType, setCoreType] = useState<'iron' | 'wood' | 'none'>('iron');
  const [magnetOn, setMagnetOn] = useState(false);

  // Position states
  const [craneX, setCraneX] = useState(150); // Trolley x coordinate (from 120 to 580)
  const [ropeLength, setRopeLength] = useState(60); // Rope length (from 30 to 240)
  
  // Cargo attachment state
  const [cargoAttached, setCargoAttached] = useState(false);
  const [cargoX, setCargoX] = useState(activeLevel.cargoInitialX);
  const [cargoY, setCargoY] = useState(310);
  const [carried, setCarried] = useState(false);

  // Feedback states
  const [gameResult, setGameResult] = useState<'playing' | 'cleared' | 'too_heavy' | 'dropped_outside'>('playing');
  const [showInGameHelp, setShowInGameHelp] = useState(true);

  // Calculate user-configured magnet capability in game
  const calcPower = () => {
    let multiplier = 0;
    if (coreType === 'iron') multiplier = 10;
    else if (coreType === 'wood') multiplier = 0.0;
    else multiplier = 0.5; // air (none)

    const baseVal = batteryCount * 1.5 * (coilTurns / 10) * multiplier;
    return baseVal;
  };
  const currentPower = calcPower();

  // Reset conditions when level changes
  useEffect(() => {
    resetLevel();
  }, [currentLevelIdx]);

  const resetLevel = () => {
    const level = GAME_LEVELS[currentLevelIdx];
    setCraneX(150);
    setRopeLength(60);
    setMagnetOn(false);
    setCargoAttached(false);
    setCargoX(level.cargoInitialX);
    setCargoY(310);
    setCarried(false);
    setGameResult('playing');
  };

  // Keyboard controls listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (gameResult === 'cleared') return;
      
      switch(e.key) {
        case 'ArrowLeft': 
          moveLeft();
          break;
        case 'ArrowRight':
          moveRight();
          break;
        case 'ArrowDown':
          lowerRope();
          break;
        case 'ArrowUp':
          raiseRope();
          break;
        case ' ':
          e.preventDefault();
          toggleMagnet();
          break;
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [craneX, ropeLength, magnetOn, cargoAttached, gameResult, batteryCount, coilTurns, coreType, currentPower]);

  // Main physics tick handling cargo holding & dropping
  useEffect(() => {
    // Current electromagnet bottom coordinates:
    const magnetCenterY = 40 + ropeLength + 45; // 40 top offset + rope + electromagnet height
    const cargoTargetY = magnetCenterY;

    // Check if electromagnet is centered over cargo on X axis
    const activeLevel = GAME_LEVELS[currentLevelIdx];
    const isOverCargoX = Math.abs(craneX - (cargoX + activeLevel.cargoWidth / 2)) < 35;
    const isTouchingCargoY = Math.abs(magnetCenterY - cargoY) < 18;

    if (magnetOn) {
      if (!cargoAttached && isOverCargoX && isTouchingCargoY) {
        // Can we pick it up?
        if (currentPower >= activeLevel.weight) {
          setCargoAttached(true);
          playSwitchSound();
        } else {
          // If too heavy, display warning feedback
          setGameResult('too_heavy');
          setTimeout(() => {
            if (gameResult === 'too_heavy') setGameResult('playing');
          }, 3000);
        }
      }
    } else {
      // If magnet turned off, drop cargo!
      if (cargoAttached) {
        setCargoAttached(false);
        // Fall down to the base ground y=310 (or container y if aligned!)
        const targetDropBinX = 520;
        const targetDropBinWidth = 100;
        const cargoCenter = cargoX + activeLevel.cargoWidth / 2;
        
        const isInsideBin = cargoCenter >= targetDropBinX && cargoCenter <= (targetDropBinX + targetDropBinWidth);
        
        if (isInsideBin) {
          // Drops perfectly inside bin!
          setCargoY(310);
          setGameResult('cleared');
          playSuccessSound();
        } else {
          // Drops on ground
          setCargoY(315);
          setGameResult('dropped_outside');
          setTimeout(() => {
            setGameResult('playing');
          }, 2000);
        }
      }
    }

    // Carry cargo with hook
    if (cargoAttached) {
      setCargoX(craneX - activeLevel.cargoWidth / 2);
      setCargoY(magnetCenterY + 12);
    }
  }, [craneX, ropeLength, magnetOn, cargoAttached, currentPower, cargoX, cargoY]);

  // Action Helpers
  const moveLeft = () => {
    setCraneX(prev => Math.max(120, prev - 15));
  };
  const moveRight = () => {
    setCraneX(prev => Math.min(580, prev + 15));
  };
  const lowerRope = () => {
    setRopeLength(prev => Math.min(230, prev + 15));
  };
  const raiseRope = () => {
    setRopeLength(prev => Math.max(30, prev - 15));
  };
  const toggleMagnet = () => {
    playSwitchSound();
    setMagnetOn(prev => !prev);
  };

  const handleNextLevel = () => {
    if (currentLevelIdx < GAME_LEVELS.length - 1) {
      setCurrentLevelIdx(prev => prev + 1);
    } else {
      // Loop or restart
      setCurrentLevelIdx(0);
    }
  };

  return (
    <div className="bg-slate-50 border-4 border-indigo-400 rounded-3xl p-5 shadow-xl font-sans">
      
      {/* Game Banner Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3 bg-indigo-900 text-white rounded-2xl p-4 border-2 border-indigo-500 mb-5 shadow">
        <div>
          <div className="flex items-center gap-2">
            <Trophy className="text-yellow-400" size={24} />
            <h2 className="text-lg font-bold">🏗️ 磁力吊车挑战赛</h2>
          </div>
          <p className="text-xs text-indigo-200 mt-1">
            利用新学的物理知识，配置合适的磁力并操控大卡车吊臂，将各种神奇铁箱运送到<strong className="text-rose-300">红色目标槽</strong>。
          </p>
        </div>
        <div className="flex items-center gap-2">
          {GAME_LEVELS.map((g, index) => (
            <button
              key={g.id}
              onClick={() => setCurrentLevelIdx(index)}
              className={`px-3 py-1.5 rounded-xl font-bold text-xs transition duration-200 ${
                currentLevelIdx === index 
                  ? 'bg-amber-400 text-indigo-950 scale-105' 
                  : 'bg-indigo-850 text-indigo-200 hover:bg-indigo-800'
              }`}
            >
              关卡 {index + 1}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        
        {/* Game SVG Simulator Area */}
        <div className="lg:col-span-8 bg-slate-950 border-4 border-slate-800 rounded-2xl relative overflow-hidden flex flex-col justify-between p-3 min-h-[360px]">
          
          <div className="w-full flex justify-between absolute top-4 left-3 right-3 pr-6 text-slate-400 text-xs pointer-events-none z-10">
            <span className="bg-slate-900/80 px-2.5 py-1 rounded-md text-slate-200 font-bold border border-slate-700">
              当前关卡：{activeLevel.subtitle}
            </span>
            <span className="bg-red-900/80 px-2.5 py-1 rounded-md text-red-200 font-bold border border-red-700">
              重力重量: {activeLevel.weight} 吨
            </span>
          </div>

          {/* Interactive Screen Game */}
          <div className="flex-grow flex items-center justify-center p-1">
            <svg 
              id="game-graphics-screen" 
              viewBox="0 0 700 380" 
              className="w-full h-auto bg-slate-950 border border-slate-900 rounded-xl"
            >
              {/* Skylight Sky outline and stars */}
              <circle cx="100" cy="80" r="1.5" fill="#ffffff" opacity="0.3" />
              <circle cx="340" cy="50" r="2.5" fill="#ffffff" opacity="0.4" />
              <circle cx="480" cy="90" r="1.5" fill="#ffffff" opacity="0.3" />
              <line x1="80" y1="40" x2="620" y2="40" stroke="#334155" strokeWidth="6" strokeLinecap="round" />
              
              {/* Target Red Delivery Zone at right */}
              <rect x="515" y="310" width="100" height="40" fill="#f43f5e" opacity="0.25" rx="6" stroke="#f43f5e" strokeWidth="2" strokeDasharray="3,3" />
              <polygon points="565,300 550,285 580,285" fill="#f43f5e" />
              <text x="565" y="335" fill="#fecdd3" fontSize="10" textAnchor="middle" fontWeight="bold">目标卸货区</text>

              {/* Steel pillars to left and right */}
              <line x1="80" y1="40" x2="80" y2="350" stroke="#1e293b" strokeWidth="4" />
              <line x1="620" y1="40" x2="620" y2="350" stroke="#1e293b" strokeWidth="4" />

              {/* Cargo Item Block */}
              <rect 
                x={cargoX} 
                y={cargoY - activeLevel.cargoHeight} 
                width={activeLevel.cargoWidth} 
                height={activeLevel.cargoHeight} 
                fill={activeLevel.color} 
                rx="4" 
                stroke="#1e293b" 
                strokeWidth="2.5" 
              />
              {/* Cargo Label */}
              <text 
                x={cargoX + activeLevel.cargoWidth / 2} 
                y={cargoY - activeLevel.cargoHeight / 1.6} 
                fill="#ffffff" 
                fontSize="8" 
                textAnchor="middle" 
                fontWeight="extrabold"
              >
                {activeLevel.targetCargoName}
              </text>
              <text 
                x={cargoX + activeLevel.cargoWidth / 2} 
                y={cargoY - activeLevel.cargoHeight / 4} 
                fill="#ffffff" 
                fontSize="8" 
                textAnchor="middle" 
                opacity="0.8"
              >
                {activeLevel.weight}T
              </text>

              {/* --- CRANE MECHANICS --- */}
              {/* Cable Rope wire */}
              <line 
                x1={craneX} 
                y1="40" 
                x2={craneX} 
                y2={40 + ropeLength} 
                stroke="#d1d5db" 
                strokeWidth="2.5" 
              />

              {/* Crane Hook Carriage (Trolley sliding left to right) */}
              <rect x={craneX - 25} y="34" width="50" height="12" fill="#1e293b" rx="2" />
              <circle cx={craneX - 15} cy="40" r="4.5" fill="#fbbf24" />
              <circle cx={craneX + 15} cy="40" r="4.5" fill="#fbbf24" />

              {/* Electromagnetic Hook Head (X: craneX, Y: 40 + ropeLength) */}
              <g transform={`translate(${craneX}, ${40 + ropeLength})`}>
                {/* Connector wire */}
                <rect x="-14" y="0" width="28" height="15" fill="#475569" rx="3" stroke="#334155" strokeWidth="1" />
                
                {/* Coil turns glow representation */}
                {magnetOn && (
                  <circle cx="0" cy="20" r="22" fill="#fbbf24" opacity="0.3" filter="url(#glow)" />
                )}

                {/* Electromagnet core hook */}
                <rect x="-18" y="15" width="36" height="24" fill={coreType === 'iron' ? '#334155' : coreType === 'wood' ? '#b45309' : '#64748b'} rx="3" stroke="#1e293b" strokeWidth="2" />
                <rect x="-24" y="32" width="48" height="10" fill="#94a3b8" rx="2" stroke="#475569" />
                <circle cx="-14" cy="25" r="4.5" fill="#fbbf24" />
                <circle cx="14" cy="25" r="4.5" fill="#fbbf24" />

                {/* Indication light on electric head */}
                <circle cx="0" cy="8" r="4.5" fill={magnetOn ? '#22c55e' : '#ef4444'} className={magnetOn ? 'animate-pulse' : ''} />
              </g>

              {/* Magnetic field flux line visual feedback */}
              {magnetOn && (
                <ellipse 
                  cx={craneX} 
                  cy={40 + ropeLength + 40} 
                  rx={24 + (currentPower * 0.12)} 
                  ry={16 + (currentPower * 0.08)} 
                  fill="none" 
                  stroke="#38bdf8" 
                  strokeWidth="2" 
                  strokeDasharray="4,4" 
                  className="animate-pulse" 
                />
              )}

              {/* Solid Factory Floor Base Ground */}
              <rect x="0" y="350" width="700" height="30" fill="#1e293b" rx="4" />
              <line x1="0" y1="350" x2="700" y2="350" stroke="#f59e0b" strokeWidth="2" strokeDasharray="10,12" />

              {/* Left Stack Cargo Platform holder */}
              <rect x="150" y="310" width="110" height="40" fill="#334155" rx="3" stroke="#475569" strokeWidth="2" />
              <text x="205" y="340" fill="#64748b" fontSize="8" textAnchor="middle" fontWeight="bold">起吊平台</text>
            </svg>
          </div>

          {/* Toast / Sub-state alert triggers inside center bottom */}
          <div className="absolute inset-x-0 bottom-12 flex justify-center pointer-events-none">
            <AnimatePresence>
              {gameResult === 'too_heavy' && (
                <motion.div 
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: 20, opacity: 0 }}
                  className="bg-amber-500 border-2 border-amber-300 text-white font-bold text-xs px-4 py-2 rounded-xl flex items-center gap-2 shadow-lg"
                >
                  <AlertTriangle size={15} />
                  <span>吸力不够！货箱太沉，电磁铁无法抓取！请配置更高的磁力数值。</span>
                </motion.div>
              )}
              {gameResult === 'dropped_outside' && (
                <motion.div 
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: 20, opacity: 0 }}
                  className="bg-red-500 border-2 border-red-300 text-white font-bold text-xs px-4 py-2 rounded-xl flex items-center gap-2 shadow-lg"
                >
                  <AlertTriangle size={15} />
                  <span>呀！掉在外面了，对准右下的红色卸货框再放开哦！</span>
                </motion.div>
              )}
              {gameResult === 'cleared' && (
                <motion.div 
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="bg-green-600 border-2 border-green-300 text-white font-bold text-sm px-6 py-3 rounded-2xl flex flex-col items-center gap-2 shadow-2xl pointer-events-auto"
                >
                  <div className="flex items-center gap-2 text-yellow-300">
                    <CheckCircle size={22} />
                    <span>成功通关！</span>
                  </div>
                  <p className="text-xs text-green-150">你学会了配置最佳的磁性，轻松拖引起吊！</p>
                  <button 
                    onClick={handleNextLevel}
                    className="mt-2 text-xs font-bold py-1 px-4 bg-yellow-400 hover:bg-yellow-500 text-indigo-950 rounded-xl transition"
                  >
                    {currentLevelIdx < GAME_LEVELS.length - 1 ? '迈向下一关卡!' : '重新挑战第一关'}
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

        </div>

        {/* Game Right Column Config Panel & Button Steering */}
        <div className="lg:col-span-4 flex flex-col gap-4">
          
          {/* Game level details instructions description */}
          <div className="bg-white border-2 border-indigo-100 rounded-2xl p-4 shadow">
            <h3 className="font-bold text-sm text-indigo-950 mb-1">{activeLevel.title}</h3>
            <p className="text-xs text-slate-600 leading-relaxed mb-3">{activeLevel.description}</p>
            
            <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100 flex justify-between items-center text-xs">
              <span className="text-slate-500 font-bold">通关所需能量:</span>
              <span className="bg-indigo-150 text-indigo-700 px-2 py-0.5 rounded-full font-bold font-mono">⚡ {activeLevel.weight} G</span>
            </div>
          </div>

          {/* On-stage physics adjustment rig */}
          <div className="bg-white border-4 border-amber-300 rounded-2xl p-4 shadow flex flex-col gap-3">
            <h4 className="text-xs font-bold text-slate-600 border-b pb-1">⚙️ 第一步：组装你的电磁铁</h4>
            
            {/* Core select */}
            <div>
              <span className="text-[11px] font-bold text-slate-500 block mb-1">1. 插杆铁芯：</span>
              <div className="grid grid-cols-3 gap-1 text-[11px]">
                <button 
                  onClick={() => setCoreType('iron')} 
                  className={`py-1 bg-slate-100 border border-slate-300 rounded-lg font-bold ${coreType === 'iron' ? 'bg-indigo-600 text-white font-extrabold border-indigo-600' : 'text-slate-700'}`}
                >
                  【强电】普通铁芯
                </button>
                <button 
                  onClick={() => setCoreType('none')} 
                  className={`py-1 bg-slate-100 border border-slate-300 rounded-lg font-bold ${coreType === 'none' ? 'bg-indigo-600 text-white font-extrabold border-indigo-600' : 'text-slate-700'}`}
                >
                  【极弱】无芯(空气)
                </button>
                <button 
                  onClick={() => setCoreType('wood')} 
                  className={`py-1 bg-slate-100 border border-slate-300 rounded-lg font-bold ${coreType === 'wood' ? 'bg-indigo-600 text-white font-extrabold border-indigo-600' : 'text-slate-700'}`}
                >
                  【无能】普通木棒
                </button>
              </div>
            </div>

            {/* Battery choose */}
            <div className="flex justify-between items-center text-xs">
              <span className="font-bold text-slate-500">2. 电池电量 (电池个数):</span>
              <div className="flex gap-1">
                {[1, 2, 3, 4].map((num) => (
                  <button
                    key={num}
                    onClick={() => setBatteryCount(num)}
                    className={`w-7 h-7 rounded-lg border font-bold text-xs ${batteryCount === num ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200'}`}
                  >
                    {num}
                  </button>
                ))}
              </div>
            </div>

            {/* Coils choose */}
            <div className="flex justify-between items-center text-xs">
              <span className="font-bold text-slate-500">3. 线圈缠饶圈数:</span>
              <div className="flex gap-1">
                {[10, 20, 30, 40].map((num) => (
                  <button
                    key={num}
                    onClick={() => setCoilTurns(num)}
                    className={`px-2 py-1 rounded-lg border font-bold text-xs ${coilTurns === num ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200'}`}
                  >
                    {num}圈
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-amber-50 p-2 rounded-xl text-[10px] text-amber-900 border border-amber-200 flex justify-between items-center">
              <span>估计能产生的最大电磁吸力：</span>
              <span className="font-black text-indigo-700 text-sm font-mono">{Math.round(currentPower)} G</span>
            </div>
          </div>

          {/* Steer Steering panel coordinates */}
          <div className="bg-white border-2 border-indigo-200 rounded-2xl p-4 shadow">
            <h4 className="text-xs font-bold text-slate-600 border-b pb-2 mb-2">🕹️ 第二步：控制挖掘吊车行进</h4>
            
            {/* Steering layout buttons */}
            <div className="flex flex-col gap-2 items-center">
              
              {/* Up Rope */}
              <button 
                id="key-up-btn"
                onClick={raiseRope} 
                className="w-11 h-11 bg-slate-100 border-2 border-slate-300 active:bg-slate-200 shadow text-slate-800 rounded-full flex justify-center items-center font-bold"
                title="升起钢缆"
              >
                <ArrowUp size={20} />
              </button>

              <div className="flex justify-center gap-6 items-center w-full">
                {/* Left */}
                <button 
                  id="key-left-btn"
                  onClick={moveLeft} 
                  className="w-11 h-11 bg-slate-100 border-2 border-slate-300 active:bg-slate-200 shadow text-slate-800 rounded-full flex justify-center items-center font-bold"
                  title="向左移动"
                >
                  <ArrowLeft size={20} />
                </button>

                {/* Switch active toggle magnet */}
                <button 
                  id="key-space-btn"
                  onClick={toggleMagnet} 
                  className={`w-28 py-3.5 rounded-2xl font-bold border-2 text-xs flex flex-col items-center justify-center transition transition-all ${
                    magnetOn
                      ? 'bg-red-500 hover:bg-red-650 text-white border-red-400 font-extrabold shadow-md animate-pulse'
                      : 'bg-green-500 hover:bg-green-600 text-white border-green-400 font-extrabold shadow-md'
                  }`}
                >
                  <Zap size={16} />
                  <span>{magnetOn ? '电磁铁：开' : '电磁铁：关'}</span>
                </button>

                {/* Right */}
                <button 
                  id="key-right-btn"
                  onClick={moveRight} 
                  className="w-11 h-11 bg-slate-100 border-2 border-slate-300 active:bg-slate-200 shadow text-slate-800 rounded-full flex justify-center items-center font-bold"
                  title="向右移动"
                >
                  <ArrowRight size={20} />
                </button>
              </div>

              {/* Down Rope */}
              <button 
                id="key-down-btn"
                onClick={lowerRope} 
                className="w-11 h-11 bg-slate-100 border-2 border-slate-300 active:bg-slate-200 shadow text-slate-800 rounded-full flex justify-center items-center font-bold"
                title="放长钢缆"
              >
                <ArrowDown size={20} />
              </button>
            </div>

            <div className="mt-3 text-center">
              <span className="text-[10px] text-slate-400 inline-flex items-center gap-1 bg-slate-50 px-2.5 py-1 rounded-md border">
                <Lightbulb size={12} className="text-amber-400" />
                配合键盘【方向键 ←/→】操控吊臂，【↑/↓】伸缩缆绳，【空格键】开关电磁铁！
              </span>
            </div>

            {/* Action buttons like Reset Level */}
            <div className="flex gap-2 mt-4 border-t pt-3">
              <button 
                onClick={resetLevel}
                className="w-full py-1.5 bg-slate-100 hover:bg-slate-250 border border-slate-300 rounded-xl font-bold text-xs text-slate-700 flex justify-center items-center gap-1"
              >
                <RefreshCw size={12} />
                重置当前起吊状态
              </button>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
