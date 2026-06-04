export interface LabConfig {
  batteryCount: number; // 1 to 4 batteries (current multiplier)
  coilTurns: number;    // 10, 20, 30, 40 turns (coil magnetic factor)
  coreType: 'iron' | 'copper' | 'wood' | 'air'; // Material permeability multiplier
  switchOn: boolean;
}

export interface ExperimentRecord {
  id: string;
  timestamp: string;
  batteryCount: number;
  coilTurns: number;
  coreType: 'iron' | 'copper' | 'wood' | 'air';
  magneticPower: number;
  clipsAttracted: number;
  notes: string;
}

export interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  unlocked: boolean;
}
