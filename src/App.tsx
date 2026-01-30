import React, { useState, useEffect } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Screen } from './types';
import { db } from './db/db';
import Dashboard from './components/Dashboard';
import Scanner from './components/Scanner';
import History from './components/History';
import Reports from './components/Reports';
import Config from './components/Config';
import OccurrenceBook from './components/OccurrenceBook';
import GuardLogin from './components/GuardLogin';
import { usePulse } from './hooks/usePulse';
import { useStorageHealth } from './hooks/useStorageHealth';
import LiveClock from './components/LiveClock';

const App: React.FC = () => {
  const [currentScreen, setCurrentScreen] = useState<Screen>(Screen.GUARD_LOGIN);
  const [activeGuard, setActiveGuard] = useState<string | null>(null);
  const [activeGate, setActiveGate] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const { timeLeft, isOverdue, confirmPulse } = usePulse();
  const storageHealth = useStorageHealth();

  const logs = useLiveQuery(
    () => db.vehicleLogs.orderBy('timestamp').reverse().toArray()
  ) || [];

  // Check for existing session on load
  useEffect(() => {
    const checkSession = async () => {
      const guardSetting = await db.settings.get('activeGuard');
      const gateSetting = await db.settings.get('activeGate');

      if (guardSetting?.value && gateSetting?.value) {
        setActiveGuard(guardSetting.value);
        setActiveGate(gateSetting.value);
        setCurrentScreen(Screen.DASHBOARD);
      }
      setIsLoading(false);
    };
    checkSession();
  }, []);

  const handleLoginSuccess = (guardName: string, gateName: string) => {
    setActiveGuard(guardName);
    setActiveGate(gateName);
    setCurrentScreen(Screen.DASHBOARD);
  };

  const handleEndShift = async () => {
    await db.settings.delete('activeGuard');
    await db.settings.delete('activeGate');
    await db.settings.delete('sessionStart');
    setActiveGuard(null);
    setActiveGate(null);
    setCurrentScreen(Screen.GUARD_LOGIN);
  };

  // Block navigation if not logged in (except config)
  const navigateTo = (screen: Screen) => {
    if (!activeGuard && screen !== Screen.CONFIG && screen !== Screen.GUARD_LOGIN) {
      setCurrentScreen(Screen.GUARD_LOGIN);
      return;
    }
    setCurrentScreen(screen);
  };

  const renderScreen = () => {
    // Allow config access always (for admin setup)
    if (currentScreen === Screen.CONFIG) {
      return (
        <Config
          onBack={() => navigateTo(activeGuard ? Screen.DASHBOARD : Screen.GUARD_LOGIN)}
          onSessionEnd={handleEndShift}
        />
      );
    }

    // Show login if no active guard
    if (!activeGuard || currentScreen === Screen.GUARD_LOGIN) {
      return (
        <GuardLogin
          onLoginSuccess={handleLoginSuccess}
          onConfigClick={() => setCurrentScreen(Screen.CONFIG)}
        />
      );
    }

    switch (currentScreen) {
      case Screen.DASHBOARD:
        return (
          <Dashboard
            onScanClick={() => navigateTo(Screen.SCANNER)}
            onOBClick={() => navigateTo(Screen.OB)}
            onExploreAll={() => navigateTo(Screen.HISTORY)}
            logs={logs}
            pulseTime={timeLeft}
            storageHealth={storageHealth}
            activeGuard={activeGuard}
            activeGate={activeGate!}
          />
        );
      case Screen.SCANNER:
        return (
          <Scanner
            onBack={() => navigateTo(Screen.DASHBOARD)}
            onLogSaved={() => navigateTo(Screen.DASHBOARD)}
            activeGuard={activeGuard}
            activeGate={activeGate!}
          />
        );
      case Screen.OB:
        return (
          <OccurrenceBook
            onBack={() => navigateTo(Screen.DASHBOARD)}
            activeGuard={activeGuard}
            activeGate={activeGate!}
          />
        );
      case Screen.HISTORY:
        return <History logs={logs} onBack={() => navigateTo(Screen.DASHBOARD)} />;
      case Screen.REPORTS:
        return (
          <Reports
            onBack={() => navigateTo(Screen.DASHBOARD)}
            activeGuard={activeGuard}
            activeGate={activeGate!}
          />
        );
      default:
        return (
          <Dashboard
            onScanClick={() => navigateTo(Screen.SCANNER)}
            onOBClick={() => navigateTo(Screen.OB)}
            onExploreAll={() => navigateTo(Screen.HISTORY)}
            logs={logs}
            pulseTime={timeLeft}
            storageHealth={storageHealth}
            activeGuard={activeGuard}
            activeGate={activeGate!}
          />
        );
    }
  };

  if (isLoading) {
    return (
      <div className="h-screen max-w-md mx-auto flex items-center justify-center bg-background-dark text-white">
        <div className="flex flex-col items-center gap-4">
          <span className="material-symbols-outlined text-6xl text-primary animate-pulse">shield_person</span>
          <p className="text-sm font-bold text-gray-500 uppercase tracking-widest">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative h-screen max-w-md mx-auto flex flex-col overflow-hidden border-x border-gray-800 shadow-2xl bg-background-dark text-white selection:bg-primary/30">

      {/* Pulse Overdue Overlay */}
      {isOverdue && activeGuard && (
        <div className="absolute inset-0 z-[100] bg-red-600/90 backdrop-blur-xl flex flex-col items-center justify-center p-6 text-center animate-pulse">
          <span className="material-symbols-outlined text-9xl text-white mb-4 drop-shadow-xl">notifications_active</span>
          <h1 className="text-4xl font-black uppercase text-white mb-2 drop-shadow-md">Guard Check</h1>
          <p className="text-white/90 mb-10 font-bold text-lg drop-shadow-sm">Hourly status check required</p>
          <button
            onClick={confirmPulse}
            className="w-full py-6 bg-white text-red-600 rounded-3xl font-black text-2xl shadow-xl active:scale-95 transition-transform uppercase tracking-widest flex items-center justify-center gap-2"
          >
            <span className="material-symbols-outlined material-symbols-filled">check_circle</span>
            Confirm Activity
          </button>
        </div>
      )}

      {/* Live Clock - Shows on all pages except login */}
      {activeGuard && <LiveClock />}

      {/* Main Viewport */}
      <div className="flex-1 flex flex-col overflow-hidden relative">
        {renderScreen()}
      </div>

      {/* Modern Bottom Navigation - Only show when logged in */}
      {activeGuard && currentScreen !== Screen.CONFIG && (
        <nav className="shrink-0 bg-background-dark/80 backdrop-blur-xl border-t border-white/5 pb-8 pt-2 px-6 flex justify-between items-center z-50">
          <button
            onClick={() => navigateTo(Screen.DASHBOARD)}
            className={`flex flex-col items-center gap-1 transition-all duration-300 ${currentScreen === Screen.DASHBOARD ? 'text-primary' : 'text-gray-500 hover:text-gray-300'}`}
          >
            <span className={`material-symbols-outlined transition-all ${currentScreen === Screen.DASHBOARD ? 'material-symbols-filled scale-110' : ''}`}>dashboard</span>
            <span className="text-[10px] font-black uppercase tracking-widest">Dash</span>
          </button>

          <button
            onClick={() => navigateTo(Screen.HISTORY)}
            className={`flex flex-col items-center gap-1 transition-all duration-300 ${currentScreen === Screen.HISTORY ? 'text-primary' : 'text-gray-500 hover:text-gray-300'}`}
          >
            <span className={`material-symbols-outlined transition-all ${currentScreen === Screen.HISTORY ? 'material-symbols-filled scale-110' : ''}`}>history</span>
            <span className="text-[10px] font-black uppercase tracking-widest">History</span>
          </button>

          {/* Centered Action Button */}
          <div className="relative -top-8 group">
            <div className="absolute inset-0 bg-primary/20 blur-xl rounded-full scale-110 group-active:scale-90 transition-transform"></div>
            <button
              onClick={() => navigateTo(Screen.SCANNER)}
              className="size-16 rounded-full bg-primary text-white shadow-[0_8px_20px_rgba(13,127,242,0.4)] flex items-center justify-center border-[6px] border-background-dark active:scale-90 transition-all duration-200 relative z-10"
            >
              <span className="material-symbols-outlined text-4xl">add</span>
            </button>
          </div>

          <button
            onClick={() => navigateTo(Screen.REPORTS)}
            className={`flex flex-col items-center gap-1 transition-all duration-300 ${currentScreen === Screen.REPORTS ? 'text-primary' : 'text-gray-500 hover:text-gray-300'}`}
          >
            <span className={`material-symbols-outlined transition-all ${currentScreen === Screen.REPORTS ? 'material-symbols-filled scale-110' : ''}`}>assessment</span>
            <span className="text-[10px] font-black uppercase tracking-widest">Reports</span>
          </button>

          <button
            onClick={() => navigateTo(Screen.CONFIG)}
            className="flex flex-col items-center gap-1 transition-all duration-300 text-gray-500 hover:text-gray-300"
          >
            <span className="material-symbols-outlined transition-all">settings</span>
            <span className="text-[10px] font-black uppercase tracking-widest">Setup</span>
          </button>
        </nav>
      )}
    </div>
  );
};

export default App;
