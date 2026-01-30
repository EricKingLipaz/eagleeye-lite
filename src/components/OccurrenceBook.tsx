import React, { useState } from 'react';
import { db, OBEntry } from '../db/db';

interface OccurrenceBookProps {
    onBack: () => void;
    activeGuard: string;
    activeGate: string;
}

const CONSTANT_CATEGORIES = ['Theft', 'Disturbance', 'Maintenance', 'Medical', 'Fire', 'Other'];

const OccurrenceBook: React.FC<OccurrenceBookProps> = ({ onBack, activeGuard, activeGate }) => {
    const [category, setCategory] = useState(CONSTANT_CATEGORIES[1]);
    const [details, setDetails] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!details.trim()) return;

        setIsSubmitting(true);
        try {
            const newEntry: OBEntry = {
                category: category as any,
                details: details.trim(),
                timestamp: new Date().toISOString(),
                guardName: activeGuard,
                gateName: activeGate
            };

            await db.obEntries.add(newEntry);
            // Show success?
            onBack();
        } catch (err) {
            console.error("Failed to save OB entry", err);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="flex-1 bg-background-dark text-white flex flex-col h-full overflow-hidden">
            {/* Header */}
            <header className="shrink-0 flex items-center justify-between p-5 bg-background-dark/80 backdrop-blur-xl border-b border-white/5 sticky top-0 z-10">
                <button onClick={onBack} className="p-2 -ml-2 text-white/80 hover:text-white rounded-full hover:bg-white/5 active:scale-95 transition-all">
                    <span className="material-symbols-outlined">arrow_back_ios_new</span>
                </button>
                <span className="text-sm font-black uppercase tracking-widest text-[#90adcb]">New Occurrence</span>
                <div className="w-8"></div> {/* Spacer */}
            </header>

            <div className="flex-1 overflow-y-auto p-5 no-scrollbar">
                <form onSubmit={handleSubmit} className="flex flex-col gap-6">

                    <div className="flex flex-col gap-2">
                        <label className="text-[10px] font-black uppercase tracking-widest text-primary/80 ml-1">Category</label>
                        <div className="grid grid-cols-2 gap-3">
                            {CONSTANT_CATEGORIES.map(cat => (
                                <button
                                    key={cat}
                                    type="button"
                                    onClick={() => setCategory(cat)}
                                    className={`p-3 rounded-xl border font-bold text-sm transition-all text-left flex items-center justify-between group ${category === cat
                                        ? 'bg-primary/20 border-primary text-primary shadow-[0_0_15px_rgba(13,127,242,0.2)]'
                                        : 'bg-[#1a2634] border-white/5 text-gray-400 hover:border-white/10'
                                        }`}
                                >
                                    {cat}
                                    {category === cat && <span className="material-symbols-outlined text-sm material-symbols-filled">check_circle</span>}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="flex flex-col gap-2">
                        <label className="text-[10px] font-black uppercase tracking-widest text-primary/80 ml-1">Incident Details</label>
                        <textarea
                            value={details}
                            onChange={(e) => setDetails(e.target.value)}
                            placeholder="Describe what happened..."
                            className="w-full h-40 bg-[#1a2634] rounded-2xl border border-white/5 p-4 text-white placeholder:text-gray-600 focus:border-primary/50 focus:ring-1 focus:ring-primary/50 outline-none resize-none transition-all"
                        />
                    </div>

                    {/* Date/Time Display */}
                    <div className="p-4 rounded-xl bg-primary/5 border border-primary/10 flex items-center gap-3">
                        <div className="size-10 rounded-full bg-primary/20 flex items-center justify-center text-primary">
                            <span className="material-symbols-outlined material-symbols-filled">schedule</span>
                        </div>
                        <div>
                            <p className="text-[10px] font-bold uppercase text-gray-400">Date & Time</p>
                            <p className="font-mono text-sm font-bold">{new Date().toLocaleDateString()} • {new Date().toLocaleTimeString()}</p>
                        </div>
                    </div>

                    <div className="p-4 rounded-xl bg-white/5 border border-white/5 flex items-center gap-3">
                        <div className="size-10 rounded-full bg-vibrant-teal/20 flex items-center justify-center text-vibrant-teal">
                            <span className="material-symbols-outlined material-symbols-filled">security</span>
                        </div>
                        <div>
                            <p className="text-[10px] font-bold uppercase text-gray-400">Reporting Officer</p>
                            <p className="font-mono text-sm font-bold">{activeGuard} • {activeGate}</p>
                        </div>
                    </div>

                </form>
            </div>

            {/* Footer / Submit */}
            <div className="shrink-0 p-5 bg-background-dark border-t border-white/5 pb-8">
                <button
                    onClick={handleSubmit}
                    disabled={!details.trim() || isSubmitting}
                    className={`w-full py-4 rounded-2xl font-black text-lg uppercase tracking-wider flex items-center justify-center gap-2 shadow-xl transition-all active:scale-[0.98] ${!details.trim() || isSubmitting
                        ? 'bg-gray-800 text-gray-500 cursor-not-allowed'
                        : 'bg-red-500 text-white shadow-red-500/20 hover:bg-red-600'
                        }`}
                >
                    {isSubmitting ? (
                        <span className="material-symbols-outlined animate-spin">sync</span>
                    ) : (
                        <>
                            <span className="material-symbols-outlined material-symbols-filled">emergency_recording</span>
                            Log Occurrence
                        </>
                    )}
                </button>
            </div>

        </div>
    );
};

export default OccurrenceBook;
