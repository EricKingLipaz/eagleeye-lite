import React, { useState, useEffect } from 'react';
import { LogEntry } from '../types';

interface DashboardProps {
  onScanClick: () => void;
  onOBClick: () => void;
  onExploreAll: () => void;
  logs: LogEntry[];
  pulseTime: number;
  storageHealth: { usedMB: number; quotaMB: number; percentUsed: number };
  activeGuard: string;
  activeGate: string;
}

const Dashboard: React.FC<DashboardProps> = ({ onScanClick, onOBClick, onExploreAll, logs, pulseTime, storageHealth, activeGuard, activeGate }) => {
  // Local timer removed

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // Helper to format timestamp
  const formatTimestamp = (iso: string) => {
    try {
      const date = new Date(iso);
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch (e) {
      return iso;
    }
  };

  const entriesCount = logs.filter(l => l.status === 'Entry').length;
  const exitsCount = logs.filter(l => l.status === 'Exit').length;

  return (
    <div className="flex-1 flex flex-col overflow-y-auto pb-10 no-scrollbar">
      {/* App Header */}
      <div className="flex items-center p-5 justify-between z-10 sticky top-0 bg-background-dark/80 backdrop-blur-xl border-b border-white/5">
        <div className="flex items-center gap-3">
          <div className="bg-primary shadow-lg shadow-primary/20 text-white p-2.5 rounded-xl flex items-center justify-center">
            <span className="material-symbols-outlined text-2xl material-symbols-filled">shield_person</span>
          </div>
          <div className="flex flex-col">
            <h2 className="text-xl font-black leading-none tracking-tight">EagleEye <span className="text-primary">Lite</span></h2>
            <div className="flex items-center gap-1.5 mt-1">
              <div className="size-2 rounded-full bg-vibrant-teal animate-pulse"></div>
              <span className="text-[9px] font-black uppercase tracking-[0.15em] text-vibrant-teal/80">{activeGuard} • {activeGate}</span>
            </div>
          </div>
        </div>
        {/* Storage Health Indicator */}
        <div className="flex items-center gap-2">
          <div className="flex flex-col items-end">
            <span className="text-[9px] font-black uppercase tracking-widest text-gray-500">Storage</span>
            <div className="flex items-center gap-1">
              <div className="w-12 h-1.5 bg-white/10 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all ${storageHealth.percentUsed > 80 ? 'bg-red-500' :
                    storageHealth.percentUsed > 50 ? 'bg-safety-orange' : 'bg-vibrant-teal'
                    }`}
                  style={{ width: `${Math.min(storageHealth.percentUsed, 100)}%` }}
                ></div>
              </div>
              <span className="text-[9px] font-mono font-bold text-gray-400">{storageHealth.usedMB.toFixed(1)}MB</span>
            </div>
          </div>
        </div>
      </div>

      {/* Statistics Section */}
      <div className="px-5 py-4">
        <div className="flex gap-4 overflow-x-auto no-scrollbar pb-1">
          <div className="flex min-w-[140px] flex-col gap-3 rounded-2xl p-4 bg-gradient-to-br from-[#1a2634] to-[#101922] border border-primary/20 shadow-xl">
            <div className="flex items-center gap-2 text-primary">
              <span className="material-symbols-outlined text-sm">directions_car</span>
              <p className="text-[10px] font-black uppercase tracking-widest opacity-70">Total Logs</p>
            </div>
            <p className="text-4xl font-black tracking-tighter">{logs.length.toString().padStart(2, '0')}</p>
          </div>
          <div className="flex min-w-[140px] flex-col gap-3 rounded-2xl p-4 bg-gradient-to-br from-[#1a2634] to-[#101922] border border-vibrant-teal/20 shadow-xl">
            <div className="flex items-center gap-2 text-vibrant-teal">
              <span className="material-symbols-outlined text-sm">login</span>
              <p className="text-[10px] font-black uppercase tracking-widest opacity-70">Entries</p>
            </div>
            <p className="text-4xl font-black tracking-tighter">{entriesCount.toString().padStart(2, '0')}</p>
          </div>
          <div className="flex min-w-[140px] flex-col gap-3 rounded-2xl p-4 bg-gradient-to-br from-[#1a2634] to-[#101922] border border-safety-orange/20 shadow-xl">
            <div className="flex items-center gap-2 text-safety-orange">
              <span className="material-symbols-outlined text-sm">logout</span>
              <p className="text-[10px] font-black uppercase tracking-widest opacity-70">Exits</p>
            </div>
            <p className="text-4xl font-black tracking-tighter">{exitsCount.toString().padStart(2, '0')}</p>
          </div>
        </div>
      </div>

      {/* Guard Pulse Card (Placeholder for now) */}
      <div className="px-5 py-2">
        <div className="flex flex-col gap-4 rounded-2xl bg-primary/5 border border-primary/10 p-5 relative overflow-hidden group">
          <div className="absolute -right-4 -top-4 opacity-5 group-hover:opacity-10 transition-opacity">
            <span className="material-symbols-outlined text-8xl text-primary">verified_user</span>
          </div>

          <div className="flex justify-between items-center relative z-10">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-primary material-symbols-filled">timer</span>
              <p className="text-sm font-black uppercase tracking-wider">Guard Pulse</p>
            </div>
            <div className="bg-primary/20 text-primary px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-widest">
              Active
            </div>
          </div>

          <div className="relative h-2.5 w-full bg-white/5 rounded-full overflow-hidden mt-1">
            <div className="h-full bg-primary shadow-[0_0_10px_#0d7ff2] rounded-full transition-all duration-1000 ease-in-out" style={{ width: '75%' }}></div>
          </div>

          <div className="flex justify-between items-end relative z-10">
            <div>
              <p className="text-[#90adcb] text-[9px] font-black uppercase tracking-[0.2em] opacity-60">Next Check-in</p>
              <p className="text-3xl font-black tracking-tighter font-mono">{formatTime(pulseTime)}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="px-5 py-4 grid grid-cols-2 gap-4">
        {/* Vehicle Scanner */}
        <button
          onClick={onScanClick}
          className="relative group flex flex-col items-center justify-center rounded-[2rem] h-40 bg-[#1a2634] text-white gap-3 border border-primary/30 shadow-2xl active:scale-[0.98] transition-all overflow-hidden"
        >
          <div className="absolute inset-0 bg-primary/5 group-hover:bg-primary/10 transition-colors"></div>
          <div className="size-14 rounded-2xl bg-primary text-white shadow-[0_10px_30px_rgba(13,127,242,0.4)] flex items-center justify-center relative z-10">
            <span className="material-symbols-outlined text-3xl material-symbols-filled">photo_camera</span>
          </div>
          <div className="text-center z-10">
            <span className="text-lg font-black uppercase tracking-tighter block leading-none">Vehicles</span>
            <span className="text-[10px] font-medium text-primary mt-1 uppercase tracking-widest">
              Scan
            </span>
          </div>
        </button>

        {/* OB Entry */}
        <button
          onClick={onOBClick}
          className="relative group flex flex-col items-center justify-center rounded-[2rem] h-40 bg-[#1a2634] text-white gap-3 border border-red-500/30 shadow-2xl active:scale-[0.98] transition-all overflow-hidden"
        >
          <div className="absolute inset-0 bg-red-500/5 group-hover:bg-red-500/10 transition-colors"></div>
          <div className="size-14 rounded-2xl bg-red-500 text-white shadow-[0_10px_30px_rgba(239,68,68,0.4)] flex items-center justify-center relative z-10">
            <span className="material-symbols-outlined text-3xl material-symbols-filled">emergency_recording</span>
          </div>
          <div className="text-center z-10">
            <span className="text-lg font-black uppercase tracking-tighter block leading-none">Incident</span>
            <span className="text-[10px] font-medium text-red-500 mt-1 uppercase tracking-widest">Log OB</span>
          </div>
        </button>
      </div>

      {/* Recent Entries Header */}
      <div className="flex items-center justify-between px-6 pt-6 pb-3">
        <h3 className="text-lg font-black tracking-tight uppercase">Activity Feed</h3>
        <button onClick={onExploreAll} className="text-primary text-[10px] font-black uppercase tracking-widest border-b border-primary/20 pb-0.5">Explore All</button>
      </div>

      {/* Recent Entries List */}
      <div className="px-5 space-y-3.5">
        {logs.slice(0, 5).map((log) => (
          <div key={log.id} className="flex items-center gap-4 p-3.5 rounded-2xl bg-[#1a2634]/40 border border-white/5 backdrop-blur-sm transition-all hover:bg-[#1a2634]/60 active:scale-[0.99] group">
            <div className="size-16 rounded-xl overflow-hidden bg-background-dark shrink-0 border border-white/10 relative">
              {log.imageUrl ? (
                <img alt="Vehicle" className="w-full h-full object-cover transition-transform group-hover:scale-110" src={log.imageUrl} />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-white/5">
                  <span className="material-symbols-outlined text-white/20">no_photography</span>
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent"></div>
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex justify-between items-start">
                <p className="text-xl font-mono font-black tracking-widest uppercase text-white truncate">{log.plateNumber}</p>
                <span className={`text-[8px] font-black px-2 py-0.5 rounded-full border uppercase tracking-widest ${log.status === 'Entry' ? 'bg-vibrant-teal/10 text-vibrant-teal border-vibrant-teal/20' :
                  'bg-safety-orange/10 text-safety-orange border-safety-orange/20'
                  }`}>
                  {log.status}
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-gray-400 text-[10px] mt-1.5 font-bold uppercase tracking-wider opacity-60">
                <span className="material-symbols-outlined text-[14px]">location_on</span>
                Gate A
                <span className="mx-1">•</span>
                {formatTimestamp(log.timestamp)}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Dashboard;
