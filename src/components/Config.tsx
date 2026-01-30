import React, { useState, useEffect } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, Guard, Gate } from '../db/db';
import { useStorageHealth } from '../hooks/useStorageHealth';

interface ConfigProps {
  onBack: () => void;
  onSessionEnd?: () => void;
}

const DiagnosticPanel: React.FC = () => {
  const [cameraStatus, setCameraStatus] = useState<'checking' | 'ok' | 'error'>('checking');
  const [dbStatus, setDbStatus] = useState<'checking' | 'ok' | 'error'>('checking');
  const [networkStatus, setNetworkStatus] = useState<'online' | 'offline'>('online');
  const storage = useStorageHealth();

  useEffect(() => {
    checkSystem();
  }, []);

  const checkSystem = async () => {
    setCameraStatus('checking');
    setDbStatus('checking');

    // Check Camera
    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      const videoInput = devices.find(d => d.kind === 'videoinput');
      setCameraStatus(videoInput ? 'ok' : 'error');
    } catch (e) {
      setCameraStatus('error');
    }

    // Check DB
    try {
      if (db.isOpen()) {
        setDbStatus('ok');
      } else {
        await db.open();
        setDbStatus('ok');
      }
    } catch (e) {
      setDbStatus('error');
    }

    // Check Network
    setNetworkStatus(navigator.onLine ? 'online' : 'offline');
  };

  return (
    <div className="grid grid-cols-2 gap-3">
      {/* Camera Check */}
      <div className={`p-4 bg-[#1a2634] border rounded-2xl flex flex-col items-center gap-2 transition-all ${cameraStatus === 'ok' ? 'border-vibrant-teal/30' : cameraStatus === 'checking' ? 'border-white/10' : 'border-red-500/30'
        }`}>
        <span className={`material-symbols-outlined text-3xl ${cameraStatus === 'ok' ? 'text-vibrant-teal' : cameraStatus === 'checking' ? 'text-gray-400 animate-pulse' : 'text-red-500'
          }`}>
          {cameraStatus === 'checking' ? 'hourglass_empty' : cameraStatus === 'ok' ? 'camera_alt' : 'no_photography'}
        </span>
        <span className={`text-[10px] font-black uppercase tracking-widest ${cameraStatus === 'ok' ? 'text-vibrant-teal' : cameraStatus === 'checking' ? 'text-gray-400' : 'text-red-500'
          }`}>
          Lens: {cameraStatus === 'checking' ? 'CHECKING' : cameraStatus === 'ok' ? 'ONLINE' : 'ERROR'}
        </span>
      </div>

      {/* Database Check */}
      <div className={`p-4 bg-[#1a2634] border rounded-2xl flex flex-col items-center gap-2 transition-all ${dbStatus === 'ok' ? 'border-vibrant-teal/30' : dbStatus === 'checking' ? 'border-white/10' : 'border-red-500/30'
        }`}>
        <span className={`material-symbols-outlined text-3xl ${dbStatus === 'ok' ? 'text-vibrant-teal' : dbStatus === 'checking' ? 'text-gray-400 animate-pulse' : 'text-red-500'
          }`}>
          {dbStatus === 'checking' ? 'hourglass_empty' : dbStatus === 'ok' ? 'database' : 'error'}
        </span>
        <span className={`text-[10px] font-black uppercase tracking-widest ${dbStatus === 'ok' ? 'text-vibrant-teal' : dbStatus === 'checking' ? 'text-gray-400' : 'text-red-500'
          }`}>
          DB: {dbStatus === 'checking' ? 'CHECKING' : dbStatus === 'ok' ? 'CONNECTED' : 'ERROR'}
        </span>
      </div>

      {/* Storage Check */}
      <div className="p-4 bg-[#1a2634] border border-primary/30 rounded-2xl flex flex-col items-center gap-2">
        <span className="material-symbols-outlined text-primary text-3xl">hard_drive</span>
        <span className="text-[10px] font-black uppercase tracking-widest text-primary">
          Storage: {Math.round(storage.percentUsed)}%
        </span>
        <div className="w-full bg-white/10 h-1 rounded-full mt-1 overflow-hidden">
          <div className="bg-primary h-full transition-all duration-500" style={{ width: `${Math.min(storage.percentUsed, 100)}%` }}></div>
        </div>
      </div>

      {/* Network Check */}
      <div className="p-4 bg-[#1a2634] border border-white/10 rounded-2xl flex flex-col items-center gap-2">
        <span className={`material-symbols-outlined text-3xl ${networkStatus === 'online' ? 'text-white' : 'text-gray-500'}`}>
          {networkStatus === 'online' ? 'wifi' : 'wifi_off'}
        </span>
        <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">
          {networkStatus === 'online' ? 'ONLINE' : 'OFFLINE'}
        </span>
      </div>

      <button onClick={checkSystem} className="col-span-2 py-3 bg-white/5 hover:bg-white/10 rounded-xl text-xs font-bold uppercase tracking-widest text-gray-400 transition-colors flex items-center justify-center gap-2">
        <span className="material-symbols-outlined text-sm">refresh</span> Re-run Diagnostics
      </button>
    </div>
  );
};

