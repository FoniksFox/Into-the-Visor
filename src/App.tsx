import { useState } from 'react';
import { Scene } from './components/Scene';
import { MachineOverlay } from './components/MachineOverlay';
import { type MachineData } from './data/machines';
import { Activity } from 'lucide-react';

function App() {
  const [selectedMachine, setSelectedMachine] = useState<MachineData | null>(null);

  return (
    <div className="w-screen h-screen bg-sky-50 text-slate-900 overflow-hidden relative">
      {/* Header / HUD */}
      <div className="absolute top-0 left-0 p-6 z-10 pointer-events-none">
        <div className="flex items-center gap-3 mb-2">
          <Activity className="w-8 h-8 text-sky-600" />
          <h1 className="text-2xl font-bold tracking-widest uppercase font-mono text-slate-800">
            Into the Visor
          </h1>
        </div>
        <div className="text-sky-600/70 text-sm font-mono">
          SECTOR 7G // MONITORING STATION
        </div>
      </div>

      {/* 3D Scene */}
      <div className={`absolute inset-0 z-0 transition-transform duration-500 ease-out ${selectedMachine ? '-translate-x-32' : ''}`}>
        <Scene 
          onSelectMachine={setSelectedMachine} 
          selectedMachineId={selectedMachine?.id ?? null} 
        />
      </div>

      {/* Overlay UI */}
      <MachineOverlay 
        selectedMachine={selectedMachine} 
        onClose={() => setSelectedMachine(null)} 
      />
      
      {/* Instructions */}
      <div className="absolute bottom-6 left-6 text-sky-400 text-xs font-mono pointer-events-none">
        [LMB] SELECT UNIT • [SCROLL] ZOOM • [RMB] PAN
      </div>
    </div>
  );
}

export default App;
