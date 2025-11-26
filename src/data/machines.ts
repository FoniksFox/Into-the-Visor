export type MachineStatus = 'operational' | 'warning' | 'critical' | 'offline';

export interface MachineData {
  id: string;
  type: 'server' | 'generator' | 'cooling-unit' | 'database' | 'assembler' | 'conveyor' | 'storage';
  position: [number, number, number];
  status: MachineStatus;
  temperature: number; // Celsius
  load: number; // Percentage
  uptime: number; // Hours
  lastIncident?: string;
  name: string;
}

export const MACHINES: MachineData[] = [
  // Production Line A
  { id: 'cv-1', name: 'Feed Conveyor A', type: 'conveyor', position: [-3, -0.5, 0], status: 'operational', temperature: 35, load: 80, uptime: 2400 },
  { id: 'asm-1', name: 'Assembler Unit Alpha', type: 'assembler', position: [-2, 0, 0], status: 'operational', temperature: 65, load: 92, uptime: 2400 },
  { id: 'cv-2', name: 'Transfer Conveyor', type: 'conveyor', position: [-1, -0.5, 0], status: 'operational', temperature: 34, load: 80, uptime: 2400 },
  { id: 'asm-2', name: 'Assembler Unit Beta', type: 'assembler', position: [0, 0, 0], status: 'warning', temperature: 78, load: 95, uptime: 2350, lastIncident: 'Jam Detected' },
  { id: 'cv-3', name: 'Output Conveyor', type: 'conveyor', position: [1, -0.5, 0], status: 'operational', temperature: 32, load: 80, uptime: 2400 },
  
  // Storage / Output
  { id: 'st-1', name: 'Buffer Storage', type: 'storage', position: [2, 0, 0], status: 'operational', temperature: 25, load: 45, uptime: 5000 },

  // Power & Cooling (Back Row)
  { id: 'gen-1', name: 'Main Reactor', type: 'generator', position: [-2, 0, -2], status: 'critical', temperature: 135, load: 98, uptime: 7200, lastIncident: 'Core Instability Detected' },
  { id: 'cool-1', name: 'Cryo Exchange', type: 'cooling-unit', position: [0, 0, -2], status: 'warning', temperature: -2, load: 85, uptime: 7200, lastIncident: 'Efficiency Drop' },
  { id: 'gen-2', name: 'Backup Generator', type: 'generator', position: [2, 0, -2], status: 'offline', temperature: 20, load: 0, uptime: 0 },

  // Control Center (Front Row)
  { id: 'srv-1', name: 'Logic Core', type: 'server', position: [-1, 0, 2], status: 'operational', temperature: 42, load: 30, uptime: 1500 },
  { id: 'db-1', name: 'Production DB', type: 'database', position: [1, 0, 2], status: 'operational', temperature: 45, load: 40, uptime: 1500 },
];
