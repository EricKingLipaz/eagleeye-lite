import React, { useState, useEffect } from 'react';
import { generateDailyReport } from '../services/reportService';
import { openEmailClient } from '../services/emailService';
import { db } from '../db/db';
import { useLiveQuery } from 'dexie-react-hooks';

interface ReportsProps {
  onBack: () => void;
  activeGuard: string;
  activeGate: string;
}

const Reports: React.FC<ReportsProps> = ({ onBack, activeGuard, activeGate }) => {
  const [loading, setLoading] = useState(false);
  const [lastGenerated, setLastGenerated] = useState<string | null>(null);
  const [supervisorEmail, setSupervisorEmail] = useState('diamondlipaz@gmail.com');

  // Get counts for summary
  const vehicleCount = useLiveQuery(() => {
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    return db.vehicleLogs.where('timestamp').above(startOfDay.toISOString()).count();
  }) || 0;

  const obCount = useLiveQuery(() => {
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    return db.obEntries.where('timestamp').above(startOfDay.toISOString()).count();
  }) || 0;

  const pulseCount = useLiveQuery(() => {
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    return db.pulseChecks.where('timestamp').above(startOfDay.toISOString()).count();
  }) || 0;

  useEffect(() => {
    db.settings.get('supervisorEmail').then(s => {
      if (s) setSupervisorEmail(s.value);
    });
  }, []);

  const handleGenerate = async () => {
    setLoading(true);
    try {
      await generateDailyReport();
      setLastGenerated(new Date().toLocaleTimeString());
    } catch (e) {
      console.error("Report Generation Failed", e);
      alert("Failed to generate report.");
    } finally {
      setLoading(false);
    }
  };

  const handleEmailReport = () => {
    const today = new Date().toLocaleDateString();
    const subject = `EagleEye Lite Daily Report - ${today} - ${activeGate}`;
    const body = `Dear Supervisor,\n\nPlease find attached the daily operations report for ${today}.\n\nReporting Guard: ${activeGuard}\nGate: ${activeGate}\n\nSummary:\n- Vehicle Logs: ${vehicleCount}\n- OB Entries: ${obCount}\n- Guard Checks: ${pulseCount}\n\nThis report was generated locally. Please see the attached PDF for full details.\n\n---\nEagleEye Lite - Local Security Operations`;

    openEmailClient(supervisorEmail, subject, body);
  };

  return (
    <div className="flex-1 flex flex-col overflow-y-auto bg-background-dark text-white">
      <header className="sticky top-0 z-10 flex items-center bg-background-dark/80 backdrop-blur-xl p-4 justify-between border-b border-white/5">
        <button onClick={onBack} className="p-2 -ml-2 text-white">
          <span className="material-symbols-outlined">arrow_back_ios_new</span>
        </button>
        <h2 className="text-sm font-black uppercase tracking-widest">Reports & Export</h2>
        <div className="w-8"></div>
      </header>

      {/* Summary Cards */}
      <div className="px-5 py-6">
        <div className="grid grid-cols-3 gap-3">
          <div className="p-4 bg-[#1a2634] rounded-2xl border border-primary/20 text-center">
            <p className="text-3xl font-black text-primary">{vehicleCount}</p>
            <p className="text-[9px] font-bold uppercase text-gray-500 tracking-widest mt-1">Vehicles</p>
          </div>
          <div className="p-4 bg-[#1a2634] rounded-2xl border border-red-500/20 text-center">
            <p className="text-3xl font-black text-red-500">{obCount}</p>
            <p className="text-[9px] font-bold uppercase text-gray-500 tracking-widest mt-1">OB Entries</p>
          </div>
          <div className="p-4 bg-[#1a2634] rounded-2xl border border-vibrant-teal/20 text-center">
            <p className="text-3xl font-black text-vibrant-teal">{pulseCount}</p>
            <p className="text-[9px] font-bold uppercase text-gray-500 tracking-widest mt-1">Checks</p>
          </div>
        </div>
      </div>

      {/* Illustration */}
      <div className="flex flex-col items-center py-6 px-4">
        <div className="size-20 bg-primary/10 rounded-3xl flex items-center justify-center mb-4 shadow-2xl shadow-primary/10">
          <span className="material-symbols-outlined text-primary text-4xl material-symbols-filled">description</span>
        </div>
        <h3 className="text-lg font-black uppercase tracking-tight mb-1">Daily Report</h3>
        <p className="text-center text-gray-400 text-xs max-w-[260px] leading-relaxed">
          Generate and email a PDF summary to your supervisor.
        </p>
      </div>

      {/* Action Buttons */}
      <div className="px-5 py-2 space-y-3">
        {/* Generate PDF */}
        <button
          onClick={handleGenerate}
          disabled={loading}
          className="w-full h-16 bg-primary rounded-2xl flex items-center justify-center gap-3 shadow-xl shadow-primary/20 active:scale-95 transition-transform text-white group"
        >
          {loading ? (
            <span className="material-symbols-outlined text-2xl animate-spin">sync</span>
          ) : (
            <span className="material-symbols-outlined text-2xl material-symbols-filled">download</span>
          )}
          <div className="flex flex-col items-start">
            <span className="text-base font-black uppercase tracking-tight">
              {loading ? 'Generating...' : 'Download PDF'}
            </span>
            <span className="text-[10px] opacity-70 font-bold uppercase tracking-widest leading-none">
              {new Date().toLocaleDateString()}
            </span>
          </div>
        </button>

        {/* Email Report */}
        <button
          onClick={handleEmailReport}
          className="w-full h-16 bg-vibrant-teal rounded-2xl flex items-center justify-center gap-3 shadow-xl shadow-vibrant-teal/20 active:scale-95 transition-transform text-white group"
        >
          <span className="material-symbols-outlined text-2xl material-symbols-filled">forward_to_inbox</span>
          <div className="flex flex-col items-start">
            <span className="text-base font-black uppercase tracking-tight">Email to Supervisor</span>
            <span className="text-[10px] opacity-70 font-bold tracking-widest leading-none">{supervisorEmail}</span>
          </div>
        </button>
      </div>

      {lastGenerated && (
        <div className="px-5 mt-4">
          <div className="p-4 rounded-xl bg-vibrant-teal/10 border border-vibrant-teal/20 flex items-center gap-3">
            <span className="material-symbols-outlined text-vibrant-teal material-symbols-filled">check_circle</span>
            <div>
              <p className="text-vibrant-teal font-black text-xs uppercase tracking-wider">Report Ready</p>
              <p className="text-gray-400 text-[10px]">Saved to downloads at {lastGenerated}</p>
            </div>
          </div>
        </div>
      )}

      {/* Footer Info */}
      <div className="px-5 mt-auto pb-8 pt-6">
        <div className="flex items-start gap-3 p-4 rounded-2xl bg-white/5 border border-white/5">
          <span className="material-symbols-outlined text-gray-500">info</span>
          <p className="text-xs text-gray-400 leading-relaxed font-medium">
            <strong>Workflow:</strong> 1) Download PDF → 2) Click "Email to Supervisor" → 3) Attach the PDF in your email client and send.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Reports;