const Config: React.FC<ConfigProps> = ({ onBack, onSessionEnd }) => {
  const [isAdmin, setIsAdmin] = useState(false);
  const [password, setPassword] = useState('');
  const [showPasswordInput, setShowPasswordInput] = useState(false);
  const [adminPassword, setAdminPassword] = useState('admin123'); // Default password

  // Password change
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Guard management
  const [newGuardName, setNewGuardName] = useState('');
  const [newGuardPin, setNewGuardPin] = useState('');

  // Gate management
  const [newGateName, setNewGateName] = useState('');

  // Live queries
  const guards = useLiveQuery(() => db.guards.toArray()) || [];
  const gates = useLiveQuery(() => db.gates.toArray()) || [];

  // Load admin password from settings
  useEffect(() => {
    db.settings.get('adminPassword').then(s => {
      if (s) setAdminPassword(s.value);
    });
  }, []);

  const handleUnlock = async () => {
    // Check against saved password or default
    const savedPwd = await db.settings.get('adminPassword');
    const currentPwd = savedPwd?.value || 'admin123';

    if (password === currentPwd) {
      setIsAdmin(true);
      setShowPasswordInput(false);
    } else {
      alert('Invalid Password');
    }
  };

  const changePassword = async () => {
    if (newPassword.length < 4) {
      alert('Password must be at least 4 characters');
      return;
    }
    if (newPassword !== confirmPassword) {
      alert('Passwords do not match');
      return;
    }
    await db.settings.put({ key: 'adminPassword', value: newPassword });
    setAdminPassword(newPassword);
    setNewPassword('');
    setConfirmPassword('');
    alert('Password changed successfully!');
  };

  const addGuard = async () => {
    if (!newGuardName.trim() || newGuardPin.length !== 4) {
      alert('Please enter guard name and 4-digit PIN');
      return;
    }
    await db.guards.add({
      name: newGuardName.trim(),
      pin: newGuardPin,
      isActive: true
    });
    setNewGuardName('');
    setNewGuardPin('');
  };

  const toggleGuard = async (id: number, isActive: boolean) => {
    await db.guards.update(id, { isActive: !isActive });
  };

  const deleteGuard = async (id: number) => {
    if (confirm('Delete this guard?')) {
      await db.guards.delete(id);
    }
  };

  const addGate = async () => {
    if (!newGateName.trim()) {
      alert('Please enter gate name');
      return;
    }
    await db.gates.add({
      name: newGateName.trim(),
      isActive: true
    });
    setNewGateName('');
  };

  const toggleGate = async (id: number, isActive: boolean) => {
    await db.gates.update(id, { isActive: !isActive });
  };

  const deleteGate = async (id: number) => {
    if (confirm('Delete this gate?')) {
      await db.gates.delete(id);
    }
  };

  const endSession = async () => {
    await db.settings.delete('activeGuard');
    await db.settings.delete('activeGate');
    await db.settings.delete('sessionStart');
    if (onSessionEnd) {
      onSessionEnd();
    }
  };

  return (
    <div className="flex-1 flex flex-col overflow-y-auto no-scrollbar bg-background-dark text-white">
      <header className="sticky top-0 z-10 flex items-center bg-background-dark/80 backdrop-blur-xl p-5 justify-between border-b border-white/5">
        <button onClick={onBack} className="p-2 -ml-2 text-white/50 hover:text-white transition-colors">
          <span className="material-symbols-outlined">arrow_back_ios_new</span>
        </button>
        <h2 className="text-lg font-black uppercase tracking-tight">System Configuration</h2>
        <div className="w-10"></div>
      </header>

      <div className="p-6 space-y-8">

        {/* Admin Unlock */}
        {!isAdmin ? (
          <div className="p-6 bg-[#1a2634] rounded-2xl border border-white/10 text-center">
            <div className="size-16 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="material-symbols-outlined text-gray-400 text-3xl">lock</span>
            </div>
            <h3 className="text-lg font-black uppercase tracking-tight">Admin Access Required</h3>
            <p className="text-xs text-gray-500 font-bold mb-6">Unlock to change system settings</p>

            {showPasswordInput ? (
              <div className="flex flex-col gap-3">
                <input
                  type="password"
                  placeholder="Enter Master Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-black/50 border border-white/10 p-3 rounded-xl text-center font-bold outline-none focus:border-primary"
                />
                <button
                  onClick={handleUnlock}
                  className="w-full py-3 bg-primary text-white rounded-xl font-bold uppercase tracking-wider"
                >
                  Unlock
                </button>
              </div>
            ) : (
              <button
                onClick={() => setShowPasswordInput(true)}
                className="w-full py-3 bg-white/10 text-white rounded-xl font-bold uppercase tracking-wider hover:bg-white/20"
              >
                Enter Password
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="p-4 bg-primary/10 border border-primary/30 rounded-2xl flex items-center gap-3">
              <span className="material-symbols-outlined text-primary">admin_panel_settings</span>
              <div>
                <p className="text-primary font-black uppercase text-sm">Admin Mode Active</p>
                <p className="text-white/40 text-[10px] uppercase font-bold">Full Access Granted</p>
              </div>
            </div>

            {/* Change Admin Password */}
            <section>
              <div className="flex items-center gap-2 mb-4">
                <span className="material-symbols-outlined text-safety-orange text-sm">key</span>
                <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Change Admin Password</h3>
              </div>
              <div className="bg-[#1a2634] p-4 rounded-2xl border border-white/5 space-y-3">
                <input
                  type="password"
                  placeholder="New Password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full bg-black/50 border border-white/10 p-3 rounded-xl font-bold text-white outline-none focus:border-primary text-sm"
                />
                <input
                  type="password"
                  placeholder="Confirm Password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full bg-black/50 border border-white/10 p-3 rounded-xl font-bold text-white outline-none focus:border-primary text-sm"
                />
                <button
                  onClick={changePassword}
                  disabled={!newPassword || !confirmPassword}
                  className={`w-full py-2.5 rounded-xl font-bold uppercase tracking-wider text-sm ${!newPassword || !confirmPassword ? 'bg-gray-700 text-gray-500' : 'bg-safety-orange text-white'}`}
                >
                  Update Password
                </button>
              </div>
            </section>

            {/* Guard Roster Management */}
            <section>
              <div className="flex items-center gap-2 mb-4">
                <span className="material-symbols-outlined text-vibrant-teal text-sm">security</span>
                <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Guard Roster</h3>
              </div>

              {/* Add New Guard */}
              <div className="bg-[#1a2634] p-4 rounded-2xl border border-white/5 space-y-3 mb-3">
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Guard Name"
                    value={newGuardName}
                    onChange={(e) => setNewGuardName(e.target.value)}
                    className="flex-1 bg-black/50 border border-white/10 p-3 rounded-xl font-bold text-white outline-none focus:border-primary text-sm"
                  />
                  <input
                    type="text"
                    placeholder="PIN"
                    maxLength={4}
                    value={newGuardPin}
                    onChange={(e) => setNewGuardPin(e.target.value.replace(/\D/g, ''))}
                    className="w-20 bg-black/50 border border-white/10 p-3 rounded-xl font-bold text-white outline-none focus:border-primary text-center text-sm font-mono"
                  />
                </div>
                <button
                  onClick={addGuard}
                  className="w-full py-2.5 bg-vibrant-teal text-white rounded-xl font-bold uppercase tracking-wider text-sm flex items-center justify-center gap-2"
                >
                  <span className="material-symbols-outlined text-base">add</span>
                  Add Guard
                </button>
              </div>

              {/* Guard List */}
              <div className="space-y-2">
                {guards.map(guard => (
                  <div key={guard.id} className={`p-3 rounded-xl border flex items-center gap-3 ${guard.isActive ? 'bg-[#1a2634] border-white/5' : 'bg-white/5 border-white/5 opacity-50'}`}>
                    <div className={`size-10 rounded-lg flex items-center justify-center ${guard.isActive ? 'bg-vibrant-teal/20 text-vibrant-teal' : 'bg-white/10 text-gray-500'}`}>
                      <span className="material-symbols-outlined">person</span>
                    </div>
                    <div className="flex-1">
                      <p className="font-bold text-sm">{guard.name}</p>
                      <p className="text-[10px] text-gray-500 font-mono">PIN: ••••</p>
                    </div>
                    <button
                      onClick={() => toggleGuard(guard.id!, guard.isActive)}
                      className={`p-2 rounded-lg ${guard.isActive ? 'text-vibrant-teal' : 'text-gray-500'}`}
                    >
                      <span className="material-symbols-outlined text-sm">
                        {guard.isActive ? 'toggle_on' : 'toggle_off'}
                      </span>
                    </button>
                    <button
                      onClick={() => deleteGuard(guard.id!)}
                      className="p-2 rounded-lg text-red-500 hover:bg-red-500/10"
                    >
                      <span className="material-symbols-outlined text-sm">delete</span>
                    </button>
                  </div>
                ))}
                {guards.length === 0 && (
                  <p className="text-center text-gray-500 text-xs py-4">No guards configured</p>
                )}
              </div>
            </section>

            {/* Gate Management */}
            <section>
              <div className="flex items-center gap-2 mb-4">
                <span className="material-symbols-outlined text-primary text-sm">door_sliding</span>
                <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Gate Management</h3>
              </div>

              {/* Add New Gate */}
              <div className="bg-[#1a2634] p-4 rounded-2xl border border-white/5 space-y-3 mb-3">
                <input
                  type="text"
                  placeholder="Gate Name (e.g., Main Entrance)"
                  value={newGateName}
                  onChange={(e) => setNewGateName(e.target.value)}
                  className="w-full bg-black/50 border border-white/10 p-3 rounded-xl font-bold text-white outline-none focus:border-primary text-sm"
                />
                <button
                  onClick={addGate}
                  className="w-full py-2.5 bg-primary text-white rounded-xl font-bold uppercase tracking-wider text-sm flex items-center justify-center gap-2"
                >
                  <span className="material-symbols-outlined text-base">add</span>
                  Add Gate
                </button>
              </div>

              {/* Gate List */}
              <div className="space-y-2">
                {gates.map(gate => (
                  <div key={gate.id} className={`p-3 rounded-xl border flex items-center gap-3 ${gate.isActive ? 'bg-[#1a2634] border-white/5' : 'bg-white/5 border-white/5 opacity-50'}`}>
                    <div className={`size-10 rounded-lg flex items-center justify-center ${gate.isActive ? 'bg-primary/20 text-primary' : 'bg-white/10 text-gray-500'}`}>
                      <span className="material-symbols-outlined">door_sliding</span>
                    </div>
                    <div className="flex-1">
                      <p className="font-bold text-sm">{gate.name}</p>
                    </div>
                    <button
                      onClick={() => toggleGate(gate.id!, gate.isActive)}
                      className={`p-2 rounded-lg ${gate.isActive ? 'text-primary' : 'text-gray-500'}`}
                    >
                      <span className="material-symbols-outlined text-sm">
                        {gate.isActive ? 'toggle_on' : 'toggle_off'}
                      </span>
                    </button>
                    <button
                      onClick={() => deleteGate(gate.id!)}
                      className="p-2 rounded-lg text-red-500 hover:bg-red-500/10"
                    >
                      <span className="material-symbols-outlined text-sm">delete</span>
                    </button>
                  </div>
                ))}
                {gates.length === 0 && (
                  <p className="text-center text-gray-500 text-xs py-4">No gates configured</p>
                )}
              </div>
            </section>

            {/* Session Management */}
            <section>
              <div className="flex items-center gap-2 mb-4">
                <span className="material-symbols-outlined text-safety-orange text-sm">logout</span>
                <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Session Control</h3>
              </div>
              <button
                onClick={endSession}
                className="w-full py-3 bg-safety-orange/20 text-safety-orange border border-safety-orange/30 rounded-xl font-bold uppercase tracking-wider text-sm"
              >
                End Current Guard Session
              </button>
            </section>
          </>
        )}

        {/* System Diagnostics */}
        <section>
          <div className="flex items-center gap-2 mb-4">
            <span className="material-symbols-outlined text-primary text-sm">fact_check</span>
            <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">System Diagnostics</h3>
          </div>
          <DiagnosticPanel />
        </section>

        {/* Footer info */}
        <div className="pt-12 flex flex-col items-center pb-8">
          <p className="text-[10px] font-black text-white/20 uppercase tracking-[0.4em]">EagleEye Lite</p>
          <p className="text-[9px] font-bold text-white/10 uppercase tracking-widest mt-1">Version 1.0.0 (Local)</p>
        </div>
      </div>
    </div>
  );
};

export default Config;
