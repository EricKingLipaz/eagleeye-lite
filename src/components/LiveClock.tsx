import React, { useState, useEffect } from 'react';

const LiveClock: React.FC = () => {
    const [time, setTime] = useState(new Date());

    useEffect(() => {
        const timer = setInterval(() => {
            setTime(new Date());
        }, 1000);

        return () => clearInterval(timer);
    }, []);

    const formatDate = (date: Date) => {
        return date.toLocaleDateString('en-ZA', {
            weekday: 'short',
            day: '2-digit',
            month: 'short',
            year: 'numeric'
        });
    };

    const formatTime = (date: Date) => {
        return date.toLocaleTimeString('en-ZA', {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: false
        });
    };

    return (
        <div className="w-full bg-[#0a0f14] border-b border-white/5 px-4 py-2 flex items-center justify-between">
            <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-sm">calendar_today</span>
                <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">
                    {formatDate(time)}
                </span>
            </div>
            <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-vibrant-teal text-sm">schedule</span>
                <span className="text-sm font-mono font-black text-white tracking-wider">
                    {formatTime(time)}
                </span>
            </div>
        </div>
    );
};

export default LiveClock;
