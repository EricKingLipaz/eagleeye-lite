import { useState, useEffect } from 'react';

interface StorageEstimate {
    usedMB: number;
    quotaMB: number;
    percentUsed: number;
}

export const useStorageHealth = () => {
    const [storage, setStorage] = useState<StorageEstimate>({
        usedMB: 0,
        quotaMB: 0,
        percentUsed: 0
    });

    useEffect(() => {
        const checkStorage = async () => {
            if ('storage' in navigator && 'estimate' in navigator.storage) {
                try {
                    const estimate = await navigator.storage.estimate();
                    const usedMB = (estimate.usage || 0) / (1024 * 1024);
                    const quotaMB = (estimate.quota || 0) / (1024 * 1024);
                    const percentUsed = quotaMB > 0 ? (usedMB / quotaMB) * 100 : 0;

                    setStorage({
                        usedMB: Math.round(usedMB * 100) / 100,
                        quotaMB: Math.round(quotaMB),
                        percentUsed: Math.round(percentUsed * 100) / 100
                    });
                } catch (e) {
                    console.error('Failed to estimate storage', e);
                }
            }
        };

        checkStorage();

        // Refresh every 30 seconds
        const interval = setInterval(checkStorage, 30000);
        return () => clearInterval(interval);
    }, []);

    return storage;
};
