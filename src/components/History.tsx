
import React from 'react';
import { LogEntry } from '../types';

interface HistoryProps {
  logs: LogEntry[];
  onBack: () => void;
}

const History: React.FC<HistoryProps> = ({ logs, onBack }) => {
  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <header className="flex items-center p-4 bg-background-dark/80 backdrop-blur-md sticky top-0 z-10 border-b border-gray-800">
        <button onClick={onBack} className="p-2 -ml-2 text-white">
          <span className="material-symbols-outlined">arrow_back_ios_new</span>
        </button>
        <h2 className="text-lg font-bold ml-2">Vehicle Logs</h2>
        <div className="ml-auto flex items-center gap-2">
          <button className="p-2 text-gray-400">
            <span className="material-symbols-outlined">search</span>
          </button>
          <button className="p-2 text-gray-400">
            <span className="material-symbols-outlined">filter_list</span>
          </button>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {logs.map((log) => (
          <div key={log.id} className="flex flex-col gap-3 p-4 rounded-xl bg-[#1a2634] border border-gray-800 shadow-sm">
            <div className="flex items-center justify-between">
              <span className={`text-[10px] font-black px-2 py-0.5 rounded-full uppercase ${log.status === 'Entry' ? 'bg-vibrant-teal/10 text-vibrant-teal' : 'bg-safety-orange/10 text-safety-orange'
                }`}>
                {log.status === 'Entry' ? 'Entry Log' : 'Exit Log'}
              </span>
              <span className="text-xs text-gray-400 font-bold">
                {new Date(log.timestamp).toLocaleString()}
              </span>
            </div>

            <div className="flex gap-4">
              {log.imageUrl && <img src={log.imageUrl} className="size-16 rounded-lg object-cover bg-gray-900 border border-gray-700" />}
              <div className="flex-1">
                <p className="text-2xl font-mono font-black tracking-widest text-white uppercase">{log.plateNumber}</p>
                <p className="text-sm text-gray-400 font-medium">Logged by {log.guardName}</p>
              </div>
            </div>
          </div>
        ))}

        {logs.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 text-gray-500 opacity-50">
            <span className="material-symbols-outlined text-6xl mb-4">history</span>
            <p className="font-bold">No history available</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default History;
