import { useState, useEffect } from 'react';
import { db } from '../db/db';

export const usePulse = () => {
    // Default 1 hour (3600s). For testing, maybe shorter? User said "Hourly".
    const [timeLeft, setTimeLeft] = useState(3600);
    const [isOverdue, setIsOverdue] = useState(false);

    useEffect(() => {
        if ('Notification' in window && Notification.permission !== 'granted') {
            Notification.requestPermission();
        }

        const timer = setInterval(() => {
            setTimeLeft(prev => {
                if (prev <= 1) {
                    if (!isOverdue) {
                        setIsOverdue(true);
                        triggerNotification();
                    }
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(timer);
    }, [isOverdue]);

    const triggerNotification = () => {
        if ('Notification' in window && Notification.permission === 'granted') {
            new Notification("GUARD CHECK REQUIRED", {
                body: "Please confirm your status immediately.",
                icon: '/pwa-192x192.png' // assumption
            });
        }
    };

    const confirmPulse = async () => {
        await db.pulseChecks.add({
            timestamp: new Date().toISOString(),
            status: 'All Clear',
            missed: isOverdue
        });
        setIsOverdue(false);
        setTimeLeft(3600);
    };

    return { timeLeft, isOverdue, confirmPulse };
};
