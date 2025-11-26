import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Activity, Thermometer, Clock, AlertTriangle, CheckCircle, Server, Database, Zap, Fan, Factory, Package, ArrowRight, Wrench, RefreshCw, Power, ShieldAlert } from 'lucide-react';
import { type MachineData } from '../data/machines';
import clsx from 'clsx';

interface MachineOverlayProps {
  selectedMachine: MachineData | null;
  onClose: () => void;
}

const StatusIcon = ({ status }: { status: MachineData['status'] }) => {
  switch (status) {
    case 'operational': return <CheckCircle className="w-5 h-5 text-emerald-500" />;
    case 'warning': return <AlertTriangle className="w-5 h-5 text-amber-500" />;
    case 'critical': return <AlertTriangle className="w-5 h-5 text-red-500 animate-pulse" />;
    case 'offline': return <X className="w-5 h-5 text-slate-400" />;
  }
};

const TypeIcon = ({ type }: { type: MachineData['type'] }) => {
  switch (type) {
    case 'server': return <Server className="w-6 h-6 text-sky-500" />;
    case 'database': return <Database className="w-6 h-6 text-indigo-500" />;
    case 'generator': return <Zap className="w-6 h-6 text-amber-500" />;
    case 'cooling-unit': return <Fan className="w-6 h-6 text-cyan-500" />;
    case 'assembler': return <Factory className="w-6 h-6 text-orange-500" />;
    case 'conveyor': return <ArrowRight className="w-6 h-6 text-slate-500" />;
    case 'storage': return <Package className="w-6 h-6 text-emerald-500" />;
  }
};

const ActionButton = ({ icon: Icon, label, onClick, variant = 'default' }: { icon: any, label: string, onClick: () => void, variant?: 'default' | 'danger' }) => {
  const [isLoading, setIsLoading] = useState(false);

  const handleClick = async () => {
    setIsLoading(true);
    await new Promise(resolve => setTimeout(resolve, 1500));
    setIsLoading(false);
    onClick();
  };

  return (
    <button
      onClick={handleClick}
      disabled={isLoading}
      className={clsx(
        "flex items-center gap-3 w-full p-3 rounded-lg border transition-all duration-200 text-sm font-medium",
        variant === 'default' 
          ? "bg-white border-slate-200 hover:bg-slate-50 text-slate-700 hover:border-slate-300" 
          : "bg-red-50 border-red-100 hover:bg-red-100 text-red-700 hover:border-red-200",
        isLoading && "opacity-70 cursor-wait"
      )}
    >
      {isLoading ? (
        <RefreshCw className="w-4 h-4 animate-spin" />
      ) : (
        <Icon className="w-4 h-4" />
      )}
      {isLoading ? 'Processing...' : label}
    </button>
  );
};

export const MachineOverlay: React.FC<MachineOverlayProps> = ({ selectedMachine, onClose }) => {
  return (
    <AnimatePresence>
      {selectedMachine && (
        <motion.div
          initial={{ x: '100%', opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: '100%', opacity: 0 }}
          transition={{ type: 'spring', damping: 25, stiffness: 200 }}
          className="fixed right-0 top-0 h-full w-96 bg-white/95 backdrop-blur-xl border-l border-blue-100 p-6 shadow-2xl z-50 text-slate-800 overflow-y-auto"
        >
          <div className="flex justify-between items-start mb-8">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-sky-50 rounded-lg border border-blue-100">
                <TypeIcon type={selectedMachine.type} />
              </div>
              <div>
                <h2 className="text-xl font-bold font-mono text-slate-900">{selectedMachine.name}</h2>
                <div className="flex items-center gap-2 text-sm text-slate-500">
                  <span className="uppercase tracking-wider text-xs">{selectedMachine.id}</span>
                  <span>•</span>
                  <span className="capitalize">{selectedMachine.type.replace('-', ' ')}</span>
                </div>
              </div>
            </div>
            <button 
              onClick={onClose}
              className="p-1 hover:bg-slate-100 rounded transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="space-y-6 pb-6">
            {/* Status Card */}
            <div className={clsx(
              "p-4 rounded-lg border",
              selectedMachine.status === 'operational' && "bg-emerald-50 border-emerald-100 text-emerald-900",
              selectedMachine.status === 'warning' && "bg-amber-50 border-amber-100 text-amber-900",
              selectedMachine.status === 'critical' && "bg-red-50 border-red-100 text-red-900",
              selectedMachine.status === 'offline' && "bg-slate-50 border-slate-200 text-slate-900",
            )}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium uppercase tracking-wider opacity-80">System Status</span>
                <StatusIcon status={selectedMachine.status} />
              </div>
              <div className="text-lg font-bold capitalize">
                {selectedMachine.status}
              </div>
              {selectedMachine.lastIncident && (
                <div className="mt-2 text-sm opacity-80 border-t border-black/5 pt-2">
                  Last Incident: {selectedMachine.lastIncident}
                </div>
              )}
            </div>

            {/* Metrics Grid */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-sky-50/50 p-4 rounded-lg border border-blue-100">
                <div className="flex items-center gap-2 text-slate-500 mb-2">
                  <Thermometer className="w-4 h-4" />
                  <span className="text-xs uppercase tracking-wider">Temp</span>
                </div>
                <div className="text-2xl font-mono text-slate-900">
                  {selectedMachine.temperature}°C
                </div>
                <div className="w-full h-1 bg-slate-200 mt-2 rounded-full overflow-hidden">
                  <div 
                    className={clsx("h-full transition-all duration-500", 
                      selectedMachine.temperature > 80 ? "bg-red-500" : "bg-sky-500"
                    )}
                    style={{ width: `${Math.min(selectedMachine.temperature, 100)}%` }}
                  />
                </div>
              </div>

              <div className="bg-sky-50/50 p-4 rounded-lg border border-blue-100">
                <div className="flex items-center gap-2 text-slate-500 mb-2">
                  <Activity className="w-4 h-4" />
                  <span className="text-xs uppercase tracking-wider">Load</span>
                </div>
                <div className="text-2xl font-mono text-slate-900">
                  {selectedMachine.load}%
                </div>
                <div className="w-full h-1 bg-slate-200 mt-2 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-indigo-500 transition-all duration-500"
                    style={{ width: `${selectedMachine.load}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="bg-sky-50/50 p-4 rounded-lg border border-blue-100">
              <div className="flex items-center gap-2 text-slate-500 mb-2">
                <Clock className="w-4 h-4" />
                <span className="text-xs uppercase tracking-wider">Uptime</span>
              </div>
              <div className="text-2xl font-mono text-slate-900">
                {Math.floor(selectedMachine.uptime / 24)}d {selectedMachine.uptime % 24}h
              </div>
            </div>

            {/* Actions Section */}
            <div>
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Quick Actions</h3>
              <div className="space-y-2">
                <ActionButton 
                  icon={Wrench} 
                  label="Dispatch Technician" 
                  onClick={() => console.log('Technician dispatched')} 
                />
                <ActionButton 
                  icon={RefreshCw} 
                  label="Restart System" 
                  onClick={() => console.log('System restarting')} 
                />
                <ActionButton 
                  icon={ShieldAlert} 
                  label="Run Diagnostics" 
                  onClick={() => console.log('Diagnostics running')} 
                />
                <div className="pt-2">
                  <ActionButton 
                    icon={Power} 
                    label="Emergency Shutdown" 
                    variant="danger"
                    onClick={() => console.log('Emergency shutdown initiated')} 
                  />
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
