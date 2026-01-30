import React, { useState, useEffect } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, Guard, Gate } from '../db/db';

interface GuardLoginProps {
    onLoginSuccess: (guardName: string, gateName: string) => void;
    onConfigClick: () => void;
}

const GuardLogin: React.FC<GuardLoginProps> = ({ onLoginSuccess, onConfigClick }) => {
    const [selectedGuardId, setSelectedGuardId] = useState<number | null>(null);
    const [selectedGateId, setSelectedGateId] = useState<number | null>(null);
    const [pin, setPin] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [showPinPad, setShowPinPad] = useState(false);

    // Get active guards and gates
    const guards = useLiveQuery(() => db.guards.filter(g => g.isActive).toArray()) || [];
    const gates = useLiveQuery(() => db.gates.filter(g => g.isActive).toArray()) || [];

    const selectedGuard = guards.find(g => g.id === selectedGuardId);
    const selectedGate = gates.find(g => g.id === selectedGateId);

    const handlePinInput = (digit: string) => {
        if (pin.length < 4) {
            const newPin = pin + digit;
            setPin(newPin);
            setError(null);
        }
    };

    const handleBackspace = () => {
        setPin(pin.slice(0, -1));
        setError(null);
    };

    const handleClear = () => {
        setPin('');
        setError(null);
    };

    const handleLogin = async () => {
        if (!selectedGuard || !selectedGate) {
            setError('Please select guard and gate');
            return;
        }

        if (pin !== selectedGuard.pin) {
            setError('Invalid PIN');
            setPin('');
            return;
        }

        // Save session to settings
        await db.settings.put({ key: 'activeGuard', value: selectedGuard.name });
        await db.settings.put({ key: 'activeGate', value: selectedGate.name });
        await db.settings.put({ key: 'sessionStart', value: new Date().toISOString() });

        onLoginSuccess(selectedGuard.name, selectedGate.name);
    };

    const handleGuardSelect = (guardId: number) => {
        setSelectedGuardId(guardId);
        setPin('');
        setError(null);
        setShowPinPad(true);
    };

    // Auto-submit when PIN is 4 digits
    useEffect(() => {
        if (pin.length === 4 && selectedGuard && selectedGate) {
            handleLogin();
        }
    }, [pin]);

    const noGuardsConfigured = guards.length === 0;
    const noGatesConfigured = gates.length === 0;

    return (
        <div className="flex-1 flex flex-col bg-background-dark text-white overflow-hidden">
            {/* Header */}
            <header className="shrink-0 flex items-center justify-between p-5 border-b border-white/5">
                <div className="flex items-center gap-3">
                    <div className="bg-primary shadow-lg shadow-primary/20 text-white p-2.5 rounded-xl">
                        <span className="material-symbols-outlined text-2xl material-symbols-filled">shield_person</span>
                    </div>
                    <div className="flex flex-col">
                        <h2 className="text-xl font-black leading-none tracking-tight">EagleEye <span className="text-primary">Lite</span></h2>
                        <span className="text-[9px] font-black uppercase tracking-[0.15em] text-gray-500">Guard Authentication</span>
                    </div>
                </div>
                <button
                    onClick={onConfigClick}
                    className="p-2 text-gray-500 hover:text-white transition-colors"
                >
                    <span className="material-symbols-outlined">settings</span>
                </button>
            </header>

            <div className="flex-1 overflow-y-auto p-5 no-scrollbar">
                {/* No Configuration Warning */}
                {(noGuardsConfigured || noGatesConfigured) && (
                    <div className="mb-6 p-4 bg-safety-orange/10 border border-safety-orange/30 rounded-2xl">
                        <div className="flex items-start gap-3">
                            <span className="material-symbols-outlined text-safety-orange">warning</span>
                            <div>
                                <p className="text-safety-orange font-bold text-sm">Setup Required</p>
                                <p className="text-gray-400 text-xs mt-1">
                                    {noGuardsConfigured && noGatesConfigured
                                        ? 'No guards or gates configured. Contact admin.'
                                        : noGuardsConfigured
                                            ? 'No guards configured. Contact admin.'
                                            : 'No gates configured. Contact admin.'}
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                {/* Gate Selection */}
                <div className="mb-6">
                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 mb-3 block ml-1">
                        Select Gate
                    </label>
                    <div className="grid grid-cols-2 gap-3">
                        {gates.map(gate => (
                            <button
                                key={gate.id}
                                onClick={() => setSelectedGateId(gate.id!)}
                                className={`p-4 rounded-2xl border transition-all flex items-center gap-3 ${selectedGateId === gate.id
                                    ? 'bg-primary/20 border-primary text-primary shadow-lg shadow-primary/10'
                                    : 'bg-[#1a2634] border-white/5 text-gray-400 hover:border-white/10'
                                    }`}
                            >
                                <span className="material-symbols-outlined">door_sliding</span>
                                <span className="font-bold">{gate.name}</span>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Guard Selection */}
                <div className="mb-6">
                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 mb-3 block ml-1">
                        Select Guard
                    </label>
                    <div className="space-y-3">
                        {guards.map(guard => (
                            <button
                                key={guard.id}
                                onClick={() => handleGuardSelect(guard.id!)}
                                className={`w-full p-4 rounded-2xl border transition-all flex items-center gap-4 ${selectedGuardId === guard.id
                                    ? 'bg-vibrant-teal/20 border-vibrant-teal text-vibrant-teal shadow-lg shadow-vibrant-teal/10'
                                    : 'bg-[#1a2634] border-white/5 text-white hover:border-white/10'
                                    }`}
                            >
                                <div className={`size-12 rounded-xl flex items-center justify-center ${selectedGuardId === guard.id ? 'bg-vibrant-teal/20' : 'bg-white/5'
                                    }`}>
                                    <span className="material-symbols-outlined text-2xl">security</span>
                                </div>
                                <div className="flex-1 text-left">
                                    <p className="font-bold text-lg">{guard.name}</p>
                                    <p className="text-[10px] uppercase tracking-widest text-gray-500">Tap to enter PIN</p>
                                </div>
                                {selectedGuardId === guard.id && (
                                    <span className="material-symbols-outlined text-vibrant-teal material-symbols-filled">check_circle</span>
                                )}
                            </button>
                        ))}
                    </div>
                </div>

                {/* PIN Entry */}
                {showPinPad && selectedGuard && (
                    <div className="mb-6">
                        <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 mb-3 block ml-1">
                            Enter PIN for {selectedGuard.name}
                        </label>

                        {/* PIN Display */}
                        <div className="flex justify-center gap-3 mb-6">
                            {[0, 1, 2, 3].map(i => (
                                <div
                                    key={i}
                                    className={`size-14 rounded-xl border-2 flex items-center justify-center text-2xl font-black ${pin.length > i
                                        ? 'border-primary bg-primary/20 text-primary'
                                        : 'border-white/10 bg-[#1a2634]'
                                        }`}
                                >
                                    {pin.length > i ? '•' : ''}
                                </div>
                            ))}
                        </div>

                        {/* Error Message */}
                        {error && (
                            <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-center">
                                <p className="text-red-500 text-sm font-bold">{error}</p>
                            </div>
                        )}

                        {/* PIN Pad */}
                        <div className="grid grid-cols-3 gap-3 max-w-xs mx-auto">
                            {['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⌫'].map(key => (
                                <button
                                    key={key}
                                    onClick={() => {
                                        if (key === 'C') handleClear();
                                        else if (key === '⌫') handleBackspace();
                                        else handlePinInput(key);
                                    }}
                                    className={`h-14 rounded-xl font-bold text-xl transition-all active:scale-95 ${key === 'C'
                                        ? 'bg-safety-orange/20 text-safety-orange border border-safety-orange/30'
                                        : key === '⌫'
                                            ? 'bg-white/5 text-gray-400 border border-white/5'
                                            : 'bg-[#1a2634] text-white border border-white/5 hover:bg-white/10'
                                        }`}
                                >
                                    {key}
                                </button>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {/* Start Shift Button */}
            <div className="shrink-0 p-5 border-t border-white/5 pb-10">
                <button
                    onClick={handleLogin}
                    disabled={!selectedGuard || !selectedGate || pin.length !== 4}
                    className={`w-full py-5 rounded-2xl font-black text-xl uppercase tracking-wider flex items-center justify-center gap-3 transition-all active:scale-[0.98] ${!selectedGuard || !selectedGate || pin.length !== 4
                        ? 'bg-gray-800 text-gray-600 cursor-not-allowed'
                        : 'bg-primary text-white shadow-xl shadow-primary/30'
                        }`}
                >
                    <span className="material-symbols-outlined material-symbols-filled">play_arrow</span>
                    Start Shift
                </button>
            </div>
        </div>
    );
};

export default GuardLogin;
