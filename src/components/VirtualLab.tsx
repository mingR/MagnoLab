import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Play, 
  Trash2, 
  Zap, 
  Settings, 
  HelpCircle, 
  Save, 
  Volume2, 
  VolumeX, 
  RotateCcw,
  Sparkles,
  BookmarkPlus
} from 'lucide-react';
import { LabConfig, ExperimentRecord } from '../types';
import { 
  playSwitchSound, 
  startMagneticHum, 
  updateMagneticHum, 
  stopMagneticHum, 
  playClipsAttractSound, 
  playSuccessSound 
} from '../utils/audio';

interface VirtualLabProps {
  onAddRecord: (record: Omit<ExperimentRecord, 'id' | 'timestamp'>) => void;
  soundEnabled: boolean;
  setSoundEnabled: (enabled: boolean) => void;
}

interface VisualClip {
  id: number;
  restX: number;
  restY: number;
  restRotate: number;
  color: string;
  weight: number; // For mini puzzle usage
}

export function VirtualLab({ onAddRecord, soundEnabled, setSoundEnabled }: VirtualLabProps) {
  // Config state
  const [config, setConfig] = useState<LabConfig>({
    batteryCount: 2,
    coilTurns: 20,
    coreType: 'iron',
    switchOn: false
  });

  const [notes, setNotes] = useState('');
  const [showHelp, setShowHelp] = useState(false);
  const [recordFeedback, setRecordFeedback] = useState(false);

  // Sound toggle helper
  const toggleSound = () => {
    const newVal = !soundEnabled;
    setSoundEnabled(newVal);
    if (!newVal) {
      stopMagneticHum();
    } else if (config.switchOn) {
      startMagneticHum(calcMagneticIntensity());
    }
  };

  // 1. Calculate magnetic intensity based on current config physics
  const calcMagneticIntensity = () => {
    if (!config.switchOn) return 0;
    
    // Core multiplier
    let coreMult = 0;
    switch (config.coreType) {
      case 'iron': coreMult = 10; break;     // Strong ferromagnetic
      case 'copper': coreMult = 0.8; break;    // Diamagnetic/Weak
      case 'wood': coreMult = 0.0; break;      // Insulator
      case 'air': coreMult = 0.2; break;       // Vacuum permeability
    }

    // Battery count maps to Current (I)
    const current = config.batteryCount * 1.5; // Each battery adds 1.5V/current factor
    
    // Wire turns maps to N
    // N goes from 10 to 40
    const turnsFactor = config.coilTurns / 10;

    // formula: B = k * I * N * mu
    const intensity = current * turnsFactor * coreMult;
    return intensity;
  };

  const intensity = calcMagneticIntensity();

  // 2. Paperclip attraction count math
  // Max potential clips can be up to 30
  const clipsToAttractCount = useMemo(() => {
    if (intensity === 0) return 0;
    // Max intensity = 4 batteries * 4 turnsFactor * 10 iron = 160
    // We want 160 intensity to equal ~28-30 clips
    const count = Math.min(30, Math.ceil(intensity * 0.18));
    return count;
  }, [intensity]);

  // Pre-generate 30 distinct visual paperclips with unique randomized resting postures
  const defaultClips = useMemo(() => {
    const temp: VisualClip[] = [];
    const colors = [
      '#FF6B6B', '#4DABF7', '#51CF66', '#FCC419', '#FF922B', 
      '#AE3EC9', '#20C997', '#94D82D', '#FFA94D', '#1098AD'
    ];
    for (let i = 0; i < 30; i++) {
      // Disperse at the bottom container (width ~300px, height ~70px)
      // Tray center is roughly (X: 530, Y: 430)
      const rx = 400 + Math.random() * 260;
      const ry = 420 + Math.random() * 45;
      const r_rot = -45 + Math.random() * 90;
      temp.push({
        id: i,
        restX: rx,
        restY: ry,
        restRotate: r_rot,
        color: colors[i % colors.length],
        weight: 1 + (i % 3) * 0.5 // varied physical weights
      });
    }
    return temp;
  }, []);

  // Sync hum soundtrack
  useEffect(() => {
    if (soundEnabled) {
      if (config.switchOn) {
        startMagneticHum(intensity);
      } else {
        stopMagneticHum();
      }
    } else {
      stopMagneticHum();
    }
    return () => {
      stopMagneticHum();
    };
  }, [config.switchOn, config.batteryCount, config.coilTurns, config.coreType, soundEnabled]);

  // Listen for paperclips attraction sound clicks
  useEffect(() => {
    if (soundEnabled && clipsToAttractCount > 0) {
      playClipsAttractSound(clipsToAttractCount);
    }
  }, [clipsToAttractCount, soundEnabled]);

  const handleSwitchToggle = () => {
    if (soundEnabled) {
      playSwitchSound();
    }
    setConfig(prev => ({ ...prev, switchOn: !prev.switchOn }));
  };

  const saveRecord = () => {
    onAddRecord({
      batteryCount: config.batteryCount,
      coilTurns: config.coilTurns,
      coreType: config.coreType,
      magneticPower: Math.round(intensity),
      clipsAttracted: clipsToAttractCount,
      notes: notes.trim() || '自主探究：研究不同因素对电磁铁磁性的影响。'
    });
    setNotes('');
    setRecordFeedback(true);
    if (soundEnabled) {
      playSuccessSound();
    }
    setTimeout(() => setRecordFeedback(false), 2500);
  };

  // Coils winding rendering setup
  const coilPathPoints = useMemo(() => {
    const points: string[] = [];
    const coilsCount = config.coilTurns;
    const startY = 160;
    const endY = 320;
    const heightSpan = endY - startY;
    const step = heightSpan / coilsCount;

    // We build wire windings going back and forth across the core (X center is 540)
    for (let i = 0; i <= coilsCount; i++) {
      const curY = startY + i * step;
      // loop around core: front is a thick glowing line, back is thin or invisible
      // We draw the front helix curve
      if (i < coilsCount) {
        const nextY = startY + (i + 1) * step;
        points.push(`M 515 ${curY} Q 570 ${curY + step/2} 555 ${nextY}`);
      }
    }
    return points;
  }, [config.coilTurns]);

  // Back loop curves of wire turns
  const backLoopPoints = useMemo(() => {
    const points: string[] = [];
    const coilsCount = config.coilTurns;
    const startY = 160;
    const endY = 320;
    const heightSpan = endY - startY;
    const step = heightSpan / coilsCount;

    for (let i = 0; i < coilsCount; i++) {
      const curY = startY + i * step;
      const nextY = startY + (i + 1) * step;
      // Arc going behind (leftward sway)
      points.push(`M 555 ${nextY} Q 500 ${curY + step/2} 515 ${curY}`);
    }
    return points;
  }, [config.coilTurns]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      
      {/* 1. Left Interactive Lab Bay */}
      <div id="virtual-lab-stage" className="lg:col-span-8 bg-slate-900 border-4 border-amber-400 rounded-3xl p-4 shadow-xl relative overflow-hidden flex flex-col items-center">
        
        {/* Stage Header Info Area */}
        <div className="w-full flex justify-between items-center bg-slate-850 px-4 py-2 rounded-2xl mb-2 text-white border border-slate-700">
          <div className="flex items-center gap-2">
            <div className={`w-3 h-3 rounded-full ${config.switchOn ? 'bg-green-400 animate-pulse' : 'bg-red-500'}`} />
            <span className="text-sm font-semibold font-sans tracking-wide">
              {config.switchOn ? '电极回路：通电中 ⚡' : '电极回路：断开 ⚪'}
            </span>
          </div>
          
          <div className="text-yellow-400 text-sm font-bold font-mono">
            磁力值: {Math.round(intensity)} G | 吸附数: {clipsToAttractCount} 个
          </div>

          <div className="flex items-center gap-2">
            <button 
              id="sound-toggle-btn"
              onClick={toggleSound}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-yellow-300 border border-slate-600 transition"
              title={soundEnabled ? '静音' : '开声'}
            >
              {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
            </button>
            <button 
              id="help-toggle-btn"
              onClick={() => setShowHelp(!showHelp)}
              className="p-1.5 rounded-lg bg-indigo-900 hover:bg-indigo-800 text-purple-200 border border-indigo-700 transition"
            >
              <HelpCircle size={16} />
            </button>
          </div>
        </div>

        {/* Animated Help Banner */}
        <AnimatePresence>
          {showHelp && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="w-full bg-indigo-950 border border-indigo-500/50 rounded-2xl p-4 text-xs text-indigo-200 mb-2 overflow-hidden"
            >
              <h4 className="font-bold text-amber-300 mb-1 text-sm">💡 探索物理奥秘：怎样让电磁铁磁性最强？</h4>
              <ul className="list-decimal list-inside space-y-1 text-slate-300">
                <li><strong className="text-white">电池数量</strong>：提供更强电压。电池越多，电流越大，磁力越强！</li>
                <li><strong className="text-white">线圈圈数</strong>：缠绕圈数越多，聚集的微弱磁场叠加在一起，磁力暴增！</li>
                <li><strong className="text-white">铁芯材料</strong>：铁可以完美<span className="text-amber-300 font-bold">导磁</span>，木棒和空气不能导磁，铜微弱。</li>
                <li><strong className="text-white">开关锁扣</strong>：电磁铁属于<strong className="text-yellow-300">临时磁铁</strong>，断电后磁力瞬间消失，这在工业起重机里非常实用！</li>
              </ul>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Interactive Labs Graphic (SVG Canvas) */}
        <div className="w-full bg-slate-950 rounded-2xl border-2 border-slate-800 p-2 relative flex justify-center items-center">
          <svg 
            id="lab-svg-canvas"
            viewBox="0 0 800 480" 
            className="w-full h-auto max-h-[480px]"
            xmlns="http://www.w3.org/2000/svg"
          >
            {/* Background Grid Pattern for cute laboratory look */}
            <defs>
              <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
                <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#ffffff0a" strokeWidth="1" />
              </pattern>
              
              {/* Filter for glow elements */}
              <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="6" result="blur" />
                <feComposite in="SourceGraphic" in2="blur" operator="over" />
              </filter>
            </defs>
            <rect width="800" height="480" fill="url(#grid)" rx="12" />

            {/* --- MAGNETIC FIELD RIPPLES (Concentric ellipses pulsating) --- */}
            {config.switchOn && intensity > 0 && (
              <g className="magnetic-waves">
                {[1, 2, 3].map((layer) => {
                  const sizeMult = 1 + layer * 0.45;
                  const opac = Math.min(0.6, (intensity / 160) * 0.45) / (layer * 0.8);
                  return (
                    <motion.ellipse
                      key={layer}
                      cx="535"
                      cy="250"
                      rx={60 * sizeMult}
                      ry={100 * sizeMult}
                      fill="none"
                      stroke={config.coreType === 'iron' ? '#38bdf8' : '#f43f5e'}
                      strokeWidth={2 + (intensity / 32)}
                      strokeDasharray="6,6"
                      opacity={opac}
                      animate={{
                        rx: [60 * sizeMult, 75 * sizeMult, 60 * sizeMult],
                        ry: [100 * sizeMult, 120 * sizeMult, 100 * sizeMult],
                        opacity: [opac, opac * 1.5, opac]
                      }}
                      transition={{
                        duration: 2.5 - (intensity / 80),
                        repeat: Infinity,
                        ease: "easeInOut"
                      }}
                    />
                  );
                })}

                {/* Pole Glow Effect */}
                <circle 
                  cx="535" 
                  cy="350" 
                  r={25 + (intensity * 0.15)} 
                  fill="#38bdf8" 
                  opacity={Math.min(0.4, (intensity / 160) * 0.4)}
                  filter="url(#glow)"
                />
              </g>
            )}

            {/* --- 1. BATTERY STACK (X: 100, Y: 130 to 300) --- */}
            <g id="svg-battery-stack" className="cursor-pointer">
              {/* Battery Holder base */}
              <rect x="75" y="100" width="130" height="230" fill="#2d3748" rx="8" stroke="#4a5568" strokeWidth="3" />
              <text x="140" y="315" fill="#a0aec0" fontSize="11" textAnchor="middle" fontWeight="bold">电池槽 (V)</text>
              
              {/* Batteries Drawing */}
              {[...Array(config.batteryCount)].map((_, index) => {
                const bY = 112 + index * 48;
                return (
                  <g key={index}>
                    {/* Tiny metal positive cap */}
                    <rect x="189" y={bY + 12} width="8" height="12" fill="#e2e8f0" rx="2" />
                    {/* Battery Body */}
                    <rect x="90" y={bY} width="100" height="36" fill="#f59e0b" rx="4" stroke="#d97706" strokeWidth="2" />
                    {/* Metal negative base */}
                    <rect x="86" y={bY + 4} width="4" height="28" fill="#94a3b8" />
                    {/* Cool stripes */}
                    <rect x="135" y={bY} width="15" height="36" fill="#1e293b" opacity="0.3" />
                    {/* Labels */}
                    <text x="125" y={bY + 23} fill="#ffffff" fontSize="13" fontWeight="bold" fontFamily="sans-serif">+</text>
                    <text x="175" y={bY + 22} fill="#ffffff" fontSize="12" fontWeight="bold" fontFamily="mono">1.5V</text>
                  </g>
                );
              })}

              {/* Empty battery slots indicators */}
              {[...Array(4 - config.batteryCount)].map((_, idx) => {
                const emptyIndex = config.batteryCount + idx;
                const bY = 112 + emptyIndex * 48;
                return (
                  <g key={emptyIndex} opacity="0.15">
                    <rect x="90" y={bY} width="100" height="36" fill="none" stroke="#e2e8f0" strokeDasharray="3,3" strokeWidth="2" rx="4" />
                    <text x="140" y={bY + 22} fill="#e2e8f0" fontSize="10" textAnchor="middle">空槽位</text>
                  </g>
                );
              })}
            </g>


            {/* --- 2. THE KNIFE SWITCH (闸刀开关) (X: 180 to 360, Y: 340 to 410) --- */}
            <g id="svg-knife-switch" onClick={handleSwitchToggle} className="cursor-pointer group">
              {/* Switch Wooden Base */}
              <rect x="230" y="360" width="140" height="40" fill="#78350f" rx="6" stroke="#451a03" strokeWidth="2" />
              
              {/* Two yellow brass contacts */}
              <circle cx="255" cy="380" r="10" fill="#fbbf24" stroke="#d97706" strokeWidth="2" />
              <circle cx="345" cy="380" r="10" fill="#fbbf24" stroke="#d97706" strokeWidth="2" />
              
              {/* Interactive Knife handle */}
              {config.switchOn ? (
                // Switch closed (flat brass bar connecting contacts)
                <path d="M 255 380 L 345 380" stroke="#f59e0b" strokeWidth="12" strokeLinecap="round" />
              ) : (
                // Switch open (tilted up 45 degrees)
                <path d="M 255 380 L 315 320" stroke="#f59e0b" strokeWidth="12" strokeLinecap="round" />
              )}
              
              {/* Plastic insulation Red Knob handle at the tip */}
              {config.switchOn ? (
                <circle cx="345" cy="380" r="14" fill="#ef4444" stroke="#b91c1c" strokeWidth="1.5" />
              ) : (
                <circle cx="315" cy="320" r="14" fill="#ef4444" stroke="#b91c1c" strokeWidth="1.5" />
              )}

              <text x="300" y="395" fill="#fcd34d" fontSize="9" textAnchor="middle" fontWeight="bold">点击合上闸刀</text>
            </g>


            {/* --- 3. EXPLICIT CONNECTIONS & WIRES DRAWING (Glows when active) --- */}
            {/* Wires are lines connecting stack -> switch -> coils -> stack */}
            {/* Path A (Stack bottom Negative to Core coil start top) */}
            <path 
              d="M 80 220 L 40 220 L 40 50 L 515 50 L 515 160" 
              fill="none" 
              stroke={config.switchOn ? '#fbbf24' : '#4a5568'} 
              strokeWidth="5" 
              strokeLinecap="round" 
            />
            {/* Path B (Stack bottom Positive to Switch contact A) */}
            <path 
              d="M 200 220 L 255 220 L 255 370" 
              fill="none" 
              stroke={config.switchOn ? '#fbbf24' : '#4a5568'} 
              strokeWidth="5" 
              strokeLinecap="round" 
            />
            {/* Path C (Switch contact B to Core coil end bottom) */}
            <path 
              d="M 345 380 L 390 380 L 390 320 L 555 320" 
              fill="none" 
              stroke={config.switchOn ? '#fbbf24' : '#4a5568'} 
              strokeWidth="5" 
              strokeLinecap="round" 
            />

            {/* CURRENT FLOW ELECTRIC PULSES (Only travels when switch is active) */}
            {config.switchOn && (
              <>
                <path 
                  d="M 80 220 L 40 220 L 40 50 L 515 50 L 515 160" 
                  fill="none" 
                  stroke="#ffffff" 
                  strokeWidth="5" 
                  strokeDasharray="12,18" 
                  className="animate-[dash_1.5s_linear_infinite]"
                  style={{ animationDirection: 'reverse' }}
                />
                <path 
                  d="M 200 220 L 255 220 L 255 370" 
                  fill="none" 
                  stroke="#ffffff" 
                  strokeWidth="5" 
                  strokeDasharray="12,18" 
                  className="animate-[dash_1s_linear_infinite]"
                />
                <path 
                  d="M 345 380 L 390 380 L 390 320 L 555 320" 
                  fill="none" 
                  stroke="#ffffff" 
                  strokeWidth="5" 
                  strokeDasharray="12,18" 
                  className="animate-[dash_1s_linear_infinite]"
                />
              </>
            )}


            {/* --- 4. BACK WRAPPINGS OF COIL (Y: 160 to 320) --- */}
            {/* Draw these backloops behind the iron core so the layers look physically correct! */}
            <g id="svg-back-loops">
              {backLoopPoints.map((p, idx) => (
                <path 
                  key={idx} 
                  d={p} 
                  fill="none" 
                  stroke={config.switchOn ? '#e08614' : '#334155'} 
                  strokeWidth="4" 
                  strokeLinecap="round"
                />
              ))}
            </g>


            {/* --- 5. THE CORE BAR (铁芯) (X: 515 to 555, Y: 130 to 350) --- */}
            <g id="svg-core-bar">
              {/* Render based on CoreType selection */}
              {config.coreType === 'iron' && (
                // Dark structural steel color
                <rect x="515" y="120" width="40" height="230" fill="url(#ironGrad)" rx="6" stroke="#475569" strokeWidth="2" />
              )}
              {config.coreType === 'copper' && (
                // Pale metallic brownish orange color
                <rect x="515" y="120" width="40" height="230" fill="url(#copperGrad)" rx="6" stroke="#b45309" strokeWidth="2" />
              )}
              {config.coreType === 'wood' && (
                // Brown wood grain pattern/color
                <rect x="515" y="120" width="40" height="230" fill="url(#woodGrad)" rx="6" stroke="#78350f" strokeWidth="2" />
              )}
              {config.coreType === 'air' && (
                // Invisible, represented by dotted glass line holding the shape
                <rect x="515" y="120" width="40" height="230" fill="none" stroke="#cbd5e1" strokeWidth="2" strokeDasharray="4,4" opacity="0.5" />
              )}

              {/* Core gradients definition */}
              <defs>
                <linearGradient id="ironGrad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#455a64" />
                  <stop offset="50%" stopColor="#cfd8dc" />
                  <stop offset="100%" stopColor="#37474f" />
                </linearGradient>
                <linearGradient id="copperGrad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#78350f" />
                  <stop offset="50%" stopColor="#f59e0b" />
                  <stop offset="100%" stopColor="#b45309" />
                </linearGradient>
                <linearGradient id="woodGrad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#633116" />
                  <stop offset="50%" stopColor="#a16207" />
                  <stop offset="100%" stopColor="#542c14" />
                </linearGradient>
              </defs>

              {/* Core material label text */}
              <rect x="500" y="93" width="70" height="20" fill="#334155" rx="4" />
              <text x="535" y="106" fill="#f8fafc" fontSize="10" textAnchor="middle" fontWeight="bold">
                {config.coreType === 'iron' && '铁芯'}
                {config.coreType === 'copper' && '铜棒'}
                {config.coreType === 'wood' && '木棒'}
                {config.coreType === 'air' && '无 (空气)'}
              </text>
            </g>


            {/* --- 6. FRONT WRAPPINGS OF COIL (Layered above core) --- */}
            <g id="svg-front-loops">
              {coilPathPoints.map((p, idx) => (
                <g key={idx}>
                  {/* Glowing layer when current is turned on */}
                  {config.switchOn && (
                    <path 
                      d={p} 
                      fill="none" 
                      stroke="#fcd34d" 
                      strokeWidth="9" 
                      strokeLinecap="round"
                      opacity="0.65"
                      filter="url(#glow)"
                    />
                  )}
                  {/* Wire line itself */}
                  <path 
                    d={p} 
                    fill="none" 
                    stroke={config.switchOn ? '#fbbf24' : '#64748b'} 
                    strokeWidth="6" 
                    strokeLinecap="round"
                  />
                </g>
              ))}
            </g>


            {/* --- 7. HARDWARE BOX / RECEPTACLE FOR CLIPS (Bottom region) --- */}
            {/* Transparent tray that captures loose paperclips */}
            <rect x="380" y="410" width="300" height="60" fill="#1e293b" opacity="0.5" rx="10" stroke="#475569" strokeWidth="2" />
            <text x="530" y="460" fill="#64748b" fontSize="11" textAnchor="middle" fontWeight="bold">别针置物盘</text>


            {/* --- 8. FLOATING PAPERCLIPS (Interactive animation with Motion!) --- */}
            {/* The first N paperclips (based on clipsToAttractCount) fly to electromagnet pole tip (535, 350) */}
            {defaultClips.map((clip, i) => {
              const matchesActive = i < clipsToAttractCount;
              
              // Find precise electromagnet pole point: (535, 350).
              // Let's scatter attracted clips in a cluster near the tip
              const fanAngle = (-60 + (i * 24)) * (Math.PI / 180);
              const radiusRange = 15 + (i % 3) * 8;
              const targetX = 535 + Math.sin(fanAngle) * radiusRange;
              const targetY = 350 + Math.cos(fanAngle) * radiusRange + Math.max(0, 3 - radiusRange);
              const targetRotate = (fanAngle * (180 / Math.PI)) + 90;

              return (
                <motion.g
                  key={clip.id}
                  animate={{
                    x: matchesActive ? targetX : clip.restX,
                    y: matchesActive ? targetY : clip.restY,
                    rotate: matchesActive ? targetRotate : clip.restRotate,
                  }}
                  transition={{
                    type: "spring",
                    stiffness: matchesActive ? 140 : 80,
                    damping: matchesActive ? 12 : 15,
                    mass: 0.8
                  }}
                  className="origin-center"
                >
                  {/* Draw paperclip using real coordinate loop lines */}
                  <g className="cursor-pointer" stroke={clip.color} strokeWidth="2.5" fill="none" strokeLinecap="round">
                    <rect x="-10" y="-4" width="20" height="8" rx="4" />
                    <path d="M -7 -1 L 5 -1 A 2 2 0 0 1 7 1 L -4 1 A 1 1 0 0 0 -5 2 L 3 2" />
                  </g>
                </motion.g>
              );
            })}
          </svg>

          {/* Simple floating instruction overlay */}
          <div className="absolute top-4 left-4 bg-slate-900/90 py-1.5 px-3 rounded-full text-[10px] text-amber-200 border border-slate-700 pointer-events-none">
            💡 电磁铁极性：上端是 <span className="font-bold text-red-400">N</span> 极，底部是 <span className="font-bold text-blue-400">S</span> 极!
          </div>

          <div className="absolute bottom-4 left-4 bg-slate-900/95 p-2 rounded-xl text-slate-300 text-[10px] border border-slate-700/80">
            🔍 实验公式：<br />
            <span className="font-mono text-yellow-400">磁场强度 (B) 💻 电流强度 (I) × 线圈圈数 (N)</span>
          </div>
        </div>

        {/* --- Cartoon Electron flow keyframes injected dynamically --- */}
        <style dangerouslySetInnerHTML={{__html: `
          @keyframes dash {
            to {
              stroke-dashoffset: -30;
            }
          }
        `}} />

      </div>

      {/* 2. Right Laboratory Control Deck (Inputs & Save Logs) */}
      <div className="lg:col-span-4 flex flex-col gap-5">
        
        {/* Lab Configuration Controls Card */}
        <div id="control-board-card" className="bg-white border-4 border-indigo-200 rounded-3xl p-5 shadow-lg flex flex-col gap-4">
          <div className="flex items-center gap-2 border-b-2 border-slate-100 pb-3">
            <Settings className="text-indigo-600" size={24} />
            <h2 className="text-lg font-bold text-slate-800 font-sans">⚡ 实验台控制器</h2>
          </div>

          {/* Core Selection Button Badges */}
          <div>
            <label className="text-xs font-bold text-slate-500 block mb-2">⭐ 1. 选择铁芯材料 (导磁体)</label>
            <div className="grid grid-cols-4 gap-1.5">
              {(['iron', 'copper', 'wood', 'air'] as const).map((m) => {
                const isSelected = config.coreType === m;
                let label = '';
                let colorClass = '';
                switch(m) {
                  case 'iron': label = '铁芯'; colorClass = 'border-slate-400 text-slate-700 bg-slate-100 hover:bg-slate-200'; break;
                  case 'copper': label = '铜棒'; colorClass = 'border-amber-400 text-amber-800 bg-amber-50 hover:bg-amber-100'; break;
                  case 'wood': label = '木棒'; colorClass = 'border-orange-500 text-orange-800 bg-orange-50 hover:bg-orange-100'; break;
                  case 'air': label = '空气'; colorClass = 'border-slate-300 text-slate-600 bg-teal-50/50 hover:bg-teal-50'; break;
                }
                return (
                  <button
                    key={m}
                    id={`core-btn-${m}`}
                    onClick={() => setConfig(prev => ({ ...prev, coreType: m }))}
                    className={`text-xs py-2 px-1 rounded-xl font-bold border-2 transition transition-all ${
                      isSelected ? 'ring-4 ring-indigo-500/30 border-indigo-600 bg-indigo-600 text-white scale-105' : colorClass
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Battery Count Slider */}
          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="text-xs font-bold text-slate-500">🔋 2. 电池串联数量 (改变电流)</label>
              <span className="text-sm font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-lg">{config.batteryCount} 节 ({(config.batteryCount * 1.5).toFixed(1)}V)</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-slate-400 text-xs font-mono">1</span>
              <input 
                id="battery-slider"
                type="range" 
                min="1" 
                max="4" 
                step="1"
                value={config.batteryCount}
                onChange={(e) => setConfig(prev => ({ ...prev, batteryCount: parseInt(e.target.value) }))}
                className="w-full accent-indigo-600 bg-slate-100 h-2 rounded-lg appearance-none cursor-pointer"
              />
              <span className="text-slate-400 text-xs font-mono">4</span>
            </div>
            <p className="text-[10px] text-slate-400 mt-1">串联电池越多，通过线圈的电流越大，电磁铁磁力越强。</p>
          </div>

          {/* Coil Turns Slider */}
          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="text-xs font-bold text-slate-500">🧵 3. 线圈缠饶圈数 (磁场叠加)</label>
              <span className="text-sm font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-lg">{config.coilTurns} 圈</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-slate-400 text-xs font-mono">10</span>
              <input 
                id="coils-slider"
                type="range" 
                min="10" 
                max="40" 
                step="10"
                value={config.coilTurns}
                onChange={(e) => setConfig(prev => ({ ...prev, coilTurns: parseInt(e.target.value) }))}
                className="w-full accent-indigo-600 bg-slate-100 h-2 rounded-lg appearance-none cursor-pointer"
              />
              <span className="text-slate-400 text-xs font-mono">40</span>
            </div>
            <p className="text-[10px] text-slate-400 mt-1">线圈缠绕越密集，每一圈产生的磁场叠加起来强度就越高。</p>
          </div>

          {/* Core Master Action Switch */}
          <div className="border-t-2 border-slate-100 pt-3 flex flex-col gap-3">
            <button
              id="switch-master-btn"
              onClick={handleSwitchToggle}
              className={`w-full py-4 rounded-2xl font-bold text-base flex justify-center items-center gap-2 transition hover:-translate-y-0.5 active:translate-y-0 shadow ${
                config.switchOn 
                  ? 'bg-red-500 hover:bg-red-650 text-white ring-4 ring-red-200' 
                  : 'bg-green-500 hover:bg-green-600 text-white ring-4 ring-green-100'
              }`}
            >
              <Zap size={20} className={config.switchOn ? 'animate-bounce' : ''} />
              {config.switchOn ? '🔌 断开回路 (切断磁力)' : '⚡ 合上开关 (开启磁力)'}
            </button>
          </div>
        </div>

        {/* Experiment Recording Book Entry */}
        <div id="add-record-card" className="bg-white border-4 border-amber-200 rounded-3xl p-5 shadow-lg flex flex-col gap-3">
          <div className="flex items-center gap-2 border-b-2 border-slate-100 pb-2">
            <BookmarkPlus className="text-amber-500" size={22} />
            <h2 className="text-base font-bold text-slate-800">📝 撰写实验报告</h2>
          </div>
          
          <div className="bg-amber-50/50 p-2.5 rounded-2xl border border-amber-100 text-xs text-amber-900 leading-relaxed font-sans">
            <p className="font-bold mb-1">当前的实验配置：</p>
            🔋 {config.batteryCount}节电池 | 🧵 {config.coilTurns}圈线圈 | 🪵 {
              config.coreType === 'iron' ? '强导磁铁芯' :
              config.coreType === 'copper' ? '弱导磁铜芯' :
              config.coreType === 'wood' ? '不导磁木芯' : '空气芯'
            }
            <br />
            结果：<span className="text-rose-600 font-extrabold">{config.switchOn ? `成功吸附了 ${clipsToAttractCount} 个小别针！` : '断电状态下，无法吸起任何物品。'}</span>
          </div>

          <div>
            <label className="text-[11px] font-bold text-slate-500 block mb-1">添加我的观察与发现 (选填)：</label>
            <textarea
              id="record-notes-input"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="例如：我发现铁外壳最吸别针，如果是木头的话，就算开满开关也吸不起来呢！"
              rows={2}
              className="w-full border-2 border-slate-200 rounded-xl p-2 text-xs focus:ring-2 focus:ring-amber-400 focus:border-amber-400 focus:outline-none transition resize-none text-slate-700"
            />
          </div>

          <button
            id="save-record-btn"
            onClick={saveRecord}
            className="w-full py-2.5 px-4 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-xl text-xs flex justify-center items-center gap-2 transition hover:shadow-md"
          >
            <Save size={14} />
            点我存入「实验记录本」
          </button>

          {recordFeedback && (
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="text-center text-[11px] font-bold text-green-600 bg-green-50 border border-green-200 p-1.5 rounded-lg"
            >
              🎉 已存入底部的实验记录本中！去瞧瞧看吧。
            </motion.div>
          )}
        </div>

      </div>

    </div>
  );
}
